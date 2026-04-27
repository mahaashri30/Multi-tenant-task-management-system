import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../../api/index.js';
import { useAuthStore } from '../../../stores/auth.store.js';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
  organizationName: z.string().min(1, 'Organization name is required'),
});

export function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });
  const setUser = useAuthStore((state) => state.setUser);
  const setToken = useAuthStore((state) => state.setToken);
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);

  const onSubmit = async (data) => {
    try {
      setSubmitError(null);
      const response = await authApi.register(data);
      setUser(response.data.user);
      setToken(response.data.token);
      navigate('/dashboard');
    } catch (error) {
      setSubmitError(error.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {submitError && (
        <div className="bg-[#F8F7F4] border-2 border-red-700 text-red-900 px-4 py-3 font-bold text-sm">
          {submitError}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold tracking-widest text-[#1F2933] mb-2 uppercase">Email</label>
        <input
          {...register('email')}
          type="email"
          className="w-full px-4 py-3 border-2 border-[#1F2933] bg-[#FFFFFF] text-[#1F2933] font-mono text-sm focus:border-[#C67C4E] focus:outline-none transition-colors"
          placeholder="you@example.com"
        />
        {errors.email && (
          <p className="mt-2 text-xs font-bold text-red-700 uppercase tracking-wide">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-bold tracking-widest text-[#1F2933] mb-2 uppercase">Name</label>
        <input
          {...register('name')}
          type="text"
          className="w-full px-4 py-3 border-2 border-[#1F2933] bg-[#FFFFFF] text-[#1F2933] font-mono text-sm focus:border-[#C67C4E] focus:outline-none transition-colors"
          placeholder="John Doe"
        />
        {errors.name && (
          <p className="mt-2 text-xs font-bold text-red-700 uppercase tracking-wide">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-bold tracking-widest text-[#1F2933] mb-2 uppercase">Organization</label>
        <input
          {...register('organizationName')}
          type="text"
          className="w-full px-4 py-3 border-2 border-[#1F2933] bg-[#FFFFFF] text-[#1F2933] font-mono text-sm focus:border-[#C67C4E] focus:outline-none transition-colors"
          placeholder="Acme Inc"
        />
        {errors.organizationName && (
          <p className="mt-2 text-xs font-bold text-red-700 uppercase tracking-wide">{errors.organizationName.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-bold tracking-widest text-[#1F2933] mb-2 uppercase">Password</label>
        <input
          {...register('password')}
          type="password"
          className="w-full px-4 py-3 border-2 border-[#1F2933] bg-[#FFFFFF] text-[#1F2933] font-mono text-sm focus:border-[#C67C4E] focus:outline-none transition-colors"
          placeholder="••••••••"
        />
        {errors.password && (
          <p className="mt-2 text-xs font-bold text-red-700 uppercase tracking-wide">{errors.password.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-6 py-3 bg-[#1E3A5F] text-white border-2 border-[#C67C4E] font-bold tracking-widest text-sm uppercase hover:bg-[#C67C4E] hover:text-[#1E3A5F] disabled:opacity-50 transition-all"
      >
        {isSubmitting ? 'CREATING ACCOUNT...' : 'SIGN UP'}
      </button>
    </form>
  );
}
