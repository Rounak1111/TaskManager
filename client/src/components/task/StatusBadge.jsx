import { getStatusColor, getPriorityColor } from '../../utils/helpers.js';

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(status)}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getPriorityColor(priority)}`}>
      {priority}
    </span>
  );
}
