export default function HomePage() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
      <h1 className="text-5xl font-bold tracking-tight">Lumora</h1>

      <p className="mt-6 max-w-xl text-center text-gray-600 text-lg">
        Convert lectures into organized, AI-generated notes.
      </p>

      <button className="mt-10 rounded-lg bg-black px-6 py-3 text-white">
        Get Started
      </button>
    </main>
  );
}