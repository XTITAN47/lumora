import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const { data: session, status } = useSession();
  const router = useRouter();

  return {
    token: (session as any)?.accessToken || null,
    user: session?.user || null,
    status,
    login: () => router.push('/login'),
    logout: () => signOut({ callbackUrl: '/login' }),
  };
}
