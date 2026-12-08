import type { FaultSeverity } from '@/types';
import { severityLabel } from '@/lib/severity';
export function SeverityBadge({ severity }: { severity: FaultSeverity }) {
  return <span className={`badge badge-${severity}`}><span className="badge-dot" />{severityLabel[severity]}</span>;
}
