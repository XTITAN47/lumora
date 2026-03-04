import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api'}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password
            })
          });
          if (res.ok) {
            const data = await res.json();
            return {
              id: data.user.id,
              email: data.user.email,
              name: data.user.email,
              accessToken: data.token,
            } as any;
          }
        } catch (e) {
          console.error("Login error", e);
        }
        return null;
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_ID || "dummy",
      clientSecret: process.env.GOOGLE_SECRET || "dummy",
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user, account }) {
      if (account && user) {
        if (account.provider === "credentials") {
          token.accessToken = (user as any).accessToken;
          token.userId = user.id;
        } else {
          try {
            const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';
            const internalUrl = baseUrl.replace('/api', '/internal') + '/auth/oauth2';
            const res = await fetch(internalUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Internal-Secret': process.env.INTERNAL_SECRET || 'dev_secret',
              },
              body: JSON.stringify({
                email: user.email,
                name: user.name,
                provider: account.provider,
                providerId: account.providerAccountId,
              }),
            });
            if (res.ok) {
              const data = await res.json();
              console.log("SUCCESSFUL SYNC WITH BACKEND. Token received:", !!data.token, "UserId:", data.user?.id);
              token.accessToken = data.token;
              token.userId = data.user?.id;
            } else {
              console.error("Failed to sync oauth user with backend", await res.text());
            }
          } catch (e) {
            console.error("Error syncing oauth user with backend", e);
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session as any).accessToken = token.accessToken;
        (session.user as any).id = token.userId;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
};
