"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });
    
    if (res?.error) {
      setError('Invalid credentials');
    } else {
      router.push('/jobs');
      router.refresh();
    }
  };

  return (
    <div>
      <div className="flex flex-col items-center justify-center mb-10">
         <img src="/mark-mono-white.svg" alt="LectureLens Logo" className="w-12 h-12 mb-6 invert opacity-90" />
         <h2 className="text-center text-3xl font-bold tracking-tight text-zinc-900">Sign in</h2>
         <p className="mt-2 text-center text-sm text-zinc-500">Welcome back to LectureLens</p>
      </div>

      <div className="space-y-4 mb-6">
        <button
          onClick={() => signIn('google', { callbackUrl: '/jobs' })}
          className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl text-sm font-bold text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 hover:scale-[1.02] transition-all shadow-sm"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5 mr-3" />
          Sign in with Google
        </button>
      </div>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-zinc-500">Or continue with</span>
        </div>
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
            Sign in
          </button>
        </div>
      </form>
      
      <div className="text-center mt-8">
        <Link href="/register" className="text-zinc-500 hover:text-zinc-900 text-sm font-medium transition-colors">
          Don't have an account? <span className="text-zinc-900 border-b border-zinc-900 pb-0.5">Register here</span>
        </Link>
      </div>
    </div>
  );
}
