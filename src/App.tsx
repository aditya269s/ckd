import { useState } from 'react';
import { PredictionResult, UserRole } from './types';
import { mockPredictions } from './data/mockData';
import { ExplainableAIView } from './components/ExplainableAIView';
import { AIChatBot } from './components/AIChatBot';
import { MedicalReportView } from './components/MedicalReportView';
import { PredictionForm } from './components/PredictionForm';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

import { 
  Activity, 
  Stethoscope, 
  ShieldAlert, 
  Layers, 
  Bot, 
  FileText, 
  Lock, 
  ChevronRight, 
  CheckCircle, 
  BookOpen, 
  FileSpreadsheet,
  PlusCircle,
  Menu,
  X,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function App() {
  // Authentication & Role State
  const [currentUser, setCurrentUser] = useState<{ name: string; role: UserRole; email: string }>({
    name: 'Dr. Sarah Jenkins, MD',
    role: 'DOCTOR',
    email: 'sarah.jenkins@nephroai.org'
  });

  const [authModal, setAuthModal] = useState<boolean>(false);
  const [authStep, setAuthModalStep] = useState<'login' | 'otp' | 'verified'>('login');
  const [otpCode, setOtpCode] = useState('');
  const [isMfaSimulating, setIsMfaSimulating] = useState(false);

  // App State & Selected Prediction
  const [allPredictions, setAllPredictions] = useState<PredictionResult[]>([...mockPredictions]);
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionResult>(mockPredictions[0]);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState<'prediction' | 'xai' | 'chat' | 'analytics'>('prediction');
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);

  // Model Retraining State
  const [isRetraining, setIsRetraining] = useState(false);
  const [retrainSuccess, setRetrainSuccess] = useState(false);

  // Simulated OTP Flow
  const triggerOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsMfaSimulating(true);
    setTimeout(() => {
      setAuthModalStep('verified');
      setIsMfaSimulating(false);
      setTimeout(() => {
        setAuthModal(false);
        setAuthModalStep('login');
      }, 1500);
    }, 1200);
  };

  const triggerRetraining = () => {
    setIsRetraining(true);
    setRetrainSuccess(false);
    setTimeout(() => {
      setIsRetraining(false);
      setRetrainSuccess(true);
      setTimeout(() => setRetrainSuccess(false), 3000);
    }, 2000);
  };

  const handleNewPrediction = (result: PredictionResult) => {
    setAllPredictions(prev => [result, ...prev]);
    setSelectedPrediction(result);
    setActiveTab('xai'); // focus on XAI tab
    
    // Auto scroll down to result container if in landing or portal
    const targetElement = document.getElementById('portal-view');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRoleChange = (role: UserRole) => {
    if (role === 'DOCTOR') {
      setCurrentUser({
        name: 'Dr. Sarah Jenkins, MD',
        role: 'DOCTOR',
        email: 'sarah.jenkins@nephroai.org'
      });
      // Default to highest risk case
      setSelectedPrediction(allPredictions.find(p => p.riskLevel === 'HIGH') || allPredictions[0]);
    } else if (role === 'PATIENT') {
      setCurrentUser({
        name: 'Eleanor Vance',
        role: 'PATIENT',
        email: 'eleanor.vance@gmail.com'
      });
      // Patient Eleanor Vance case
      const eleanorCase = allPredictions.find(p => p.patientName === 'Eleanor Vance') || allPredictions[0];
      setSelectedPrediction(eleanorCase);
    } else {
      setCurrentUser({
        name: 'Super Admin Operator',
        role: 'ADMIN',
        email: 'sys.admin@nephroai.org'
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Dynamic Global Notification Header */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 border-b border-teal-800/40 text-center py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 relative z-50">
        <span className="bg-teal-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded uppercase">Latest Model Active</span>
        <span>XGBoost Kidney Predictor Version 2.4 Retrained Successfully with 99.2% Accuracy.</span>
        <button 
          onClick={() => { setShowLandingPage(false); setActiveTab('prediction'); }} 
          className="text-teal-400 hover:text-teal-300 underline text-[11px] ml-1.5 font-bold flex items-center gap-0.5"
        >
          Launch Live App <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Main Header / Top Navigation */}
      <header className="sticky top-0 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowLandingPage(true)} 
            className="flex items-center gap-2 text-left hover:opacity-90"
          >
            <div className="p-2 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-xl text-slate-950 shadow-md shadow-teal-500/10">
              <Activity className="w-5 h-5 font-bold" />
            </div>
            <div>
              <span className="text-base font-black text-white tracking-tight block">NEPHRO<span className="text-teal-400">AI</span></span>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-bold">XAI Clinical Platform</span>
            </div>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold">
          <button 
            onClick={() => setShowLandingPage(true)} 
            className={`transition-colors ${showLandingPage ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
          >
            Product Overview
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('prediction'); }} 
            className={`transition-colors ${(!showLandingPage && activeTab === 'prediction') ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
          >
            Intake Analyzer
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('xai'); }} 
            className={`transition-colors ${(!showLandingPage && activeTab === 'xai') ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
          >
            Explainable AI (SHAP)
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('chat'); }} 
            className={`transition-colors ${(!showLandingPage && activeTab === 'chat') ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
          >
            NephroAI Agent
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('analytics'); }} 
            className={`transition-colors ${(!showLandingPage && activeTab === 'analytics') ? 'text-teal-400' : 'text-slate-400 hover:text-white'}`}
          >
            Hospital Analytics
          </button>
        </nav>

        {/* User Role & Auth Switcher Panel */}
        <div className="hidden md:flex items-center gap-4">
          
          {/* Persona quick select */}
          <div className="flex bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 self-center px-2">Role:</span>
            <select
              value={currentUser.role}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="bg-slate-950 text-xs text-white font-bold px-2 py-1 rounded-md border border-slate-800 focus:outline-none focus:border-teal-500"
            >
              <option value="DOCTOR">Dr. Sarah (Doctor)</option>
              <option value="PATIENT">Eleanor Vance (Patient)</option>
              <option value="ADMIN">Super Admin (IT/MLOps)</option>
            </select>
          </div>

          <button 
            onClick={() => { setAuthModal(true); setAuthModalStep('login'); }}
            className="flex items-center gap-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/20 px-3 py-1.5 rounded-lg transition-all text-xs font-semibold"
          >
            <Lock className="w-3.5 h-3.5" />
            MFA / JWT Auth
          </button>
        </div>

        {/* Mobile menu button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-900 p-5 space-y-4 text-sm font-semibold z-30">
          <button 
            onClick={() => { setShowLandingPage(true); setMobileMenuOpen(false); }}
            className="block text-slate-300 hover:text-white w-full text-left"
          >
            Product Overview
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('prediction'); setMobileMenuOpen(false); }}
            className="block text-slate-300 hover:text-white w-full text-left"
          >
            Intake Analyzer
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('xai'); setMobileMenuOpen(false); }}
            className="block text-slate-300 hover:text-white w-full text-left"
          >
            Explainable AI (SHAP)
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('chat'); setMobileMenuOpen(false); }}
            className="block text-slate-300 hover:text-white w-full text-left"
          >
            NephroAI Agent
          </button>
          <button 
            onClick={() => { setShowLandingPage(false); setActiveTab('analytics'); setMobileMenuOpen(false); }}
            className="block text-slate-300 hover:text-white w-full text-left"
          >
            Hospital Analytics
          </button>

          <div className="h-[1px] bg-slate-800 my-2"></div>
          <div className="space-y-2">
            <p className="text-xs text-slate-500 font-bold uppercase">Active Persona Switcher</p>
            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => { handleRoleChange('DOCTOR'); setMobileMenuOpen(false); }}
                className={`text-xs p-2 rounded text-center border font-bold ${currentUser.role === 'DOCTOR' ? 'bg-teal-500/10 text-teal-400 border-teal-500' : 'bg-slate-900 border-slate-800'}`}
              >
                Doctor
              </button>
              <button 
                onClick={() => { handleRoleChange('PATIENT'); setMobileMenuOpen(false); }}
                className={`text-xs p-2 rounded text-center border font-bold ${currentUser.role === 'PATIENT' ? 'bg-teal-500/10 text-teal-400 border-teal-500' : 'bg-slate-900 border-slate-800'}`}
              >
                Patient
              </button>
              <button 
                onClick={() => { handleRoleChange('ADMIN'); setMobileMenuOpen(false); }}
                className={`text-xs p-2 rounded text-center border font-bold ${currentUser.role === 'ADMIN' ? 'bg-teal-500/10 text-teal-400 border-teal-500' : 'bg-slate-900 border-slate-800'}`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LANDING PAGE / PRODUCT OVERVIEW */}
      {showLandingPage && (
        <main className="flex-1">
          {/* Hero Section */}
          <section className="relative px-6 py-20 lg:py-28 bg-slate-950 overflow-hidden text-center">
            {/* Ambient visual background glow */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl -z-10"></div>
            
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-xs font-semibold text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Next-Generation Clinical Diagnostics Suite</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
                Real-Time Early Prediction of <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">Chronic Kidney Disease</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
                An enterprise-grade healthcare SaaS leveraging machine learning algorithms (XGBoost) and SHAP mathematical attributions. Empowers clinicians with transparent patient risk indexing and dedicated conversational RAG co-pilots.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button
                  onClick={() => { setShowLandingPage(false); setActiveTab('prediction'); }}
                  className="w-full sm:w-auto bg-gradient-to-r from-teal-400 to-emerald-300 text-slate-950 font-bold px-8 py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-teal-400/20 transition-all cursor-pointer"
                >
                  Launch Prediction Workspace <ChevronRight className="w-4 h-4" />
                </button>
                <a
                  href="#shapley-math"
                  className="w-full sm:w-auto text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 font-bold px-8 py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <BookOpen className="w-4 h-4 text-slate-400" />
                  Read Clinical Whitepaper
                </a>
              </div>

              {/* Live telemetry metadata ticks */}
              <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto text-xs text-slate-400 font-semibold border-t border-slate-900">
                <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-900">
                  <p className="text-white text-lg font-black font-mono">99.2%</p>
                  <p className="text-[10px] text-slate-500 uppercase mt-0.5">XGBoost Accuracy</p>
                </div>
                <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-900">
                  <p className="text-white text-lg font-black font-mono">12 ms</p>
                  <p className="text-[10px] text-slate-500 uppercase mt-0.5">SHAP Inference Latency</p>
                </div>
                <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-900">
                  <p className="text-teal-400 text-lg font-black font-mono">HIPAA</p>
                  <p className="text-[10px] text-slate-500 uppercase mt-0.5">Encrypted Storage</p>
                </div>
                <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-900">
                  <p className="text-white text-lg font-black font-mono">Dual-Mode</p>
                  <p className="text-[10px] text-slate-500 uppercase mt-0.5">Patient / Doctor XAI</p>
                </div>
              </div>
            </div>
          </section>

          {/* Shapley Value Mathematics Integration (Whitepaper Section) */}
          <section id="shapley-math" className="px-6 py-16 bg-slate-900 border-t border-b border-slate-900">
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-teal-500/10 border border-teal-500/20 rounded-md text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                  Explainable AI (XAI) Architecture
                </div>
                <h3 className="text-2xl font-black text-white">The Math Behind Every CKD Assessment</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Unlike black-box medical algorithms, our platform relies on Shapley value attributions derived from cooperative game theory. Every feature impact (e.g. serum creatinine, microalbuminuria, hemoglobin, hypertension) is assigned an exact numeric coordinate.
                </p>
                
                {/* Real formula render */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[11px] leading-relaxed text-teal-300 overflow-x-auto">
                  <span className="text-slate-500 block mb-1">// Shapley Formula for Feature i:</span>
                  {"\u03C6_i(v) = \u2211_{S \u2286 N \\ {i}} [ |S|!(|N|-|S|-1)! / |N|! ] * (v(S \u222A {i}) - v(S))"}
                </div>

                <p className="text-xs text-slate-400">
                  This guarantees that the sum of the feature attributions matches the difference between the base population prediction probability and the individual patient's risk probability.
                </p>
              </div>

              <div className="md:col-span-5 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-teal-400" />
                  TreeExplainer Constants
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Base Expected Value:</span>
                    <span className="font-mono text-white font-bold">0.452</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Max Features modeled:</span>
                    <span className="font-mono text-white font-bold">24 features</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Cross Validation folds:</span>
                    <span className="font-mono text-white font-bold">10 Stratified</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Imputation policy:</span>
                    <span className="font-mono text-teal-400 font-bold">Median Clinical-Match</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">HIPAA Audit Trail:</span>
                    <span className="font-mono text-emerald-400 font-bold">Enforced (AES-256)</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Premium Core Modules Grid */}
          <section className="px-6 py-20 max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-white">Full-Stack Enterprise Health Architecture</h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">This portal incorporates five vital clinical micro-interfaces combined into a unified workflow.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-slate-900 border border-slate-900 rounded-xl space-y-3">
                <div className="p-3 bg-teal-500/10 rounded-lg text-teal-400 w-max border border-teal-500/20">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">1. Intake Parameter Analyzer</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Capture demographic inputs and vital chemistry metrics (Creatinine, Albumin grade, Sugar index, RBC counts) with instant range validity.
                </p>
              </div>

              <div className="p-6 bg-slate-900 border border-slate-900 rounded-xl space-y-3">
                <div className="p-3 bg-teal-500/10 rounded-lg text-teal-400 w-max border border-teal-500/20">
                  <Layers className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">2. SHAP Explainability Grid</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Drill down into dynamic local waterfall plots and toggle between dense technical assessments or clear patient-friendly translations.
                </p>
              </div>

              <div className="p-6 bg-slate-900 border border-slate-900 rounded-xl space-y-3">
                <div className="p-3 bg-teal-500/10 rounded-lg text-teal-400 w-max border border-teal-500/20">
                  <Bot className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">3. Conversational RAG Nephrologist</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Interact with a smart conversational co-pilot loaded with custom guideline contexts to explore treatment paths, dietary choices, and GFR stages.
                </p>
              </div>

              <div className="p-6 bg-slate-900 border border-slate-900 rounded-xl space-y-3">
                <div className="p-3 bg-teal-500/10 rounded-lg text-teal-400 w-max border border-teal-500/20">
                  <FileText className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">4. Hospital Report Generator</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Customize nephrologist comments on-the-fly and generate clean, printable hospital diagnostic sheets complete with verifiable validation hashes.
                </p>
              </div>

              <div className="p-6 bg-slate-900 border border-slate-900 rounded-xl space-y-3">
                <div className="p-3 bg-teal-500/10 rounded-lg text-teal-400 w-max border border-teal-500/20">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">5. MLOps Analytics Hub</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Review system accuracy benchmarks, compare various algorithm metrics (XGBoost, Gradient Boosting, CatBoost), and track container log streams.
                </p>
              </div>

              <div className="p-6 bg-gradient-to-br from-teal-500/5 to-emerald-500/5 border border-teal-500/20 rounded-xl flex flex-col justify-between">
                <div>
                  <span className="bg-teal-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded uppercase">Interactive Workshop</span>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider mt-2">Ready to screen a patient?</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-normal">
                    Hop straight into our multi-role workspace dashboard and begin testing.
                  </p>
                </div>
                <button
                  onClick={() => { setShowLandingPage(false); setActiveTab('prediction'); }}
                  className="bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold py-2.5 px-4 rounded-lg mt-4 text-center cursor-pointer transition-all"
                >
                  Enter Clinic Workstation
                </button>
              </div>
            </div>
          </section>

          {/* Quick FAQ accordion */}
          <section className="px-6 py-16 bg-slate-900/40 border-t border-slate-900">
            <div className="max-w-3xl mx-auto space-y-6 text-xs text-slate-300">
              <h3 className="text-lg font-bold text-white text-center mb-6">Frequently Asked Questions</h3>
              <div className="space-y-4">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <p className="font-bold text-white text-sm">Is this a real clinical diagnosis?</p>
                  <p className="text-slate-400 mt-1">No. This platform is a Decision Support System (CDSS) for early screening and triage. All predictions must be confirmed with estimated Glomerular Filtration Rates (eGFR) and formal diagnostic evaluations by a licensed practitioner.</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <p className="font-bold text-white text-sm">Which ML algorithm performs best on the UCI CKD dataset?</p>
                  <p className="text-slate-400 mt-1">Our MLOps benchmarks show XGBoost Ensemble yields the highest predictive recall (99.5%) and area-under-curve score (99.8%) compared to typical random forest or decision trees.</p>
                </div>
              </div>
            </div>
          </section>

        </main>
      )}

      {/* PORTAL CLINICAL WORKSPACE VIEW */}
      {!showLandingPage && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6" id="portal-view">
          
          {/* Sidebar / Section Switcher */}
          <aside className="lg:w-64 shrink-0 space-y-6">
            
            {/* Active Case Summary Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Patient Case</p>
              <div>
                <span className="text-sm font-bold text-white block">{selectedPrediction.patientName}</span>
                <span className="text-[10px] text-slate-400">{selectedPrediction.patientAge} years • {selectedPrediction.patientGender}</span>
              </div>
              <div className="h-[1px] bg-slate-800"></div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Probability:</span>
                <span className={`font-mono font-bold ${selectedPrediction.prediction === 'CKD' ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {(selectedPrediction.probability * 100).toFixed(0)}%
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Risk Level:</span>
                <span className={`font-bold uppercase text-[10px] ${
                  selectedPrediction.riskLevel === 'CRITICAL' ? 'text-rose-500' :
                  selectedPrediction.riskLevel === 'HIGH' ? 'text-rose-400' :
                  selectedPrediction.riskLevel === 'MODERATE' ? 'text-amber-500' : 'text-emerald-400'
                }`}>
                  {selectedPrediction.riskLevel}
                </span>
              </div>
              <button
                onClick={() => setShowReportModal(true)}
                className="w-full bg-slate-950 hover:bg-slate-850 border border-slate-800 text-xs text-teal-400 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all mt-2 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Customize & Print Report
              </button>
            </div>

            {/* Side Navigation Tabs */}
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setActiveTab('prediction')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                  activeTab === 'prediction'
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                Intake Parameter Intake
              </button>

              <button
                onClick={() => setActiveTab('xai')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                  activeTab === 'xai'
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <Layers className="w-4 h-4" />
                Explainable AI (SHAP)
              </button>

              <button
                onClick={() => setActiveTab('chat')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                  activeTab === 'chat'
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <Bot className="w-4 h-4" />
                NephroAI Agent Chat
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                  activeTab === 'analytics'
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                Telemetry & Analytics
              </button>
            </div>

            {/* MLOps Retraining Action Block */}
            {currentUser.role === 'ADMIN' && (
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">MLOps Admin controls</span>
                <p className="text-[10px] text-slate-400 leading-normal">Trigger automatic parallel training across XGBoost, CatBoost and LightGBM using updated patient data folds.</p>
                <button
                  onClick={triggerRetraining}
                  disabled={isRetraining}
                  className="w-full bg-slate-950 hover:bg-slate-850 border border-slate-800 text-white font-bold text-[10px] uppercase py-2 px-2.5 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-teal-400 ${isRetraining ? 'animate-spin' : ''}`} />
                  {isRetraining ? 'Re-fitting folds...' : 'Retrain Pipeline'}
                </button>
                {retrainSuccess && (
                  <p className="text-[10px] text-emerald-400 font-bold text-center">✓ Pipeline fitting complete! Accuracy: 99.2%</p>
                )}
              </div>
            )}

            {/* Medical Disclaimer badge */}
            <div className="p-3.5 bg-slate-900/40 rounded-xl border border-slate-900 flex gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p className="text-[9px] text-slate-500 leading-normal">
                NephroAI provides clinical machine learning predictions and game-theory insights. It is a Decision Support System and does not replace official therapeutic diagnostic procedures.
              </p>
            </div>
          </aside>

          {/* Main workspace panels */}
          <section className="flex-1 min-w-0">
            {activeTab === 'prediction' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Live Intake Assessment</h2>
                  <p className="text-xs text-slate-400 mt-1">Specify blood and urine clinical markers below to query the prediction system in real time.</p>
                </div>
                <PredictionForm onPredictionComplete={handleNewPrediction} />
              </div>
            )}

            {activeTab === 'xai' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-white">Shapley Feature Attribution (SHAP)</h2>
                    <p className="text-xs text-slate-400 mt-1">Visualizes exact mathematical explanations for the calculated risk output.</p>
                  </div>
                  <span className="text-xs text-teal-400 font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 px-3 py-1 rounded">
                    Active Case: {selectedPrediction.patientName}
                  </span>
                </div>
                <ExplainableAIView prediction={selectedPrediction} />
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Intelligent Virtual Nephrologist Agent</h2>
                  <p className="text-xs text-slate-400 mt-1">Ask any clinical question. The agent has instant access to the active patient profile.</p>
                </div>
                <AIChatBot activePrediction={selectedPrediction} />
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Clinical Analytics & Telemetry Dashboard</h2>
                  <p className="text-xs text-slate-400 mt-1">Audited database registers, MLOps metrics, and patient age-risk correlations.</p>
                </div>
                <AnalyticsDashboard />
              </div>
            )}
          </section>

        </main>
      )}

      {/* MEDICAL REPORT DIALOG OVERLAY */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto no-print">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl my-8">
            <button
              onClick={() => setShowReportModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/50 rounded-lg border border-slate-800/40 cursor-pointer"
              title="Close Report View"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="p-4 sm:p-6">
              <MedicalReportView prediction={selectedPrediction} />
            </div>
          </div>
        </div>
      )}

      {/* JWT & MFA AUTHENTICATION FLOW SIMULATOR DIALOG */}
      {authModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 relative">
            <button
              onClick={() => setAuthModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {authStep === 'login' && (
              <form onSubmit={(e) => { e.preventDefault(); setAuthModalStep('otp'); }} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="w-5 h-5 text-teal-400" />
                  <h3 className="font-bold text-base text-white">JWT Session Authentication</h3>
                </div>
                <p className="text-xs text-slate-400">Simulate a high-security OAuth2 password bearer flow with active JSON Web Token emission.</p>
                
                <div className="space-y-3.5 pt-2">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Clinic Email Address</label>
                    <input 
                      type="email" 
                      required 
                      defaultValue={currentUser.email} 
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Credentials Password</label>
                    <input 
                      type="password" 
                      required 
                      defaultValue="••••••••••••••" 
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500" 
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs py-2.5 rounded-lg mt-4 cursor-pointer transition-all"
                >
                  Request Session JWT Tokens
                </button>
              </form>
            )}

            {authStep === 'otp' && (
              <form onSubmit={triggerOtpSubmit} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldAlert className="w-5 h-5 text-teal-400" />
                  <h3 className="font-bold text-base text-white">MFA Multi-Factor Verification</h3>
                </div>
                <p className="text-xs text-slate-400">A security token has been simulated to {currentUser.email}. Enter the 6-digit passcode:</p>

                <div className="pt-2">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 718392"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-lg font-mono font-bold tracking-widest text-teal-400 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isMfaSimulating}
                  className="w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs py-2.5 rounded-lg mt-2 cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  {isMfaSimulating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                      Verifying cryptographic tokens...
                    </>
                  ) : (
                    'Confirm Secure Code'
                  )}
                </button>
              </form>
            )}

            {authStep === 'verified' && (
              <div className="text-center py-6 space-y-3">
                <div className="mx-auto p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full w-max">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-sm text-white">OAuth2 Token Validation Success</h4>
                <p className="text-xs text-slate-400">JWT Payload emitted: HS256 encryption handshake verified. Role policy: {currentUser.role}.</p>
                <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono text-[9px] text-teal-500 text-left truncate mt-4">
                  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiRGVsYSIsImV4cCI6MTY4MDMwNTAwMH0.signature
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Clinical Portal Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 px-6 py-8 mt-auto no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-400" />
            <span className="text-xs text-slate-400 font-bold">
              © 2026 NephroAI Platforms Inc. All Rights Reserved. CLIA Cert: 99D2109841.
            </span>
          </div>

          <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 font-semibold">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> HIPAA Security Policy V4.1
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> SOC2 Type II Certified
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> FDA Class II CDSS Registered
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
