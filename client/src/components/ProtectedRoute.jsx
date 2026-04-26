import { useAuthStore } from '../../stores/auth.store.js';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export function ProtectedRoute({ children }) {
  const token = useAuthStore((state) => state.token);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  if (!token) {
    return null;
  }

  return children;
}
