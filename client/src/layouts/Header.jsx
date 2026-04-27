import { useAuthStore } from '../stores/auth.store.js';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-[#FFFFFF] border-b-4 border-[#1F2933] px-8 py-6">
      <div className="flex justify-between items-center gap-8">
        <div className="flex-1 border-r-4 border-[#C67C4E] pr-8">
          <p className="text-xs font-bold tracking-widest text-[#57606F] mb-1">ORGANIZATION ID</p>
          <p className="font-bold text-lg tracking-wider text-[#1E3A5F] font-mono">
            {user?.organizationId?.slice(0, 16) || 'N/A'}
          </p>
        </div>

        <div className="flex-1 border-r-4 border-[#C67C4E] pr-8">
          <p className="text-xs font-bold tracking-widest text-[#57606F] mb-1">USER</p>
          <p className="font-bold text-lg tracking-wider text-[#1F2933]">{user?.name?.toUpperCase() || 'N/A'}</p>
          <p className="text-xs font-bold tracking-widest text-[#C67C4E] mt-1">{user?.role || 'N/A'}</p>
        </div>

        <div className="flex-1 text-right">
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-[#1E3A5F] text-white border-2 border-[#C67C4E] font-bold tracking-widest text-xs hover:bg-[#C67C4E] hover:text-[#1E3A5F] transition-all"
          >
            LOGOUT
          </button>
        </div>
      </div>
    </header>
  );
}
