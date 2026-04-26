import { RegisterForm } from '../components/RegisterForm.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store.js';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function RegisterPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white px-6 py-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-900">
          Create Account
        </h1>

        <RegisterForm />

        <p className="mt-4 text-center text-gray-600 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
