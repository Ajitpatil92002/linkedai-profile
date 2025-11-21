import React, { useState } from 'react';
import { AIResponse, UserProfile } from '../types';
import { CopyIcon, CheckIcon, SparklesIcon } from './Icons';

interface ProfilePreviewProps {
  originalData: UserProfile;
  optimizedData: AIResponse;
}

export const ProfilePreview: React.FC<ProfilePreviewProps> = ({ originalData, optimizedData }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const CopyButton = ({ text, section }: { text: string, section: string }) => (
    <button
      onClick={() => copyToClipboard(text, section)}
      className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white text-slate-400 hover:text-blue-600 shadow-sm border border-slate-200 transition backdrop-blur-sm"
      title="Copy to clipboard"
    >
      {copiedSection === section ? <CheckIcon className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Analysis Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-blue-600 rounded-xl p-1 shadow-lg text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-5 border border-white/20">
           <div className="flex items-start gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                 <SparklesIcon className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                  <h4 className="text-sm font-bold text-white/90 uppercase tracking-wider mb-1">Coach's Insight</h4>
                  <p className="text-white/90 text-sm leading-relaxed font-medium">{optimizedData.analysis}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Preview Container - Mocking LinkedIn */}
      <div className="border border-slate-300 bg-[#f3f2ef] rounded-xl overflow-hidden shadow-sm">
        
        {/* Header Section */}
        <div className="bg-white mb-2 pb-4 relative shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
           {/* Banner */}
           <div className="h-40 bg-gradient-to-r from-slate-400 to-slate-500 relative overflow-hidden">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
           </div>
           
           <div className="px-6">
             <div className="relative -mt-[72px] mb-3">
               <div className="w-36 h-36 rounded-full bg-white p-1 shadow-none inline-block">
                  <div className="w-full h-full rounded-full bg-slate-200 flex items-center justify-center text-slate-400 text-4xl font-bold border border-slate-100">
                      {originalData.fullName.charAt(0)}
                  </div>
               </div>
             </div>

             <div className="flex justify-between items-start">
                <div className="w-full">
                    <h1 className="text-2xl font-semibold text-slate-900 leading-tight">{originalData.fullName}</h1>
                    
                    <div className="mt-1 relative group rounded-lg border border-transparent hover:border-blue-300 hover:bg-blue-50/30 transition p-2 -ml-2">
                        <p className="text-slate-900 text-base leading-snug pr-10">
                            {optimizedData.headline}
                        </p>
                        <CopyButton text={optimizedData.headline} section="headline" />
                    </div>

                    <div className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                        <span>{originalData.currentRole ? `${originalData.currentRole} • ` : ''}</span>
                        <span className="text-blue-600 font-semibold hover:underline cursor-pointer">Contact info</span>
                    </div>
                    
                    <div className="mt-4 flex flex-wrap gap-2">
                        <button className="bg-[#0a66c2] text-white px-4 py-1.5 rounded-full font-semibold text-sm hover:bg-[#004182] transition shadow-sm">Open to</button>
                        <button className="border border-[#0a66c2] text-[#0a66c2] px-4 py-1.5 rounded-full font-semibold text-sm hover:bg-blue-50 hover:shadow-[inset_0_0_0_1px_#0a66c2] transition">Add profile section</button>
                        <button className="border border-slate-500 text-slate-600 px-4 py-1.5 rounded-full font-semibold text-sm hover:bg-slate-100 hover:shadow-[inset_0_0_0_1px_#525252] transition">More</button>
                    </div>
                </div>
             </div>
           </div>
        </div>

        {/* About Section */}
        <div className="bg-white mb-2 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
          <h3 className="text-xl font-semibold text-slate-900 mb-3">About</h3>
          <div className="relative bg-slate-50 p-4 rounded-lg border border-slate-100 group hover:border-blue-300 transition">
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed pr-8">
                 {optimizedData.about}
              </p>
              <CopyButton text={optimizedData.about} section="about" />
          </div>
        </div>

        {/* Experience Section */}
        <div className="bg-white mb-2 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
          <h3 className="text-xl font-semibold text-slate-900 mb-4">Experience</h3>
          <div className="space-y-6">
            {optimizedData.experiences.map((exp, idx) => (
              <div key={idx} className="flex gap-4 border-b border-slate-100 last:border-0 pb-6 last:pb-0">
                <div className="w-12 h-12 bg-white border border-slate-200 shadow-sm flex-shrink-0 flex items-center justify-center rounded-sm">
                    <span className="text-slate-500 font-bold text-lg">{exp.company.charAt(0)}</span>
                </div>
                <div className="flex-1 group">
                  <h4 className="font-semibold text-slate-900 text-base">{exp.role}</h4>
                  <p className="text-sm text-slate-900">{exp.company}</p>
                  <p className="text-sm text-slate-500 mb-3">{exp.duration}</p>
                  
                  <div className="relative bg-slate-50 p-4 rounded-lg border border-slate-100 group-hover:border-blue-300 transition">
                      <div className="text-sm text-slate-800 leading-relaxed pl-4 markdown-bullets pr-8 whitespace-pre-line">
                        {exp.optimizedDescription}
                      </div>
                      <CopyButton text={exp.optimizedDescription} section={`exp-${idx}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Section */}
        <div className="bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
          <h3 className="text-xl font-semibold text-slate-900 mb-4">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {optimizedData.suggestedSkills.map((skill, idx) => (
              <div key={idx} className="px-4 py-2 bg-white border border-slate-400 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-600 hover:shadow-sm transition cursor-default">
                {skill}
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
               <button 
                 onClick={() => copyToClipboard(optimizedData.suggestedSkills.join(', '), 'skills')}
                 className="text-base text-slate-600 font-semibold hover:bg-slate-100 px-4 py-1 rounded-md transition"
              >
                 {copiedSection === 'skills' ? 'Copied!' : `Show all ${optimizedData.suggestedSkills.length} skills`}
               </button>
          </div>
        </div>
      </div>
    </div>
  );
};