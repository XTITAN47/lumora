"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '../../../lib/api/auth';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ email, password });
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
      });
      if (res?.error) {
        setError('Registration succeeded, but login failed.');
      } else {
        router.push('/jobs');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div>
      <div className="flex flex-col items-center justify-center mb-10">
         <img src="/mark-mono-white.svg" alt="LectureLens Logo" className="w-12 h-12 mb-6 invert opacity-90" />
         <h2 className="text-center text-3xl font-bold tracking-tight text-zinc-900">Create an account</h2>
         <p className="mt-2 text-center text-sm text-zinc-500">Join LectureLens today</p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {error && <div className="text-red-600 bg-red-50 p-4 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
        
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">Email address</label>
            <input
              type="email"
              required
              className="appearance-none block w-full px-4 py-3 border border-zinc-200 bg-zinc-50 placeholder-zinc-400 text-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all sm:text-sm"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">Password</label>
            <input
              type="password"
              required
              className="appearance-none block w-full px-4 py-3 border border-zinc-200 bg-zinc-50 placeholder-zinc-400 text-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all sm:text-sm"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-zinc-900 hover:bg-zinc-800 hover:scale-[1.02] transition-all shadow-sm"
          >
            Create account
          </button>
        </div>
      </form>
      
      <div className="text-center mt-8">
        <Link href="/login" className="text-zinc-500 hover:text-zinc-900 text-sm font-medium transition-colors">
          Already have an account? <span className="text-zinc-900 border-b border-zinc-900 pb-0.5">Sign in</span>
        </Link>
      </div>
    </div>
  );
}
