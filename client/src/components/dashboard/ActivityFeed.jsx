import { formatDateTime } from '../../utils/helpers.js';
import { EmptyState } from '../common/Common.jsx';

export function ActivityFeed({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6">
        <h3 className="text-lg font-bold mb-4">📝 Recent Activity</h3>
        <EmptyState
          title="No activity yet"
          description="Your recent actions will appear here"
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-6">
      <h3 className="text-lg font-bold mb-4">📝 Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((log) => (
          <div key={log.id} className="border-l-2 border-gray-300 pl-4 py-2">
            <p className="text-sm font-medium text-gray-900">
              {log.action.toUpperCase()} {log.entity_type}
            </p>
            <p className="text-xs text-gray-500">{formatDateTime(log.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
