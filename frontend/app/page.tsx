import Link from 'next/link';
import { ArrowRight, Sparkles, FileText, CheckCircle2, PlayCircle, Library } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col font-sans text-zinc-50 selection:bg-zinc-800 relative overflow-hidden">
      {/* Sophisticated Background Effects */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-zinc-900 to-transparent pointer-events-none"></div>
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <nav className="w-full max-w-6xl mx-auto px-6 py-8 flex justify-between items-center relative z-20">
        <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
          <img src="/mark-mono-white.svg" alt="Lumora Logo" className="w-8 h-8 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
          Lumora
        </div>
        <div className="flex items-center gap-8">
          <Link href="/login" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors hidden sm:block">Log in</Link>
          <Link href="/login" className="text-sm font-semibold bg-white text-zinc-950 px-6 py-2.5 rounded-full hover:bg-zinc-200 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_25px_rgba(255,255,255,0.25)] hover:scale-[1.02]">
            Start free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 pt-24 pb-32 max-w-5xl mx-auto relative z-20">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/50 backdrop-blur-md text-zinc-300 text-xs font-bold uppercase tracking-[0.2em] mb-10 border border-zinc-800 shadow-2xl">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> AI-Powered Note Extraction
        </div>
        
        <h1 className="text-5xl sm:text-6xl md:text-[80px] font-extrabold tracking-tight leading-[1.05] mb-10 text-balance text-white drop-shadow-2xl">
          Turn your lectures into <br className="hidden md:block"/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-white to-zinc-400">perfect knowledge</span>.
        </h1>
        
        <p className="text-lg md:text-2xl text-zinc-400 mb-14 max-w-3xl text-balance leading-relaxed font-light">
          Upload any audio, video, or YouTube link. Our sophisticated AI instantly extracts exactly what you need, organizing the chaos into beautiful, structured markdown notes.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto items-center justify-center">
          <Link href="/login" className="w-full sm:w-auto bg-white text-zinc-950 px-10 py-4 rounded-full font-bold text-lg hover:bg-zinc-200 hover:scale-[1.02] transition-all flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.1)]">
            Start using for free
          </Link>
          <a href="#how-it-works" className="w-full sm:w-auto px-10 py-4 rounded-full font-semibold text-lg text-white border border-zinc-800 hover:bg-zinc-900 transition-all flex items-center justify-center gap-2">
            <PlayCircle className="w-5 h-5" /> See how it works
          </a>
        </div>

        {/* Sophisticated UI Mockup */}
        <div className="mt-32 w-full relative group perspective-1000">
          <div className="absolute -inset-1 bg-gradient-to-b from-indigo-500/20 to-transparent rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-100 transition duration-1000" />
          
          <div className="relative bg-zinc-950/80 backdrop-blur-xl border border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-3xl p-2 w-full flex flex-col ring-1 ring-white/10 overflow-hidden transform transition-all duration-700 hover:scale-[1.01]">
             
             {/* Mockup Top Bar */}
             <div className="flex items-center justify-between px-6 py-4 bg-zinc-900/50 rounded-t-2xl border-b border-zinc-800/50">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-zinc-700 hover:bg-red-500 transition-colors cursor-pointer" />
                  <div className="w-3 h-3 rounded-full bg-zinc-700 hover:bg-amber-500 transition-colors cursor-pointer" />
                  <div className="w-3 h-3 rounded-full bg-zinc-700 hover:bg-emerald-500 transition-colors cursor-pointer" />
                </div>
                <div className="flex bg-zinc-950 rounded-lg px-4 py-1.5 border border-zinc-800 text-xs font-mono text-zinc-400">
                  Lumora.ai / workspace / CS101_Lecture
                </div>
                <div className="w-16"></div>
             </div>
             
             {/* Mockup Body */}
             <div className="grid grid-cols-1 md:grid-cols-4 gap-2 p-2 bg-zinc-950">
               {/* Sidebar */}
               <div className="hidden md:flex flex-col gap-2 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50">
                 <div className="flex items-center gap-3 text-zinc-300 text-sm font-medium p-2 bg-zinc-800/50 rounded-lg">
                   <Library className="w-4 h-4 text-indigo-400" /> CS101: Intro
                 </div>
                 <div className="flex items-center gap-3 text-zinc-500 text-sm p-2 hover:text-zinc-300 cursor-pointer">
                   <FileText className="w-4 h-4" /> Physics 202
                 </div>
               </div>

               {/* Main Editor Area */}
               <div className="md:col-span-3 bg-zinc-900/30 rounded-xl border border-zinc-800/50 p-8 text-left space-y-6">
                  <div className="flex justify-between items-start">
                    <h2 className="text-3xl font-bold text-white tracking-tight">Introduction to Algorithms</h2>
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/20 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> DONE
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      An algorithm is a finite sequence of rigorous instructions, typically used to solve a class of specific problems or to perform a computation.
                    </p>
                    
                    <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 font-mono text-xs text-indigo-300">
                      O(n log n) - Merge Sort time complexity
                    </div>
                    
                    <ul className="space-y-2 text-sm text-zinc-400">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-zinc-600"/> Deterministic</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-zinc-600"/> Finite</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-zinc-600"/> Unambiguous</li>
                    </ul>
                  </div>
               </div>
             </div>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-zinc-900 py-12 mt-auto relative z-20 bg-zinc-950">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-zinc-600 text-sm">
          <div className="font-bold text-white mb-4 md:mb-0 flex items-center gap-2">
            <img src="/mark-mono-white.svg" alt="Lumora Logo" className="w-5 h-5 opacity-90" />
            Lumora
          </div>
          <div>© {new Date().getFullYear()} Advanced AI Edition. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
