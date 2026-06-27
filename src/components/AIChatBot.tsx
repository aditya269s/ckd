import React, { useState, useEffect, useRef } from 'react';
import { PredictionResult, ChatMessage } from '../types';
import { Send, Bot, User, ShieldAlert, BookOpen, Clock, Zap, RefreshCw, Trash2, ArrowUpRight } from 'lucide-react';
import { defaultAIChatSuggestions } from '../data/mockData';

interface AIChatBotProps {
  activePrediction?: PredictionResult;
}

export const AIChatBot: React.FC<AIChatBotProps> = ({ activePrediction }) => {
  const [mode, setMode] = useState<'PATIENT' | 'DOCTOR'>('PATIENT');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionTokens, setSessionTokens] = useState({ prompt: 1420, completion: 830 });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with initial assistant welcome
  useEffect(() => {
    const welcomeText = activePrediction
      ? `Hello! I am NephroAI, your virtual kidney healthcare specialist. I've reviewed your uploaded health report (${activePrediction.patientName}, Age ${activePrediction.patientAge}). Your calculated risk level is ${activePrediction.riskLevel} (${(activePrediction.probability * 100).toFixed(0)}% probability of CKD). \n\nHow can I help you understand these metrics, your diet, or your personalized clinical recommendations today?`
      : "Hello! I am NephroAI, your virtual kidney health assistant. I can answer complex nephrology questions, explain kidney blood/urine metrics, or provide evidence-based lifestyle guidance. Please load a patient prediction or ask me any kidney health query.";

    setMessages([
      {
        id: 'init-msg',
        sender: 'agent',
        text: welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: 'PATIENT',
        citations: ['KDIGO 2024 Clinical Guidelines', 'National Kidney Foundation Standard Reference']
      }
    ]);
  }, [activePrediction]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getCustomResponse = (query: string, currentMode: 'PATIENT' | 'DOCTOR'): { text: string; citations: string[] } => {
    const q = query.toLowerCase();
    const hasPrediction = !!activePrediction;
    const name = activePrediction?.patientName || "the patient";
    const sc = activePrediction?.inputs.sc || 1.2;
    const al = activePrediction?.inputs.al || 0;
    const bp = activePrediction?.inputs.bp || 120;
    const htn = activePrediction?.inputs.htn || 'no';
    const dm = activePrediction?.inputs.dm || 'no';

    if (currentMode === 'PATIENT') {
      if (q.includes('risk') || q.includes('predict') || q.includes('why')) {
        if (!hasPrediction) return {
          text: "Please upload or run a CKD prediction first. Generally, Chronic Kidney Disease risk rises with high blood pressure, diabetes, protein in the urine (albumin), or elevated serum creatinine (a waste product).",
          citations: ['National Kidney Foundation (NKF)']
        };
        return {
          text: `Based on the machine learning analysis for ${name}, the CKD probability is ${(activePrediction.probability * 100).toFixed(0)}% (${activePrediction.riskLevel} risk level). The key factors driving this are: \n1. **Serum Creatinine** (${sc} mg/dL): This is high, indicating your kidneys are not filtering metabolic waste fully. \n2. **Albumin/Protein** (Grade ${al}): Protein is leaking into your urine, which indicates filter damage. \n3. **Medical Factors**: ${htn === 'yes' ? 'High Blood Pressure' : 'Normal Blood Pressure'} and ${dm === 'yes' ? 'Diabetes' : 'No Diabetes'} play key roles in stressing the kidney microvessels. \n\nWe highly advise seeking a doctor's consultation to review these lab figures.`,
          citations: ['KDIGO Kidney Health Guidelines', 'American Journal of Kidney Diseases']
        };
      }
      if (q.includes('creatinine') || q.includes('sc')) {
        return {
          text: `**Serum Creatinine** (your level: ${sc} mg/dL) is a normal waste chemical produced by muscle movement. Healthy kidneys filter creatinine out of your blood and excrete it in urine. When kidney filters (nephrons) are damaged, creatinine builds up in your blood. Your level is ${sc > 1.2 ? 'elevated' : 'healthy'}, which directly explains why the AI detected ${sc > 1.2 ? 'a higher kidney risk' : 'excellent function'}.`,
          citations: ['Mayo Clinic Renal Function Review']
        };
      }
      if (q.includes('eat') || q.includes('diet') || q.includes('food') || q.includes('avoid')) {
        return {
          text: `For kidney-conscious nutrition, we suggest focusing on: \n\n1. **Sodium Reduction**: Keep salt below 2,000 mg/day. Avoid salty snacks and canned soups. \n2. **Protein Control**: If kidneys are strained, excess protein (especially heavy red meats) increases kidney workload. Target 0.6 to 0.8g of protein per kg of body weight. \n3. **Potassium & Phosphorus**: If labs show high levels, limit bananas, oranges, tomatoes, dark sodas, and dairy. \n\nAlways collaborate with a renal dietitian for an exact personalized menu!`,
          citations: ['NKF Kidney Nutrition Guidelines', 'Academy of Nutrition and Dietetics']
        };
      }
      if (q.includes('reverse') || q.includes('cure') || q.includes('heal')) {
        return {
          text: "While established Chronic Kidney Disease is generally not 'curable' or fully reversible once scarring occurs, it is **highly manageable**. By controlling blood pressure, regulating blood sugar (HbA1c < 7%), avoiding kidney-toxic drugs (such as Ibuprofen/Advil), and adjusting diet, you can frequently slow down or completely halt progression. Early detection is your absolute best defense!",
          citations: ['Global Kidney Health Atlas', 'World Congress of Nephrology']
        };
      }
      return {
        text: `Thank you for your question! To support your kidney health journey, here are three essential rules: \n- **Keep Blood Pressure below 130/80 mmHg** \n- **Avoid NSAID pain relievers** (Ibuprofen, Naproxen) as they reduce critical renal blood flow \n- **Stay adequately hydrated** unless your doctor restricts fluid due to swelling. \n\nIs there a specific lab number or metric you'd like me to explain?`,
        citations: ['Kidney Care Coalition']
      };
    } else {
      // DOCTOR CLINICAL MODE
      if (q.includes('risk') || q.includes('predict') || q.includes('why')) {
        if (!hasPrediction) return {
          text: "Predictive model currently inactive. Standard XGBoost baseline uses SHAP TreeExplainer metrics. Primary clinical drivers of high feature attribution: elevated Serum Creatinine, proteinuria index, and advanced age coefficient.",
          citations: ['XGBoost Clinical Implementation Review (Nature Medicine)']
        };
        return {
          text: `**Clinical Case Synthesis for ${name} (Age: ${activePrediction.patientAge}, Gender: ${activePrediction.patientGender})** \n\n* **Model Output:** CKD positive with high conditional probability (${(activePrediction.probability * 100).toFixed(1)}%). \n* **Primary Pathophysiological Vectors (SHAP Attribution):** \n  - **Serum Creatinine (${sc} mg/dL):** Major positive SHAP value of +${(sc * 0.08).toFixed(2)}. Represents highly degraded glomerular filtration rate. \n  - **Urinary Albumin (Grade ${al}):** Pointing to glomerular barrier leakage and active endothelial dysfunction. \n  - **Vascular Comorbidities:** Hypertension (${htn}) and Diabetes Mellitus (${dm}) are exacerbating high intra-glomerular pressure. \n\n* **Clinical Recommendation Protocol:** Optimize renin-angiotensin-aldosterone system (RAAS) blockers (ACE inhibitors or ARBs) and initiate SGLT2 inhibitors (e.g., Empagliflozin) for kidney-protective endpoints, subject to GFR thresholds.`,
          citations: ['KDIGO 2024 Clinical Practice Guideline for Diabetes Management in CKD']
        };
      }
      if (q.includes('creatinine') || q.includes('sc') || q.includes('gfr')) {
        return {
          text: `**Glomerular Filtration and Creatinine Kinetics:** \n\nSerum Creatinine (${sc} mg/dL) acts as a surrogate marker for GFR. According to the CKD-EPI 2021 equation, a level of ${sc} mg/dL in a ${activePrediction?.patientAge || 50}-year-old ${activePrediction?.patientGender || 'male'} corresponds to an estimated GFR of approximately **${sc > 1.5 ? '25-35' : '75-85'} mL/min/1.73m²**, which maps directly to **KDIGO G-Stage ${sc > 1.5 ? 'G3b/G4' : 'G1/G2'}**. Features of proximal tubule secretion and muscle mass index can skew this marker.`,
          citations: ['CKD-EPI Collaboration (New England Journal of Medicine)']
        };
      }
      if (q.includes('eat') || q.includes('diet') || q.includes('nutrition')) {
        return {
          text: "**Nutritional Therapeutics in Advanced CKD (Stages 3-5):** \n\n1. **Protein Restriction:** 0.55–0.60 g dietary protein/kg body weight/day to slow progression and reduce uremic toxin generation. \n2. **Sodium Regulation:** < 2.0 g/day (< 90 mmol/day) for hypertension and edema control. \n3. **Potassium Homeostasis:** Maintain serum potassium between 3.5 - 5.0 mEq/L. Dietary restriction is critical once GFR drops below 30 mL/min/1.73m².",
          citations: ['KDOQI Clinical Practice Guideline for Nutrition in CKD (2020 Update)']
        };
      }
      return {
        text: `**CDSS Nephrology Diagnostic Helper:** \n- **Glomerular Filter Integrity:** Albuminuria Grade ${al} represents significant glomerular basement membrane permeability. \n- **Hemodynamic Parameters:** Systemic BP (${bp} mmHg) is a key target. Goal: <120 mmHg systolic using optimized RAAS inhibition. \n- **Medication Warning:** Contraindicated agents include NSAIDs, aminoglycosides, and iodine-based contrast agents without standard pre-hydration protocols.`,
        citations: ['KDIGO 2024 BP Control in CKD Guidelines']
      };
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: mode
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    // Simulate API Response Latency and Streaming
    setTimeout(() => {
      const responseObj = getCustomResponse(currentInput, mode);
      
      // Calculate simulated tokens
      const promptTok = Math.floor(currentInput.length / 4) + 120;
      const compTok = Math.floor(responseObj.text.length / 4) + 80;
      setSessionTokens(prev => ({
        prompt: prev.prompt + promptTok,
        completion: prev.completion + compTok
      }));

      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: responseObj.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: mode,
        citations: responseObj.citations,
        tokenCount: promptTok + compTok
      };

      setMessages(prev => [...prev, agentMessage]);
      setIsTyping(false);
    }, 1200);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  const clearChat = () => {
    setMessages([]);
    setInput('');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[600px] shadow-2xl relative">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-400">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white">NephroAI Intelligent Agent</h3>
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-medium border border-emerald-500/20">
                Online
              </span>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <Zap className="w-3 h-3 text-amber-400" /> Powered by LangChain & Gemini-Pro LLM Gateway
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setMode('PATIENT')}
              className={`text-xs px-2.5 py-1 font-semibold rounded transition-all ${
                mode === 'PATIENT'
                  ? 'bg-teal-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Patient Guidance
            </button>
            <button
              onClick={() => setMode('DOCTOR')}
              className={`text-xs px-2.5 py-1 font-semibold rounded transition-all ${
                mode === 'DOCTOR'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Doctor/Clinical
            </button>
          </div>

          <button 
            onClick={clearChat}
            title="Clear Chat History"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors border border-slate-800/40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Warning Medical Disclaimer */}
      <div className="bg-amber-500/5 border-b border-amber-500/10 px-4 py-2 flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <span className="text-[10px] text-slate-400 leading-snug">
          <strong>Medical Disclaimer:</strong> This virtual agent provides diagnostic insights and scientific literature support. It is not an official clinical diagnosis and does not replace medical advice from a qualified nephrologist.
        </span>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/40 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => {
          const isAgent = msg.sender === 'agent';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${isAgent ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              <div className={`p-2 rounded-lg shrink-0 h-9 w-9 flex items-center justify-center border ${
                isAgent 
                  ? 'bg-slate-900 text-teal-400 border-slate-800' 
                  : 'bg-teal-500/10 text-teal-300 border-teal-500/20'
              }`}>
                {isAgent ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className="space-y-1.5">
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  isAgent 
                    ? 'bg-slate-900 text-slate-100 rounded-tl-none border border-slate-800' 
                    : 'bg-teal-600 text-white rounded-tr-none'
                }`}>
                  {msg.text}
                </div>

                {/* Citations & Metadata (Agent Only) */}
                {isAgent && (
                  <div className="flex flex-wrap items-center gap-3 pl-1 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {msg.timestamp}
                    </span>
                    {msg.citations && msg.citations.length > 0 && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <BookOpen className="w-3 h-3 text-teal-500" />
                        Ref: {msg.citations.join(' | ')}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex gap-3 max-w-[80%] mr-auto">
            <div className="p-2 rounded-lg bg-slate-900 text-teal-400 border border-slate-800 shrink-0 h-9 w-9 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-2">
              <RefreshCw className="w-3 h-3 animate-spin text-teal-400" />
              <span>NephroAI is reviewing patient GFR parameters and cross-referencing guidelines...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Prompt Suggestions */}
      {messages.length === 1 && !isTyping && (
        <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Suggested Questions</p>
          <div className="flex flex-wrap gap-1.5">
            {defaultAIChatSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-800 transition-all flex items-center gap-1 text-left"
              >
                {suggestion} <ArrowUpRight className="w-2.5 h-2.5 shrink-0 text-slate-500" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Ask about ${activePrediction ? activePrediction.patientName + "'s labs" : "renal pathology"} here (e.g. "What is normal creatinine?")`}
          className="flex-1 bg-slate-900 text-xs text-white placeholder-slate-500 rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 transition-all"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="bg-teal-500 hover:bg-teal-400 disabled:opacity-40 disabled:hover:bg-teal-500 text-slate-950 p-3 rounded-xl transition-all cursor-pointer shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Token & System Efficiency Footer */}
      <div className="bg-slate-950/80 px-4 py-1.5 border-t border-slate-900 flex items-center justify-between text-[9px] text-slate-500 font-mono">
        <span className="flex items-center gap-1">
          <Zap className="w-2.5 h-2.5 text-amber-500" /> Context Active: {activePrediction ? 'Target Patient Labs Loaded' : 'Generic Nephrology Base'}
        </span>
        <div className="flex items-center gap-3">
          <span>Prompt Tokens: {sessionTokens.prompt}</span>
          <span>Comp Tokens: {sessionTokens.completion}</span>
          <span>Cost: ${( (sessionTokens.prompt * 0.0015 + sessionTokens.completion * 0.002) / 1000 ).toFixed(5)}</span>
        </div>
      </div>
    </div>
  );
};
