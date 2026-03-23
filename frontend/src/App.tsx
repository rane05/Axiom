import React, { useState, useEffect } from 'react';
import { CameraCapture } from './components/CameraCapture';
import { Dashboard } from './components/Dashboard';
import { Sparkles, Activity, ShieldCheck, History as HistoryIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/history');
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  };

  const handleCapture = async (imageSrc: string, faceShape?: string) => {
    setImage(imageSrc);
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            image: imageSrc,
            faceShapeDetected: faceShape 
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const data = await response.json();
      setResult(data);
      fetchHistory(); // Refresh history after new scan
    } catch (err) {
      console.error(err);
      setError('An error occurred during analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-6 h-6 text-zinc-950" />
            </div>
            <div className="flex flex-col">
                <span className="font-black text-xl tracking-tighter leading-none">AXIOM</span>
                <span className="text-[10px] font-bold text-zinc-500 tracking-[0.3em] uppercase">AI Analytics</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-zinc-400">
            <a href="#" className="hover:text-emerald-400 transition-colors">Home</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">About AI</a>
            <button 
                onClick={() => setResult({ ...history[0] })}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-all text-white"
            >
              <HistoryIcon className="w-4 h-4" />
              Recent Scan
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="capture"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-16"
            >
              <div className="text-center max-w-4xl mx-auto space-y-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-black text-emerald-400 uppercase tracking-widest mb-4"
                >
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    Next-Gen Vision Analysis
                </motion.div>
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9]">
                  Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 bg-[length:200%_auto] animate-gradient">Personal Style</span>
                </h1>
                <p className="text-xl md:text-2xl text-zinc-400 leading-relaxed max-w-2xl mx-auto font-medium">
                  Professional dermatological and grooming insights powered by advanced AI. 
                </p>
              </div>

              {error && (
                <div className="max-w-2xl mx-auto p-5 bg-rose-500/10 border border-rose-500/20 rounded-3xl text-rose-400 text-center font-bold text-sm shadow-2xl">
                  {error}
                </div>
              )}

              <CameraCapture onCapture={handleCapture} isAnalyzing={isAnalyzing} />
              
              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {[
                  { title: 'Facial Topology', icon: Activity, desc: 'Advanced landmark detection for perfect symmetry and proportion analysis.', color: 'text-emerald-400' },
                  { title: 'Dermal Insight', icon: ShieldCheck, desc: 'High-resolution skin texture evaluation detecting subtle imperfections.', color: 'text-cyan-400' },
                  { title: 'Follicle Health', icon: Sparkles, desc: 'Hair density and thickness profiling with scalp health indicators.', color: 'text-indigo-400' }
                ].map((feature, i) => (
                  <div key={i} className="group p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all duration-500 shadow-xl">
                    <div className={`w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/5 group-hover:scale-110 group-hover:bg-white/10 transition-all ${feature.color}`}>
                      <feature.icon className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 tracking-tight text-white">{feature.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed font-medium">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="mb-10 flex items-center gap-4">
                  <button onClick={handleReset} className="p-3 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all">
                      <ArrowRight className="w-5 h-5 rotate-180" />
                  </button>
                  <h2 className="text-3xl font-black tracking-tighter">Analysis Results</h2>
              </div>
              <Dashboard result={result} onReset={handleReset} imageUrl={image || result.image} history={history} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* Footer footer */}
      <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5 text-center">
            <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-2 opacity-50">
                    <Sparkles className="w-5 h-5" />
                    <span className="font-bold tracking-tighter">AXIOM AI</span>
                </div>
                <div className="flex gap-8 text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
                    <a href="#" className="hover:text-white transition-colors">Privacy</a>
                    <a href="#" className="hover:text-white transition-colors">Terms</a>
                    <a href="#" className="hover:text-white transition-colors">Expertise</a>
                </div>
                <p className="text-[10px] text-zinc-600 font-medium max-w-md uppercase tracking-widest leading-loose">
                    Disclaimer: This AI provide general recommendations and is not a substitute for professional medical advice.
                </p>
            </div>
      </footer>
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
    return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
}
