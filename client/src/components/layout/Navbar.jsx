import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/dashboard" className="text-2xl font-bold">
          📋 Task Manager
        </Link>

        <div className="flex items-center gap-6">
          {user?.role === 'ADMIN' && (
            <Link to="/projects" className="hover:opacity-80 transition">
              Projects
            </Link>
          )}

          <div className="flex items-center gap-3">
            <span className="text-sm">{user?.name}</span>
            <span className="text-xs bg-blue-500 px-2 py-1 rounded">
              {user?.role}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="bg-blue-500 hover:bg-blue-700 px-3 py-1 rounded transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
