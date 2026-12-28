import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import type { Inquiry, InquiryStage } from '@/types/erp';
import { createId, todayIsoDate } from '@/utils/formatters';

export interface InquiryEditorModalProps {
  open: boolean;
  onClose: () => void;
  initial?: Inquiry | null;
  onSave: (inquiry: Inquiry) => Promise<void>;
}

export const INQUIRY_STAGES: readonly { id: InquiryStage; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
] as const;

export function InquiryEditorModal({
  open,
  onClose,
  initial,
  onSave,
}: InquiryEditorModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState('Website Form');
  const [topic, setTopic] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('0');
  const [followUpDate, setFollowUpDate] = useState(todayIsoDate());
  const [stage, setStage] = useState<InquiryStage>('new');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setPhone(initial.phone);
      setEmail(initial.email);
      setSource(initial.source);
      setTopic(initial.topic);
      setEstimatedValue(String(initial.estimatedValue));
      setFollowUpDate(initial.followUpDate);
      setStage(initial.stage);
      setNotes(initial.notes);
    } else {
      setName('');
      setPhone('');
      setEmail('');
      setSource('Website Form');
      setTopic('');
      setEstimatedValue('0');
      setFollowUpDate(todayIsoDate());
      setStage('new');
      setNotes('');
    }
    setError('');
  }, [open, initial]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !topic.trim()) {
      setError('Prospect name and inquiry topic are required.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await onSave({
        id: initial?.id ?? createId('inq'),
        name: name.trim(),
        phone: phone.trim() || '—',
        email: email.trim(),
        source,
        topic: topic.trim(),
        estimatedValue: Math.max(0, Number.parseFloat(estimatedValue) || 0),
        followUpDate,
        stage,
        notes: notes.trim(),
        convertedRef: initial?.convertedRef,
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
      title={initial ? `Edit Lead — ${initial.name}` : 'Add Lead / Inquiry'}
      description="Track follow-ups and convert qualified leads into orders or invoices in one click."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={(e) => void handleSubmit(e)}>
            {initial ? 'Update Lead' : 'Add Lead'}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Prospect Name" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} required />
          <Select label="Stage" value={stage} onChange={(e) => setStage(e.target.value as InquiryStage)}>
            {INQUIRY_STAGES.map((st) => (
              <option key={st.id} value={st.id}>{st.label}</option>
            ))}
          </Select>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Select label="Source" value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="Website Form">Website Form</option>
            <option value="Referral">Referral</option>
            <option value="Walk-in">Walk-in</option>
            <option value="Phone">Phone</option>
            <option value="Email">Email</option>
            <option value="Other">Other</option>
          </Select>
        </div>
        <Input label="Topic / Request" value={topic} onChange={(e) => { setTopic(e.target.value); setError(''); }} placeholder="e.g., Annual maintenance plan quote" required />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Estimated Value" type="number" min="0" step="0.01" value={estimatedValue} onChange={(e) => setEstimatedValue(e.target.value)} />
          <Input label="Follow-Up Date" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
        </div>
        <Textarea label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Context, requirements, next step..." />
        {error && <p className="text-xs font-medium text-danger-text">{error}</p>}
      </form>
    </Modal>
  );
}
