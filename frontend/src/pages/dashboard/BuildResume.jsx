import { useState, useRef } from 'react';
import { Plus, Trash2, Download, Save, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { createManualResume } from '../../api/resumeApi';

const BuildResume = () => {
    const [step, setStep] = useState(1);
    const [selectedTemplate, setSelectedTemplate] = useState(1);
    const [saving, setSaving] = useState(false);
    const resumeRef = useRef();

    // Initial State matching Schema
    const [formData, setFormData] = useState({
        personalInfo: { fullName: '', email: '', phone: '', linkedin: '', github: '' },
        summary: '',
        skills: [''],
        experiences: [{ jobTitle: '', company: '', startDate: '', endDate: '', description: '' }],
        education: [{ degree: '', institution: '', year: '' }],
        projects: [{ title: '', description: '', techStack: [''] }],
        certifications: [{ name: '', year: '', issuer: '' }],
    });
    const [errors, setErrors] = useState({});

    // --- Validation Logic ---
    const validateStep = (currentStep) => {
        const newErrors = {};
        const { personalInfo, experiences, education, skills, projects } = formData;

        if (currentStep === 1) {
            if (!personalInfo.fullName) newErrors.fullName = "Full Name is required";
            if (!personalInfo.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)) newErrors.email = "Valid Email is required";
            if (!personalInfo.phone || !/^\+?[\d\s-]{10,}$/.test(personalInfo.phone)) newErrors.phone = "Valid Phone Number is required";
        }

        if (currentStep === 2) {
            education.forEach((edu, index) => {
                if (!edu.institution) newErrors[`edu_${index}_institution`] = "Institution is required";
                if (!edu.degree) newErrors[`edu_${index}_degree`] = "Degree is required";
                if (!edu.year) newErrors[`edu_${index}_year`] = "Year is required";
            });
        }

        if (currentStep === 3) {
            experiences.forEach((exp, index) => {
                if (!exp.jobTitle) newErrors[`exp_${index}_title`] = "Job Title is required";
                if (!exp.company) newErrors[`exp_${index}_company`] = "Company is required";
                if (!exp.startDate) newErrors[`exp_${index}_start`] = "Start Date is required";
                if (exp.description && exp.description.length < 50) newErrors[`exp_${index}_desc`] = "Description must be at least 50 characters";
            });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(step)) {
            setStep(prev => Math.min(5, prev + 1));
        }
    };

    // --- Form Handlers ---
    const handleChange = (section, field, value, index = null, subField = null) => {
        setFormData(prev => {
            if (section === 'personalInfo') {
                return {
                    ...prev,
                    personalInfo: { ...prev.personalInfo, [field]: value }
                };
            }

            if (section === 'summary') {
                return { ...prev, summary: value };
            }

            if (Array.isArray(prev[section])) {
                const newArray = [...prev[section]];

                if (section === 'skills') {
                    newArray[index] = value;
                } else if (section === 'projects' && subField === 'techStack') {
                    const newProject = { ...newArray[index] };
                    newProject[field] = value.split(',').map(s => s.trim());
                    newArray[index] = newProject;
                } else {
                    // Handle array of objects (experiences, education, projects, certifications)
                    if (typeof newArray[index] === 'object' && newArray[index] !== null) {
                        newArray[index] = { ...newArray[index], [field]: value };
                    } else {
                        // Fallback for primitive arrays if any other than skills existed
                        newArray[index] = value;
                    }
                }

                return { ...prev, [section]: newArray };
            }

            return prev;
        });
    };

    // Generic Array Handlers
    const addItem = (section, initialItem) => {
        setFormData(prev => ({
            ...prev,
            [section]: [...prev[section], initialItem]
        }));
    };

    const removeItem = (section, index) => {
        setFormData(prev => ({
            ...prev,
            [section]: prev[section].filter((_, i) => i !== index)
        }));
    };

    // --- Sub-Components for Steps ---
    const renderPersonalInfo = () => (
        <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-bold text-gray-800">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <input type="text" placeholder="Full Name" className={`p-3 border rounded-lg w-full ${errors.fullName ? 'border-red-500' : ''}`} value={formData.personalInfo.fullName} onChange={e => handleChange('personalInfo', 'fullName', e.target.value)} />
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                </div>
                <div>
                    <input type="email" placeholder="Email" className={`p-3 border rounded-lg w-full ${errors.email ? 'border-red-500' : ''}`} value={formData.personalInfo.email} onChange={e => handleChange('personalInfo', 'email', e.target.value)} />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                    <input type="text" placeholder="Phone" className={`p-3 border rounded-lg w-full ${errors.phone ? 'border-red-500' : ''}`} value={formData.personalInfo.phone} onChange={e => handleChange('personalInfo', 'phone', e.target.value)} />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
                <input type="text" placeholder="LinkedIn URL" className="p-3 border rounded-lg w-full" value={formData.personalInfo.linkedin} onChange={e => handleChange('personalInfo', 'linkedin', e.target.value)} />
                <input type="text" placeholder="GitHub URL" className="p-3 border rounded-lg w-full" value={formData.personalInfo.github} onChange={e => handleChange('personalInfo', 'github', e.target.value)} />
            </div>
            <div className="mt-4">
                <label className="block text-sm font-medium mb-1">Professional Summary</label>
                <textarea rows="4" className="w-full p-3 border rounded-lg" placeholder="Brief summary of your career..." value={formData.summary} onChange={e => handleChange('summary', null, e.target.value)} />
            </div>
        </div>
    );

    const renderExperience = () => (
        <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-gray-800 flex justify-between">
                Experience
                <button onClick={() => addItem('experiences', { jobTitle: '', company: '', startDate: '', endDate: '', description: '' })} className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded flex items-center gap-1 hover:bg-indigo-200"><Plus size={14} /> Add Position</button>
            </h3>
            {formData.experiences.map((exp, index) => (
                <div key={index} className="p-4 border rounded-lg bg-gray-50 relative group">
                    <button onClick={() => removeItem('experiences', index)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={18} /></button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                            <input type="text" placeholder="Job Title" className={`p-2 border rounded w-full ${errors[`exp_${index}_title`] ? 'border-red-500' : ''}`} value={exp.jobTitle} onChange={e => handleChange('experiences', 'jobTitle', e.target.value, index)} />
                            {errors[`exp_${index}_title`] && <p className="text-red-500 text-xs">{errors[`exp_${index}_title`]}</p>}
                        </div>
                        <div>
                            <input type="text" placeholder="Company" className={`p-2 border rounded w-full ${errors[`exp_${index}_company`] ? 'border-red-500' : ''}`} value={exp.company} onChange={e => handleChange('experiences', 'company', e.target.value, index)} />
                            {errors[`exp_${index}_company`] && <p className="text-red-500 text-xs">{errors[`exp_${index}_company`]}</p>}
                        </div>
                        <div>
                            <input type="text" placeholder="Start Date" className={`p-2 border rounded w-full ${errors[`exp_${index}_start`] ? 'border-red-500' : ''}`} value={exp.startDate} onChange={e => handleChange('experiences', 'startDate', e.target.value, index)} />
                            {errors[`exp_${index}_start`] && <p className="text-red-500 text-xs">{errors[`exp_${index}_start`]}</p>}
                        </div>
                        <input type="text" placeholder="End Date" className="p-2 border rounded w-full" value={exp.endDate} onChange={e => handleChange('experiences', 'endDate', e.target.value, index)} />
                    </div>
                    <div>
                        <textarea rows="3" placeholder="Description of responsibilities (min 50 chars)..." className={`w-full p-2 border rounded ${errors[`exp_${index}_desc`] ? 'border-red-500' : ''}`} value={exp.description} onChange={e => handleChange('experiences', 'description', e.target.value, index)} />
                        {errors[`exp_${index}_desc`] && <p className="text-red-500 text-xs">{errors[`exp_${index}_desc`]}</p>}
                    </div>
                </div>
            ))}
        </div>
    );

    const renderEducation = () => (
        <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-gray-800 flex justify-between">
                Education
                <button onClick={() => addItem('education', { degree: '', institution: '', year: '' })} className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded flex items-center gap-1 hover:bg-indigo-200"><Plus size={14} /> Add Education</button>
            </h3>
            {formData.education.map((edu, index) => (
                <div key={index} className="p-4 border rounded-lg bg-gray-50 relative group">
                    <button onClick={() => removeItem('education', index)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={18} /></button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <input type="text" placeholder="Degree / Major" className={`p-2 border rounded w-full ${errors[`edu_${index}_degree`] ? 'border-red-500' : ''}`} value={edu.degree} onChange={e => handleChange('education', 'degree', e.target.value, index)} />
                            {errors[`edu_${index}_degree`] && <p className="text-red-500 text-xs">{errors[`edu_${index}_degree`]}</p>}
                        </div>
                        <div>
                            <input type="text" placeholder="Institution / University" className={`p-2 border rounded w-full ${errors[`edu_${index}_institution`] ? 'border-red-500' : ''}`} value={edu.institution} onChange={e => handleChange('education', 'institution', e.target.value, index)} />
                            {errors[`edu_${index}_institution`] && <p className="text-red-500 text-xs">{errors[`edu_${index}_institution`]}</p>}
                        </div>
                        <div>
                            <input type="text" placeholder="Year" className={`p-2 border rounded w-full ${errors[`edu_${index}_year`] ? 'border-red-500' : ''}`} value={edu.year} onChange={e => handleChange('education', 'year', e.target.value, index)} />
                            {errors[`edu_${index}_year`] && <p className="text-red-500 text-xs">{errors[`edu_${index}_year`]}</p>}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    const renderSkillsAndProjects = () => (
        <div className="space-y-8 animate-fade-in">
            {/* Skills */}
            <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex justify-between">
                    Skills
                    <button onClick={() => addItem('skills', '')} className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded flex items-center gap-1 hover:bg-indigo-200"><Plus size={14} /> Add Skill</button>
                </h3>
                <div className="flex flex-wrap gap-3">
                    {formData.skills.map((skill, index) => (
                        <div key={index} className="flex items-center">
                            <input type="text" className="p-2 border rounded w-40" value={skill} onChange={e => handleChange('skills', null, e.target.value, index)} placeholder="Skill" />
                            <button onClick={() => removeItem('skills', index)} className="ml-1 text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Projects */}
            <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex justify-between">
                    Projects
                    <button onClick={() => addItem('projects', { title: '', description: '', techStack: [] })} className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded flex items-center gap-1 hover:bg-indigo-200"><Plus size={14} /> Add Project</button>
                </h3>
                {formData.projects.map((proj, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-gray-50 relative group mb-3">
                        <button onClick={() => removeItem('projects', index)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={18} /></button>
                        <input type="text" placeholder="Project Title" className="w-full p-2 border rounded mb-2" value={proj.title} onChange={e => handleChange('projects', 'title', e.target.value, index)} />
                        {/* We handle techStack as comma separated for simple input */}
                        <input type="text" placeholder="Tech Stack (comma separated)" className="w-full p-2 border rounded mb-2" defaultValue={proj.techStack.join(', ')} onBlur={e => {
                            // Update splitting by comma
                            handleChange('projects', 'techStack', e.target.value, index, 'techStack');
                        }} />
                        <textarea rows="2" placeholder="Project Description" className="w-full p-2 border rounded" value={proj.description} onChange={e => handleChange('projects', 'description', e.target.value, index)} />
                    </div>
                ))}
            </div>
        </div>
    );

    const renderPreview = () => (
        <div className="animate-fade-in h-[600px] overflow-y-auto border-4 border-gray-300 rounded-lg p-2 bg-gray-100">
            <div ref={resumeRef} className="bg-white min-h-full p-10 shadow-lg origin-top scale-95">
                {/* Template Rendering Logic */}
                {(() => {
                    const { personalInfo, summary, experiences, education, skills, projects } = formData;

                    // Helper: TechStack joiner
                    const getTech = (stack) => Array.isArray(stack) ? stack.join(', ') : stack;

                    switch (selectedTemplate) {
                        case 2: // Modern Tech
                            return (
                                <div className="font-sans text-gray-800">
                                    <div className="bg-slate-800 text-white p-6 rounded-t-lg">
                                        <h1 className="text-4xl font-bold mb-2">{personalInfo.fullName}</h1>
                                        <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                                            <span>{personalInfo.email}</span>
                                            <span>{personalInfo.phone}</span>
                                            <span>{personalInfo.linkedin}</span>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        {summary && <div className="mb-6"><h3 className="text-xl font-bold border-b-2 border-slate-800 mb-2">Summary</h3><p>{summary}</p></div>}
                                        <div className="mb-6"><h3 className="text-xl font-bold border-b-2 border-slate-800 mb-2">Experience</h3>{experiences.map((exp, i) => (<div key={i} className="mb-4"><div className="flex justify-between font-bold"><span>{exp.jobTitle}</span><span>{exp.startDate} - {exp.endDate}</span></div><div className="text-slate-600 mb-1">{exp.company}</div><p className="text-sm">{exp.description}</p></div>))}</div>
                                        {projects && projects.length > 0 && projects.some(p => p.title) && <div className="mb-6"><h3 className="text-xl font-bold border-b-2 border-slate-800 mb-2">Projects</h3>{projects.map((proj, i) => proj.title && (<div key={i} className="mb-4"><h4 className="font-bold">{proj.title}</h4>{proj.techStack && proj.techStack.length > 0 && <div className="text-xs text-slate-500 mb-1">Tech: {getTech(proj.techStack)}</div>}<p className="text-sm">{proj.description}</p></div>))}</div>}
                                        <div className="mb-6"><h3 className="text-xl font-bold border-b-2 border-slate-800 mb-2">Education</h3>{education.map((edu, i) => (<div key={i} className="flex justify-between"><div><div className="font-bold">{edu.institution}</div><div>{edu.degree}</div></div><div className="text-sm text-gray-500">{edu.year}</div></div>))}</div>
                                        <div><h3 className="text-xl font-bold border-b-2 border-slate-800 mb-2">Skills</h3><div className="flex flex-wrap gap-2">{skills.map((s, i) => s && <span key={i} className="bg-slate-100 px-3 py-1 rounded-full text-sm font-semibold text-slate-700">{s}</span>)}</div></div>
                                    </div>
                                </div>
                            );
                        case 3: // Minimalist
                            return (
                                <div className="font-serif text-gray-900 max-w-3xl mx-auto">
                                    <div className="text-center border-b-2 border-gray-900 pb-6 mb-6">
                                        <h1 className="text-3xl uppercase tracking-widest mb-2">{personalInfo.fullName}</h1>
                                        <p className="text-sm text-gray-600">{personalInfo.email} | {personalInfo.phone}</p>
                                        <p className="text-sm text-blue-800">{personalInfo.linkedin}</p>
                                    </div>
                                    {summary && <div className="mb-8"><p className="text-center italic text-lg">{summary}</p></div>}
                                    <div className="mb-8"><h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-4 text-gray-500">Experience</h2>{experiences.map((exp, i) => (<div key={i} className="mb-6"><div className="flex justify-between items-baseline mb-1"><h3 className="font-bold text-lg">{exp.company}</h3><span className="text-sm italic">{exp.startDate} - {exp.endDate}</span></div><div className="text-sm font-semibold mb-2">{exp.jobTitle}</div><p className="text-sm leading-relaxed">{exp.description}</p></div>))}</div>
                                    {projects && projects.length > 0 && projects.some(p => p.title) && <div className="mb-8"><h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-4 text-gray-500">Projects</h2>{projects.map((proj, i) => proj.title && (<div key={i} className="mb-4"><h3 className="font-bold">{proj.title}</h3>{proj.techStack && proj.techStack.length > 0 && <div className="text-xs italic text-gray-500 mb-1">{getTech(proj.techStack)}</div>}<p className="text-sm leading-relaxed">{proj.description}</p></div>))}</div>}
                                    <div className="mb-8"><h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-4 text-gray-500">Education</h2>{education.map((edu, i) => (<div key={i} className="flex justify-between items-baseline mb-2"><h3 className="font-bold">{edu.institution}</h3><span className="text-sm">{edu.year}</span><div className="flex-1 ml-4 text-right italic">{edu.degree}</div></div>))}</div>
                                </div>
                            );
                        case 4: // Creative
                            return (
                                <div className="font-sans flex h-full min-h-[800px]">
                                    <div className="w-1/3 bg-gray-900 text-white p-6">
                                        <h1 className="text-2xl font-bold mb-6 break-words">{personalInfo.fullName}</h1>
                                        <div className="mb-8 text-sm space-y-2 opacity-80">
                                            <p>{personalInfo.email}</p>
                                            <p>{personalInfo.phone}</p>
                                            <p>{personalInfo.location}</p>
                                        </div>
                                        <div className="mb-8">
                                            <h3 className="text-lg font-bold border-b border-gray-700 pb-2 mb-4">Skills</h3>
                                            <div className="flex flex-wrap gap-2">{skills.map(s => s && <span className="bg-gray-800 px-2 py-1 text-xs rounded" key={s}>{s}</span>)}</div>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold border-b border-gray-700 pb-2 mb-4">Education</h3>
                                            {education.map((edu, i) => <div key={i} className="mb-4 text-sm"><p className="font-bold">{edu.degree}</p><p>{edu.institution}</p><p className="opacity-60">{edu.year}</p></div>)}
                                        </div>
                                    </div>
                                    <div className="w-2/3 bg-white p-8">
                                        {summary && <div className="mb-8"><h3 className="text-xl font-bold text-gray-900 mb-2 uppercase">Profile</h3><p className="text-gray-600">{summary}</p></div>}
                                        <div className="mb-8"><h3 className="text-xl font-bold text-gray-900 mb-4 uppercase">Experience</h3>{experiences.map((exp, i) => <div key={i} className="mb-6"><h4 className="font-bold text-lg">{exp.jobTitle}</h4><p className="text-indigo-600 font-medium mb-1">{exp.company}</p><p className="text-gray-400 text-sm mb-2">{exp.startDate} - {exp.endDate}</p><p className="text-gray-600 text-sm">{exp.description}</p></div>)}</div>
                                        {projects && projects.length > 0 && projects.some(p => p.title) && <div><h3 className="text-xl font-bold text-gray-900 mb-4 uppercase">Projects</h3>{projects.map((proj, i) => proj.title && <div key={i} className="mb-5"><h4 className="font-bold text-lg">{proj.title}</h4>{proj.techStack && proj.techStack.length > 0 && <p className="text-indigo-600 text-sm mb-1">Tech Stack: {getTech(proj.techStack)}</p>}<p className="text-gray-600 text-sm">{proj.description}</p></div>)}</div>}
                                    </div>
                                </div>
                            );
                        case 5: // Executive
                            return (
                                <div className="font-serif border-t-8 border-indigo-900 p-8 max-w-4xl mx-auto">
                                    <header className="flex justify-between items-end border-b-2 border-gray-200 pb-6 mb-6">
                                        <div><h1 className="text-4xl font-bold text-indigo-900">{personalInfo.fullName}</h1><p className="text-xl text-gray-500 mt-2">{experiences[0]?.jobTitle || 'Professional'}</p></div>
                                        <div className="text-right text-sm space-y-1 text-gray-600"><p>{personalInfo.email}</p><p>{personalInfo.phone}</p><p>{personalInfo.linkedin}</p></div>
                                    </header>
                                    <div className="grid grid-cols-3 gap-8">
                                        <div className="col-span-2 space-y-6">
                                            {summary && <section><h3 className="text-indigo-900 font-bold uppercase tracking-wider mb-3">Executive Summary</h3><p className="text-gray-700 leading-relaxed">{summary}</p></section>}
                                            <section><h3 className="text-indigo-900 font-bold uppercase tracking-wider mb-4">Experience</h3>{experiences.map((exp, i) => (<div key={i} className="mb-5 border-l-2 border-indigo-100 pl-4"><h4 className="font-bold text-gray-800">{exp.jobTitle}</h4><div className="flex justify-between text-sm text-indigo-600 font-medium mb-2"><span>{exp.company}</span><span>{exp.startDate} - {exp.endDate}</span></div><p className="text-sm text-gray-600">{exp.description}</p></div>))}</section>
                                            {projects && projects.length > 0 && projects.some(p => p.title) && <section><h3 className="text-indigo-900 font-bold uppercase tracking-wider mb-4">Key Projects</h3>{projects.map((proj, i) => proj.title && (<div key={i} className="mb-4 border-l-2 border-indigo-100 pl-4"><h4 className="font-bold text-gray-800">{proj.title}</h4>{proj.techStack && proj.techStack.length > 0 && <p className="text-xs text-indigo-600 mb-1">Technologies: {getTech(proj.techStack)}</p>}<p className="text-sm text-gray-600">{proj.description}</p></div>))}</section>}
                                        </div>
                                        <div className="space-y-6">
                                            <section className="bg-gray-50 p-4 rounded-lg"><h3 className="text-indigo-900 font-bold uppercase tracking-wider mb-3">Expertise</h3><ul className="space-y-2 text-sm text-gray-700">{skills.map((s, i) => s && <li key={i} className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />{s}</li>)}</ul></section>
                                            <section><h3 className="text-indigo-900 font-bold uppercase tracking-wider mb-3">Education</h3>{education.map((edu, i) => <div key={i} className="mb-3"><p className="font-bold text-gray-800 text-sm">{edu.institution}</p><p className="text-xs text-gray-600">{edu.degree}</p><p className="text-xs text-gray-400">{edu.year}</p></div>)}</section>
                                        </div>
                                    </div>
                                </div>
                            );
                        default: // 1: Clean Corporate (Default)
                            return (
                                <div className="font-sans text-gray-800 p-6 max-w-[800px] mx-auto border border-gray-200 shadow-sm bg-white">
                                    <h1 className="text-3xl font-bold text-center mb-2">{personalInfo.fullName}</h1>
                                    <div className="flex justify-center gap-4 text-sm text-gray-600 mb-6 border-b pb-4">
                                        <span>{personalInfo.email}</span>
                                        <span>|</span>
                                        <span>{personalInfo.phone}</span>
                                        {personalInfo.linkedin && <><span>|</span><span>{personalInfo.linkedin}</span></>}
                                    </div>
                                    {summary && <div className="mb-6"><h2 className="text-lg font-bold uppercase text-gray-700 mb-2">Summary</h2><p className="text-sm leading-relaxed">{summary}</p></div>}
                                    <div className="mb-6"><h2 className="text-lg font-bold uppercase text-gray-700 mb-3">Experience</h2>{experiences.map((exp, i) => (<div key={i} className="mb-4"><div className="flex justify-between items-baseline mb-1"><h3 className="font-bold">{exp.jobTitle}</h3><span className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</span></div><div className="text-sm font-semibold text-gray-600 mb-1">{exp.company}</div><p className="text-sm">{exp.description}</p></div>))}</div>
                                    {projects && projects.length > 0 && projects.some(p => p.title) && <div className="mb-6"><h2 className="text-lg font-bold uppercase text-gray-700 mb-3">Projects</h2>{projects.map((proj, i) => proj.title && (<div key={i} className="mb-4"><h3 className="font-bold">{proj.title}</h3>{proj.techStack && proj.techStack.length > 0 && <div className="text-xs text-gray-500 mb-1">Technologies: {getTech(proj.techStack)}</div>}<p className="text-sm">{proj.description}</p></div>))}</div>}
                                    <div className="mb-6"><h2 className="text-lg font-bold uppercase text-gray-700 mb-3">Education</h2>{education.map((edu, i) => (<div key={i} className="flex justify-between items-baseline mb-2"><div><div className="font-bold">{edu.institution}</div><div className="text-sm">{edu.degree}</div></div><div className="text-sm text-gray-500">{edu.year}</div></div>))}</div>
                                    <div><h2 className="text-lg font-bold uppercase text-gray-700 mb-2">Skills</h2><div className="text-sm">{skills.join(' • ')}</div></div>
                                </div>
                            );
                    }
                })()}
            </div>
        </div>
    );

    // --- Action Handlers ---
    const handleSave = async () => {
        // Validate all sections before saving
        let isValid = true;
        let allErrors = {};

        // Run validation for each step logic
        const stepsToCheck = [1, 2, 3]; // Steps with validation fields
        stepsToCheck.forEach(s => {
            const stepValid = validateStep(s);
            if (!stepValid) isValid = false;
        });

        // Re-run validateStep to capture all errors (since validateStep sets state, calling it multiple times in loop might be tricky with state updates)
        // Better approach: Refactor validateStep to return errors and accept data, or just manual check here.
        // For simplicity reusing logic:

        const { personalInfo, experiences, education } = formData;
        const newErrors = {};

        if (!personalInfo.fullName) newErrors.fullName = "Full Name is required";
        if (!personalInfo.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)) newErrors.email = "Valid Email is required";
        if (!personalInfo.phone || !/^\+?[\d\s-]{10,}$/.test(personalInfo.phone)) newErrors.phone = "Valid Phone Number is required";

        education.forEach((edu, index) => {
            if (!edu.institution) newErrors[`edu_${index}_institution`] = "Institution is required";
            if (!edu.degree) newErrors[`edu_${index}_degree`] = "Degree is required";
            if (!edu.year) newErrors[`edu_${index}_year`] = "Year is required";
        });

        experiences.forEach((exp, index) => {
            if (!exp.jobTitle) newErrors[`exp_${index}_title`] = "Job Title is required";
            if (!exp.company) newErrors[`exp_${index}_company`] = "Company is required";
            if (!exp.startDate) newErrors[`exp_${index}_start`] = "Start Date is required";
            if (exp.description && exp.description.length < 50) newErrors[`exp_${index}_desc`] = "Description must be at least 50 characters";
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            alert("Please fix validation errors before saving.");
            // Optionally find the first error and go to that step
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) return alert("Not authenticated");

            setSaving(true);
            await createManualResume({ ...formData, jobDescription: "Manual Entry" });
            alert("Resume saved to History!");
            setSaving(false);
        } catch (error) {
            console.error(error);
            alert("Failed to save resume");
            setSaving(false);
        }
    };

    const handleDownload = () => {
        const element = resumeRef.current;
        const opt = {
            margin: 0,
            filename: `${formData.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };

    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-900">Resume Builder</h2>
                <div className="flex gap-2">
                    {step === 5 ? (
                        <>
                            <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition">
                                <Save size={18} /> {saving ? 'Saving...' : 'Save to History'}
                            </button>
                            <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition">
                                <Download size={18} /> Download PDF
                            </button>
                        </>
                    ) : (
                        <div className="text-sm text-gray-500 font-medium">Step {step} of 5</div>
                    )}
                </div>
            </div>

            {/* Steps Navigation */}
            <div className="flex gap-4 mb-8">
                {['Personal', 'Education', 'Experience', 'Skills/Projects', 'Preview'].map((label, i) => (
                    <button key={i} onClick={() => setStep(i + 1)} className={`pb-2 px-2 border-b-2 transition-colors ${step === i + 1 ? 'border-indigo-600 text-indigo-700 font-bold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        {label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto pb-20">
                {step === 1 && renderPersonalInfo()}
                {step === 2 && renderEducation()}
                {step === 3 && renderExperience()}
                {step === 4 && renderSkillsAndProjects()}
                {step === 5 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1 space-y-4">
                            <h3 className="font-bold text-gray-700">Select Template</h3>
                            {[1, 2, 3, 4, 5].map(tId => (
                                <button
                                    key={tId}
                                    onClick={() => setSelectedTemplate(tId)}
                                    className={`w-full p-4 border rounded-lg text-left transition-all ${selectedTemplate === tId ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'hover:bg-gray-50'}`}
                                >
                                    <div className="font-bold text-gray-800">
                                        {tId === 1 && 'Clean Corporate'}
                                        {tId === 2 && 'Modern Tech'}
                                        {tId === 3 && 'Minimalist Serif'}
                                        {tId === 4 && 'Creative Split'}
                                        {tId === 5 && 'Executive Bold'}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                        {tId === 1 && 'Standard professional layout'}
                                        {tId === 2 && 'Dark header, high contrast'}
                                        {tId === 3 && 'Elegant serif typography'}
                                        {tId === 4 && 'Two-column creative layout'}
                                        {tId === 5 && 'Strong header with accent colors'}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <div className="lg:col-span-2">
                            {renderPreview()}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Navigation */}
            <div className="pt-4 border-t border-gray-200 flex justify-between mt-auto">
                <button
                    onClick={() => setStep(p => Math.max(1, p - 1))}
                    disabled={step === 1}
                    className={`flex items-center gap-2 px-6 py-2 rounded border ${step === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                >
                    <ChevronLeft size={18} /> Previous
                </button>
                {step < 5 && (
                    <button
                        onClick={handleNext}
                        className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded hover:bg-opacity-90"
                    >
                        Next <ChevronRight size={18} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default BuildResume;
