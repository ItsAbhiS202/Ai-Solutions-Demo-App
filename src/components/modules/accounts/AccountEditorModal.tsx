import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import type { Account, AccountType } from '@/types/erp';
import { createId } from '@/utils/formatters';

export interface AccountEditorModalProps {
  open: boolean;
  onClose: () => void;
  initial?: Account | null;
  onSave: (account: Account) => Promise<void>;
}

export function AccountEditorModal({
  open,
  onClose,
  initial,
  onSave,
}: AccountEditorModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('customer');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxId, setTaxId] = useState('');
  const [balance, setBalance] = useState('0');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setType(initial.type);
      setCompany(initial.company);
      setPhone(initial.phone);
      setEmail(initial.email);
      setAddress(initial.address);
      setTaxId(initial.taxId ?? '');
      setBalance(String(initial.balance));
      setNotes(initial.notes);
    } else {
      setName('');
      setType('customer');
      setCompany('');
      setPhone('');
      setEmail('');
      setAddress('');
      setTaxId('');
      setBalance('0');
      setNotes('');
    }
    setError('');
  }, [open, initial]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Account name is required.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await onSave({
        id: initial?.id ?? createId('acc'),
        name: name.trim(),
        type,
        company: company.trim() || name.trim(),
        phone: phone.trim() || '—',
        email: email.trim(),
        address: address.trim(),
        taxId: taxId.trim() || undefined,
        balance: Number.parseFloat(balance) || 0,
        notes: notes.trim(),
        payments: initial?.payments ?? [],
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
      title={initial ? `Edit ${initial.name}` : 'Add Account'}
      description="Positive balance = receivable from contact. Negative balance = payable to vendor."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={(e) => void handleSubmit(e)}>
            {initial ? 'Save Changes' : 'Create Account'}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g., Jordan Reed"
            required
          />
          <Select label="Account Type" value={type} onChange={(e) => setType(e.target.value as AccountType)}>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor / Supplier</option>
            <option value="both">Both</option>
          </Select>
          <Input
            label="Company / Group"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Organization name"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555)..." />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@example.com" />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address, suite" />
          </div>
          <Input
            label="Opening / Current Balance"
            type="number"
            step="0.01"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
        </div>

        <Input label="Tax / Registration ID (Optional)" value={taxId} onChange={(e) => setTaxId(e.target.value)} className="font-mono" />

        <Textarea label="Notes (Optional)" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Terms, preferred contact hours..." />

        {error && <p className="text-xs font-medium text-danger-text">{error}</p>}
      </form>
    </Modal>
  );
}
