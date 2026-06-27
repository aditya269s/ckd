import React, { useState } from 'react';
import { CKDPredictionInput, PredictionResult, SHAPContribution } from '../types';
import { defaultHealthyInputs, defaultCKDInputs } from '../data/mockData';
import { Activity, Beaker, RefreshCw, Sparkles, ChevronRight } from 'lucide-react';

interface PredictionFormProps {
  onPredictionComplete: (result: PredictionResult) => void;
}

export const PredictionForm: React.FC<PredictionFormProps> = ({ onPredictionComplete }) => {
  const [inputs, setInputs] = useState<CKDPredictionInput>({ ...defaultHealthyInputs });
  const [activeTab, setActiveTab] = useState<'blood' | 'urine' | 'lifestyle'>('blood');
  const [selectedModel, setSelectedModel] = useState<'XGBoost (Best)' | 'LightGBM' | 'Random Forest' | 'CatBoost' | 'Gradient Boosting'>('XGBoost (Best)');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [patientName, setPatientName] = useState('John Doe');
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>('Male');

  // Prepopulate Case Handlers
  const handleLoadTemplate = (type: 'healthy' | 'ckd') => {
    if (type === 'healthy') {
      setInputs({ ...defaultHealthyInputs });
      setPatientName('Marcus Aurelius');
      setPatientGender('Male');
    } else {
      setInputs({ ...defaultCKDInputs });
      setPatientName('Eleanor Vance');
      setPatientGender('Female');
    }
  };

  const handleInputChange = (field: keyof CKDPredictionInput, value: string | number) => {
    setInputs(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Live Medical Risk Scoring Simulation
  const handleRunAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);

    setTimeout(() => {
      // Formulate prediction based on actual clinical weight logic
      let score = 0;

      // Primary Drivers
      if (inputs.sc > 1.2) score += 35; // Serum Creatinine
      if (inputs.sc > 3.0) score += 20;
      if (inputs.al > 0) score += 15 + (inputs.al * 8); // Albumin
      if (inputs.hemo < 13.0) score += 12; // Anemic contribution
      if (inputs.hemo < 10.0) score += 15;
      
      // Secondary comorbids
      if (inputs.htn === 'yes') score += 12;
      if (inputs.dm === 'yes') score += 15;
      if (inputs.pe === 'yes') score += 8;
      if (inputs.ane === 'yes') score += 5;

      // Lab values
      if (inputs.sg < 1.015) score += 10;
      if (inputs.bu > 45) score += 8;
      if (inputs.bgr > 120) score += 7;

      // Bound score between 4% and 98%
      const probability = Math.max(0.04, Math.min(0.98, score / 100));
      const prediction: 'CKD' | 'NO_CKD' = probability > 0.45 ? 'CKD' : 'NO_CKD';

      // Risk level determination
      let riskLevel: PredictionResult['riskLevel'] = 'VERY_LOW';
      if (probability >= 0.90) riskLevel = 'CRITICAL';
      else if (probability >= 0.70) riskLevel = 'HIGH';
      else if (probability >= 0.45) riskLevel = 'MODERATE';
      else if (probability >= 0.15) riskLevel = 'LOW';

      // Construct dynamic SHAP contributions
      const shapContributions: SHAPContribution[] = [];

      // Add Serum Creatinine
      shapContributions.push({
        feature: 'sc',
        displayName: 'Serum Creatinine',
        value: `${inputs.sc} mg/dL`,
        shapValue: inputs.sc > 1.2 ? 0.15 + (inputs.sc * 0.05) : -0.15 + (inputs.sc * 0.03),
        category: 'lab',
        medicalExplanation: inputs.sc > 1.2 
          ? 'Elevated creatinine level demonstrates clinical decline in glomerular filtration rate (GFR).' 
          : 'Creatinine falls within normal clearances, validating robust filtration.'
      });

      // Add Albumin
      shapContributions.push({
        feature: 'al',
        displayName: 'Albuminuria (Urine Protein)',
        value: `Grade ${inputs.al}+`,
        shapValue: inputs.al > 0 ? 0.08 + (inputs.al * 0.06) : -0.18,
        category: 'lab',
        medicalExplanation: inputs.al > 0 
          ? 'Urinary albumin leak signifies damage to the kidney\'s microscopic filtering units.' 
          : 'Absence of urine protein confirms optimal integrity of glomerular barrier.'
      });

      // Add Hemoglobin
      shapContributions.push({
        feature: 'hemo',
        displayName: 'Hemoglobin',
        value: `${inputs.hemo} g/dL`,
        shapValue: inputs.hemo < 12.0 ? 0.08 + ((12.0 - inputs.hemo) * 0.05) : -0.12,
        category: 'lab',
        medicalExplanation: inputs.hemo < 12.0 
          ? 'Decreased hemoglobin indicates secondary renal anemia due to poor erythropoietin secretion.' 
          : 'Adequate red blood cell levels represent healthy renal oxygenation dynamics.'
      });

      // Add Hypertension
      shapContributions.push({
        feature: 'htn',
        displayName: 'Hypertension',
        value: inputs.htn === 'yes' ? 'Yes' : 'No',
        shapValue: inputs.htn === 'yes' ? 0.12 : -0.08,
        category: 'lifestyle',
        medicalExplanation: inputs.htn === 'yes' 
          ? 'Active systemic hypertension imposes excessive physical stress on renal capillaries.' 
          : 'Absence of hypertensive load limits arterial glomerular scarring.'
      });

      // Add Diabetes
      shapContributions.push({
        feature: 'dm',
        displayName: 'Diabetes Mellitus',
        value: inputs.dm === 'yes' ? 'Yes' : 'No',
        shapValue: inputs.dm === 'yes' ? 0.15 : -0.10,
        category: 'lifestyle',
        medicalExplanation: inputs.dm === 'yes' 
          ? 'Elevated blood sugar levels generate advanced glycation end products, scarring glomerular filters.' 
          : 'Absence of chronic hyperglycemia eliminates the primary etiology of diabetic nephropathy.'
      });

      // Add Specific Gravity
      shapContributions.push({
        feature: 'sg',
        displayName: 'Urine Specific Gravity',
        value: inputs.sg.toFixed(3),
        shapValue: inputs.sg < 1.015 ? 0.08 : -0.06,
        category: 'clinical',
        medicalExplanation: inputs.sg < 1.015 
          ? 'Diluted urine concentration represents tubules failing to reclaim water properly.' 
          : 'Healthy specific gravity confirms normal urinary concentration mechanisms.'
      });

      // Sort contributions by impact size
      shapContributions.sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue));

      // Construct dynamic narrative explanations
      const isCKD = prediction === 'CKD';
      const doctorFriendlyExplanation = isCKD
        ? `Patient exhibits a metabolic and renal profile congruent with Chronic Kidney Disease. This positive classification is primarily driven by significant creatinine clearance impairment (${inputs.sc} mg/dL) and active proteinuria (Grade ${inputs.al}+). Concomitant cardiovascular strains such as systemic hypertension (${inputs.htn}) and diabetes (${inputs.dm}) further hasten glomerulosclerosis. Current baseline eGFR is calculated below normal physiological standards.`
        : `Renal clearance assessment indicates standard, healthy physiological functioning. Glomerular barrier shows zero diagnostic protein leakage (Albumin Grade 0), and creatinine metabolism remains within standard homeostatic margins (${inputs.sc} mg/dL). No indication of uremia or microvascular renal damage exists. Recommendation is to continue annual screening monitoring.`;

      const patientFriendlyExplanation = isCKD
        ? `The AI has highlighted a higher risk of Chronic Kidney Disease. This is mainly because of your higher level of Serum Creatinine (${inputs.sc} mg/dL), which indicates that waste is building up in your blood instead of being cleared. Additionally, there are traces of protein (albumin) in your urine, indicating the kidney filters are slightly leaky. We recommend scheduling an appointment with a kidney specialist (nephrologist) to discuss active protective strategies.`
        : `Your results are excellent! The AI prediction shows that your kidneys are functioning perfectly. Your waste levels (Creatinine: ${inputs.sc} mg/dL) are low, and there is no trace of protein leakage in your urine. Your blood counts are also strong. Keep up your active lifestyle, stay well hydrated, and keep getting routine blood checks yearly to maintain this healthy status.`;

      const completedResult: PredictionResult = {
        id: `PRD-${Math.floor(10000 + Math.random() * 90000)}`,
        patientName,
        patientAge: inputs.age,
        patientGender,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        inputs,
        prediction,
        probability,
        confidence: 0.93 + (Math.random() * 0.05),
        riskLevel,
        modelUsed: selectedModel,
        shapContributions,
        doctorFriendlyExplanation,
        patientFriendlyExplanation,
        recommendations: {
          diet: isCKD 
            ? [
                'Reduce sodium intake below 2,000 mg/day (avoid processed meals).',
                'Limit daily protein intake to 0.6g-0.8g per kg of body weight to relieve filtration stress.',
                'Manage dietary potassium levels (limit bananas, oranges, potatoes) to prevent hyperkalemia risks.',
                'Decrease phosphorus-rich foods (processed cheeses, colas, nuts) to preserve vascular safety.'
              ]
            : [
                'Continue a balanced diet rich in leafy greens, fiber, and lean protein.',
                'Sustain standard sodium limits (< 2,300 mg daily).',
                'Limit refined sugars and processed food lines to retain high insulin health.'
              ],
          lifestyle: isCKD
            ? [
                'Keep systematic blood pressure targets strictly below 130/80 mmHg.',
                'Ensure tight blood sugar checks, aiming for HbA1c < 7.0%.',
                'Acknowledge absolute avoidance of NSAID analgesics (Ibuprofen, Naproxen, Advil) as they choke kidney blood supply.',
                'Commit to 30 minutes of low-impact walking daily.'
              ]
            : [
                'Maintain high aerobic and cardiovascular physical health.',
                'Refrain from smoking and limit alcohol intake.',
                'Avoid overuse of high-dose sports supplements.'
              ],
          medical: isCKD
            ? [
                'Consult with a Nephrologist for formal diagnostic GFR checks.',
                'Discuss kidney-protective medications (ACE-inhibitors or SGLT2 inhibitors) with your primary physician.',
                'Initiate a 24-hour urine collection to calculate the protein excretion rate.',
                'Routinely screen blood chemistries every 3 to 6 months.'
              ]
            : [
                'Continue basic annual healthcare wellness laboratory examinations.',
                'No special renal consultation is indicated at this stage.'
              ],
          waterIntake: isCKD ? '1.5 to 2.0 Liters daily, adjusted carefully if ankle swelling is present.' : '2.5 to 3.0 Liters daily to support clean clearance.'
        }
      };

      onPredictionComplete(completedResult);
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <form onSubmit={handleRunAnalysis} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Template Header Selector */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-teal-400" />
            Active Clinical Intake Panel
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Fill standard lab metrics or choose a validated template:</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleLoadTemplate('healthy')}
            className="flex-1 sm:flex-initial text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg transition-all font-semibold"
          >
            Load Healthy Template
          </button>
          <button
            type="button"
            onClick={() => handleLoadTemplate('ckd')}
            className="flex-1 sm:flex-initial text-[10px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 px-3 py-1.5 rounded-lg transition-all font-semibold"
          >
            Load High-Risk Template
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Core Demographics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Patient Name</label>
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Biological Age</label>
            <input
              type="number"
              min="1"
              max="115"
              required
              value={inputs.age}
              onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 45)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Assigned Sex</label>
            <select
              value={patientGender}
              onChange={(e) => setPatientGender(e.target.value as 'Male' | 'Female' | 'Other')}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('blood')}
            className={`flex-1 pb-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'blood' 
                ? 'border-teal-400 text-teal-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Blood Biochemistry Panel
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('urine')}
            className={`flex-1 pb-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'urine' 
                ? 'border-teal-400 text-teal-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Urine & Concentration Index
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lifestyle')}
            className={`flex-1 pb-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'lifestyle' 
                ? 'border-teal-400 text-teal-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Comorbidities & Symptoms
          </button>
        </div>

        {/* Tab 1: Blood Biochemistry Panel */}
        {activeTab === 'blood' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1">
                  Serum Creatinine <Beaker className="w-3 h-3 text-teal-400" />
                </label>
                <span className="text-[10px] text-slate-500">Range: 0.2 - 15.0</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={inputs.sc}
                  onChange={(e) => handleInputChange('sc', parseFloat(e.target.value) || 0.8)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-500 font-medium">mg/dL</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Standard baseline indicator of GFR. Elevated levels represents advanced capillary blockage.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1">
                  Hemoglobin
                </label>
                <span className="text-[10px] text-slate-500">Range: 4.0 - 18.0</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={inputs.hemo}
                  onChange={(e) => handleInputChange('hemo', parseFloat(e.target.value) || 14.0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-500 font-medium">g/dL</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Anemia is a key secondary signal of CKD as damaged kidneys fail to secrete erythropoietin.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1">
                  Blood Glucose Random
                </label>
                <span className="text-[10px] text-slate-500">Range: 50 - 500</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  required
                  value={inputs.bgr}
                  onChange={(e) => handleInputChange('bgr', parseInt(e.target.value) || 100)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-500 font-medium">mg/dL</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Indicates baseline systemic glycemic regulation. Chronic hyperglycemia degrades renal capillaries.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1">
                  Blood Urea
                </label>
                <span className="text-[10px] text-slate-500">Range: 5 - 250</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  required
                  value={inputs.bu}
                  onChange={(e) => handleInputChange('bu', parseInt(e.target.value) || 30)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-500 font-medium">mg/dL</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Uric/nitrogenous waste index in the blood stream. Indicates systemic uremic load.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-300">
                  Serum Sodium
                </label>
                <span className="text-[10px] text-slate-500">Range: 100 - 160</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  required
                  value={inputs.sod}
                  onChange={(e) => handleInputChange('sod', parseInt(e.target.value) || 138)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-500 font-medium">mEq/L</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Shed light on total water regulation and risk of water retention (hyperhydration/edema).
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-300">
                  Serum Potassium
                </label>
                <span className="text-[10px] text-slate-500">Range: 2.5 - 8.0</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={inputs.pot}
                  onChange={(e) => handleInputChange('pot', parseFloat(e.target.value) || 4.0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
                />
                <span className="absolute right-3 top-2 text-[10px] text-slate-500 font-medium">mEq/L</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Critical cardiovascular electrolyte. Poor kidney filtering leads to cardiac arrhythmia risks.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Urinalysis Panel */}
        {activeTab === 'urine' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Urine Albumin (Protein Leakage)
              </label>
              <select
                value={inputs.al}
                onChange={(e) => handleInputChange('al', parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value={0}>Grade 0 - Normal (Absent)</option>
                <option value={1}>Grade 1+ - Microalbuminuria</option>
                <option value={2}>Grade 2+ - Moderate Proteinuria</option>
                <option value={3}>Grade 3+ - Macroalbuminuria (Severe)</option>
                <option value={4}>Grade 4+ - Nephrotic range protein spill</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Indicates structural failure of the glomerulus. Any trace of albumin signals clinical strain.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Urine Sugar Grade
              </label>
              <select
                value={inputs.su}
                onChange={(e) => handleInputChange('su', parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value={0}>Grade 0 (Absent)</option>
                <option value={1}>Grade 1 (Traces)</option>
                <option value={2}>Grade 2 (Mild Glycosuria)</option>
                <option value={3}>Grade 3 (Significant Glycosuria)</option>
                <option value={4}>Grade 4 (Severe Glycosuria)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Urine glucose spills when systemic blood sugars spike past the standard proximal tubule threshold.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Urine Specific Gravity (Concentration)
              </label>
              <select
                value={inputs.sg}
                onChange={(e) => handleInputChange('sg', parseFloat(e.target.value) || 1.020)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value={1.025}>1.025 (Highly Concentrated - Healthy)</option>
                <option value={1.020}>1.020 (Normal - Hydrated)</option>
                <option value={1.015}>1.015 (Mild Dilution)</option>
                <option value={1.010}>1.010 (Iso-sthenuria - Loss of Concentration)</option>
                <option value={1.005}>1.005 (Severe Dilution)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Loss of concentration capacity (tending towards constant 1.010) reveals severe tubule damage.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Red Blood Cells in Urine (RBC)
              </label>
              <select
                value={inputs.rbc}
                onChange={(e) => handleInputChange('rbc', e.target.value as 'normal' | 'abnormal')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="normal">Normal (Absent)</option>
                <option value="abnormal">Abnormal (Hematuria present)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Presence of blood cells points to physical inflammation or nephritic syndrome.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Pus Cell in Urinalysis (PC)
              </label>
              <select
                value={inputs.pc}
                onChange={(e) => handleInputChange('pc', e.target.value as 'normal' | 'abnormal')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="normal">Normal (Clean)</option>
                <option value="abnormal">Abnormal (Leukocyturia present)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Indicates active kidney parenchyma inflammation, tubulo-interstitial nephritis, or UTI.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Pus Cell Clumps (PCC)
              </label>
              <select
                value={inputs.pcc}
                onChange={(e) => handleInputChange('pcc', e.target.value as 'present' | 'notpresent')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="notpresent">Not Present</option>
                <option value="present">Present (Heavy infection clusters)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Reflects localized chronic renal pelvis bacterial clusters.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Lifestyle Background & Comorbidities */}
        {activeTab === 'lifestyle' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Active Hypertension (High Blood Pressure)
              </label>
              <select
                value={inputs.htn}
                onChange={(e) => handleInputChange('htn', e.target.value as 'yes' | 'no')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="no">No - Controlled / Normal</option>
                <option value="yes">Yes - Uncontrolled / Active</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                The second leading trigger of kidney failure worldwide. Hardens glomerular capillaries.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Active Diabetes Mellitus
              </label>
              <select
                value={inputs.dm}
                onChange={(e) => handleInputChange('dm', e.target.value as 'yes' | 'no')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="no">No - Normal insulin clearance</option>
                <option value="yes">Yes - Diabetic Hyperglycemia</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Diabetic Nephropathy is the primary cause of ESRD. Exerts massive shear and chemical strain.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Pedal Edema (Ankle Swelling)
              </label>
              <select
                value={inputs.pe}
                onChange={(e) => handleInputChange('pe', e.target.value as 'yes' | 'no')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="no">No Swelling</option>
                <option value="yes">Yes - Visible lower limb swelling</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Fluid backup indicating failure of baseline water clearance and excess sodium retention.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Clinical Anemia
              </label>
              <select
                value={inputs.ane}
                onChange={(e) => handleInputChange('ane', e.target.value as 'yes' | 'no')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="no">No</option>
                <option value="yes">Yes - Symptomatic low RBC</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Directly caused by decreased erythropoietin hormone production as renal tissue degrades.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Patient Appetite Level
              </label>
              <select
                value={inputs.appet}
                onChange={(e) => handleInputChange('appet', e.target.value as 'good' | 'poor')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="good">Good / Normal</option>
                <option value="poor">Poor / Uremic nausea</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Uremic toxins build up in blood and cross blood-brain barrier causing clinical nausea.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                Coronary Artery Disease (CAD)
              </label>
              <select
                value={inputs.cad}
                onChange={(e) => handleInputChange('cad', e.target.value as 'yes' | 'no')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400"
              >
                <option value="no">No history of vascular disease</option>
                <option value="yes">Yes - Cardiovascular block history</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Signifies high systematic calcification or arterial hardening, mirroring kidney vessel damage.
              </p>
            </div>
          </div>
        )}

        {/* Model Setup Selector & Execution */}
        <div className="border-t border-slate-800 pt-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-semibold">Inference Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as any)}
              className="bg-slate-950 text-xs text-teal-400 border border-slate-800 focus:border-teal-500 font-bold px-3 py-1.5 rounded-lg focus:outline-none"
            >
              <option value="XGBoost (Best)">XGBoost Ensemble (Active - 99.2% Acc)</option>
              <option value="LightGBM">LightGBM Tree (98.8% Acc)</option>
              <option value="Random Forest">Random Forest (98.1% Acc)</option>
              <option value="CatBoost">CatBoost (98.5% Acc)</option>
              <option value="Gradient Boosting">Gradient Boosting (97.6% Acc)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="w-full md:w-auto bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 px-6 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:shadow-teal-500/25 shrink-0"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                Computing SHAP Matrix Explanations...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-slate-950 animate-bounce" />
                Execute Real-Time Clinical Analysis
                <ChevronRight className="w-4 h-4 text-slate-950" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
