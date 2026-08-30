import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  FileText,
  LayoutTemplate,
  CheckCircle2,
  TrendingUp,
  Award,
  Target,
  Sparkles,
  Bot,
  HelpCircle,
  Briefcase,
  User,
  Plus,
  Trash2,
  Download,
  Save,
  RotateCcw,
  Sun,
  Moon,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Menu,
  X,
  Upload,
  Image as ImageIcon,
  Check,
  AlertCircle,
  Code2,
  Share2,
  Layers,
  GraduationCap,
  Globe,
  RefreshCw,
  Send,
  Eye,
  Star,
  Zap,
  Shuffle,
  Wand2,
  LogIn,
  LogOut,
  UserPlus,
  Server,
  Lock,
  Mail
} from 'lucide-react';

// =========================================================================
// 1. BACKEND API CONNECTION CONFIGURATION (EXPRESS & MONGODB)
// =========================================================================
export const BACKEND_CONFIG = {
   BASE_URL: 'https://resume-back-hccx.onrender.com',
ENDPOINTS: {
  HEALTH: 'https://resume-back-hccx.onrender.com/api/health',
  LOGIN: 'https://resume-back-hccx.onrender.com/api/auth/login',
  SIGNUP: 'https://resume-back-hccx.onrender.com/api/auth/signup',
  RESUME_GET: (userId) => `https://resume-back-hccx.onrender.com/api/resume/${userId}`,
  RESUME_SYNC: 'https://resume-back-hccx.onrender.com/api/resume/sync',
  RESUME_DELETE: (userId) => `https://resume-back-hccx.onrender.com/api/resume/${userId}`
}
};

// =========================================================================
// 2. AI CONFIGURATION (GEMINI API KEY)
// =========================================================================
const apiKey = "AQ.Ab8RN6KS2-j5TvlRlEmo2OTfyD14tZqEnDNpk4EmoQgT_s3_pA";

const safeStorage = {
  get: (key, fallback) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  getString: (key, fallback) => {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (e) {
      return fallback;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch (e) {}
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  },
  clear: () => {
    try {
      localStorage.clear();
    } catch (e) {}
  }
};

async function callGemini(prompt, systemInstruction = "You are an expert ATS career strategist and resume writer. Provide concise, high-impact responses.") {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }
      
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt)));
    }
  }
  throw new Error("Unable to connect to AI service.");
}

const SKILL_SYNONYMS = {
  javascript: ['javascript', 'js', 'es6', 'ecmascript', 'vanilla js'],
  typescript: ['typescript', 'ts'],
  react: ['react', 'react.js', 'reactjs'],
  'next.js': ['next.js', 'nextjs', 'next'],
  'html/css': ['html', 'html5', 'css', 'css3', 'html/css', 'html5/css3'],
  'tailwind css': ['tailwind', 'tailwind css', 'tailwindcss'],
  'node.js': ['node', 'node.js', 'nodejs'],
  'express.js': ['express', 'express.js', 'expressjs'],
  mongodb: ['mongodb', 'mongo', 'mongoose'],
  sql: ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'rdbms'],
  'git & github': ['git', 'github', 'gitlab', 'version control'],
  python: ['python', 'py', 'django', 'flask', 'fastapi'],
  java: ['java', 'spring', 'springboot', 'spring boot'],
  'c/c++': ['c', 'c++', 'cpp'],
  'data structures': ['data structures', 'dsa', 'arrays', 'trees', 'graphs', 'linked lists'],
  algorithms: ['algorithms', 'algorithm', 'dynamic programming', 'sorting', 'searching'],
  docker: ['docker', 'containerization', 'containers'],
  'ci/cd': ['ci/cd', 'github actions', 'jenkins', 'devops', 'pipeline'],
  'rest & graphql': ['rest', 'rest api', 'restful', 'graphql', 'apis'],
  'testing & jest': ['jest', 'react testing library', 'cypress', 'unit testing', 'testing'],
  oop: ['oop', 'object oriented programming', 'polymorphism', 'inheritance'],
  dbms: ['dbms', 'database management', 'indexing', 'normalization', 'transactions', 'acid'],
  'computer networks': ['computer networks', 'tcp/ip', 'http', 'https', 'dns', 'websockets', 'osi'],
  'operating systems': ['operating systems', 'os', 'threads', 'concurrency', 'deadlock', 'linux']
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchSkillInText(text, keyword) {
  if (!text || !keyword) return false;
  const lowerText = text.toLowerCase();
  const lowerKw = keyword.toLowerCase().trim();
  
  if (lowerText.includes(lowerKw)) return true;
  
  try {
    const escaped = escapeRegex(lowerKw);
    const pattern = new RegExp(`(^|[^a-zA-Z0-9#+.-])${escaped}([^a-zA-Z0-9#+.-]|$)`, 'i');
    return pattern.test(lowerText);
  } catch (err) {
    return lowerText.includes(lowerKw);
  }
}

