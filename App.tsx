import React, { useState, useRef, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Briefcase, GraduationCap, Award, Download, Save, Trash2, Plus, X, ArrowRight, 
  Check, Star, Clock, Menu 
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

// Types
interface Experience {
  id: number;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Education {
  id: number;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
}

interface ResumeData {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  summary: string;
  experiences: Experience[];
  educations: Education[];
  skills: string[];
}

type Template = 'modern' | 'classic' | 'creative' | 'executive';

const templates: { id: Template; name: string; desc: string; img: string }[] = [
  { id: 'modern', name: 'Modern', desc: 'Clean & Professional', img: '/images/template-modern.jpg' },
  { id: 'classic', name: 'Classic', desc: 'Timeless Elegance', img: '/images/template-classic.jpg' },
  { id: 'creative', name: 'Creative', desc: 'Stand Out Design', img: '/images/template-creative.jpg' },
  { id: 'executive', name: 'Executive', desc: 'Senior Leadership', img: '/images/template-executive.jpg' },
];

// Default Sample Data
const sampleData: ResumeData = {
  fullName: "Priya Sharma",
  jobTitle: "Senior Product Manager",
  email: "priya.sharma@email.com",
  phone: "+91 98765 43210",
  location: "Mumbai, Maharashtra",
  linkedin: "linkedin.com/in/priyasharma",
  summary: "Results-driven Product Manager with 8+ years of experience building user-centric digital products. Proven track record in launching successful SaaS platforms and leading cross-functional teams to deliver 40% growth in user engagement.",
  experiences: [
    { id: 1, company: "TechVista Solutions", position: "Senior Product Manager", startDate: "Jan 2021", endDate: "Present", description: "Led product strategy for flagship B2B platform serving 120k+ users. Increased ARR by 65% and reduced churn by 28%." },
    { id: 2, company: "Innovate Labs", position: "Product Manager", startDate: "Mar 2018", endDate: "Dec 2020", description: "Managed end-to-end lifecycle of mobile app. Grew monthly active users from 45k to 210k." },
  ],
  educations: [
    { id: 1, school: "IIT Bombay", degree: "MBA", field: "Business Analytics", startDate: "2015", endDate: "2017" },
    { id: 2, school: "Delhi University", degree: "B.Tech", field: "Computer Science", startDate: "2011", endDate: "2015" },
  ],
  skills: ["Product Strategy", "Agile Methodologies", "Data Analytics", "Stakeholder Management", "UX Research", "SQL", "Figma", "Market Analysis"],
};

// Navigation Component
const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-lg z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-20">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <Award className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-bold text-2xl tracking-tighter text-gray-900">MyPerfectResume</div>
            <div className="text-[10px] text-gray-500 -mt-1">PROFESSIONAL RESUMES</div>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-9 text-sm font-medium text-gray-700">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <Link to="/templates" className="hover:text-blue-600 transition-colors">Templates</Link>
          <Link to="/builder" className="hover:text-blue-600 transition-colors">Resume Builder</Link>
          <Link to="/pricing" className="hover:text-blue-600 transition-colors">Pricing</Link>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/builder')}
            className="hidden md:block px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl transition-all active:scale-[0.985]"
          >
            Start Building Free
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} exit={{opacity:0, height:0}} className="md:hidden bg-white border-t px-6 py-6 flex flex-col gap-4 text-lg">
            {['/', '/templates', '/builder', '/pricing'].map((p,i) => (
              <Link key={i} to={p} onClick={()=>setIsOpen(false)} className="py-2 text-gray-700">{['Home','Templates','Resume Builder','Pricing'][i]}</Link>
            ))}
            <button onClick={()=>{navigate('/builder'); setIsOpen(false);}} className="mt-2 py-3 bg-blue-600 text-white rounded-2xl font-semibold">Start Building</button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// Resume Preview Component - Fully Functional Rendering
const ResumePreview: React.FC<{ data: ResumeData; template: Template }> = ({ data, template }) => {
  return (
    <div className={`resume-preview ${template}`} id="resume-preview">
      {/* Header */}
      <div className="mb-9 border-b pb-7 border-gray-200">
        <h1 className="mb-1 tracking-[-1px]">{data.fullName || "Your Name"}</h1>
        <div className="text-xl text-blue-700 font-medium mb-3">{data.jobTitle || "Professional Title"}</div>
        <div className="flex flex-wrap gap-x-7 gap-y-1 text-sm text-gray-600">
          {data.email && <div>{data.email}</div>}
          {data.phone && <div>{data.phone}</div>}
          {data.location && <div>{data.location}</div>}
          {data.linkedin && <div>{data.linkedin}</div>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div className="section">
          <h2>Professional Summary</h2>
          <p className="description text-[15px] leading-relaxed">{data.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experiences.length > 0 && (
        <div className="section">
          <h2>Professional Experience</h2>
          {data.experiences.map((exp) => (
            <div key={exp.id} className="entry">
              <div className="entry-header">
                <div>
                  <div className="job-title">{exp.position || "Position"}</div>
                  <div className="company">{exp.company || "Company"}</div>
                </div>
                <div className="dates">{exp.startDate} — {exp.endDate}</div>
              </div>
              {exp.description && <p className="description">{exp.description}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.educations.length > 0 && (
        <div className="section">
          <h2>Education</h2>
          {data.educations.map((edu) => (
            <div key={edu.id} className="entry">
              <div className="entry-header">
                <div>
                  <div className="job-title">{edu.degree} in {edu.field}</div>
                  <div className="company">{edu.school}</div>
                </div>
                <div className="dates">{edu.startDate} — {edu.endDate}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills.length > 0 && (
        <div className="section">
          <h2>Core Skills</h2>
          <div className="skills-list">
            {data.skills.map((skill, idx) => (
              <span key={idx} className="skill">{skill}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// The Fully Functioning Resume Builder
const ResumeBuilder: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTemplate = (searchParams.get('template') as Template) || 'modern';
  
  const [template, setTemplate] = useState<Template>(initialTemplate);
  const [resumeData, setResumeData] = useState<ResumeData>(sampleData);
  const [newSkill, setNewSkill] = useState('');
  const [savedResumes, setSavedResumes] = useState<{id: number; name: string; data: ResumeData; template: Template}[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // Load saved resumes from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('savedResumes');
    if (stored) setSavedResumes(JSON.parse(stored));
  }, []);

  // Auto-save current resume
  useEffect(() => {
    localStorage.setItem('currentResume', JSON.stringify({ data: resumeData, template }));
  }, [resumeData, template]);

  // Load last session on mount
  useEffect(() => {
    const last = localStorage.getItem('currentResume');
    if (last) {
      const parsed = JSON.parse(last);
      setResumeData(parsed.data);
      setTemplate(parsed.template);
    }
  }, []);

  const updateField = (field: keyof ResumeData, value: any) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  const addExperience = () => {
    const newExp: Experience = { id: Date.now(), company: '', position: '', startDate: '', endDate: '', description: '' };
    setResumeData(prev => ({ ...prev, experiences: [...prev.experiences, newExp] }));
  };
  const updateExperience = (id: number, field: keyof Experience, value: string) => {
    setResumeData(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };
  const removeExperience = (id: number) => {
    setResumeData(prev => ({ ...prev, experiences: prev.experiences.filter(e => e.id !== id) }));
  };

  const addEducation = () => {
    const newEdu: Education = { id: Date.now(), school: '', degree: '', field: '', startDate: '', endDate: '' };
    setResumeData(prev => ({ ...prev, educations: [...prev.educations, newEdu] }));
  };
  const updateEducation = (id: number, field: keyof Education, value: string) => {
    setResumeData(prev => ({
      ...prev, educations: prev.educations.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };
  const removeEducation = (id: number) => setResumeData(prev => ({...prev, educations: prev.educations.filter(e => e.id !== id)}));

  const addSkill = () => {
    if (!newSkill.trim()) return;
    if (!resumeData.skills.includes(newSkill.trim())) {
      setResumeData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
    }
    setNewSkill('');
  };
  const removeSkill = (skill: string) => {
    setResumeData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  // Export PDF - Fully Working
  const exportToPDF = async () => {
    if (!previewRef.current) return;
    
    const loadingToast = toast.loading('Generating your professional PDF...');
    
    try {
      const canvas = await html2canvas(previewRef.current, { 
        scale: 2.2, 
        backgroundColor: '#ffffff',
        logging: false 
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${(resumeData.fullName || 'Resume').replace(/\s+/g,'_')}.pdf`);
      toast.success('Resume downloaded successfully!', { id: loadingToast });
    } catch (e) {
      toast.error('Failed to generate PDF. Please try again.', { id: loadingToast });
    }
  };

  // Save current resume to localStorage
  const saveResume = () => {
    const newSaved = {
      id: Date.now(),
      name: resumeData.fullName || 'Untitled Resume',
      data: resumeData,
      template
    };
    const updated = [...savedResumes, newSaved];
    setSavedResumes(updated);
    localStorage.setItem('savedResumes', JSON.stringify(updated));
    toast.success(`Saved "${newSaved.name}" to My Resumes`);
  };

  const loadResume = (saved: any) => {
    setResumeData(saved.data);
    setTemplate(saved.template);
    setShowSaved(false);
    toast.success(`Loaded "${saved.name}"`);
  };

  const deleteSaved = (id: number) => {
    const updated = savedResumes.filter(s => s.id !== id);
    setSavedResumes(updated);
    localStorage.setItem('savedResumes', JSON.stringify(updated));
    toast.info('Resume deleted');
  };

  const loadSample = () => {
    setResumeData(sampleData);
    setTemplate('modern');
    toast.info('Loaded sample resume data');
  };

  const clearAll = () => {
    if (!confirm('Clear all fields?')) return;
    setResumeData({
      fullName: '', jobTitle: '', email: '', phone: '', location: '', linkedin: '', summary: '',
      experiences: [], educations: [], skills: []
    });
    toast('Cleared all fields');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Builder Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <div className="inline-block px-4 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-medium mb-2">PROFESSIONAL BUILDER</div>
            <h1 className="text-4xl font-bold tracking-tighter text-gray-900">Build Your Perfect Resume</h1>
            <p className="text-gray-600 mt-1">Real-time preview • Download beautiful PDF • Save &amp; reload anytime</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={loadSample} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-gray-300 hover:bg-white transition">Load Sample</button>
            <button onClick={() => setShowSaved(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-gray-300 hover:bg-white transition"><Save className="w-4 h-4" /> My Resumes ({savedResumes.length})</button>
            <button onClick={clearAll} className="flex items-center gap-2 px-5 py-2.5 text-red-600 border border-red-200 rounded-2xl hover:bg-red-50"><Trash2 className="w-4 h-4" />Clear</button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* LEFT: Controls & Form */}
          <div className="lg:col-span-5 space-y-6">
            {/* Template Picker */}
            <div className="bg-white rounded-3xl p-7 shadow-sm border">
              <div className="font-semibold text-lg mb-4 flex items-center gap-2"><Star className="text-blue-600"/> Choose Template</div>
              <div className="grid grid-cols-2 gap-3">
                {templates.map(t => (
                  <button key={t.id} onClick={() => setTemplate(t.id)} className={`template-card border-2 rounded-2xl overflow-hidden text-left ${template === t.id ? 'selected border-blue-600' : 'border-gray-200'}`}>
                    <img src={t.img} alt={t.name} className="w-full h-28 object-cover" />
                    <div className="p-3">
                      <div className="font-semibold text-sm">{t.name}</div>
                      <div className="text-xs text-gray-500">{t.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Personal Information */}
            <div className="bg-white rounded-3xl p-7 shadow-sm border">
              <div className="flex items-center gap-3 mb-5"><User className="text-blue-600"/> <div className="font-semibold text-lg">Personal Information</div></div>
              <div className="space-y-4">
                <input className="form-input" placeholder="Full Name" value={resumeData.fullName} onChange={e => updateField('fullName', e.target.value)} />
                <input className="form-input" placeholder="Professional Title" value={resumeData.jobTitle} onChange={e => updateField('jobTitle', e.target.value)} />
                <div className="grid grid-cols-2 gap-4">
                  <input className="form-input" placeholder="Email Address" value={resumeData.email} onChange={e => updateField('email', e.target.value)} />
                  <input className="form-input" placeholder="Phone Number" value={resumeData.phone} onChange={e => updateField('phone', e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input className="form-input" placeholder="City, State" value={resumeData.location} onChange={e => updateField('location', e.target.value)} />
                  <input className="form-input" placeholder="LinkedIn URL" value={resumeData.linkedin} onChange={e => updateField('linkedin', e.target.value)} />
                </div>
                <textarea className="form-textarea" placeholder="Professional Summary - Highlight your strengths and career goals" value={resumeData.summary} onChange={e => updateField('summary', e.target.value)} />
              </div>
            </div>

            {/* Experience Section - Dynamic Add/Remove/Edit */}
            <div className="bg-white rounded-3xl p-7 shadow-sm border">
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3"><Briefcase className="text-blue-600"/> <div className="font-semibold text-lg">Work Experience</div></div>
                <button onClick={addExperience} className="add-btn"><Plus className="w-4 h-4"/> Add</button>
              </div>
              {resumeData.experiences.map((exp) => (
                <div key={exp.id} className="mb-6 border rounded-2xl p-5 bg-gray-50/70 relative">
                  <button onClick={() => removeExperience(exp.id)} className="remove-btn absolute top-4 right-4"><X className="w-4 h-4"/></button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <input className="form-input" placeholder="Job Title" value={exp.position} onChange={e => updateExperience(exp.id, 'position', e.target.value)} />
                    <input className="form-input" placeholder="Company" value={exp.company} onChange={e => updateExperience(exp.id, 'company', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input className="form-input" placeholder="Start Date" value={exp.startDate} onChange={e => updateExperience(exp.id, 'startDate', e.target.value)} />
                    <input className="form-input" placeholder="End Date" value={exp.endDate} onChange={e => updateExperience(exp.id, 'endDate', e.target.value)} />
                  </div>
                  <textarea className="form-textarea" placeholder="Describe achievements and impact..." value={exp.description} onChange={e => updateExperience(exp.id, 'description', e.target.value)} />
                </div>
              ))}
              {resumeData.experiences.length === 0 && <p className="text-sm text-gray-500 py-2">Add your professional experiences</p>}
            </div>

            {/* Education */}
            <div className="bg-white rounded-3xl p-7 shadow-sm border">
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3"><GraduationCap className="text-blue-600"/> <div className="font-semibold text-lg">Education</div></div>
                <button onClick={addEducation} className="add-btn"><Plus className="w-4 h-4"/> Add</button>
              </div>
              {resumeData.educations.map((edu) => (
                <div key={edu.id} className="mb-6 border rounded-2xl p-5 bg-gray-50/70 relative">
                  <button onClick={() => removeEducation(edu.id)} className="remove-btn absolute top-4 right-4"><X className="w-4 h-4"/></button>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input className="form-input" placeholder="Degree" value={edu.degree} onChange={e=>updateEducation(edu.id,'degree',e.target.value)} />
                    <input className="form-input" placeholder="Field of Study" value={edu.field} onChange={e=>updateEducation(edu.id,'field',e.target.value)} />
                  </div>
                  <input className="form-input mb-3" placeholder="Institution" value={edu.school} onChange={e=>updateEducation(edu.id,'school',e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="form-input" placeholder="Start Year" value={edu.startDate} onChange={e=>updateEducation(edu.id,'startDate',e.target.value)} />
                    <input className="form-input" placeholder="End Year" value={edu.endDate} onChange={e=>updateEducation(edu.id,'endDate',e.target.value)} />
                  </div>
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="bg-white rounded-3xl p-7 shadow-sm border">
              <div className="flex items-center gap-3 mb-5"><Award className="text-blue-600"/> <div className="font-semibold text-lg">Skills &amp; Expertise</div></div>
              <div className="flex gap-2 mb-4">
                <input value={newSkill} onChange={e=>setNewSkill(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addSkill();}}} className="form-input flex-1" placeholder="Type a skill and press Enter" />
                <button onClick={addSkill} className="add-btn px-6">Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {resumeData.skills.map((skill, i) => (
                  <div key={i} className="flex items-center bg-blue-50 pl-4 pr-2 py-1 rounded-full text-sm text-blue-800 font-medium">
                    {skill} <button onClick={()=>removeSkill(skill)} className="ml-2 text-blue-400 hover:text-red-500"><X size={15}/></button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Live Preview + Actions */}
          <div className="lg:col-span-7">
            <div className="sticky top-24">
              <div className="flex justify-between items-center mb-3 px-1">
                <div className="font-semibold flex items-center gap-2 text-gray-700"><Clock className="w-4 h-4"/> Live Preview — {templates.find(t=>t.id===template)?.name}</div>
                <div className="flex gap-3">
                  <button onClick={saveResume} className="flex items-center gap-2 px-6 py-2.5 bg-white rounded-2xl border hover:bg-gray-50 font-medium"><Save className="w-4 h-4"/> Save</button>
                  <button onClick={exportToPDF} className="flex items-center gap-2 px-7 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl font-semibold transition">
                    <Download className="w-4 h-4"/> Download PDF
                  </button>
                </div>
              </div>

              <div className="bg-[#e6e9ef] p-9 rounded-3xl overflow-auto max-h-[calc(100vh-140px)]" style={{ scrollbarWidth: 'thin' }}>
                <div ref={previewRef}>
                  <ResumePreview data={resumeData} template={template} />
                </div>
              </div>
              <p className="text-center text-xs text-gray-500 mt-3">Changes update instantly • A4 Print-ready • High-quality export</p>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Resumes Modal - Fully Functioning */}
      <AnimatePresence>
        {showSaved && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-6" onClick={()=>setShowSaved(false)}>
            <motion.div onClick={e=>e.stopPropagation()} initial={{scale:0.96, opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.96,opacity:0}} className="bg-white rounded-3xl w-full max-w-2xl p-9 modal">
              <div className="flex justify-between mb-7">
                <div><div className="font-bold text-2xl">My Saved Resumes</div><div className="text-gray-500">Load any previous resume instantly</div></div>
                <button onClick={()=>setShowSaved(false)}><X/></button>
              </div>
              {savedResumes.length === 0 ? <div className="py-16 text-center text-gray-400">No saved resumes yet. Build and click Save above.</div> : 
                <div className="space-y-3 max-h-[420px] overflow-auto pr-2">
                  {savedResumes.map(s => (
                    <div key={s.id} className="flex justify-between items-center bg-gray-50 rounded-2xl px-6 py-4 border">
                      <div>
                        <div className="font-semibold">{s.name}</div>
                        <div className="text-xs text-gray-500">{templates.find(t=>t.id===s.template)?.name} Template • {new Date(s.id).toLocaleDateString()}</div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={()=>loadResume(s)} className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium">Load</button>
                        <button onClick={()=>deleteSaved(s.id)} className="px-3 py-2 text-red-500"><Trash2 size={18}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              }
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Home / Landing Page - Identical feel to MyPerfectResume.com
const Home: React.FC = () => {
  const navigate = useNavigate();
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    { name: "Rahul Mehra", role: "Software Engineer at Google", quote: "Got 4 interviews within a week! The templates and live preview made building my resume effortless.", img: "/images/testimonial1.jpg" },
    { name: "Ananya Patel", role: "Marketing Director at Flipkart", quote: "MyPerfectResume helped me land my dream role. Incredible quality, easy to customize and the PDF looks amazing.", img: "/images/testimonial2.jpg" },
    { name: "Vikram Malhotra", role: "VP Operations at HDFC Bank", quote: "The executive template landed me my C-suite position. Professional, polished, and recruiters loved it.", img: "/images/testimonial3.jpg" },
  ];

  // Auto rotate testimonials
  useEffect(() => {
    const int = setInterval(() => setCurrentTestimonial(i => (i+1) % testimonials.length), 4600);
    return () => clearInterval(int);
  }, []);

  return (
    <>
      {/* HERO - Stunning with generated image */}
      <div className="relative pt-20 bg-[#0a1429] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 pt-16 pb-24 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <div className="inline px-4 py-1 rounded-full bg-white/10 text-sm tracking-[2px] mb-6">INDIA'S #1 RESUME BUILDER</div>
            <h1 className="text-[72px] md:text-[78px] leading-[1.02] font-bold tracking-[-4.2px] mb-6">Build the perfect resume.<br />Get hired faster.</h1>
            <p className="text-2xl text-white/80 max-w-lg mb-9">Professional templates. Real-time editing. ATS-optimized PDFs. Trusted by 2.3 million professionals.</p>
            <div className="flex gap-4">
              <button onClick={() => navigate('/builder')} className="px-10 py-4 rounded-2xl bg-white text-[#0a1429] font-bold text-lg flex items-center gap-3 active:scale-[0.985] transition">Create My Resume Free <ArrowRight /></button>
              <button onClick={() => navigate('/templates')} className="px-9 py-4 border-2 border-white/60 hover:bg-white/5 rounded-2xl font-semibold text-lg">Browse Templates</button>
            </div>
            <div className="flex gap-8 mt-10 text-sm text-white/60">
              <div><span className="font-semibold text-white">100%</span> Free to Start</div>
              <div>No Credit Card</div>
              <div>Instant Download</div>
            </div>
          </div>
          <div className="relative hidden md:block">
            <img src="/images/hero-resume.jpg" alt="Professional with resume" className="rounded-3xl shadow-2xl" />
            <div className="absolute -bottom-6 -left-8 bg-white rounded-2xl p-5 shadow-xl text-gray-900 max-w-[270px]">
              <div className="font-semibold text-sm mb-1">4 Interviews in 8 days</div>
              <div className="text-xs text-gray-600">“The best resume tool I’ve used. Clean design, super easy to use!”</div>
            </div>
          </div>
        </div>
      </div>

      {/* TRUST BAR */}
      <div className="bg-white py-7 border-b">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center items-center gap-x-14 gap-y-3 text-gray-400 text-sm tracking-[3px] font-medium">TRUSTED AT • GOOGLE • AMAZON • TCS • ACCENTURE • HDFC • FLIPKART • MICROSOFT</div>
      </div>

      {/* HOW IT WORKS */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <div className="text-blue-600 font-medium tracking-[3px] text-sm mb-3">SIMPLE 3-STEP PROCESS</div>
          <div className="text-5xl font-bold tracking-tight">Create your resume in minutes</div>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <User className="w-9 h-9"/>, title: "Pick a Template", desc: "Choose from 4 beautiful professional designs optimized for recruiters." },
            { icon: <Briefcase className="w-9 h-9"/>, title: "Fill Your Details", desc: "Enter your experience, education &amp; skills. Real-time preview shows exactly how it looks." },
            { icon: <Download className="w-9 h-9"/>, title: "Download &amp; Apply", desc: "Export a stunning ATS-ready PDF. 87% of our users get callbacks within 2 weeks." }
          ].map((s,i)=>(
            <div key={i} className="bg-white border rounded-3xl p-9 text-center group hover:border-blue-600/40 transition">
              <div className="mx-auto mb-7 inline-flex w-20 h-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">{s.icon}</div>
              <div className="font-bold text-2xl mb-3 tracking-tight">{s.title}</div>
              <p className="text-gray-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* TEMPLATES PREVIEW - Clickable */}
      <div className="bg-gray-900 py-20 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-end mb-9">
            <div><div className="text-blue-400 text-sm tracking-[3px]">PROFESSIONAL DESIGNS</div><div className="font-bold text-5xl tracking-[-1.5px]">Stand out with stunning templates</div></div>
            <button onClick={()=>navigate('/templates')} className="hidden md:flex items-center gap-2 text-blue-400 hover:text-white">View All Templates <ArrowRight /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {templates.map(t => (
              <div key={t.id} onClick={()=>navigate(`/builder?template=${t.id}`)} className="template-card group bg-white/5 rounded-3xl overflow-hidden border border-white/10 hover:border-blue-600">
                <img src={t.img} className="w-full aspect-[3/3.8] object-cover" alt={t.name} />
                <div className="p-6">
                  <div className="font-bold text-xl mb-1 group-hover:text-blue-400 transition">{t.name}</div>
                  <div className="text-white/70">{t.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TESTIMONIALS Carousel */}
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="text-blue-600 font-medium tracking-[2px] mb-4">REAL SUCCESS STORIES</div>
        <div className="text-6xl font-bold tracking-tight mb-14">Loved by professionals across India</div>
        
        <div className="relative h-[270px]">
          <AnimatePresence mode="wait">
            {testimonials.map((t, idx) => idx === currentTestimonial && (
              <motion.div key={idx} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}} className="testimonial-slide absolute inset-0 flex flex-col items-center justify-center">
                <img src={t.img} alt={t.name} className="w-20 h-20 rounded-full object-cover mb-6 ring-8 ring-white shadow-xl" />
                <blockquote className="max-w-3xl text-3xl leading-tight tracking-[-0.4px] font-medium text-gray-900">“{t.quote}”</blockquote>
                <div className="mt-8 text-gray-500"><span className="font-semibold text-gray-800">{t.name}</span> — {t.role}</div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex justify-center gap-3 mt-8">
          {testimonials.map((_,i)=>(
            <button key={i} onClick={()=>setCurrentTestimonial(i)} className={`w-2.5 h-2.5 rounded-full transition-all ${currentTestimonial===i ? 'bg-blue-600 w-8' : 'bg-gray-200'}`} />
          ))}
        </div>
      </div>
    </>
  );
};

// Templates Gallery Page
const TemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="pt-20 pb-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="text-blue-600 tracking-[3px] text-sm">4 BEAUTIFUL PROFESSIONAL STYLES</div>
          <div className="text-6xl font-bold tracking-tighter mt-2">Pick the perfect template for your career</div>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {templates.map(t => (
            <div key={t.id} className="group bg-white border rounded-3xl overflow-hidden shadow hover:shadow-2xl transition flex flex-col">
              <div className="relative">
                <img src={t.img} alt={t.name} className="w-full" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/40" />
              </div>
              <div className="p-9 flex-1 flex flex-col">
                <div><span className="font-bold text-4xl tracking-tight">{t.name}</span> <span className="text-xl text-gray-400">Template</span></div>
                <p className="text-gray-600 my-5 text-[17px]">{t.desc}. Perfectly optimized for Applicant Tracking Systems.</p>
                <button onClick={()=>navigate(`/builder?template=${t.id}`)} className="mt-auto inline-flex justify-center py-4 rounded-2xl bg-blue-600 text-white font-semibold active:bg-blue-800 text-lg">Use This Template →</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Pricing Page - Fully Functioning with Modal Checkout
const PricingPage: React.FC = () => {
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [formData, setFormData] = useState({ name:'', card:'', expiry:'', cvv:'' });

  const plans = [
    { name: "Free", price: "0", desc: "Perfect to get started", features: ["3 Professional Templates", "Live Preview", "Unlimited Edits", "Download as PDF"] , popular: false },
    { name: "Pro", price: "299", desc: "Most Popular", features: ["All 4 Premium Templates", "Unlimited Downloads", "Save Multiple Versions", "Priority Support", "ATS Optimization Tips"], popular: true },
    { name: "Premium", price: "699", desc: "For Serious Job Seekers", features: ["Everything in Pro", "Cover Letter Builder", "LinkedIn Optimization", "1:1 Expert Review", "Lifetime Updates"] , popular: false },
  ];

  const openCheckout = (plan: string) => {
    setSelectedPlan(plan);
    setFormData({ name:'', card:'', expiry:'', cvv:'' });
    setShowCheckout(true);
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.card) { toast.error('Please fill payment details'); return; }
    setShowCheckout(false);
    toast.success(`Payment successful! Welcome to ${selectedPlan}. Your premium features are now unlocked.`, { duration: 6000 });
  };

  return (
    <div className="pt-20 pb-24 bg-[#f8fafc]">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <div className="text-blue-600 font-medium text-sm tracking-[4px]">PRICING PLANS</div>
        <div className="text-7xl font-bold tracking-[-2.6px] mt-2 mb-4">Plans built for every professional</div>
        <p className="text-xl text-gray-600 max-w-md mx-auto">Start for free. Upgrade anytime to unlock premium templates and extra tools.</p>
      </div>

      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-7 mt-14">
        {plans.map((plan, index) => (
          <div key={index} className={`pricing-card bg-white rounded-3xl p-9 flex flex-col border-2 ${plan.popular ? 'popular border-blue-600 relative' : 'border-gray-100'}`}>
            {plan.popular && <div className="absolute -top-3.5 left-9 bg-blue-600 text-white px-6 py-px rounded-full text-sm tracking-widest">RECOMMENDED</div>}
            <div><span className="font-bold text-6xl">₹{plan.price}</span><span className="text-gray-400 text-xl">/mo</span></div>
            <div className="font-bold text-3xl mt-6 tracking-tight">{plan.name}</div>
            <div className="text-gray-500 mt-1 mb-9">{plan.desc}</div>
            <ul className="mb-auto space-y-3.5 text-[15px]">
              {plan.features.map((f,i)=><li key={i} className="flex gap-3"><Check className="text-emerald-500 mt-1 flex-shrink-0" size={18}/>{f}</li>)}
            </ul>
            <button onClick={()=>openCheckout(plan.name)} className={`mt-9 w-full py-4 text-lg rounded-2xl font-semibold transition ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border-2 border-gray-900 hover:bg-gray-900 hover:text-white'}`}>
              {plan.price === "0" ? "Start Free Now" : `Subscribe to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>

      {/* Functioning Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[70] p-5" onClick={()=>setShowCheckout(false)}>
            <motion.div initial={{y:40,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} onClick={e=>e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-md p-9 modal">
              <div className="font-bold text-3xl mb-1">Checkout — {selectedPlan}</div>
              <div className="text-gray-500 mb-8">Secure checkout • Cancel anytime</div>
              <form onSubmit={handlePay} className="space-y-4">
                <input required value={formData.name} onChange={e=>setFormData({...formData,name:e.target.value})} placeholder="Cardholder Name" className="form-input" />
                <input required value={formData.card} onChange={e=>setFormData({...formData,card:e.target.value})} placeholder="Card Number 4242 4242 4242 4242" className="form-input" maxLength={19} />
                <div className="grid grid-cols-2 gap-4">
                  <input required value={formData.expiry} onChange={e=>setFormData({...formData,expiry:e.target.value})} placeholder="MM / YY" className="form-input" />
                  <input required value={formData.cvv} onChange={e=>setFormData({...formData,cvv:e.target.value})} placeholder="CVV" className="form-input" maxLength={4} />
                </div>
                <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl text-lg font-semibold mt-3">Pay Securely ₹{selectedPlan === "Pro" ? "299" : selectedPlan === "Premium" ? "699" : "0"}</button>
              </form>
              <div className="text-center text-xs text-gray-400 mt-5">Demo payment — no actual charge. Your plan activates instantly.</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Main App with Router
function App() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/builder" element={<ResumeBuilder />} />
        <Route path="/pricing" element={<PricingPage />} />
      </Routes>

      {/* Footer identical to MyPerfectResume style */}
      <footer className="bg-[#0a1429] text-white/70 py-14 text-sm">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-y-10">
          <div>
            <div className="flex items-center gap-3 text-white mb-4"><Award className="w-6 h-6"/> <span className="font-bold text-2xl tracking-tight">MyPerfectResume</span></div>
            <div>Helping millions of Indians land their dream jobs since 2017.</div>
          </div>
          <div>Product<br />Resume Builder<br />Templates<br />Cover Letters</div>
          <div>Company<br />About Us<br />Blog<br />Contact</div>
          <div>Legal<br />Privacy Policy<br />Terms of Use<br />© 2025 MyPerfectResume</div>
        </div>
      </footer>
    </div>
  );
}

export default App;
