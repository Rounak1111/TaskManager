import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/helpers.js';

export function ProjectCard({ project }) {
  const progressPercent = project.taskProgress.total > 0
    ? Math.round((project.taskProgress.done / project.taskProgress.total) * 100)
    : 0;

  return (
    <Link
      to={`/projects/${project.id}`}
      className="bg-white rounded-lg shadow hover:shadow-lg transition p-6 block"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-bold text-gray-900">{project.name}</h3>
        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
          {project.memberCount} members
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4">{project.description}</p>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-600 mb-2">
          <span>Progress</span>
          <span>{project.taskProgress.done}/{project.taskProgress.total}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {project.deadline && (
        <p className="text-xs text-gray-500">
          📅 {formatDate(project.deadline)}
        </p>
      )}
    </Link>
  );
}
