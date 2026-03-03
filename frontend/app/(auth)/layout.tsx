export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8 selection:bg-zinc-200">
      <div className="max-w-md w-full bg-white p-8 md:p-10 border border-zinc-200 shadow-xl shadow-zinc-900/5 rounded-3xl space-y-8 relative z-10">
        {children}
      </div>
    </div>
  );
}
