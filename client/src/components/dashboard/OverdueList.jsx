import { formatDate } from '../../utils/helpers.js';
import { EmptyState } from '../common/Common.jsx';

export function OverdueList({ tasks }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6">
        <h3 className="text-lg font-bold mb-4">⏰ Overdue Tasks</h3>
        <EmptyState
          title="No overdue tasks"
          description="All caught up!"
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-6">
      <h3 className="text-lg font-bold mb-4">⏰ Overdue Tasks ({tasks.length})</h3>
      <div className="space-y-3">
        {tasks.map((task) => (
          <div key={task.id} className="border-l-4 border-red-500 pl-4 py-2">
            <p className="font-medium text-gray-900">{task.title}</p>
            <p className="text-sm text-gray-600">
              {task.project.name} • Due {formatDate(task.due_date)}
            </p>
            {task.assignee && (
              <p className="text-xs text-gray-500 mt-1">Assigned to {task.assignee.name}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
