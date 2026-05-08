import { Link } from 'react-router-dom';
import { formatDate, isOverdue } from '../../utils/helpers.js';
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx';

export function TaskCard({ task }) {
  const overdue = isOverdue(task.due_date, task.status);

  return (
    <Link
      to={`/tasks/${task.id}`}
      className="bg-white rounded-lg shadow hover:shadow-md transition p-4 block border-l-4 border-gray-300 hover:border-blue-500"
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-gray-900">{task.title}</h4>
        {overdue && <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">OVERDUE</span>}
      </div>

      <p className="text-xs text-gray-600 mb-3">{task.description}</p>

      <div className="flex flex-wrap gap-2 mb-3">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="flex justify-between items-center text-xs">
        <div className="text-gray-600">
          {task.due_date && `Due ${formatDate(task.due_date)}`}
        </div>
        {task.assignee && (
          <div className="text-gray-600">👤 {task.assignee.name}</div>
        )}
      </div>
    </Link>
  );
}
