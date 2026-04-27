import { LoginForm } from '../components/LoginForm.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../stores/auth.store.js';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function LoginPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border-4 border-[#1F2933] p-12 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2 text-[#1E3A5F] tracking-widest">
          TASK
        </h1>
        <h2 className="text-3xl font-bold text-center mb-8 text-[#1E3A5F] tracking-widest">
          MASTER
        </h2>

        <LoginForm />

        <p className="mt-8 text-center text-[#1F2933] text-sm font-medium border-t-2 border-[#E0D9D3] pt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#C67C4E] hover:text-[#1E3A5F] font-bold tracking-wider">>
            SIGN UP
          </Link>
        </p>
      </div>
    </div>
  );
}
