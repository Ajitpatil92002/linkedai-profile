import React, { useState, useCallback, useRef } from 'react';
import { UserProfile, AIResponse, AppState, Experience, Education } from './types';
import { FormSection } from './components/FormSection';
import { ProfilePreview } from './components/ProfilePreview';
import { SparklesIcon, BriefcaseIcon, CloudArrowUpIcon, DocumentTextIcon, ArrowPathIcon, MagicWandIcon } from './components/Icons';
import { optimizeProfile, extractProfileFromResume } from './services/geminiService';

const INITIAL_EXPERIENCE: Experience = {
  id: '1',
  company: '',
  role: '',
  duration: '',
  description: ''
};

const INITIAL_STATE: UserProfile = {
  fullName: '',
  currentRole: '',
  targetRole: '', 
  rawHeadline: '',
  rawAbout: '',
  experiences: [INITIAL_EXPERIENCE],
  education: [], 
  skills: [],
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.EDITING);
  const [formData, setFormData] = useState<UserProfile>(INITIAL_STATE);
  const [optimizedData, setOptimizedData] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = useCallback(async () => {
    if (!process.env.API_KEY) {
       setError("API Key not found. Please set REACT_APP_API_KEY or similar in your environment.");
       return;
    }
    
    if (!formData.fullName || !formData.rawAbout) {
        setError("Please fill in at least your Name and a draft About section.");
        return;
    }

    setAppState(AppState.GENERATING);
    setError(null);

    try {
      const result = await optimizeProfile(formData);
      setOptimizedData(result);
      setAppState(AppState.REVIEW);
    } catch (err) {
      setError("Failed to generate profile. Please try again later.");
      setAppState(AppState.EDITING);
    }
  }, [formData]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError("Please upload a valid PDF file.");
      return;
    }

    setIsParsing(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const base64String = (e.target?.result as string).split(',')[1];
        const extractedProfile = await extractProfileFromResume(base64String);
        
        // Merge and format extracted data
        setFormData(prev => ({
          ...prev,
          fullName: extractedProfile.fullName || prev.fullName,
          currentRole: extractedProfile.currentRole || prev.currentRole,
          rawHeadline: extractedProfile.rawHeadline || prev.rawHeadline,
          rawAbout: extractedProfile.rawAbout || prev.rawAbout,
          skills: extractedProfile.skills || prev.skills,
          experiences: (extractedProfile.experiences || []).map((exp: any, index: number) => ({
             id: Date.now().toString() + index,
             company: exp.company || '',
             role: exp.role || '',
             duration: exp.duration || '',
             description: exp.description || '',
          })),
          education: (extractedProfile.education || []).map((edu: any, index: number) => ({
             id: Date.now().toString() + index + 100, // offset to avoid collision (unlikely but safe)
             school: edu.school || '',
             degree: edu.degree || '',
             fieldOfStudy: edu.fieldOfStudy || '',
             year: edu.year || '',
          }))
        }));

      } catch (err) {
        setError("Failed to extract data from resume. Please try entering details manually.");
      } finally {
        setIsParsing(false);
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    if (window.confirm("Are you sure you want to clear all data?")) {
        setFormData(INITIAL_STATE);
        setOptimizedData(null);
        setAppState(AppState.EDITING);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#0a66c2] p-1.5 rounded-md text-white shadow-sm">
              <BriefcaseIcon className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-800">Linked<span className="text-[#0a66c2]">AI</span></span>
          </div>
          
          <div className="flex items-center gap-3">
             {appState === AppState.REVIEW ? (
                 <button 
                   onClick={() => setAppState(AppState.EDITING)}
                   className="text-slate-600 hover:text-slate-900 text-sm font-semibold px-4 py-2 rounded-full hover:bg-slate-100 transition"
                 >
                    Back to Editor
                 </button>
             ) : (
                <button 
                    onClick={resetForm}
                    className="text-slate-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition"
                    title="Reset Form"
                >
                    <ArrowPathIcon className="w-5 h-5" />
                </button>
             )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-start gap-3 animate-in slide-in-from-top-2 shadow-sm">
                    <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <div>
                        <p className="font-semibold">Something went wrong</p>
                        <p className="text-sm opacity-90">{error}</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* LEFT COLUMN: EDITOR */}
                <div className={`lg:col-span-5 flex flex-col gap-6 ${appState === AppState.REVIEW ? 'hidden lg:flex' : 'flex'}`}>
                    
                    {/* Smart Import Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-dashed border-slate-300 p-6 flex flex-col items-center text-center relative overflow-hidden group hover:border-[#0a66c2] hover:bg-blue-50/30 transition-colors cursor-pointer" onClick={triggerFileUpload}>
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf" className="hidden" />
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            {isParsing ? (
                                <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                <DocumentTextIcon className="w-6 h-6" />
                            )}
                        </div>
                        <h3 className="text-slate-900 font-semibold">Smart Import</h3>
                        <p className="text-sm text-slate-500 mt-1 mb-3 max-w-xs mx-auto">Drop your PDF resume here to auto-fill your profile instantly.</p>
                        <button 
                            disabled={isParsing}
                            className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:underline disabled:opacity-50 disabled:no-underline"
                        >
                            {isParsing ? 'Analyzing PDF...' : (
                                <>
                                    <CloudArrowUpIcon className="w-4 h-4" /> Browse Files
                                </>
                            )}
                        </button>
                    </div>

                    {/* Form Container */}
                    <div className="flex flex-col gap-6">
                        <FormSection formData={formData} setFormData={setFormData} />
                    </div>

                    {/* Sticky Action Bar (Mobile & Desktop) */}
                    <div className="sticky bottom-6 z-40">
                        <div className="bg-white/80 backdrop-blur-md border border-slate-200 p-2 rounded-2xl shadow-lg flex justify-between items-center pl-6 pr-2 gap-4">
                            <div className="text-sm font-medium text-slate-600 hidden sm:block">
                                {formData.experiences.length} positions • {formData.skills.length} skills
                            </div>
                            <button
                                onClick={handleGenerate}
                                disabled={appState === AppState.GENERATING || isParsing}
                                className={`flex-1 sm:flex-none sm:w-auto flex justify-center items-center gap-2 py-3 px-6 rounded-xl text-white font-bold text-sm transition-all shadow-md ${
                                    appState === AppState.GENERATING || isParsing
                                    ? 'bg-slate-400 cursor-not-allowed' 
                                    : 'bg-[#0a66c2] hover:bg-[#004182] hover:scale-[1.02] hover:shadow-lg'
                                }`}
                            >
                                {appState === AppState.GENERATING ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Optimizing...
                                    </>
                                ) : (
                                    <>
                                        <MagicWandIcon className="w-5 h-5" />
                                        Generate Profile
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: PREVIEW */}
                <div className={`lg:col-span-7 ${appState === AppState.EDITING ? 'hidden lg:block' : 'block'}`}>
                    <div className="lg:sticky lg:top-24 transition-all duration-500">
                        {optimizedData ? (
                            <ProfilePreview originalData={formData} optimizedData={optimizedData} />
                        ) : (
                            <div className="min-h-[600px] flex flex-col items-center justify-center text-center p-10 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
                                 <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
                                    <SparklesIcon className="w-10 h-10 text-blue-400/70" />
                                 </div>
                                 <h3 className="text-2xl font-bold text-slate-800 mb-3">Your Professional Transformation</h3>
                                 <p className="text-slate-500 max-w-md leading-relaxed mb-8">
                                     Enter your raw details on the left or import your resume. Our AI will architect a high-performance profile designed to pass ATS and impress recruiters.
                                 </p>
                                 
                                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
                                    {[
                                        { title: 'Keyword Optimized', desc: 'Rank higher in search' },
                                        { title: 'STAR Method', desc: 'Results-driven bullets' },
                                        { title: 'Recruiter Ready', desc: 'Polished narrative' }
                                    ].map((item, i) => (
                                        <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-left">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full mb-3"></div>
                                            <div className="font-bold text-slate-800 text-sm mb-1">{item.title}</div>
                                            <div className="text-xs text-slate-500">{item.desc}</div>
                                        </div>
                                    ))}
                                 </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
      </main>
    </div>
  );
};

export default App;