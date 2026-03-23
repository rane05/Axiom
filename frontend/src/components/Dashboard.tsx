import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Activity, User, Droplets, Sun, Moon, Scissors, ChevronRight, Download, History as HistoryIcon, TrendingUp, ArrowRight, RefreshCcw } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface AnalysisResult {
  id?: string;
  face_shape: string;
  skin_issues: string[];
  hair_condition: string;
  suggestions: {
    hairstyles: string[];
    haircare_routine: string[];
    skincare_routine: string[];
    specific_solutions: string[];
    product_recommendations: string[];
    daily_routine: {
      morning: string[];
      night: string[];
    };
  };
  image: string;
  createdAt?: string;
}

interface DashboardProps {
  result: AnalysisResult;
  onReset: () => void;
  imageUrl: string;
  history?: AnalysisResult[];
}

export function Dashboard({ result, onReset, imageUrl, history = [] }: DashboardProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'analysis' | 'history'>('analysis');

  const downloadReport = async () => {
    setIsDownloading(true);
    const element = document.getElementById('analysis-report');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#09090b',
        scale: 2,
        logging: false,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Axiom-Report-${new Date().toLocaleDateString()}.pdf`);
    } catch (err) {
      console.error('PDF Error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20">
      {/* Navigation Tabs */}
      <div className="flex items-center justify-center p-1 bg-white/5 border border-white/10 rounded-2xl w-fit mx-auto">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'analysis' ? 'bg-emerald-500 text-zinc-950 shadow-lg' : 'text-zinc-400 hover:text-white'}`}
        >
          <Activity className="w-4 h-4" />
          Full Analysis
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'history' ? 'bg-emerald-500 text-zinc-950 shadow-lg' : 'text-zinc-400 hover:text-white'}`}
        >
          <HistoryIcon className="w-4 h-4" />
          Progress History
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'analysis' ? (
          <motion.div
            key="analysis"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
            id="analysis-report"
          >
            {/* Header & Image */}
            <div className="flex flex-col md:flex-row gap-10 items-start">
              <div className="w-full md:w-5/12 shrink-0">
                <div className="relative rounded-[2.5rem] overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] aspect-[3/4] bg-zinc-900 group">
                  <img src={imageUrl} alt="Analyzed" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent flex flex-col justify-end p-8">
                    <div className="flex items-center gap-4 text-white">
                      <div className="p-3 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
                        <User className="w-6 h-6 text-zinc-950" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] mb-0.5">Detected Profile</p>
                        <p className="text-3xl font-black capitalize tracking-tight">{result.face_shape} Shape</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mt-6">
                    <button 
                      onClick={onReset}
                      className="py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white font-bold transition-all text-sm flex items-center justify-center gap-2"
                    >
                      <ArrowRight className="w-4 h-4 rotate-180" />
                      New Scan
                    </button>
                    <button 
                      onClick={downloadReport}
                      disabled={isDownloading}
                      className="py-4 px-6 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-2xl font-bold font-bold transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                    >
                      {isDownloading ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                      Save Report
                    </button>
                </div>
              </div>

              {/* Core Analysis Cards */}
              <div className="w-full md:w-7/12 space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Skin Analysis */}
                  <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-xl">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-400 border border-rose-500/20">
                        <Activity className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-white tracking-tight">Skin Assessment</h3>
                    </div>
                    <ul className="space-y-4">
                      {result.skin_issues.length > 0 ? (
                        result.skin_issues.map((issue, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-zinc-300 group">
                            <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0 group-hover:scale-150 transition-transform" />
                            <span className="text-sm font-medium leading-relaxed">{issue}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-zinc-400 italic text-sm">Optimal skin health detected.</li>
                      )}
                    </ul>
                  </div>

                  {/* Hair Analysis */}
                  <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-xl">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-400 border border-amber-500/20">
                        <Scissors className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-white tracking-tight">Hair & Scalp</h3>
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed font-medium">
                      {result.hair_condition}
                    </p>
                  </div>
                </div>

                {/* Hairstyles */}
                <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-xl">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white tracking-tight">Recommended Styles</h3>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {result.suggestions.hairstyles.map((style, idx) => (
                      <span key={idx} className="px-5 py-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-2xl text-xs font-bold tracking-wide transition-all hover:bg-indigo-500/20 cursor-default">
                        {style}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Routines */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Daily Protocol */}
              <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-xl flex flex-col">
                <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <Sun className="w-5 h-5 text-amber-400" />
                  </div>
                  Daily Protocol
                </h3>
                
                <div className="space-y-8 flex-1">
                  <div>
                    <div className="text-[10px] font-black text-amber-500 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                       A.M. Routine
                       <div className="h-px bg-amber-500/20 flex-1"></div>
                    </div>
                    <ul className="space-y-3">
                      {result.suggestions.daily_routine.morning.map((step, idx) => (
                        <li key={idx} className="text-xs text-zinc-400 flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                          <span className="text-amber-500 font-bold">{idx + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <div className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
                       P.M. Routine
                       <div className="h-px bg-indigo-500/20 flex-1"></div>
                    </div>
                    <ul className="space-y-3">
                      {result.suggestions.daily_routine.night.map((step, idx) => (
                        <li key={idx} className="text-xs text-zinc-400 flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                          <span className="text-indigo-400 font-bold">{idx + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Expert Strategies */}
              <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-xl">
                <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-cyan-400" />
                  </div>
                  Expert Solutions
                </h3>
                <div className="space-y-4">
                  {result.suggestions.specific_solutions.map((solution, idx) => (
                    <div key={idx} className="relative group p-5 bg-gradient-to-br from-white/5 to-transparent rounded-[1.5rem] border border-white/5 hover:border-cyan-500/30 transition-all">
                       <p className="text-xs italic text-cyan-400 mb-2">Issue Focus #{idx + 1}</p>
                       <p className="text-sm text-zinc-300 font-medium leading-relaxed">{solution}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Curator */}
                <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-xl">
                    <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-emerald-400" />
                    </div>
                    Product Curator
                    </h3>
                    <div className="space-y-3">
                    {result.suggestions.product_recommendations.map((product, idx) => (
                        <div key={idx} className="group flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                                {idx + 1}
                            </div>
                            <span className="text-xs font-bold text-zinc-300 tracking-wide uppercase leading-tight">{product}</span>
                        </div>
                    ))}
                    <div className="mt-8 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                        <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest text-center">Curated for Indian Market</p>
                    </div>
                    </div>
                </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="space-y-8"
          >
            {/* History Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {history.length > 0 ? (
                    history.map((scan, idx) => (
                        <div key={idx} className="bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden hover:border-emerald-500/50 transition-all group shadow-xl">
                            <div className="h-48 relative overflow-hidden">
                                <img src={scan.image} alt="Past Scan" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                                <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-bold text-white uppercase tracking-widest">
                                    {scan.createdAt ? new Date(scan.createdAt).toLocaleDateString() : 'N/A'}
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest">{scan.face_shape} Shape</div>
                                    <TrendingUp className="w-4 h-4 text-zinc-600" />
                                </div>
                                <div className="flex flex-wrap gap-1.5 mb-4">
                                    {scan.skin_issues.slice(0, 2).map((issue, i) => (
                                        <span key={i} className="px-2 py-1 bg-white/5 text-[10px] text-zinc-400 rounded-md border border-white/5">{issue}</span>
                                    ))}
                                </div>
                                <button className="w-full py-2.5 bg-white/5 hover:bg-emerald-500 hover:text-zinc-950 rounded-xl text-xs font-bold transition-all border border-white/5">
                                    View Full History
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5 text-zinc-600">
                             <HistoryIcon className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No past scans found</h3>
                        <p className="text-zinc-500 text-sm max-w-sm mx-auto leading-relaxed">Complete your first analysis to start tracking your progress and improvements over time.</p>
                    </div>
                )}
            </div>
            
            {/* Analytics Teaser */}
            <div className="bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-transparent border border-white/5 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-10">
                <div className="p-6 bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 shrink-0">
                    <TrendingUp className="w-12 h-12 text-emerald-400" />
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h3 className="text-2xl font-bold text-white mb-2">Smart Progress Tracking</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed max-w-2xl">
                        Our advanced algorithms compare your current scan with historical data to track skin clarity, hair density trends, and the effectiveness of your recommended routines.
                    </p>
                </div>
                <div className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest text-zinc-500 whitespace-nowrap">
                    Coming Soon: AI Trend Graph
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
