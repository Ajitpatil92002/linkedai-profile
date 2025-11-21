import React, { useState } from 'react';
import { Experience, Education, UserProfile } from '../types';
import { PlusIcon, TrashIcon, ChevronDownIcon, ChevronUpIcon, XMarkIcon, AcademicCapIcon, BriefcaseIcon, TargetIcon, UserIcon, CalendarIcon, BuildingOfficeIcon, HashtagIcon } from './Icons';

interface FormSectionProps {
  formData: UserProfile;
  setFormData: React.Dispatch<React.SetStateAction<UserProfile>>;
}

// --- Reusable Components ---

const StyledInput = ({ label, value, onChange, placeholder, icon: Icon, className }: any) => (
  <div className={className}>
    {label && <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 ml-1">{label}</label>}
    <div className="relative group">
      {Icon && (
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors duration-200 pointer-events-none">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full ${Icon ? 'pl-11' : 'px-4'} py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all duration-200 text-slate-800 placeholder-slate-400 font-medium shadow-sm hover:border-slate-300`}
      />
    </div>
  </div>
);

const StyledTextArea = ({ label, value, onChange, placeholder, height = "h-32", helpText }: any) => (
  <div>
    <div className="flex justify-between items-end mb-1.5 ml-1">
       {label && <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</label>}
    </div>
    <div className="relative group">
        <textarea
            className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all duration-200 text-slate-800 placeholder-slate-400 font-medium shadow-sm hover:border-slate-300 resize-none leading-relaxed ${height}`}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
        />
    </div>
    {helpText && <p className="text-xs text-slate-400 mt-1.5 ml-1">{helpText}</p>}
  </div>
);

export const FormSection: React.FC<FormSectionProps> = ({ formData, setFormData }) => {
  const [expandedExp, setExpandedExp] = useState<string | null>(formData.experiences[0]?.id || null);
  const [expandedEdu, setExpandedEdu] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState('');

  const handleChange = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // --- Experience Handlers ---
  const handleExperienceChange = (id: string, field: keyof Experience, value: string) => {
    setFormData(prev => ({
      ...prev,
      experiences: prev.experiences.map(exp => exp.id === id ? { ...exp, [field]: value } : exp)
    }));
  };

  const addExperience = () => {
    const newId = Date.now().toString();
    const newExp: Experience = {
      id: newId,
      company: '',
      role: '',
      duration: '',
      description: ''
    };
    setFormData(prev => ({ ...prev, experiences: [newExp, ...prev.experiences] }));
    setExpandedExp(newId);
  };

  const removeExperience = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData(prev => ({
      ...prev,
      experiences: prev.experiences.filter(exp => exp.id !== id)
    }));
    if (expandedExp === id) setExpandedExp(null);
  };

  // --- Education Handlers ---
  const handleEducationChange = (id: string, field: keyof Education, value: string) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu)
    }));
  };

  const addEducation = () => {
    const newId = Date.now().toString();
    const newEdu: Education = {
      id: newId,
      school: '',
      degree: '',
      fieldOfStudy: '',
      year: ''
    };
    setFormData(prev => ({ ...prev, education: [newEdu, ...prev.education] }));
    setExpandedEdu(newId);
  };

  const removeEducation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
    if (expandedEdu === id) setExpandedEdu(null);
  };

  // --- Skills Handlers ---
  const handleSkillKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = skillInput.trim();
      if (trimmed && !formData.skills.includes(trimmed)) {
        setFormData(prev => ({ ...prev, skills: [...prev.skills, trimmed] }));
        setSkillInput('');
      }
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));
  };

  return (
    <div className="space-y-6">
      {/* Target & Basics */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
             <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center ring-4 ring-blue-50/50">
                <UserIcon className="w-5 h-5 text-blue-600" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-slate-800">Professional Basics</h3>
                <p className="text-sm text-slate-500">Who are you and what do you do?</p>
             </div>
        </div>
        
        <div className="grid grid-cols-1 gap-5">
          <StyledInput
            label="Full Name"
            value={formData.fullName}
            onChange={(e: any) => handleChange('fullName', e.target.value)}
            placeholder="e.g. Jane Doe"
            icon={UserIcon}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <StyledInput
                label="Current Role"
                value={formData.currentRole}
                onChange={(e: any) => handleChange('currentRole', e.target.value)}
                placeholder="e.g. Sales Manager"
                icon={BriefcaseIcon}
             />
             <StyledInput
                label="Target Role (Optional)"
                value={formData.targetRole || ''}
                onChange={(e: any) => handleChange('targetRole', e.target.value)}
                placeholder="e.g. Product Manager"
                icon={TargetIcon}
             />
          </div>
        </div>
      </div>

      {/* Core Content */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
             <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center ring-4 ring-indigo-50/50">
                <TargetIcon className="w-5 h-5 text-indigo-600" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-slate-800">Narrative</h3>
                <p className="text-sm text-slate-500">Your story and headline draft.</p>
             </div>
        </div>
        <div className="space-y-6">
          <StyledInput
              label="Current Headline"
              value={formData.rawHeadline}
              onChange={(e: any) => handleChange('rawHeadline', e.target.value)}
              placeholder="e.g. Helping companies grow..."
              icon={HashtagIcon}
          />
          <StyledTextArea
              label="About / Summary Draft"
              value={formData.rawAbout}
              onChange={(e: any) => handleChange('rawAbout', e.target.value)}
              placeholder="I am a passionate developer with 5 years of experience..."
              helpText="Paste your current bio or list your key achievements. We'll rewrite this into a compelling story."
          />
        </div>
      </div>

      {/* Experience Accordion */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center ring-4 ring-blue-50/50">
                 <BriefcaseIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                 <h3 className="text-lg font-bold text-slate-800">Experience</h3>
                 <p className="text-sm text-slate-500">Your career history.</p>
              </div>
          </div>
          <button
            onClick={addExperience}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition border border-blue-100"
          >
            <PlusIcon className="w-3 h-3" /> Add Position
          </button>
        </div>

        <div className="space-y-4">
          {formData.experiences.map((exp) => (
            <div key={exp.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-all shadow-sm hover:border-blue-200 group/item">
               {/* Header */}
               <div 
                 className={`px-5 py-4 flex justify-between items-center cursor-pointer transition-colors ${expandedExp === exp.id ? 'bg-slate-50/80 border-b border-slate-100' : 'hover:bg-slate-50/50'}`}
                 onClick={() => setExpandedExp(expandedExp === exp.id ? null : exp.id)}
               >
                  <div className="flex items-center gap-4 overflow-hidden">
                      <div className={`w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center text-base font-bold border shadow-sm transition-colors ${exp.company ? 'bg-white text-blue-600 border-slate-100' : 'bg-slate-100 text-slate-400 border-transparent'}`}>
                          {exp.company ? exp.company.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div className="min-w-0 flex flex-col gap-0.5">
                          <div className={`font-semibold text-sm truncate ${exp.role ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                             {exp.role || 'No Role Title'}
                          </div>
                          <div className={`text-xs truncate ${exp.company ? 'text-slate-500' : 'text-slate-400 italic'}`}>
                             {exp.company || 'No Company Name'}
                          </div>
                      </div>
                  </div>
                  <div className="flex items-center gap-1 pl-2">
                      {expandedExp === exp.id ? <ChevronUpIcon className="w-5 h-5 text-slate-400" /> : <ChevronDownIcon className="w-5 h-5 text-slate-400 group-hover/item:text-blue-500 transition-colors" />}
                  </div>
               </div>

               {/* Body */}
               {expandedExp === exp.id && (
                 <div className="p-5 bg-white animate-in slide-in-from-top-1 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <StyledInput
                            label="Company"
                            value={exp.company}
                            onChange={(e: any) => handleExperienceChange(exp.id, 'company', e.target.value)}
                            icon={BuildingOfficeIcon}
                        />
                        <StyledInput
                            label="Role Title"
                            value={exp.role}
                            onChange={(e: any) => handleExperienceChange(exp.id, 'role', e.target.value)}
                            icon={BriefcaseIcon}
                        />
                        <div className="md:col-span-2">
                            <StyledInput
                                label="Duration"
                                value={exp.duration}
                                onChange={(e: any) => handleExperienceChange(exp.id, 'duration', e.target.value)}
                                placeholder="e.g. Jan 2020 - Present"
                                icon={CalendarIcon}
                            />
                        </div>
                    </div>
                    <div className="relative">
                        <StyledTextArea
                             label="Raw Responsibilities"
                             value={exp.description}
                             onChange={(e: any) => handleExperienceChange(exp.id, 'description', e.target.value)}
                             placeholder="- Managed a team of 5..."
                             helpText="Paste your bullet points or rough notes here. The AI will optimize them into STAR-formatted achievements."
                        />
                        <div className="flex justify-end mt-3">
                            <button
                                onClick={(e) => removeExperience(exp.id, e)}
                                className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-red-50 transition"
                            >
                                <TrashIcon className="w-3.5 h-3.5" /> Remove Position
                            </button>
                        </div>
                    </div>
                 </div>
               )}
            </div>
          ))}
        </div>
      </div>

      {/* Education Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center ring-4 ring-blue-50/50">
                <AcademicCapIcon className="w-5 h-5 text-blue-600" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-slate-800">Education</h3>
                <p className="text-sm text-slate-500">Schools and degrees.</p>
             </div>
          </div>
          <button
            onClick={addEducation}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition border border-blue-100"
          >
            <PlusIcon className="w-3 h-3" /> Add School
          </button>
        </div>

        <div className="space-y-4">
            {formData.education.length === 0 && (
                <div className="text-center py-8 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                    <p className="text-sm text-slate-400 font-medium">No education details added yet.</p>
                </div>
            )}
            {formData.education.map((edu) => (
                <div key={edu.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-all shadow-sm hover:border-blue-200 group/item">
                    <div 
                        className={`px-5 py-4 flex justify-between items-center cursor-pointer transition-colors ${expandedEdu === edu.id ? 'bg-slate-50/80 border-b border-slate-100' : 'hover:bg-slate-50/50'}`}
                        onClick={() => setExpandedEdu(expandedEdu === edu.id ? null : edu.id)}
                    >
                        <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-sm">
                                 <AcademicCapIcon className="w-5 h-5" />
                             </div>
                             <div className="flex flex-col gap-0.5">
                                <div className={`font-semibold text-sm ${edu.school ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                                    {edu.school || 'School Name'}
                                </div>
                                <div className={`text-xs ${edu.degree ? 'text-slate-500' : 'text-slate-400 italic'}`}>
                                    {edu.degree || 'Degree'}
                                </div>
                             </div>
                        </div>
                        <div className="flex items-center gap-1">
                            {expandedEdu === edu.id ? <ChevronUpIcon className="w-5 h-5 text-slate-400" /> : <ChevronDownIcon className="w-5 h-5 text-slate-400 group-hover/item:text-blue-500 transition-colors" />}
                        </div>
                    </div>
                    
                    {expandedEdu === edu.id && (
                         <div className="p-5 bg-white animate-in slide-in-from-top-1 duration-200">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <StyledInput
                                    label="School"
                                    value={edu.school}
                                    onChange={(e: any) => handleEducationChange(edu.id, 'school', e.target.value)}
                                />
                                <StyledInput
                                    label="Degree"
                                    value={edu.degree}
                                    onChange={(e: any) => handleEducationChange(edu.id, 'degree', e.target.value)}
                                />
                                <StyledInput
                                    label="Field of Study"
                                    value={edu.fieldOfStudy}
                                    onChange={(e: any) => handleEducationChange(edu.id, 'fieldOfStudy', e.target.value)}
                                />
                                <StyledInput
                                    label="Year"
                                    value={edu.year}
                                    onChange={(e: any) => handleEducationChange(edu.id, 'year', e.target.value)}
                                    icon={CalendarIcon}
                                />
                             </div>
                             <div className="mt-4 flex justify-end">
                                <button
                                    onClick={(e) => removeEducation(edu.id, e)}
                                    className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-red-50 transition"
                                >
                                    <TrashIcon className="w-3.5 h-3.5" /> Remove School
                                </button>
                             </div>
                         </div>
                    )}
                </div>
            ))}
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-1.5">Skills</h3>
        <p className="text-sm text-slate-500 mb-4">Add skills to help the AI tailor your profile keywords.</p>
        
        <div className="p-2 border border-slate-200 rounded-xl bg-slate-50 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-500 transition-all duration-200 flex flex-wrap gap-2 min-h-[3.5rem] items-center shadow-sm">
            {formData.skills.map((skill, index) => (
                <span key={index} className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-semibold bg-white border border-slate-200 text-slate-700 shadow-sm animate-in fade-in zoom-in duration-200">
                    {skill}
                    <button 
                       onClick={() => removeSkill(skill)}
                       className="ml-1.5 text-slate-400 hover:text-red-500 focus:outline-none transition-colors"
                    >
                        <XMarkIcon className="w-3.5 h-3.5" />
                    </button>
                </span>
            ))}
            <input
                type="text"
                className="flex-1 bg-transparent outline-none text-sm min-w-[140px] py-1.5 px-2 text-slate-700 placeholder-slate-400 font-medium"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder={formData.skills.length === 0 ? "Type skill & press Enter..." : ""}
            />
        </div>
      </div>
    </div>
  );
};