import { ArrowLeft, Sparkles } from 'lucide-react';
import { NAV_BY_ID } from '@/config/navigation';
import { Badge, Button, Card } from '@/components/ui';
import { useErpStore } from '@/store';
import type { ErpTab } from '@/types/erp';

export interface ModulePlaceholderProps {
  tab: ErpTab;
  phaseLabel: string;
  recordCount: number;
  unitLabel: string;
  onOpenQuickAdd: () => void;
}

export function ModulePlaceholder({
  tab,
  phaseLabel,
  recordCount,
  unitLabel,
  onOpenQuickAdd,
}: ModulePlaceholderProps) {
  const setActiveTab = useErpStore((s) => s.setActiveTab);
  const meta = NAV_BY_ID.get(tab);
  const Icon = meta?.icon;

  return (
    <Card className="mx-auto max-w-2xl p-8 text-center space-y-5">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:text-accent-500">
        {Icon && <Icon className="h-7 w-7" />}
      </div>
      <div className="space-y-2">
        <Badge tone="accent" dot>
          Scheduled for {phaseLabel}
        </Badge>
        <h2 className="text-xl font-bold text-heading">{meta?.label}</h2>
        <p className="mx-auto max-w-md text-sm text-muted leading-relaxed">
          {meta?.description}. Your browser cache already holds{' '}
          <span className="font-semibold text-heading tabular-nums">
            {recordCount} {unitLabel}
          </span>{' '}
          ready for this workspace.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button
          variant="outline"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={() => setActiveTab('gateway')}
        >
          Back to Gateway
        </Button>
        <Button
          leftIcon={<Sparkles className="h-4 w-4" />}
          onClick={onOpenQuickAdd}
        >
          Add Sample Record
        </Button>
      </div>
    </Card>
  );
}
