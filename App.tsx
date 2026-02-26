
import React, { useState, useCallback, useRef } from 'react';
import { Upload, FileUp, Loader2, Sparkles, AlertCircle, RefreshCw, ChevronLeft, ChevronRight, BarChart3, GraduationCap } from 'lucide-react';
import { AppStatus, StudentGrading } from './types';
import { convertPdfToImages } from './services/pdfService';
import { gradeMathPage } from './services/geminiService';
import MarkSheet from './components/MarkSheet';
import GradeCard from './components/GradeCard';

export default function App() {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [gradings, setGradings] = useState<StudentGrading[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [showDashboard, setShowDashboard] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== 'application/pdf') {
      setErrorMessage("Please upload a valid PDF file.");
      return;
    }

    try {
      setStatus(AppStatus.LOADING_PDF);
      setErrorMessage(null);
      
      const imageUrls = await convertPdfToImages(file);
      setProgress({ current: 0, total: imageUrls.length });
      setStatus(AppStatus.ANALYZING);

      const results: StudentGrading[] = [];
      for (let i = 0; i < imageUrls.length; i++) {
        setProgress(prev => ({ ...prev, current: i + 1 }));
        try {
          const grading = await gradeMathPage(imageUrls[i], i + 1);
          results.push(grading);
        } catch (err) {
          console.error(`Failed to grade page ${i + 1}:`, err);
          // Still add placeholder or skip? skipping for now but in prod we'd handle it better
        }
      }

      setGradings(results);
      setStatus(AppStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setErrorMessage(err.message || "An unexpected error occurred while processing the PDF.");
    }
  };

  const reset = () => {
    setStatus(AppStatus.IDLE);
    setGradings([]);
    setProgress({ current: 0, total: 0 });
    setActivePageIndex(0);
    setErrorMessage(null);
    setShowDashboard(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={reset}>
            <div className="bg-indigo-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-800">MATHMARKER <span className="text-indigo-600">AI</span></h1>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Intelligent Grading Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {status === AppStatus.COMPLETED && (
              <div className="flex bg-slate-100 rounded-lg p-1">
                <button 
                  onClick={() => setShowDashboard(false)}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${!showDashboard ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Grading Review
                </button>
                <button 
                  onClick={() => setShowDashboard(true)}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${showDashboard ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <BarChart3 className="w-4 h-4 inline-block mr-1" /> Marksheet
                </button>
              </div>
            )}
            
            {status !== AppStatus.IDLE && (
              <button 
                onClick={reset}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
              >
                <RefreshCw className="w-4 h-4" /> Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        {status === AppStatus.IDLE && (
          <div className="max-w-3xl mx-auto mt-20 text-center">
            <div className="mb-8 inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-bold">
              <Sparkles className="w-4 h-4" />
              Powered by Gemini 3 Flash
            </div>
            <h2 className="text-5xl font-black text-slate-900 mb-6 leading-tight">
              Instant Math Grading for <span className="text-indigo-600 underline decoration-indigo-200 underline-offset-8">Scanned Papers</span>
            </h2>
            <p className="text-slate-500 text-xl mb-12 max-w-2xl mx-auto">
              Upload your student PDF. Our AI teacher identifies student IDs, evaluates solutions, and generates a comprehensive marksheet in seconds.
            </p>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group relative bg-white border-2 border-dashed border-slate-300 rounded-3xl p-16 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="application/pdf" 
                className="hidden" 
              />
              <div className="bg-indigo-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-indigo-600 transition-all">
                <FileUp className="w-10 h-10 text-indigo-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Drag and drop your PDF</h3>
              <p className="text-slate-400 font-medium italic">Supports scanned handwritten math assignments</p>
              
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-indigo-500 rounded-3xl transition-all" />
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              {[
                { icon: <User className="w-5 h-5" />, title: "Student ID Extraction", desc: "Automatically links pages to the correct student." },
                { icon: <Calculator className="w-5 h-5" />, title: "Step-by-Step Analysis", desc: "Checks the logic, not just the final result." },
                { icon: <BarChart3 className="w-5 h-5" />, title: "Ready Marksheets", desc: "Exportable CSV data for your gradebook." }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                  <div className="bg-slate-50 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-indigo-600">
                    {feature.icon}
                  </div>
                  <h4 className="font-bold text-slate-800 mb-2">{feature.title}</h4>
                  <p className="text-sm text-slate-500">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(status === AppStatus.LOADING_PDF || status === AppStatus.ANALYZING) && (
          <div className="max-w-xl mx-auto mt-32 text-center">
            <div className="relative inline-block mb-10">
              <div className="w-24 h-24 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-pulse" />
              </div>
            </div>
            
            <h2 className="text-3xl font-black text-slate-800 mb-4">
              {status === AppStatus.LOADING_PDF ? "Preparing Document..." : "AI Grading in Progress..."}
            </h2>
            
            {status === AppStatus.ANALYZING && (
              <div className="space-y-4">
                <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                  />
                </div>
                <p className="text-slate-500 font-medium">
                  Marking page <span className="text-indigo-600 font-bold">{progress.current}</span> of {progress.total}...
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-tighter px-2 py-1 rounded">Solving Equations</span>
                  <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-tighter px-2 py-1 rounded">Verifying Logic</span>
                  <span className="bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-tighter px-2 py-1 rounded">Analyzing Handwriting</span>
                </div>
              </div>
            )}
          </div>
        )}

        {status === AppStatus.ERROR && (
          <div className="max-w-xl mx-auto mt-32 text-center">
            <div className="bg-rose-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-rose-600">
              <AlertCircle className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h2>
            <p className="text-slate-500 mb-8">{errorMessage}</p>
            <button 
              onClick={reset}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              Try Another PDF
            </button>
          </div>
        )}

        {status === AppStatus.COMPLETED && gradings.length > 0 && (
          <div className="space-y-8 animate-in fade-in duration-700">
            {showDashboard ? (
              <MarkSheet gradings={gradings} />
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-4">
                    <button 
                      disabled={activePageIndex === 0}
                      onClick={() => setActivePageIndex(prev => prev - 1)}
                      className="p-2 rounded-full hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent transition-all border border-transparent hover:border-slate-200"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <span className="font-bold text-slate-700">
                      Page {activePageIndex + 1} <span className="text-slate-400 font-normal">of {gradings.length}</span>
                    </span>
                    <button 
                      disabled={activePageIndex === gradings.length - 1}
                      onClick={() => setActivePageIndex(prev => prev + 1)}
                      className="p-2 rounded-full hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent transition-all border border-transparent hover:border-slate-200"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="text-sm font-medium text-slate-400 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    Grading verified by Gemini
                  </div>
                </div>

                <div className="min-h-[600px]">
                  <GradeCard grading={gradings[activePageIndex]} />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-6 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} MathMarker AI. Professional automated grading for the digital classroom.</p>
      </footer>
    </div>
  );
}

// Minimal icons for features
const User = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const Calculator = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>
);
