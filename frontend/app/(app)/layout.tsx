"use client";

import { useAuth } from '../../lib/auth/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { token, logout, status } = useAuth();
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    // Only redirect when we know for sure the user is unauthenticated
    if (isHydrated && status === 'unauthenticated') {
      router.push('/login');
    }
  }, [isHydrated, status, router]);

  // Don't render anything until hydrated and we know the auth status
  if (!isHydrated || status === 'loading' || status === 'unauthenticated') return null;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans selection:bg-zinc-200 text-zinc-900">
      <nav className="bg-white/70 backdrop-blur-xl sticky top-0 z-50 border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/jobs" className="text-xl font-black tracking-tight text-zinc-900 flex items-center gap-2">
                <img src="/mark-mono-white.svg" alt="Lumora Logo" className="w-6 h-6 invert opacity-90" />
                Lumora
              </Link>
            </div>
            <div className="flex items-center">
              <button 
                onClick={() => logout()}
                className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
