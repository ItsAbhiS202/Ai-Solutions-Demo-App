import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { useErpStore, notify } from '@/store';
import type {
  OrderPartItem,
  OrderPriority,
  ServiceOrder,
  ServiceOrderStatus,
} from '@/types/erp';
import { createId, daysAgoIso, formatCurrency, nextSequenceNumber, todayIsoDate } from '@/utils/formatters';
import { compressImageFile } from '@/utils/imageCompressor';
import { calculateOrderTotal } from '@/utils/invoiceMath';

export interface ServiceOrderModalProps {
  open: boolean;
  onClose: () => void;
  initial?: ServiceOrder | null;
  onSave: (order: ServiceOrder) => Promise<void>;
}

export const ORDER_STAGES: readonly { id: ServiceOrderStatus; label: string }[] = [
  { id: 'received', label: 'Received' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'awaiting_approval', label: 'Awaiting Approval' },
  { id: 'ready', label: 'Ready' },
  { id: 'completed', label: 'Completed' },
] as const;

export function ServiceOrderModal({
  open,
  onClose,
  initial,
  onSave,
}: ServiceOrderModalProps) {
  const prefs = useErpStore((s) => s.preferences);
  const accounts = useErpStore((s) => s.accounts);
  const products = useErpStore((s) => s.products);
  const ordersCount = useErpStore((s) => s.serviceOrders.length);
  const attachments = useErpStore((s) => s.attachments);
  const addOrderAttachment = useErpStore((s) => s.addOrderAttachment);
  const removeOrderAttachment = useErpStore((s) => s.removeOrderAttachment);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [orderId, setOrderId] = useState('');
  const [orderNo, setOrderNo] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [promisedDate, setPromisedDate] = useState(daysAgoIso(-3));
  const [accountId, setAccountId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [assignedTo, setAssignedTo] = useState('Alex Morgan');
  const [priority, setPriority] = useState<OrderPriority>('normal');
  const [status, setStatus] = useState<ServiceOrderStatus>('received');
  const [parts, setParts] = useState<OrderPartItem[]>([]);
  const [laborCharge, setLaborCharge] = useState('75');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setOrderId(initial.id);
      setOrderNo(initial.orderNo);
      setDate(initial.date);
      setPromisedDate(initial.promisedDate);
      setAccountId(initial.accountId ?? '');
      setCustomerName(initial.customerName);
      setCustomerPhone(initial.customerPhone);
      setSubject(initial.subject);
      setReferenceCode(initial.referenceCode);
      setIssueSummary(initial.issueSummary);
      setInternalNotes(initial.internalNotes);
      setAssignedTo(initial.assignedTo);
      setPriority(initial.priority);
      setStatus(initial.status);
      setParts(initial.parts);
      setLaborCharge(String(initial.laborCharge));
      setAdvancePaid(String(initial.advancePaid));
    } else {
      setOrderId(createId('ord'));
      setOrderNo(nextSequenceNumber(prefs.businessProfile.orderPrefix, ordersCount));
      setDate(todayIsoDate());
      setPromisedDate(daysAgoIso(-3));
      setAccountId('');
      setCustomerName('');
      setCustomerPhone('');
      setSubject('');
      setReferenceCode(`REF-${Math.floor(1000 + Math.random() * 9000)}`);
      setIssueSummary('');
      setInternalNotes('');
      setAssignedTo('Alex Morgan');
      setPriority('normal');
      setStatus('received');
      setParts([]);
      setLaborCharge('75');
      setAdvancePaid('0');
    }
    setError('');
  }, [open, initial, prefs.businessProfile.orderPrefix, ordersCount]);

  const orderAttachments = useMemo(
    () => attachments.filter((a) => a.orderId === orderId),
    [attachments, orderId]
  );

  const estimatedTotal = useMemo(
    () => calculateOrderTotal(parts, Number.parseFloat(laborCharge) || 0),
    [parts, laborCharge]
  );

  const handleAccountSelect = (id: string) => {
    setAccountId(id);
    const acc = accounts.find((a) => a.id === id);
    if (acc) {
      setCustomerName(acc.name);
      setCustomerPhone(acc.phone);
    }
  };

  const handlePickPart = (productId: string) => {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    setParts((prev) => [
      ...prev,
      { id: createId('op'), productId: p.id, name: p.name, quantity: 1, unitPrice: p.salePrice },
    ]);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files.slice(0, 4)) {
        const compressed = await compressImageFile(file);
        await addOrderAttachment({
          id: createId('att'),
          orderId,
          name: file.name,
          mimeType: compressed.mimeType,
          dataUrl: compressed.dataUrl,
          sizeBytes: compressed.sizeBytes,
          createdAt: new Date().toISOString(),
        });
      }
      notify.success('Attachment saved locally', 'Compressed and stored inside IndexedDB.');
    } catch {
      notify.error('Could not attach image', 'Please choose a valid PNG, JPG, or WebP file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (!subject.trim()) {
      setError('Subject / Item title is required.');
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const labor = Math.max(0, Number.parseFloat(laborCharge) || 0);
      const advance = Math.max(0, Number.parseFloat(advancePaid) || 0);
      await onSave({
        id: orderId,
        orderNo: orderNo.trim(),
        date,
        promisedDate,
        accountId: accountId || undefined,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim() || '—',
        subject: subject.trim(),
        referenceCode: referenceCode.trim(),
        issueSummary: issueSummary.trim() || 'General service request',
        internalNotes: internalNotes.trim(),
        assignedTo: assignedTo.trim() || 'Team',
        priority,
        status,
        parts: parts.filter((p) => p.name.trim()),
        laborCharge: labor,
        estimatedTotal: calculateOrderTotal(parts, labor),
        advancePaid: Math.min(calculateOrderTotal(parts, labor), advance),
        attachmentIds: orderAttachments.map((a) => a.id),
        createdAt: initial?.createdAt ?? now,
        updatedAt: now,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? `Edit Order ${initial.orderNo}` : 'Create Service Order'}
      description="Universal work-order intake with parts costing and local IndexedDB photo storage."
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={(e) => void handleSubmit(e)}>
            {initial ? 'Update Order' : 'Create Order'}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-4">
          <Input label="Order No." value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="font-mono" />
          <Select label="Stage" value={status} onChange={(e) => setStatus(e.target.value as ServiceOrderStatus)}>
            {ORDER_STAGES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </Select>
          <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as OrderPriority)}>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </Select>
          <Input label="Promised Date" type="date" value={promisedDate} onChange={(e) => setPromisedDate(e.target.value)} />
        </div>

        <div className="rounded-2xl border border-border-subtle bg-subtle p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Select label="Link Account" value={accountId} onChange={(e) => handleAccountSelect(e.target.value)}>
              <option value="">Walk-in Client</option>
              {accounts
                .filter((a) => a.type !== 'vendor')
                .map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
            </Select>
            <Input
              label="Customer Name"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setError('');
              }}
              placeholder="Client name"
              required
            />
            <Input
              label="Phone"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+1 (555)..."
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Subject / Item Title"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setError('');
              }}
              placeholder="e.g., Standard Unit A — Calibration"
              required
            />
            <Input
              label="Reference Code"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              className="font-mono"
            />
            <Input
              label="Assigned To"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              placeholder="Staff name"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Textarea
            label="Issue / Work Summary"
            value={issueSummary}
            onChange={(e) => setIssueSummary(e.target.value)}
            placeholder="What requested work or inspection needs to happen?"
            rows={2}
          />
          <Textarea
            label="Internal Team Notes"
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            placeholder="Progress updates, approvals, checklist notes..."
            rows={2}
          />
        </div>

        {/* Parts & Labor */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Parts &amp; Materials
            </h3>
            <div className="flex items-center gap-2">
              <select
                value=""
                onChange={(e) => handlePickPart(e.target.value)}
                className="h-8 rounded-lg border border-border-default bg-elevated px-2.5 text-xs text-heading"
              >
                <option value="">+ Add from Inventory</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrency(p.salePrice, prefs.currency)})
                  </option>
                ))}
              </select>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() =>
                  setParts((prev) => [
                    ...prev,
                    { id: createId('op'), name: 'Custom material', quantity: 1, unitPrice: 0 },
                  ])
                }
              >
                Custom
              </Button>
            </div>
          </div>

          {parts.length > 0 && (
            <div className="space-y-2">
              {parts.map((part) => (
                <div
                  key={part.id}
                  className="grid gap-2 rounded-xl border border-border-default bg-elevated p-2.5 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    value={part.name}
                    onChange={(e) =>
                      setParts((prev) =>
                        prev.map((p) => (p.id === part.id ? { ...p, name: e.target.value } : p))
                      )
                    }
                    className="h-8 rounded-lg border border-border-subtle bg-subtle px-2.5 text-xs text-heading sm:col-span-6"
                  />
                  <input
                    type="number"
                    min="1"
                    value={part.quantity}
                    onChange={(e) =>
                      setParts((prev) =>
                        prev.map((p) =>
                          p.id === part.id
                            ? { ...p, quantity: Number.parseFloat(e.target.value) || 0 }
                            : p
                        )
                      )
                    }
                    className="h-8 rounded-lg border border-border-subtle bg-subtle px-2.5 text-xs font-mono text-heading tabular-nums sm:col-span-2"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={part.unitPrice}
                    onChange={(e) =>
                      setParts((prev) =>
                        prev.map((p) =>
                          p.id === part.id
                            ? { ...p, unitPrice: Number.parseFloat(e.target.value) || 0 }
                            : p
                        )
                      )
                    }
                    className="h-8 rounded-lg border border-border-subtle bg-subtle px-2.5 text-xs font-mono text-heading tabular-nums sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() => setParts((prev) => prev.filter((p) => p.id !== part.id))}
                    aria-label="Remove part"
                    className="justify-self-end rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-text sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-3 pt-1 sm:grid-cols-3">
            <Input
              label="Labor / Service Charge"
              type="number"
              min="0"
              step="0.01"
              value={laborCharge}
              onChange={(e) => setLaborCharge(e.target.value)}
            />
            <Input
              label="Advance Paid"
              type="number"
              min="0"
              step="0.01"
              value={advancePaid}
              onChange={(e) => setAdvancePaid(e.target.value)}
            />
            <div className="flex flex-col justify-center rounded-xl border border-accent-200 bg-accent-50 px-4 py-2">
              <span className="text-[11px] font-medium text-muted">Estimated Total</span>
              <span className="font-mono text-lg font-bold text-heading tabular-nums">
                {formatCurrency(estimatedTotal, prefs.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Local Photo Attachments */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Local Photo Attachments (IndexedDB)
              </h3>
              <p className="text-[11px] text-muted">
                Compressed inside your browser — zero cloud storage used.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <Button
              size="sm"
              variant="outline"
              loading={uploading}
              leftIcon={<ImagePlus className="h-3.5 w-3.5" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Add Photo
            </Button>
          </div>
          {orderAttachments.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {orderAttachments.map((att) => (
                <div
                  key={att.id}
                  className="group relative overflow-hidden rounded-xl border border-border-default bg-subtle"
                >
                  <img
                    src={att.dataUrl}
                    alt={att.name}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() => void removeOrderAttachment(att.id, orderId)}
                    className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/70 p-1 text-white opacity-90 hover:bg-danger-solid"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  <p className="truncate px-2 py-1 text-[10px] text-muted">{att.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-xs font-medium text-danger-text">{error}</p>}
      </form>
    </Modal>
  );
}
