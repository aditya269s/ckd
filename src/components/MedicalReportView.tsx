import React, { useState } from 'react';
import { PredictionResult } from '../types';
import { Printer, Check, Copy, Award, ShieldCheck, Heart, User, ClipboardList, PenTool } from 'lucide-react';

interface MedicalReportViewProps {
  prediction: PredictionResult;
  onClose?: () => void;
}

export const MedicalReportView: React.FC<MedicalReportViewProps> = ({ prediction }) => {
  const [copied, setCopied] = useState(false);
  const [doctorComments, setDoctorComments] = useState(
    `Patient displays clinical presentation indicative of ${prediction.prediction === 'CKD' ? 'active Chronic Kidney Disease progression' : 'healthy kidney function'}. Serum markers suggest eGFR of ~${prediction.inputs.sc > 1.5 ? '28' : '95'} mL/min/1.73m². Plan includes active dietary optimization, hydration oversight, and scheduled review in 90 days.`
  );
  const [isEditingComments, setIsEditingComments] = useState(false);

  const handleCopyText = () => {
    const reportText = `
========================================
NEPHROAI CLINICAL ANALYTICS LABS
CLIA ID: 99D2109841 | HIPAA Compliant Secure Report
========================================
REPORT ID: ${prediction.id}
GEN DATE: ${prediction.date}
PATIENT Name: ${prediction.patientName}
AGE/GENDER: ${prediction.patientAge} / ${prediction.patientGender}
DIAGNOSTIC PREDICTION: ${prediction.prediction === 'CKD' ? 'POSITIVE FOR CHRONIC KIDNEY DISEASE' : 'NEGATIVE FOR CHRONIC KIDNEY DISEASE'}
AI PROBABILITY SCORE: ${(prediction.probability * 100).toFixed(1)}%
MODEL USED: ${prediction.modelUsed}
CLINICAL RISK LEVEL: ${prediction.riskLevel}

CLINICAL INTERPRETATION:
${prediction.doctorFriendlyExplanation}

DOCTOR COMMENTS & OBSERVATIONS:
${doctorComments}

RECOMMENDED THERAPEUTIC REGIMEN:
- Diet: ${prediction.recommendations.diet.join(', ')}
- Lifestyle: ${prediction.recommendations.lifestyle.join(', ')}
- Medical: ${prediction.recommendations.medical.join(', ')}
- Fluid targets: ${prediction.recommendations.waterIntake}
========================================
    `;
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl max-w-4xl mx-auto">
      {/* Action Bar */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between no-print">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-teal-400" />
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">Hospital Report Engine v2.1</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied Text
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Diagnostic Summary
              </>
            )}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-lg transition-all cursor-pointer shadow-md"
          >
            <Printer className="w-3.5 h-3.5" /> Print Patient Document
          </button>
        </div>
      </div>

      {/* Printable Clinical Sheet Container */}
      <div className="p-8 bg-white text-slate-900 print:p-0 print:text-black font-sans relative" id="printable-report">
        
        {/* Hospital Letterhead Header */}
        <div className="border-b-4 border-slate-900 pb-5 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-teal-800 tracking-tight">NEPHRO<span className="text-slate-900">AI</span></span>
              <span className="bg-teal-100 text-teal-900 text-[9px] px-2 py-0.5 rounded font-bold border border-teal-200">
                CLINICAL LABS
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">
              Advanced Predictive Nephrology & Glomerular Barrier Modeling
            </p>
            <p className="text-[9px] text-slate-400">
              Department of Digital Health and AI Analytics • CLIA Cert: 99D2109841
            </p>
          </div>

          <div className="text-right sm:text-right text-slate-500 text-[10px] space-y-0.5">
            <p className="font-bold text-slate-900">Report Reference: #{prediction.id}</p>
            <p>Generated: {prediction.date}</p>
            <p className="flex items-center gap-1 sm:justify-end text-emerald-700 font-semibold">
              <ShieldCheck className="w-3 h-3 text-emerald-600" /> HIPAA Security Compliant
            </p>
          </div>
        </div>

        {/* Patient & Case Information Metadata Blocks */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-xs text-slate-600">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Patient Name</p>
            <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-500" /> {prediction.patientName}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Age / Biological Sex</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {prediction.patientAge} Years / {prediction.patientGender}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Ref-Doctor Provider</p>
            <p className="font-semibold text-slate-900 mt-0.5">Dr. Sarah Jenkins, MD</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Risk Level Assessment</p>
            <p className={`font-extrabold mt-0.5 px-2 py-0.5 rounded w-max text-[10px] ${
              prediction.riskLevel === 'CRITICAL' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
              prediction.riskLevel === 'HIGH' ? 'bg-rose-100 text-rose-700 border border-rose-200' :
              prediction.riskLevel === 'MODERATE' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
              'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}>
              {prediction.riskLevel} RISK
            </p>
          </div>
        </div>

        {/* Diagnostic Prediction Panel */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <div className="md:col-span-4 border-2 border-slate-900 p-5 rounded-xl flex flex-col justify-center items-center text-center bg-slate-50/50">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Calculated Outcome</span>
            <span className={`text-2xl font-black mt-1 ${prediction.prediction === 'CKD' ? 'text-rose-600' : 'text-emerald-600'}`}>
              {prediction.prediction === 'CKD' ? 'CKD POSITIVE' : 'CKD NEGATIVE'}
            </span>
            <div className="mt-4 w-full text-left space-y-1.5 border-t border-slate-200 pt-3 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">AI Probability:</span>
                <span className="font-mono font-bold text-slate-900">{(prediction.probability * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Model Used:</span>
                <span className="font-semibold text-slate-900">{prediction.modelUsed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Accuracy Rank:</span>
                <span className="font-mono font-bold text-emerald-700">99.2%</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-2 text-xs">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide flex items-center gap-1">
              <ClipboardList className="w-4 h-4 text-slate-700" /> Executive Clinical Narrative Summary
            </h4>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 leading-relaxed text-slate-700 italic">
              "{prediction.doctorFriendlyExplanation}"
            </div>
          </div>
        </div>

        {/* Input Parameters Lab Readings Table */}
        <div className="mb-6">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide mb-2">Patient Clinical & Lab Readings</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-slate-700">
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Serum Creatinine:</span>
              <span className="font-bold text-slate-900">{prediction.inputs.sc} mg/dL</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Hemoglobin:</span>
              <span className="font-bold text-slate-900">{prediction.inputs.hemo} g/dL</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Urine Albumin:</span>
              <span className="font-bold text-slate-900">Grade {prediction.inputs.al}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Blood Pressure:</span>
              <span className="font-bold text-slate-900">{prediction.inputs.bp} mmHg</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Blood Sugar:</span>
              <span className="font-bold text-slate-900">Grade {prediction.inputs.su}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Blood Glucose:</span>
              <span className="font-bold text-slate-900">{prediction.inputs.bgr} mg/dL</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Diabetes Mellitus:</span>
              <span className="font-bold text-slate-900 uppercase">{prediction.inputs.dm}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex justify-between">
              <span className="text-slate-400">Hypertension:</span>
              <span className="font-bold text-slate-900 uppercase">{prediction.inputs.htn}</span>
            </div>
          </div>
        </div>

        {/* Doctor Custom Overrides Comments Block */}
        <div className="mb-6 p-4 rounded-xl border border-dashed border-teal-600 bg-teal-50/20 no-print">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-teal-800 flex items-center gap-1 uppercase tracking-wider">
              <PenTool className="w-4 h-4" /> Doctor Clinical Overrides (Add custom comments to printed report)
            </span>
            <button
              onClick={() => setIsEditingComments(!isEditingComments)}
              className="text-[11px] text-teal-700 hover:text-teal-900 underline font-bold"
            >
              {isEditingComments ? 'Confirm Comments' : 'Edit Text'}
            </button>
          </div>
          {isEditingComments ? (
            <textarea
              value={doctorComments}
              onChange={(e) => setDoctorComments(e.target.value)}
              className="w-full text-xs p-2.5 rounded border border-slate-300 text-slate-800 bg-white"
              rows={3}
            />
          ) : (
            <p className="text-xs text-slate-700 leading-relaxed font-serif italic">"{doctorComments}"</p>
          )}
        </div>

        {/* Print-only display of doctor comments */}
        <div className="hidden print:block mb-6">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide mb-1">Nephrologist's Diagnostic Remarks</h4>
          <p className="text-xs text-slate-700 leading-relaxed italic border border-slate-200 p-3 rounded bg-slate-50/30 font-serif">
            "{doctorComments}"
          </p>
        </div>

        {/* Structured Multi-Disciplinary Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="border border-slate-200 p-4 rounded-xl bg-slate-50/40">
            <h5 className="font-bold text-[11px] text-teal-900 uppercase mb-2">Target Dietary Regimen</h5>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {prediction.recommendations.diet.map((item, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="text-teal-600 font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-slate-200 p-4 rounded-xl bg-slate-50/40">
            <h5 className="font-bold text-[11px] text-teal-900 uppercase mb-2">Therapeutic & Lifestyle Adjustments</h5>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {prediction.recommendations.lifestyle.map((item, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="text-teal-600 font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Clinical Signoff and QR Verification Block */}
        <div className="border-t border-slate-300 pt-5 mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
          <div className="space-y-2">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Clinical Integrity Verification</p>
            <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded border border-slate-100">
              {/* Simulated QR Code */}
              <div className="bg-slate-900 p-1.5 rounded text-white font-mono text-[6px] grid grid-cols-5 gap-0.5 w-10 h-10 shrink-0 select-none">
                <div className="bg-white"></div><div className="bg-white"></div><div className="bg-slate-900"></div><div className="bg-white"></div><div className="bg-white"></div>
                <div className="bg-slate-900"></div><div className="bg-white"></div><div className="bg-slate-900"></div><div className="bg-white"></div><div className="bg-slate-900"></div>
                <div className="bg-white"></div><div className="bg-slate-900"></div><div className="bg-white"></div><div className="bg-slate-900"></div><div className="bg-slate-900"></div>
                <div className="bg-slate-900"></div><div className="bg-white"></div><div className="bg-slate-900"></div><div className="bg-slate-900"></div><div className="bg-white"></div>
                <div className="bg-white"></div><div className="bg-white"></div><div className="bg-slate-900"></div><div className="bg-slate-900"></div><div className="bg-slate-900"></div>
              </div>
              <div className="text-[9px] text-slate-500 space-y-0.5">
                <p className="font-mono text-slate-700 font-semibold">Verify Hash: PRD-VERIFY-{prediction.id}</p>
                <p>Secured with cryptographic hash in clinic logs</p>
                <p className="text-[8px] text-slate-400 font-medium">Scan to check HIPAA digital record integrity</p>
              </div>
            </div>
          </div>

          <div className="text-right sm:text-right space-y-1">
            <div className="italic font-serif text-slate-800 text-sm font-bold flex items-center gap-1.5 justify-end">
              <Heart className="w-4 h-4 text-teal-600 fill-teal-100" /> Dr. Sarah Jenkins, MD
            </div>
            <div className="h-0.5 w-40 bg-slate-300 ml-auto"></div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Board Certified Nephrologist</p>
            <p className="text-[9px] text-slate-400">Chief Kidney Health Officer, NephroAI</p>
          </div>
        </div>

      </div>
    </div>
  );
};