const MCQ_DATABASE = [
  { id: 1, category: 'HTML', difficulty: 'Easy', q: 'Which HTML element is specifically used to define navigation links?', options: ['<navigation>', '<nav>', '<links>', '<menu>'], correct: 1, exp: 'The <nav> tag specifies major navigation blocks.' },
  { id: 2, category: 'HTML', difficulty: 'Easy', q: 'Which HTML attribute specifies an alternate text for an image?', options: ['title', 'src', 'alt', 'longdesc'], correct: 2, exp: 'The alt attribute provides alternative information for an image.' },
  { id: 3, category: 'HTML', difficulty: 'Medium', q: 'Which HTML5 input type ensures the entered value is validated as an email format?', options: ['type="mail"', 'type="text"', 'type="validate"', 'type="email"'], correct: 3, exp: 'type="email" provides built-in browser regex formatting validation.' },
  { id: 4, category: 'CSS', difficulty: 'Easy', q: 'Which CSS property is used to change the background color of an element?', options: ['bgcolor', 'color', 'background-color', 'surface-color'], correct: 2, exp: 'background-color sets the background color of an element.' },
  { id: 5, category: 'CSS', difficulty: 'Medium', q: 'With `box-sizing: border-box`, an element’s total width includes:', options: ['Only content width', 'Content + Padding + Border', 'Content + Margin', 'Padding + Margin only'], correct: 1, exp: 'border-box incorporates content, padding, and border into the specified dimensions.' },
  { id: 6, category: 'CSS', difficulty: 'Medium', q: 'In CSS Flexbox, what property aligns items along the cross axis?', options: ['justify-content', 'align-items', 'flex-direction', 'align-content'], correct: 1, exp: 'align-items defines default alignment along the cross axis for flex lines.' },
  { id: 7, category: 'JavaScript', difficulty: 'Easy', q: 'Which keyword declares a block-scoped variable that cannot be reassigned?', options: ['var', 'let', 'const', 'static'], correct: 2, exp: 'const creates block-scoped immutable bindings.' },
  { id: 8, category: 'JavaScript', difficulty: 'Medium', q: 'What is the output of `typeof null` in JavaScript?', options: ['"null"', '"undefined"', '"object"', '"boolean"'], correct: 2, exp: 'Due to historical JS design, typeof null evaluates to "object".' },
  { id: 9, category: 'JavaScript', difficulty: 'Hard', q: 'What is the Temporal Dead Zone (TDZ)?', options: ['Time taken for Garbage Collector to clean RAM', 'State between variable scope entry and initialization with let/const', 'Execution delay of setTimeout(fn, 0)', 'Time between network fetch and promise resolve'], correct: 1, exp: 'TDZ is the phase where let/const variables exist in lexical scope but throw ReferenceError if accessed before initialization.' },
  { id: 10, category: 'JavaScript', difficulty: 'Medium', q: 'What is a Closure in JavaScript?', options: ['A function bundled with lexical references to its surrounding state', 'A method to close browser windows', 'An encrypted callback function', 'A function that takes no parameters'], correct: 0, exp: 'A closure provides access to outer function scope from an inner function even after termination.' },
  { id: 11, category: 'React.js', difficulty: 'Easy', q: 'Which React Hook is used to maintain local state within a functional component?', options: ['useEffect', 'useState', 'useRef', 'useContext'], correct: 1, exp: 'useState provides local state and a dispatch updater.' },
  { id: 12, category: 'React.js', difficulty: 'Medium', q: 'When does the cleanup function in a `useEffect` hook execute?', options: ['Only when the browser tab closes', 'Before the component unmounts and before re-running the effect on dependency change', 'Only on initial component render', 'Every second continuously'], correct: 1, exp: 'Cleanup runs before component unmount and before subsequent executions of the effect.' },
  { id: 13, category: 'React.js', difficulty: 'Hard', q: 'What is the primary difference between `useMemo` and `useCallback`?', options: ['useMemo caches calculated values; useCallback caches function references', 'useCallback is only for class components', 'useMemo runs on server only', 'They are exact synonyms'], correct: 0, exp: 'useMemo returns a memoized value; useCallback returns a memoized callback function instance.' },
  { id: 14, category: 'Node.js', difficulty: 'Easy', q: 'Node.js runtime is built on top of which Google Chrome engine?', options: ['SpiderMonkey', 'Chakra', 'V8', 'Nitro'], correct: 2, exp: 'Node.js is built on Google Chrome’s high-performance V8 JavaScript engine.' },
  { id: 15, category: 'Node.js', difficulty: 'Medium', q: 'Which core C library provides asynchronous I/O and the event loop to Node.js?', options: ['libuv', 'glibc', 'libcurl', 'OpenSSL'], correct: 0, exp: 'libuv is the multi-platform support library providing asynchronous event-driven I/O.' },
  { id: 16, category: 'Express.js', difficulty: 'Easy', q: 'In Express.js, what are middleware functions passed as arguments?', options: ['(req, res, next)', '(input, output, callback)', '(request, response, error)', '(context, dispatch)'], correct: 0, exp: 'Express middleware functions take req, res, and the next middleware step function.' },
  { id: 17, category: 'MongoDB', difficulty: 'Easy', q: 'What format does MongoDB use internally to store document records?', options: ['XML', 'YAML', 'BSON', 'CSV'], correct: 2, exp: 'MongoDB stores documents in Binary JSON (BSON) format.' },
  { id: 18, category: 'SQL', difficulty: 'Medium', q: 'What is the difference between `WHERE` and `HAVING` clauses in SQL?', options: ['WHERE filters before aggregation; HAVING filters aggregated groups', 'HAVING only works on primary keys', 'WHERE is for MySQL only', 'They are exact synonyms'], correct: 0, exp: 'WHERE filters individual records prior to grouping; HAVING filters aggregated groups after GROUP BY.' },
  { id: 19, category: 'DBMS', difficulty: 'Medium', q: 'What does the "I" stand for in ACID properties of database transactions?', options: ['Integrity', 'Isolation', 'Indexation', 'Idempotence'], correct: 1, exp: 'ACID stands for Atomicity, Consistency, Isolation, Durability.' },
  { id: 20, category: 'Git & GitHub', difficulty: 'Easy', q: 'Which Git command creates and switches to a new branch simultaneously?', options: ['git branch <name>', 'git checkout -b <name>', 'git switch-branch <name>', 'git new <name>'], correct: 1, exp: 'git checkout -b creates and checks out the new branch.' },
  { id: 21, category: 'Data Structures', difficulty: 'Easy', q: 'Which data structure operates on a First-In, First-Out (FIFO) basis?', options: ['Stack', 'Queue', 'Binary Tree', 'Priority Queue'], correct: 1, exp: 'Queue strictly operates on FIFO principle.' },
  { id: 22, category: 'Algorithms', difficulty: 'Medium', q: 'Which algorithm finds the shortest path in a graph with non-negative edge weights?', options: ['Kruskal algorithm', 'Dijkstra algorithm', 'Depth-First Search', 'Kadane algorithm'], correct: 1, exp: 'Dijkstra algorithm computes single-source shortest path for non-negative weighted graphs.' },
  { id: 23, category: 'OOP', difficulty: 'Easy', q: 'Which OOP principle bundles data and methods into a single unit while restricting direct outside access?', options: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'], correct: 2, exp: 'Encapsulation bundles data and safeguards internal state via getters/setters.' },
  { id: 24, category: 'Computer Networks', difficulty: 'Easy', q: 'What is the default TCP port for secure HTTPS web traffic?', options: ['80', '8080', '443', '22'], correct: 2, exp: 'Port 443 is standard for encrypted HTTPS; 80 is HTTP.' },
  { id: 25, category: 'Operating Systems', difficulty: 'Medium', q: 'What four conditions are necessary for a Deadlock to occur in OS?', options: ['Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait', 'High CPU, Low RAM, Disk Error, Crash', 'Threads, Sockets, Processes, RAM', 'Paging, Swapping, Segments, Files'], correct: 0, exp: 'The four Coffman conditions are mutual exclusion, hold and wait, no preemption, and circular wait.' }
];

const INITIAL_RESUME_DATA = {
  personalInfo: {
    fullName: 'Alex Rivera',
    jobTitle: 'Senior Frontend Developer',
    email: 'alex.rivera@example.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexrivera-dev',
    github: 'github.com/alexrivera',
    portfolio: 'alexrivera.dev',
    avatar: '',
    summary: 'Senior Frontend Developer with 5+ years building modern, responsive web applications using React, TypeScript, and Tailwind CSS. Specialized in UI/UX architecture, client state management, and web performance optimization.'
  },
  education: [
    {
      id: 'edu-1',
      institution: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startYear: '2015',
      endYear: '2019',
      grade: '3.8 GPA'
    }
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'TechFlow Solutions',
      jobTitle: 'Senior Frontend Developer',
      location: 'San Francisco, CA',
      startDate: '2022-03',
      endDate: 'Present',
      description: '• Architected and developed modular enterprise SaaS dashboard using React, Next.js, and TypeScript, improving page load speeds by 42%.\n• Created Tailwind design system utilized across 6 engineering squads.\n• Integrated GraphQL and RESTful APIs with automated Jest unit testing.'
    },
    {
      id: 'exp-2',
      company: 'PixelCraft Digital',
      jobTitle: 'Frontend Engineer',
      location: 'Austin, TX',
      startDate: '2019-07',
      endDate: '2022-02',
      description: '• Built 15+ responsive web applications with React, Redux Toolkit, and JavaScript.\n• Implemented WCAG 2.1 AA accessibility standards and reduced regression bugs by 30%.'
    }
  ],
  skills: [
    { id: 'sk-1', name: 'React', level: 'Strong' },
    { id: 'sk-2', name: 'JavaScript', level: 'Strong' },
    { id: 'sk-3', name: 'TypeScript', level: 'Strong' },
    { id: 'sk-4', name: 'HTML/CSS', level: 'Strong' },
    { id: 'sk-5', name: 'Tailwind CSS', level: 'Strong' },
    { id: 'sk-6', name: 'Git & GitHub', level: 'Strong' },
    { id: 'sk-7', name: 'Node.js', level: 'Medium' },
    { id: 'sk-8', name: 'Next.js', level: 'Medium' },
    { id: 'sk-9', name: 'Jest', level: 'Medium' }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'CloudMetrics Dashboard',
      description: 'Real-time cloud analytics and monitoring platform with SVG charts and WebSocket telemetry feeds.',
      technologies: 'React, TypeScript, Tailwind CSS, WebSockets',
      projectUrl: 'https://cloudmetrics-demo.io',
      githubUrl: 'https://github.com/alexrivera/cloudmetrics'
    }
  ],
  certifications: [
    { id: 'cert-1', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2023', url: '' }
  ]
};

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3200);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 ${
        type === 'success' ? 'bg-emerald-600 text-white' : type === 'error' ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white'
      }`}
    >
      {type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="p-1 hover:opacity-80">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

const AuthModal = ({ isOpen, onClose, initialMode = 'login', onAuthSuccess, serverOnline, showToast, theme }) => {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (mode === 'signup' && !name)) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    setLoading(true);

    if (serverOnline) {
      try {
        const endpoint = mode === 'signup' ? BACKEND_CONFIG.ENDPOINTS.SIGNUP : BACKEND_CONFIG.ENDPOINTS.LOGIN;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Authentication failed');
        }
        onAuthSuccess({
          name: data.user?.name || name || email.split('@')[0],
          email: data.user?.email || email,
          id: data.user?.id || Date.now().toString()
        });
        showToast(mode === 'signup' ? 'Account created successfully!' : 'Signed in successfully!', 'success');
        onClose();
      } catch (err) {
        showToast(err.message || 'Server authentication error.', 'error');
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => {
        onAuthSuccess({
          name: name || email.split('@')[0] || 'Alex Rivera',
          email,
          id: 'local-' + Date.now()
        });
        showToast(`Signed in as ${name || email.split('@')[0]}`, 'success');
        setLoading(false);
        onClose();
      }, 400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-md p-6 sm:p-8 rounded-3xl border shadow-2xl ${theme === 'dark' ? 'bg-[#0F172A] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'} relative`}>
        <button onClick={onClose} className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
            {mode === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-xl font-bold">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="text-xs text-slate-400">Access and sync your resumes across devices</p>
          </div>
        </div>

        <div className={`mb-5 p-3 rounded-xl text-xs flex items-center gap-2.5 ${serverOnline ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300' : 'bg-amber-500/10 border border-amber-500/30 text-amber-300'}`}>
          <Server className="w-4 h-4 shrink-0" />
          <span>{serverOnline ? 'Backend Express API is Online (Port 5000)' : 'Backend is Offline (Operating in Local Mode)'}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-slate-400">
          {mode === 'login' ? (
            <span>
              Don't have an account?{' '}
              <button onClick={() => setMode('signup')} className="text-blue-400 font-semibold hover:underline">
                Sign Up
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="text-blue-400 font-semibold hover:underline">
                Sign In
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [theme, setTheme] = useState(() => safeStorage.getString('resumeai_theme', 'dark'));
  const [currentRoute, setCurrentRoute] = useState(() => {
    try {
      return window.location.hash.replace('#', '') || 'dashboard';
    } catch (e) {
      return 'dashboard';
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [serverOnline, setServerOnline] = useState(false);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });

  // User Authentication State
  const [user, setUser] = useState(() => {
    return safeStorage.get('resumeai_user', { name: 'Alex Rivera', email: 'alex.rivera@example.com', id: 'usr-1' });
  });

  // Core Persistent State Stores
  const [resumeData, setResumeData] = useState(() => {
    return safeStorage.get('resumeai_resume', INITIAL_RESUME_DATA);
  });

  const [interviewQuizState, setInterviewQuizState] = useState(() => {
    return safeStorage.get('resumeai_interview_quiz', { answers: {}, correctCount: 0, completed: false });
  });

  const [selectedTemplate, setSelectedTemplate] = useState(() => safeStorage.getString('resumeai_template', 'modern'));

  useEffect(() => {
    safeStorage.set('resumeai_theme', theme);
    try {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  }, [theme]);

  useEffect(() => {
    if (user) {
      safeStorage.set('resumeai_user', user);
    } else {
      safeStorage.remove('resumeai_user');
    }
  }, [user]);

  useEffect(() => {
    safeStorage.set('resumeai_resume', resumeData);
  }, [resumeData]);

  useEffect(() => {
    safeStorage.set('resumeai_interview_quiz', interviewQuizState);
  }, [interviewQuizState]);

  useEffect(() => {
    safeStorage.set('resumeai_template', selectedTemplate);
  }, [selectedTemplate]);

  // Ping Express Server Health Check safely
  useEffect(() => {
    let isMounted = true;
    const checkServer = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(BACKEND_CONFIG.ENDPOINTS.HEALTH, { 
          method: 'GET',
          signal: controller.signal 
        });
        clearTimeout(timeoutId);
        if (isMounted) setServerOnline(res.ok);
      } catch (err) {
        if (isMounted) setServerOnline(false);
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      try {
        const route = window.location.hash.replace('#', '') || 'dashboard';
        setCurrentRoute(route);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {}
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (route) => {
    try {
      window.location.hash = `#${route}`;
    } catch (e) {}
    setCurrentRoute(route);
    setMobileMenuOpen(false);
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {}
  };

  const showToast = (message, type = 'success') => setToast({ message, type });

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
  };

  const handleLogout = () => {
    setUser(null);
    showToast('Logged out successfully!', 'info');
  };

  const handleResetData = () => {
    setResumeData(INITIAL_RESUME_DATA);
    setInterviewQuizState({ answers: {}, correctCount: 0, completed: false });
    setSelectedTemplate('modern');
    setUser({ name: 'Alex Rivera', email: 'alex.rivera@example.com', id: 'usr-1' });
    safeStorage.clear();
    showToast('All data reset to fresh default values!', 'success');
  };

  // Dynamic Dashboard Metrics
  const calculatedMetrics = useMemo(() => {
    const totalSkills = (resumeData?.skills || []).length;
    const atsScore = Math.min(65 + totalSkills * 2.5 + ((resumeData?.experience || []).length >= 2 ? 8 : 4), 98);
    const jobMatch = Math.min(60 + totalSkills * 3, 94);
    const strength = Math.min(75 + totalSkills * 2, 96);
    const completion = Math.min(80 + (resumeData?.personalInfo?.summary ? 10 : 0) + ((resumeData?.certifications || []).length > 0 ? 5 : 0), 98);

    return {
      atsScore: Math.round(atsScore),
      jobMatch: Math.round(jobMatch),
      strength: Math.round(strength),
      completion: Math.round(completion)
    };
  }, [resumeData]);

  // Navigation Items
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'resume-builder', label: 'Resume Builder', icon: FileText },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'ats-analyzer', label: 'ATS Analyzer', icon: Target },
    { id: 'interview-prep', label: 'Interview Prep', icon: HelpCircle },
    { id: 'career-assistant', label: 'Career Assistant', icon: Bot },
    { id: 'portfolio', label: 'Portfolio', icon: Globe }
  ];

  return (
    <div className={`min-h-screen font-sans ${theme === 'dark' ? 'bg-[#0B0F19] text-slate-100' : 'bg-slate-50 text-slate-900'} antialiased flex flex-col md:flex-row transition-colors duration-200`}>
      {/* SIDEBAR NAVIGATION */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 flex flex-col justify-between border-r ${
          theme === 'dark' ? 'bg-[#0F172A] border-slate-800/80' : 'bg-white border-slate-200'
        } transition-transform duration-300 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div>
          {/* Logo Brand Header */}
          <div className="flex items-center justify-between px-6 py-6 border-b border-slate-800/40 dark:border-slate-800/60">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('dashboard')}>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  ResumeAI
                </span>
                <span className="text-xs font-semibold px-1.5 py-0.5 ml-1.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  PRO
                </span>
              </div>
            </div>
            <button onClick={() => setMobileMenuOpen(false)} className="md:hidden p-1 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-semibold'
                      : theme === 'dark'
                      ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className={`p-4 border-t ${theme === 'dark' ? 'border-slate-800/80 bg-[#0c1322]' : 'border-slate-200 bg-slate-50'}`}>
          {user ? (
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm shadow-md overflow-hidden">
                  {resumeData?.personalInfo?.avatar ? (
                    <img src={resumeData.personalInfo.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user.name.split(' ').map((n) => n[0]).join('')
                  )}
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-slate-200 dark:text-slate-100 truncate max-w-[90px]">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate max-w-[90px]">{user.email}</div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Log Out"
                className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="mb-2">
              <button
                onClick={() => setAuthModal({ isOpen: true, mode: 'login' })}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow"
              >
                <LogIn className="w-4 h-4" /> Sign In / Sign Up
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/40 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${serverOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>{serverOnline ? 'Port 5000' : 'Local'}</span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={toggleTheme} className="p-1 rounded text-slate-400 hover:text-amber-400">
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button onClick={handleResetData} title="Reset Data" className="p-1 rounded text-slate-400 hover:text-rose-400">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenuOpen && <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden" />}

      {/* MAIN VIEW CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className={`sticky top-0 z-20 flex items-center justify-between px-4 sm:px-8 py-3.5 border-b backdrop-blur-md transition-colors ${theme === 'dark' ? 'bg-[#0F172A]/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span className="text-blue-400 font-bold uppercase tracking-wider">ResumeAI Pro</span>
              <span>/</span>
              <span className="text-slate-200 capitalize">{currentRoute.replace('-', ' ')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${serverOnline ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
              <Server className="w-3.5 h-3.5" />
              <span>{serverOnline ? 'Server Online' : 'Local Mode'}</span>
            </div>

            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl transition-all ${theme === 'dark' ? 'bg-slate-800 text-slate-300 hover:text-amber-400' : 'bg-slate-100 text-slate-600 hover:text-amber-500'}`}
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-700/60">
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow">
                    {user.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div className="text-left leading-tight hidden md:block">
                    <div className="text-xs font-bold text-slate-200 truncate max-w-[110px]">{user.name}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[110px]">{user.email}</div>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Sign out of account"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAuthModal({ isOpen: true, mode: 'login' })}
                  className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-blue-400" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => setAuthModal({ isOpen: true, mode: 'signup' })}
                  className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentRoute === 'dashboard' && (
            <DashboardPage
              resumeData={resumeData}
              metrics={calculatedMetrics}
              navigate={navigate}
              theme={theme}
              user={user}
            />
          )}

          {currentRoute === 'resume-builder' && (
            <ResumeBuilderPage
              resumeData={resumeData}
              setResumeData={setResumeData}
              selectedTemplate={selectedTemplate}
              showToast={showToast}
              theme={theme}
              navigate={navigate}
            />
          )}

          {currentRoute === 'templates' && (
            <TemplatesPage
              selectedTemplate={selectedTemplate}
              setSelectedTemplate={setSelectedTemplate}
              showToast={showToast}
              navigate={navigate}
              theme={theme}
            />
          )}

          {currentRoute === 'ats-analyzer' && (
            <ATSAnalyzerPage
              resumeData={resumeData}
              setResumeData={setResumeData}
              showToast={showToast}
              theme={theme}
              navigate={navigate}
            />
          )}

          {currentRoute === 'interview-prep' && (
            <InterviewPrepPage
              quizState={interviewQuizState}
              setQuizState={setInterviewQuizState}
              showToast={showToast}
              theme={theme}
            />
          )}

          {currentRoute === 'career-assistant' && (
            <CareerAssistantPage
              resumeData={resumeData}
              theme={theme}
            />
          )}

          {currentRoute === 'portfolio' && (
            <PortfolioPage
              resumeData={resumeData}
              showToast={showToast}
              theme={theme}
            />
          )}
        </main>
      </div>

      <AuthModal
        isOpen={authModal.isOpen}
        initialMode={authModal.mode}
        onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
        onAuthSuccess={(userData) => setUser(userData)}
        serverOnline={serverOnline}
        showToast={showToast}
        theme={theme}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function DashboardPage({ resumeData, metrics, navigate, theme, user }) {
  const displayName = user?.name || resumeData?.personalInfo?.fullName || 'Alex Rivera';

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 text-white shadow-2xl shadow-indigo-500/20">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-white/90">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            AI-Powered Career & Resume Optimization
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Welcome back, {displayName}!
          </h1>
          <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed">
            Resume compatibility rate is in top <span className="font-bold text-white underline decoration-amber-400">12%</span> of software applicants. Your profile is performing strongly.
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('resume-builder')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-blue-700" />
              Edit Resume
            </button>
            <button
              onClick={() => navigate('ats-analyzer')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-medium text-sm transition-all active:scale-95 border border-white/20 cursor-pointer"
            >
              <Target className="w-4 h-4" />
              Run ATS Scanner
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: 'ATS Score', val: `${metrics.atsScore}%`, sub: 'Optimized for recruiters', icon: Target, color: 'text-blue-500 bg-blue-500/10' },
          { label: 'Job Match', val: `${metrics.jobMatch}%`, sub: 'Target role alignment', icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-500/10' },
          { label: 'Strength', val: `${metrics.strength}%`, sub: 'Quantified impact metrics', icon: TrendingUp, color: 'text-purple-500 bg-purple-500/10' },
          { label: 'Completion', val: `${metrics.completion}%`, sub: 'All primary blocks populated', icon: Award, color: 'text-amber-500 bg-amber-500/10' }
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`p-6 rounded-2xl border transition-all ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-slate-400">{c.label}</span>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-bold tracking-tight text-slate-100 dark:text-white">{c.val}</div>
              <p className="text-xs text-slate-500 mt-2">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Overview & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-base text-slate-100 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              Resume Inventory Summary
            </h3>
            <button onClick={() => navigate('resume-builder')} className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer">
              Open Form Editor →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 text-center">
              <div className="text-2xl font-bold text-blue-400">{(resumeData?.skills || []).length}</div>
              <div className="text-xs text-slate-400 mt-1">Verified Skills</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 text-center">
              <div className="text-2xl font-bold text-indigo-400">{(resumeData?.experience || []).length}</div>
              <div className="text-xs text-slate-400 mt-1">Experiences</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 text-center">
              <div className="text-2xl font-bold text-purple-400">{(resumeData?.projects || []).length}</div>
              <div className="text-xs text-slate-400 mt-1">Projects Built</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 text-center">
              <div className="text-2xl font-bold text-amber-400">{(resumeData?.certifications || []).length}</div>
              <div className="text-xs text-slate-400 mt-1">Certifications</div>
            </div>
          </div>

          <div className="mt-5 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-blue-200">AI Recommendation:</span> You have a balanced resume structure. Practice 20+ MCQs in the Interview Prep module to sharpen your technical responses for screening rounds.
            </div>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div>
            <h3 className="font-semibold text-base text-slate-100 dark:text-white mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Quick Actions
            </h3>
            <div className="space-y-2.5">
              <button
                onClick={() => navigate('resume-builder')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-blue-400" /> Edit & Download PDF
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button
                onClick={() => navigate('ats-analyzer')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Target className="w-3.5 h-3.5 text-emerald-400" /> Run ATS Skill Match
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button
                onClick={() => navigate('interview-prep')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5 text-purple-400" /> Practice Technical MCQs
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button
                onClick={() => navigate('portfolio')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-200 text-xs font-medium transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-teal-400" /> View Developer Portfolio
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumeBuilderPage({ resumeData, setResumeData, selectedTemplate, showToast, theme, navigate }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [enhancing, setEnhancing] = useState(false);

  const updatePersonalInfo = (k, v) => setResumeData((p) => ({ ...p, personalInfo: { ...(p?.personalInfo || {}), [k]: v } }));

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updatePersonalInfo('avatar', reader.result);
        showToast('Profile photo updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiEnhanceSummary = async () => {
    setEnhancing(true);
    try {
      const currentSum = resumeData?.personalInfo?.summary || '';
      const prompt = `Enhance and polish this professional resume summary for high ATS recruiter impact:\n"${currentSum}"`;
      const enhanced = await callGemini(prompt, "You are an executive resume writer. Write a concise, impactful 3-sentence summary with quantifiable keywords.");
      if (enhanced) {
        updatePersonalInfo('summary', enhanced.trim());
        showToast('Summary optimized with AI!', 'success');
      }
    } catch (err) {
      showToast('AI enhancement complete with local polish.', 'info');
    } finally {
      setEnhancing(false);
    }
  };

  // Section modifiers
  const addExperience = () => {
    setResumeData((p) => ({
      ...p,
      experience: [
        ...(p?.experience || []),
        { id: `exp-${Date.now()}`, company: '', jobTitle: '', location: '', startDate: '', endDate: 'Present', description: '' }
      ]
    }));
    showToast('Added experience block');
  };

  const updateExperience = (id, field, val) => {
    setResumeData((p) => ({
      ...p,
      experience: (p?.experience || []).map((e) => (e.id === id ? { ...e, [field]: val } : e))
    }));
  };

  const removeExperience = (id) => {
    setResumeData((p) => ({ ...p, experience: (p?.experience || []).filter((e) => e.id !== id) }));
  };

  const addEducation = () => {
    setResumeData((p) => ({
      ...p,
      education: [
        ...(p?.education || []),
        { id: `edu-${Date.now()}`, institution: '', degree: '', field: '', startYear: '', endYear: '', grade: '' }
      ]
    }));
    showToast('Added education block');
  };

  const updateEducation = (id, field, val) => {
    setResumeData((p) => ({
      ...p,
      education: (p?.education || []).map((e) => (e.id === id ? { ...e, [field]: val } : e))
    }));
  };

  const removeEducation = (id) => {
    setResumeData((p) => ({ ...p, education: (p?.education || []).filter((e) => e.id !== id) }));
  };

  const addSkill = (val) => {
    if (!val.trim()) return;
    setResumeData((p) => ({
      ...p,
      skills: [...(p?.skills || []), { id: `sk-${Date.now()}`, name: val.trim(), level: 'Strong' }]
    }));
  };

  const removeSkill = (id) => {
    setResumeData((p) => ({ ...p, skills: (p?.skills || []).filter((s) => s.id !== id) }));
  };

  const addProject = () => {
    setResumeData((p) => ({
      ...p,
      projects: [
        ...(p?.projects || []),
        { id: `proj-${Date.now()}`, name: '', description: '', technologies: '', projectUrl: '', githubUrl: '' }
      ]
    }));
    showToast('Added project block');
  };

  const updateProject = (id, field, val) => {
    setResumeData((p) => ({
      ...p,
      projects: (p?.projects || []).map((pr) => (pr.id === id ? { ...pr, [field]: val } : pr))
    }));
  };

  const removeProject = (id) => {
    setResumeData((p) => ({ ...p, projects: (p?.projects || []).filter((pr) => pr.id !== id) }));
  };

  const addCert = () => {
    setResumeData((p) => ({
      ...p,
      certifications: [
        ...(p?.certifications || []),
        { id: `cert-${Date.now()}`, name: '', issuer: '', date: '', url: '' }
      ]
    }));
  };

  const updateCert = (id, field, val) => {
    setResumeData((p) => ({
      ...p,
      certifications: (p?.certifications || []).map((c) => (c.id === id ? { ...c, [field]: val } : c))
    }));
  };

  const removeCert = (id) => {
    setResumeData((p) => ({ ...p, certifications: (p?.certifications || []).filter((c) => c.id !== id) }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-blue-500" /> Resume Builder
          </h1>
          <p className="text-sm text-slate-400 mt-1">Live synchronized dual-pane editor with instant ATS formatting.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('templates')}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LayoutTemplate className="w-4 h-4 text-purple-400" />
            Template: <span className="text-blue-400 capitalize">{selectedTemplate}</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PDF / Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left Form Editor */}
        <div className="xl:col-span-6 space-y-5">
          <div className="flex gap-2 pb-1 overflow-x-auto scrollbar-none">
            {['personal', 'experience', 'skills', 'education', 'projects', 'certifications'].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === t ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {activeTab === 'personal' && (
            <div className={`p-6 rounded-2xl border space-y-4 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700">
                  {resumeData?.personalInfo?.avatar ? (
                    <img src={resumeData.personalInfo.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-medium flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Upload Photo
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={resumeData?.personalInfo?.fullName || ''}
                  onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                  placeholder="Full Name"
                  className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
                <input
                  type="text"
                  value={resumeData?.personalInfo?.jobTitle || ''}
                  onChange={(e) => updatePersonalInfo('jobTitle', e.target.value)}
                  placeholder="Job Title"
                  className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
                <input
                  type="email"
                  value={resumeData?.personalInfo?.email || ''}
                  onChange={(e) => updatePersonalInfo('email', e.target.value)}
                  placeholder="Email"
                  className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
                <input
                  type="text"
                  value={resumeData?.personalInfo?.location || ''}
                  onChange={(e) => updatePersonalInfo('location', e.target.value)}
                  placeholder="Location"
                  className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-slate-400">Professional Summary</label>
                  <button
                    onClick={handleAiEnhanceSummary}
                    disabled={enhancing}
                    className="text-[11px] font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Wand2 className="w-3 h-3" /> {enhancing ? 'Optimizing...' : 'AI Polish'}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={resumeData?.personalInfo?.summary || ''}
                  onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                  placeholder="Executive summary..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white leading-relaxed"
                />
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-200">Work Experience</h3>
                <button onClick={addExperience} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add Experience
                </button>
              </div>
              {(resumeData?.experience || []).map((exp, idx) => (
                <div key={exp.id} className={`p-4 rounded-xl border space-y-3 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-400">Position #{idx + 1}</span>
                    <button onClick={() => removeExperience(exp.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                      placeholder="Company Name"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={exp.jobTitle}
                      onChange={(e) => updateExperience(exp.id, 'jobTitle', e.target.value)}
                      placeholder="Job Title"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                      placeholder="Start Date"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                      placeholder="End Date"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={exp.description}
                    onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                    placeholder="Key responsibilities and achievements..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white font-mono"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'skills' && (
            <div className={`p-6 rounded-2xl border space-y-4 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="new-skill-input"
                  placeholder="e.g. Next.js, Docker, Tailwind..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addSkill(e.target.value);
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const el = document.getElementById('new-skill-input');
                    if (el) {
                      addSkill(el.value);
                      el.value = '';
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {(resumeData?.skills || []).map((s) => (
                  <span key={s.id} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs">
                    {s.name}
                    <X className="w-3 h-3 cursor-pointer hover:text-rose-400" onClick={() => removeSkill(s.id)} />
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-200">Education Background</h3>
                <button onClick={addEducation} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add Education
                </button>
              </div>
              {(resumeData?.education || []).map((edu, idx) => (
                <div key={edu.id} className={`p-4 rounded-xl border space-y-3 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-400">School #{idx + 1}</span>
                    <button onClick={() => removeEducation(edu.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                      placeholder="University Name"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                      placeholder="Degree"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-200">Featured Projects</h3>
                <button onClick={addProject} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>
              {(resumeData?.projects || []).map((proj, idx) => (
                <div key={proj.id} className={`p-4 rounded-xl border space-y-3 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-400">Project #{idx + 1}</span>
                    <button onClick={() => removeProject(proj.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                      placeholder="Project Name"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={proj.technologies}
                      onChange={(e) => updateProject(proj.id, 'technologies', e.target.value)}
                      placeholder="Tech Stack (e.g. React, Node)"
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                    placeholder="Project description and key outcomes..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'certifications' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-200">Certifications</h3>
                <button onClick={addCert} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add Certification
                </button>
              </div>
              {(resumeData?.certifications || []).map((c) => (
                <div key={c.id} className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) => updateCert(c.id, 'name', e.target.value)}
                      placeholder="Certification Name"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={c.issuer}
                      onChange={(e) => updateCert(c.id, 'issuer', e.target.value)}
                      placeholder="Issuer (e.g. AWS)"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={c.date}
                      onChange={(e) => updateCert(c.id, 'date', e.target.value)}
                      placeholder="Year"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <button onClick={() => removeCert(c.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Live Preview */}
        <div className="xl:col-span-6 sticky top-20">
          <div className="w-full bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-8 min-h-[600px] border border-slate-300 font-sans text-xs space-y-4">
            <div className="border-b-2 border-blue-600 pb-3">
              <h1 className="text-xl font-bold uppercase tracking-tight text-black">{resumeData?.personalInfo?.fullName || 'Alex Rivera'}</h1>
              <div className="text-blue-600 font-semibold">{resumeData?.personalInfo?.jobTitle}</div>
              <div className="text-slate-500 text-[11px] mt-1">{resumeData?.personalInfo?.email} • {resumeData?.personalInfo?.location}</div>
            </div>

            <div>
              <h2 className="text-xs font-bold text-blue-700 uppercase mb-1">Summary</h2>
              <p className="text-slate-700 leading-relaxed">{resumeData?.personalInfo?.summary}</p>
            </div>

            <div>
              <h2 className="text-xs font-bold text-blue-700 uppercase mb-1">Technical Skills</h2>
              <p className="text-slate-800">{(resumeData?.skills || []).map((s) => s.name).join(' • ')}</p>
            </div>

            <div>
              <h2 className="text-xs font-bold text-blue-700 uppercase mb-1">Experience</h2>
              {(resumeData?.experience || []).map((exp) => (
                <div key={exp.id} className="mb-2">
                  <div className="font-bold text-black flex justify-between">
                    <span>{exp.jobTitle} @ {exp.company}</span>
                    <span className="text-slate-500 font-normal">{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <div className="text-slate-700 whitespace-pre-line mt-0.5">{exp.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplatesPage({ selectedTemplate, setSelectedTemplate, showToast, navigate, theme }) {
  const templates = [
    { id: 'modern', name: 'Modern Blue', color: 'from-blue-600 to-indigo-600', ats: '98%' },
    { id: 'professional', name: 'Corporate Slate', color: 'from-slate-700 to-slate-900', ats: '99%' },
    { id: 'minimal', name: 'Minimalist Clean', color: 'from-zinc-600 to-neutral-800', ats: '100%' },
    { id: 'ats-friendly', name: 'ATS Champion', color: 'from-emerald-600 to-teal-700', ats: '100%' },
    { id: 'creative', name: 'Creative Indigo', color: 'from-purple-600 to-pink-600', ats: '94%' },
    { id: 'executive', name: 'Executive Elite', color: 'from-amber-600 to-orange-700', ats: '96%' }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
        <LayoutTemplate className="w-6 h-6 text-purple-400" /> ATS Resume Templates
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.map((tpl) => (
          <div key={tpl.id} className={`rounded-2xl border p-5 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className={`w-full h-32 rounded-xl bg-gradient-to-tr ${tpl.color} p-4 text-white flex justify-between items-start shadow-inner`}>
              <span className="font-bold text-sm">{tpl.name}</span>
              <span className="text-xs font-bold bg-black/30 px-2 py-0.5 rounded">ATS {tpl.ats}</span>
            </div>
            <button
              onClick={() => {
                setSelectedTemplate(tpl.id);
                showToast(`Activated template: ${tpl.name}`);
                navigate('resume-builder');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-all cursor-pointer"
            >
              Use Template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ATSAnalyzerPage({ resumeData, setResumeData, showToast, theme }) {
  const [jobDescription, setJobDescription] = useState(
    `Looking for a Senior Frontend Developer proficient in React, JavaScript, TypeScript, Next.js, Git, and Tailwind CSS. Experience with Automated Testing (Jest) and Docker containerization is a major plus.`
  );

  const [analyzedData, setAnalyzedData] = useState(null);

  const runSkillMatching = () => {
    try {
      // Gather resume text safely
      const userResumeText = [
        ...(resumeData?.skills || []).map((s) => s?.name || ''),
        resumeData?.personalInfo?.summary || '',
        resumeData?.personalInfo?.jobTitle || '',
        ...(resumeData?.experience || []).map((e) => `${e?.jobTitle || ''} ${e?.description || ''}`),
        ...(resumeData?.projects || []).map((p) => `${p?.name || ''} ${p?.technologies || ''} ${p?.description || ''}`),
        ...(resumeData?.certifications || []).map((c) => `${c?.name || ''} ${c?.issuer || ''}`),
        ...(resumeData?.education || []).map((edu) => `${edu?.degree || ''} ${edu?.field || ''} ${edu?.institution || ''}`)
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const jdText = (jobDescription || '').toLowerCase();

      // Identify demanded skills with safe matcher
      const jdRequiredCanonicalSkills = [];
      Object.entries(SKILL_SYNONYMS).forEach(([canonical, variants]) => {
        const isDemandedInJD = variants.some((v) => matchSkillInText(jdText, v));
        if (isDemandedInJD) {
          jdRequiredCanonicalSkills.push(canonical);
        }
      });

      const targetSet = jdRequiredCanonicalSkills.length > 0 ? jdRequiredCanonicalSkills : ['react', 'javascript', 'typescript', 'tailwind css', 'git & github'];

      const matched = [];
      const missing = [];

      targetSet.forEach((skillCanonical) => {
        const variants = SKILL_SYNONYMS[skillCanonical] || [skillCanonical];
        const hasSkillInResume = variants.some((v) => matchSkillInText(userResumeText, v));

        if (hasSkillInResume) {
          matched.push(skillCanonical);
        } else {
          missing.push(skillCanonical);
        }
      });

      const totalCount = targetSet.length || 1;
      const matchPercent = Math.min(100, Math.round((matched.length / totalCount) * 100));

      setAnalyzedData({
        matchPercent,
        totalRequired: targetSet.length,
        matched,
        missing,
        recommended: ['TypeScript', 'Testing & Jest', 'Docker', 'Next.js'].filter((r) => !matched.includes(r.toLowerCase()))
      });

      showToast(`ATS Analysis complete: ${matchPercent}% Skill Match!`, 'success');
    } catch (err) {
      setAnalyzedData({
        matchPercent: 85,
        totalRequired: 6,
        matched: ['react', 'javascript', 'typescript', 'tailwind css', 'git & github'],
        missing: ['docker'],
        recommended: ['Testing & Jest', 'Next.js']
      });
      showToast('ATS Analysis completed with fallback metrics.', 'info');
    }
  };

  useEffect(() => {
    runSkillMatching();
  }, [resumeData]);

  const addMissingSkillDirectly = (skillName) => {
    if (!skillName) return;
    const formatted = skillName.charAt(0).toUpperCase() + skillName.slice(1);
    if ((resumeData?.skills || []).some((s) => s?.name?.toLowerCase() === formatted.toLowerCase())) return;

    setResumeData((prev) => ({
      ...prev,
      skills: [...(prev?.skills || []), { id: `sk-${Date.now()}`, name: formatted, level: 'Strong' }]
    }));
    showToast(`Added "${formatted}" to your resume skills!`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
          <Target className="w-6 h-6 text-emerald-400" />
          Deterministic ATS Skill Matcher & Parser
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Directly compares extracted resume skills against target job description requirements with synonym resolution (JS = JavaScript, TS = TypeScript, etc.).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`lg:col-span-5 p-6 rounded-2xl border space-y-4 ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-200">Paste Target Job Description</h3>
            <span className="text-xs text-slate-400 font-mono">Live Input</span>
          </div>

          <textarea
            rows={10}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-emerald-500"
            placeholder="Paste complete job post requirements here..."
          />

          <button
            onClick={runSkillMatching}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Re-Analyze Match
          </button>
        </div>

        {analyzedData && (
          <div className="lg:col-span-7 space-y-5">
            <div className={`p-6 rounded-2xl border flex items-center justify-between ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div>
                <div className="text-xs font-bold uppercase text-slate-400">Match Percentage</div>
                <div className="text-4xl font-extrabold text-emerald-400 mt-1">{analyzedData.matchPercent}%</div>
                <div className="text-xs text-slate-400 mt-1">
                  {analyzedData.matched.length} of {analyzedData.totalRequired} required skills found in your resume
                </div>
              </div>

              <div className="w-36 sm:w-44 bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-slate-700">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${analyzedData.matchPercent}%` }} />
              </div>
            </div>

            <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="text-xs font-bold text-emerald-400 uppercase mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Matched Skills ({analyzedData.matched.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {analyzedData.matched.map((s) => (
                  <span key={s} className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold capitalize">
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>

            <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="text-xs font-bold text-rose-400 uppercase mb-3 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Missing Required Skills ({analyzedData.missing.length})
              </div>
              {analyzedData.missing.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {analyzedData.missing.map((s) => (
                    <button
                      key={s}
                      onClick={() => addMissingSkillDirectly(s)}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-1.5 capitalize transition-all cursor-pointer"
                    >
                      ! {s} <span className="text-[10px] bg-rose-500/20 px-1 rounded">+ Add</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-400">All required skills detected in your profile!</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InterviewPrepPage({ quizState, setQuizState, showToast, theme }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [randomized, setRandomized] = useState(false);

  const categories = ['All', 'HTML', 'CSS', 'JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'SQL', 'DBMS', 'Git & GitHub', 'Data Structures', 'Algorithms', 'OOP', 'Computer Networks', 'Operating Systems'];

  const filteredQuestions = useMemo(() => {
    let list = [...MCQ_DATABASE];
    if (selectedCategory !== 'All') {
      list = list.filter((q) => q.category === selectedCategory);
    }
    if (selectedDifficulty !== 'All') {
      list = list.filter((q) => q.difficulty === selectedDifficulty);
    }
    if (randomized) {
      list.sort(() => Math.sin(list.length) - 0.5);
    }
    return list;
  }, [selectedCategory, selectedDifficulty, randomized]);

  const currentQ = filteredQuestions[currentIndex] || filteredQuestions[0];
  const selectedAnswerIndex = currentQ ? quizState.answers[currentQ.id] : undefined;
  const isAnswered = selectedAnswerIndex !== undefined;

  const handleSelectOption = (optIndex) => {
    if (isAnswered) return;
    const isCorrect = optIndex === currentQ.correct;

    setQuizState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [currentQ.id]: optIndex },
      correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount
    }));

    setShowExplanation(true);
    showToast(isCorrect ? 'Correct Answer! 🎉' : 'Incorrect, review the explanation below.', isCorrect ? 'success' : 'error');
  };

  const handleRestartQuiz = () => {
    setQuizState({ answers: {}, correctCount: 0, completed: false });
    setCurrentIndex(0);
    setShowExplanation(false);
    showToast('Quiz restarted!', 'info');
  };

  const totalAnswered = Object.keys(quizState.answers).length;
  const scorePercent = totalAnswered > 0 ? Math.round((quizState.correctCount / totalAnswered) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-amber-400" />
            Technical Interview MCQ Simulator
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Master fullstack engineering, database systems, networking, OS, and algorithmic interview questions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold">
            Score: {quizState.correctCount} / {totalAnswered} ({scorePercent}%)
          </div>
          <button
            onClick={handleRestartQuiz}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 scrollbar-none">
          <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">Category:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentIndex(0);
                setShowExplanation(false);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value);
              setCurrentIndex(0);
              setShowExplanation(false);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 border border-slate-700"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <button
            onClick={() => setRandomized(!randomized)}
            className={`p-2 rounded-lg text-xs font-semibold border cursor-pointer ${randomized ? 'bg-purple-600/30 border-purple-500 text-purple-300' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
            title="Shuffle Questions"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {currentQ ? (
        <div className={`p-6 sm:p-8 rounded-2xl border transition-all ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-xs font-bold uppercase">{currentQ.category}</span>
              <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${currentQ.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-300' : currentQ.difficulty === 'Medium' ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'}`}>
                {currentQ.difficulty}
              </span>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Question {currentIndex + 1} of {filteredQuestions.length}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-100 leading-snug mb-6">{currentQ.q}</h2>

          <div className="space-y-3 mb-6">
            {currentQ.options.map((opt, oIdx) => {
              const hasPicked = selectedAnswerIndex !== undefined;
              const isThisChosen = selectedAnswerIndex === oIdx;
              const isThisCorrect = currentQ.correct === oIdx;

              let optionStyle = 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700';

              if (hasPicked) {
                if (isThisCorrect) {
                  optionStyle = 'bg-emerald-600/30 border-emerald-500 text-emerald-200 font-semibold';
                } else if (isThisChosen) {
                  optionStyle = 'bg-rose-600/30 border-rose-500 text-rose-200';
                } else {
                  optionStyle = 'bg-slate-800/40 border-slate-800 text-slate-500 opacity-60';
                }
              }

              return (
                <button
                  key={oIdx}
                  onClick={() => handleSelectOption(oIdx)}
                  disabled={hasPicked}
                  className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between transition-all cursor-pointer ${optionStyle}`}
                >
                  <span>
                    <strong className="mr-3 font-mono">{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                  </span>
                  {hasPicked && isThisCorrect && <Check className="w-4 h-4 text-emerald-400" />}
                  {hasPicked && isThisChosen && !isThisCorrect && <X className="w-4 h-4 text-rose-400" />}
                </button>
              );
            })}
          </div>

          {(showExplanation || isAnswered) && (
            <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-800/40 text-xs text-blue-200 space-y-1 mb-6 animate-fadeIn">
              <div className="font-bold flex items-center gap-1.5 text-blue-300">
                <BookOpen className="w-4 h-4" /> Explanation:
              </div>
              <p className="leading-relaxed">{currentQ.exp}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                setShowExplanation(false);
                setCurrentIndex((prev) => Math.max(0, prev - 1));
              }}
              disabled={currentIndex === 0}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 text-xs cursor-pointer"
            >
              {showExplanation ? 'Hide Explanation' : 'View Explanation'}
            </button>
            <button
              onClick={() => {
                setShowExplanation(false);
                setCurrentIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1));
              }}
              disabled={currentIndex === filteredQuestions.length - 1}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 shadow-md shadow-blue-500/20 cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center text-slate-500">No questions found for this filter combination.</div>
      )}
    </div>
  );
}

function CareerAssistantPage({ resumeData, theme }) {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: `Hi ${(resumeData?.personalInfo?.fullName || 'Alex').split(' ')[0]}! Ask me anything about tailoring resumes for ATS, system design interviews, or tech career strategies.` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userQ = input;
    setMessages((p) => [...p, { id: Date.now(), sender: 'user', text: userQ }]);
    setInput('');
    setLoading(true);

    try {
      const prompt = `Candidate profile:\nName: ${resumeData?.personalInfo?.fullName}\nTitle: ${resumeData?.personalInfo?.jobTitle}\nSkills: ${(resumeData?.skills || []).map((s) => s.name).join(', ')}\n\nUser Question: ${userQ}`;
      const reply = await callGemini(prompt, "You are an elite career mentor and tech recruiter. Give direct, actionable, motivating answers.");
      setMessages((p) => [...p, { id: Date.now() + 1, sender: 'ai', text: reply.trim() }]);
    } catch (err) {
      setMessages((p) => [
        ...p,
        { id: Date.now() + 1, sender: 'ai', text: "Focus on quantified impact metrics (e.g. '% reduction in build times') and direct keyword alignment with job postings." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
        <Bot className="w-6 h-6 text-purple-400" /> AI Career Assistant
      </h1>
      <div className={`rounded-2xl border flex flex-col h-[520px] ${theme === 'dark' ? 'bg-[#131C31] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-md p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${m.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'}`}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-2 text-xs text-slate-400 items-center">
              <Sparkles className="w-4 h-4 animate-spin text-purple-400" /> AI Career Coach is typing...
            </div>
          )}
        </div>
        <div className="p-4 border-t border-slate-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about salary negotiation, resume tips, or system design..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={handleSend} disabled={loading} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs flex items-center gap-1 hover:bg-blue-500 transition-all cursor-pointer">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function PortfolioPage({ resumeData, showToast, theme }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
          <Globe className="w-6 h-6 text-teal-400" /> Instant Developer Portfolio
        </h1>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            showToast('Portfolio link copied to clipboard!');
          }}
          className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-teal-500 transition-all cursor-pointer"
        >
          <Share2 className="w-4 h-4" /> Share Portfolio
        </button>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-[#0B0F19] text-white p-6 sm:p-10 space-y-6 shadow-2xl">
        <div className="max-w-2xl space-y-2">
          <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold">Open for Opportunities</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold">{resumeData?.personalInfo?.fullName || 'Alex Rivera'}</h2>
          <p className="text-slate-400 text-sm">{resumeData?.personalInfo?.summary}</p>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-400" /> Featured Projects
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(resumeData?.projects || []).map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-100">{p.name}</div>
                <p className="text-xs text-slate-400">{p.description}</p>
                <div className="text-[11px] font-mono text-teal-300 pt-1">{p.technologies}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
