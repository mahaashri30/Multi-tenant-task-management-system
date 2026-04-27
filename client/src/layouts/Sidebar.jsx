import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store.js';

export function Sidebar() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  const isActive = (path) => location.pathname === path;

  const links = [
    { path: '/dashboard', label: 'DASHBOARD' },
    { path: '/tasks', label: 'TASKS' },
    { path: '/users', label: 'USERS', adminOnly: true },
    { path: '/audit', label: 'AUDIT LOGS', adminOnly: true },
  ];

  return (
    <aside className="bg-[#1E3A5F] text-white w-64 min-h-screen flex flex-col border-r-4 border-[#1F2933]">
      <div className="p-8 border-b-4 border-[#C67C4E]">
        <h1 className="text-2xl font-bold tracking-widest">TASK</h1>
        <h1 className="text-2xl font-bold tracking-widest">MASTER</h1>
      </div>

      <nav className="flex-1 p-0 space-y-0">
        {links.map((link) => {
          // Only show admin-only links if user is admin
          if (link.adminOnly && user?.role !== 'ADMIN') {
            return null;
          }

          return (
            <Link
              key={link.path}
              to={link.path}
              className={`block px-8 py-4 border-l-4 font-bold tracking-wider text-sm transition-all ${
                isActive(link.path)
                  ? 'bg-[#C67C4E] text-white border-l-4 border-[#C67C4E]'
                  : 'border-l-4 border-transparent text-gray-100 hover:bg-[#2A4A7C]'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-8 border-t-4 border-[#C67C4E] text-sm">
        <p className="text-gray-300 text-xs font-bold tracking-widest mb-2">LOGGED IN</p>
        <p className="font-bold tracking-wider">{user?.role}</p>
      </div>
    </aside>
  );
}
