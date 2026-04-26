import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store.js';

export function Sidebar() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  const isActive = (path) => location.pathname === path;

  const links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/tasks', label: 'Tasks' },
    { path: '/users', label: 'Users', adminOnly: true },
    { path: '/audit', label: 'Audit Logs', adminOnly: true },
  ];

  return (
    <aside className="bg-gray-900 text-white w-64 min-h-screen">
      <div className="p-6">
        <h1 className="text-2xl font-bold">TaskMgr</h1>
      </div>

      <nav className="px-3 space-y-1">
        {links.map((link) => {
          // Only show admin-only links if user is admin
          if (link.adminOnly && user?.role !== 'ADMIN') {
            return null;
          }

          return (
            <Link
              key={link.path}
              to={link.path}
              className={`block px-3 py-2 rounded-md text-sm font-medium ${
                isActive(link.path)
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
