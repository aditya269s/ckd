import React, { useState } from 'react';
import { PredictionResult, SHAPContribution } from '../types';
import { Info, Layers, CheckCircle2, AlertTriangle, User, Stethoscope, Activity } from 'lucide-react';

interface ExplainableAIViewProps {
  prediction: PredictionResult;
}

export const ExplainableAIView: React.FC<ExplainableAIViewProps> = ({ prediction }) => {
  const [activeTab, setActiveTab] = useState<'patient' | 'doctor'>('patient');
  const [hoveredFeature, setHoveredFeature] = useState<SHAPContribution | null>(null);

  const shapContributions = prediction.shapContributions || [];
  
  // Separate positive and negative contributions
  const positiveContribs = [...shapContributions]
    .filter(c => c.shapValue > 0)
    .sort((a, b) => b.shapValue - a.shapValue);
  
  const negativeContribs = [...shapContributions]
    .filter(c => c.shapValue < 0)
    .sort((a, b) => a.shapValue - b.shapValue);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl"></div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Model Prediction Output</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${prediction.prediction === 'CKD' ? 'text-rose-400' : 'text-emerald-400'}`}>
              {prediction.prediction === 'CKD' ? 'Positive (CKD Detected)' : 'Negative (Healthy)'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Algorithm: {prediction.modelUsed}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-xl"></div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Risk Probability Score</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{(prediction.probability * 100).toFixed(0)}%</span>
            <span className="text-xs text-slate-400">probability</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                prediction.riskLevel === 'CRITICAL' ? 'bg-rose-600' :
                prediction.riskLevel === 'HIGH' ? 'bg-rose-500' :
                prediction.riskLevel === 'MODERATE' ? 'bg-amber-500' :
                prediction.riskLevel === 'LOW' ? 'bg-emerald-500' : 'bg-teal-500'
              }`}
              style={{ width: `${prediction.probability * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl"></div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Model Confidence Score</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-200">{(prediction.confidence * 100).toFixed(0)}%</span>
            <span className="text-xs text-slate-400">statistical confidence</span>
          </div>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Grounded in UCI + NHANES validated pipelines
          </p>
        </div>
      </div>

      {/* SHAP Waterfall Plot Simulator */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-400" />
              Patient-Specific SHAP Waterfall Plot
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Visualizes how individual patient metrics pushed the model prediction from the population baseline average (45%) to this specific result.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-rose-500 rounded-sm"></span>
              <span className="text-slate-300">Increases Risk (+)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-sky-500 rounded-sm"></span>
              <span className="text-slate-300">Decreases Risk (-)</span>
            </div>
          </div>
        </div>

        {/* Custom Waterfall Visualization */}
        <div className="space-y-4 py-2 border-t border-b border-slate-800">
          {/* Baseline Expected Value */}
          <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800/40">
            <span className="font-medium text-slate-300">Baseline Expected Probability E[f(X)]</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-slate-300">45.0%</span>
              <span className="text-[10px] text-slate-500">(Population Average)</span>
            </div>
          </div>

          {/* Feature Shifts */}
          <div className="space-y-2 relative pl-1 border-l-2 border-slate-800">
            {shapContributions.map((contrib) => {
              const isPositive = contrib.shapValue > 0;
              const absShap = Math.abs(contrib.shapValue);
              const percentageShift = (absShap * 100).toFixed(1);
              
              return (
                <div 
                  key={contrib.feature}
                  className={`group relative p-2.5 rounded-lg transition-all duration-150 cursor-pointer ${
                    hoveredFeature?.feature === contrib.feature 
                      ? 'bg-slate-800/50 border border-slate-700/60' 
                      : 'hover:bg-slate-800/30 border border-transparent'
                  }`}
                  onMouseEnter={() => setHoveredFeature(contrib)}
                  onMouseLeave={() => setHoveredFeature(null)}
                >
                  <div className="grid grid-cols-12 gap-2 items-center">
                    {/* Feature Name & Value */}
                    <div className="col-span-12 sm:col-span-4">
                      <span className="text-xs font-semibold text-slate-200 block truncate">{contrib.displayName}</span>
                      <span className="text-[11px] font-mono text-slate-400 block">Entered value: <span className="text-teal-400 font-bold">{contrib.value}</span></span>
                    </div>

                    {/* Bar visualization */}
                    <div className="col-span-8 sm:col-span-6 flex items-center relative h-6 bg-slate-950 rounded overflow-hidden px-1 border border-slate-900">
                      {isPositive ? (
                        /* Red bar going right */
                        <div className="flex w-full justify-start items-center h-full pl-24">
                          <div 
                            className="bg-gradient-to-r from-rose-600 to-rose-400 h-3.5 rounded-sm flex items-center justify-end px-1.5 transition-all duration-300"
                            style={{ width: `${Math.min(100, absShap * 150)}%` }}
                          >
                            <span className="text-[9px] text-white font-extrabold">+{percentageShift}%</span>
                          </div>
                        </div>
                      ) : (
                        /* Blue bar going left */
                        <div className="flex w-full justify-end items-center h-full pr-24">
                          <div 
                            className="bg-gradient-to-l from-sky-600 to-sky-400 h-3.5 rounded-sm flex items-center justify-start px-1.5 transition-all duration-300"
                            style={{ width: `${Math.min(100, absShap * 150)}%` }}
                          >
                            <span className="text-[9px] text-white font-extrabold">-{percentageShift}%</span>
                          </div>
                        </div>
                      )}
                      {/* Zero center indicator */}
                      <div className="absolute left-[38.5%] top-0 bottom-0 w-[1px] bg-slate-700"></div>
                    </div>

                    {/* Numeric Impact */}
                    <div className="col-span-4 sm:col-span-2 text-right">
                      <span className={`text-xs font-mono font-bold ${isPositive ? 'text-rose-400' : 'text-sky-400'}`}>
                        {isPositive ? '+' : '-'}{absShap.toFixed(3)}
                      </span>
                      <span className="text-[10px] text-slate-500 block">SHAP Value</span>
                    </div>
                  </div>

                  {/* Tooltip on Hover */}
                  {hoveredFeature?.feature === contrib.feature && (
                    <div className="mt-2 text-xs bg-slate-950 p-3 rounded border border-slate-800 text-slate-300 space-y-1.5 shadow-xl">
                      <p className="font-semibold text-slate-200">Clinical Mechanism:</p>
                      <p className="leading-relaxed text-slate-400">{contrib.medicalExplanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Final Predicted Value */}
          <div className="flex items-center justify-between text-xs bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-rose-400" /> Final Calculated Probability f(x)
            </span>
            <div className="flex items-center gap-2">
              <span className={`font-mono text-base font-bold ${prediction.prediction === 'CKD' ? 'text-rose-400' : 'text-emerald-400'}`}>
                {(prediction.probability * 100).toFixed(1)}%
              </span>
              <span className="text-[10px] text-slate-500">
                ({prediction.prediction === 'CKD' ? 'High Risk Factor' : 'Optimal Function'})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Narrative Explanations Pane (Patient vs Doctor Mode) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="border-b border-slate-800 bg-slate-950 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-400" />
            <h3 className="font-semibold text-white">Multi-Target Explainable AI (XAI) Translators</h3>
          </div>
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setActiveTab('patient')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'patient' 
                  ? 'bg-teal-500 text-slate-950 shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Patient-Friendly
            </button>
            <button
              onClick={() => setActiveTab('doctor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'doctor' 
                  ? 'bg-teal-500 text-slate-950 shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Doctor-Friendly
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'patient' ? (
            <div className="space-y-4">
              <div className="p-4 bg-teal-500/5 rounded-xl border border-teal-500/10 flex gap-3">
                <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-teal-300">What does this prediction mean for you?</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    AI predictions are designed to empower you with early insights. This is not a final self-diagnosis, but a highly accurate computational assessment based on your standard lab results. Sharing this report with your physician can speed up diagnostic confirmation.
                  </p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Plain English AI Translation</span>
                <p className="text-sm text-slate-300 leading-relaxed font-normal">
                  {prediction.patientFriendlyExplanation}
                </p>
              </div>

              {/* Patient Key Takeaways */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wide mb-2">Key Risk Catalysts (In Your Body)</h5>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {positiveContribs.slice(0, 3).map(c => (
                      <li key={c.feature} className="flex gap-2">
                        <span className="text-rose-500 font-bold">•</span>
                        <span>
                          <strong className="text-slate-200">{c.displayName} ({c.value}):</strong> Increases burden. {c.medicalExplanation.split('.')[0]}.
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <h5 className="text-xs font-bold text-sky-400 uppercase tracking-wide mb-2">Your Natural Protective Factors</h5>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {negativeContribs.length > 0 ? (
                      negativeContribs.slice(0, 3).map(c => (
                        <li key={c.feature} className="flex gap-2">
                          <span className="text-sky-400 font-bold">•</span>
                          <span>
                            <strong className="text-slate-200">{c.displayName} ({c.value}):</strong> Helps safeguard function. {c.medicalExplanation.split('.')[0]}.
                          </span>
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-400 italic">No significant lowering factors detected. Focus on reducing current risk triggers.</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-amber-300">Clinical Decision Support System (CDSS) Notice</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    This model is optimized for high recall to prevent underdiagnosis of early-stage (Stage 1-3a) CKD. Please correlate with estimated Glomerular Filtration Rate (eGFR) and clinical symptoms of uremia.
                  </p>
                </div>
              </div>
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Quantitative Clinical Evaluation</span>
                <p className="text-sm text-slate-300 leading-relaxed font-serif">
                  {prediction.doctorFriendlyExplanation}
                </p>
              </div>

              {/* Technical Model Parameters */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">SHAP Quantitative Feature Attribution</h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-300">
                    <thead className="text-[10px] uppercase text-slate-500 border-b border-slate-800">
                      <tr>
                        <th className="py-2 px-1">Feature Code</th>
                        <th className="py-2 px-1">Feature Name</th>
                        <th className="py-2 px-1 text-center">Value</th>
                        <th className="py-2 px-1 text-right">SHAP Value</th>
                        <th className="py-2 px-1">Clinical Impact Category</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {shapContributions.map(c => (
                        <tr key={c.feature} className="hover:bg-slate-900/50">
                          <td className="py-2 px-1 font-mono text-slate-400">{c.feature}</td>
                          <td className="py-2 px-1 font-medium text-slate-200">{c.displayName}</td>
                          <td className="py-2 px-1 text-center font-mono text-teal-400">{c.value}</td>
                          <td className={`py-2 px-1 text-right font-mono font-bold ${c.shapValue > 0 ? 'text-rose-400' : 'text-sky-400'}`}>
                            {c.shapValue > 0 ? '+' : ''}{c.shapValue.toFixed(4)}
                          </td>
                          <td className="py-2 px-1">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase ${
                              c.category === 'lab' ? 'bg-sky-500/10 text-sky-400' :
                              c.category === 'clinical' ? 'bg-indigo-500/10 text-indigo-400' :
                              'bg-amber-500/10 text-amber-400'
                            }`}>
                              {c.category}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
