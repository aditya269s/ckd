import React, { useState } from 'react';
import { mockPredictions, mockModelsMetadata, mockAuditLogs, mockSystemLogs } from '../data/mockData';
import { Search, Shield, Cpu, AlertCircle, FileSpreadsheet, BarChart2, Terminal } from 'lucide-react';

export const AnalyticsDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'VERY_LOW'>('ALL');
  const [logTab, setLogTab] = useState<'audit' | 'system'>('audit');

  // Filtered Predictions
  const filteredPredictions = mockPredictions.filter(p => {
    const matchesSearch = p.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.includes(searchTerm);
    const matchesRisk = riskFilter === 'ALL' || p.riskLevel === riskFilter;
    return matchesSearch && matchesRisk;
  });

  // Calculate statistics
  const totalCases = mockPredictions.length + 120; // adding static offsets
  const highRiskCases = mockPredictions.filter(p => p.riskLevel === 'HIGH' || p.riskLevel === 'CRITICAL').length + 42;
  const avgProbability = 0.54;
  const systemAccuracy = 0.992;

  // Age group calculations for the custom chart
  const ageGroups = [
    { label: 'Under 40', count: 18, ckdCount: 2, pct: 11 },
    { label: '40 - 55', count: 42, ckdCount: 15, pct: 35 },
    { label: '55 - 70', count: 54, ckdCount: 38, pct: 70 },
    { label: 'Over 70', count: 26, ckdCount: 24, pct: 92 }
  ];

  return (
    <div className="space-y-6">
      {/* Overview stats bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400 font-bold uppercase">Total Patient Screens</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-white">{totalCases}</span>
            <span className="bg-teal-500/10 text-teal-400 text-[10px] px-2 py-0.5 rounded font-bold">
              +14% this month
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Active database records across clinics</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400 font-bold uppercase">Severe/Critical Tiers</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-rose-400">{highRiskCases}</span>
            <span className="bg-rose-500/10 text-rose-400 text-[10px] px-2 py-0.5 rounded font-bold">
              34% Incidence
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Required urgent nephrology consults</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400 font-bold uppercase">Active Pipeline Accuracy</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-emerald-400">{(systemAccuracy * 100).toFixed(1)}%</span>
            <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-bold">
              XGBoost Ensemble
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Retrained on 2026-03-01</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400 font-bold uppercase">Mean Predict Probability</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-200">{(avgProbability * 100).toFixed(0)}%</span>
            <span className="text-[10px] text-slate-400">Population mean</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Shows strong focus on screening intake</p>
        </div>
      </div>

      {/* Graphical Insights section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Accuracy Comparison Bar Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-teal-400" />
                Comparative Model Benchmarking (MLOps)
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Performance of algorithms after 10-fold stratified cross-validation</p>
            </div>
            <span className="text-[10px] bg-slate-950 px-2 py-1 border border-slate-800 rounded text-slate-400">
              AUC-ROC metric
            </span>
          </div>

          <div className="space-y-4">
            {mockModelsMetadata.map((model) => {
              const isBest = model.name.includes('Best');
              return (
                <div key={model.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className={isBest ? 'text-teal-400' : 'text-slate-300'}>
                      {model.name} {isBest && '⚡'}
                    </span>
                    <span className="text-slate-400">
                      Acc: <strong className="text-white">{(model.accuracy * 100).toFixed(1)}%</strong> | AUC-ROC: <strong className="text-teal-400">{(model.aucRoc * 100).toFixed(1)}%</strong>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/40">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isBest 
                          ? 'bg-gradient-to-r from-teal-500 to-emerald-400' 
                          : 'bg-slate-600'
                      }`}
                      style={{ width: `${model.aucRoc * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500">
                    <span>Inference latency: {model.trainingTime}ms</span>
                    <span>Trained: {model.lastTrained}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Demographics Correlation Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-teal-400" />
              Age-Related CKD Prevalence (NHANES Cohort Alignment)
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Displays higher correlation of Chronic Kidney Disease positive predictions in elderly populations.</p>
          </div>

          {/* Custom SVG demographics representation */}
          <div className="mt-6 space-y-4">
            {ageGroups.map((group) => (
              <div key={group.label} className="grid grid-cols-12 gap-2 items-center">
                <span className="col-span-3 text-xs font-semibold text-slate-300">{group.label}</span>
                <div className="col-span-7 h-5 bg-slate-950 rounded overflow-hidden flex relative items-center border border-slate-800">
                  <div 
                    className="bg-teal-500/20 h-full absolute left-0"
                    style={{ width: '100%' }}
                  ></div>
                  <div 
                    className="bg-rose-500 h-full absolute left-0"
                    style={{ width: `${group.pct}%` }}
                  ></div>
                </div>
                <div className="col-span-2 text-right">
                  <span className="text-xs font-mono font-bold text-rose-400">{group.pct}%</span>
                  <span className="text-[9px] text-slate-500 block">Incidence</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex gap-3">
            <AlertCircle className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-400 leading-normal">
              <strong>Clinical Insight:</strong> Patients over 55 demonstrate a 70%+ incidence coefficient due to long-term cumulative hypertension wear on GFR structures and standard senescent nephron decline.
            </p>
          </div>
        </div>
      </div>

      {/* Patient Search and Records Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold text-white">Active Patient Diagnostic Registry</h3>
            <p className="text-[10px] text-slate-400">Search and drill down into completed machine learning prediction outputs</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search patient name or ID..."
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-teal-500 placeholder-slate-500 w-full sm:w-60"
              />
            </div>

            {/* Risk filter */}
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as any)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Risk Tiers</option>
              <option value="CRITICAL">Critical Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="MODERATE">Moderate Risk</option>
              <option value="LOW">Low Risk</option>
              <option value="VERY_LOW">Very Low Risk</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-950/40 text-[10px] uppercase text-slate-500 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Patient Case ID</th>
                <th className="py-3 px-4">Name / Age / Sex</th>
                <th className="py-3 px-4">Diagnostic Result</th>
                <th className="py-3 px-4 text-center">Probability</th>
                <th className="py-3 px-4 text-center">Specific Gravity</th>
                <th className="py-3 px-4 text-center">Creatinine</th>
                <th className="py-3 px-4 text-center">Hemoglobin</th>
                <th className="py-3 px-4 text-right">Registered On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredPredictions.map((pred) => (
                <tr key={pred.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-teal-400">{pred.id}</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-white block">{pred.patientName}</span>
                    <span className="text-[10px] text-slate-500">{pred.patientAge} yrs • {pred.patientGender}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] ${
                      pred.prediction === 'CKD' 
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {pred.prediction === 'CKD' ? 'CKD POSITIVE' : 'CKD HEALTHY'}
                    </span>
                    <span className={`ml-2 inline-flex items-center text-[10px] font-medium ${
                      pred.riskLevel === 'CRITICAL' ? 'text-red-500' :
                      pred.riskLevel === 'HIGH' ? 'text-rose-400' :
                      pred.riskLevel === 'MODERATE' ? 'text-amber-500' : 'text-slate-400'
                    }`}>
                      ({pred.riskLevel})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-bold">{(pred.probability * 100).toFixed(0)}%</td>
                  <td className="py-3 px-4 text-center font-mono text-slate-300">{pred.inputs.sg.toFixed(3)}</td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-teal-400">{pred.inputs.sc}</td>
                  <td className="py-3 px-4 text-center font-mono text-slate-300">{pred.inputs.hemo}</td>
                  <td className="py-3 px-4 text-right text-slate-500">{pred.date}</td>
                </tr>
              ))}
              {filteredPredictions.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-medium">
                    No clinical records matching your filtered criteria found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Auditor / Microservice Logs Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-teal-400" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Clinical Security & System Telemetry</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">HIPAA Compliant access verification and live container audit events</p>
            </div>
          </div>

          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setLogTab('audit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-all ${
                logTab === 'audit' 
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              HIPAA Audit Logs
            </button>
            <button
              onClick={() => setLogTab('system')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-all ${
                logTab === 'system' 
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              Container System Logs
            </button>
          </div>
        </div>

        <div className="p-4 bg-slate-950/60 max-h-[300px] overflow-y-auto font-mono text-[11px] leading-relaxed space-y-2.5">
          {logTab === 'audit' ? (
            mockAuditLogs.map((log) => (
              <div key={log.id} className="p-2 border border-slate-900 rounded bg-slate-950/80 flex flex-col sm:flex-row justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">[{log.timestamp}]</span>
                    <span className="text-teal-400 font-bold uppercase text-[10px] bg-slate-900 px-1 rounded border border-slate-800">{log.id}</span>
                    <span className="text-slate-300 font-bold">{log.userName} ({log.userRole})</span>
                  </div>
                  <p className="text-slate-400 text-xs">{log.action}</p>
                </div>
                <div className="text-right sm:text-right shrink-0">
                  <p className="text-slate-500 text-[10px]">IP: {log.ipAddress}</p>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    log.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    log.severity === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-slate-500/10 text-slate-400 border border-slate-800'
                  }`}>
                    {log.severity}
                  </span>
                </div>
              </div>
            ))
          ) : (
            mockSystemLogs.map((log) => (
              <div key={log.id} className="p-2 border border-slate-900 rounded bg-slate-950/90 flex gap-2 items-start">
                <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  log.level === 'ERROR' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                  log.level === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                }`}>
                  {log.level}
                </span>
                <span className="text-teal-400 font-bold shrink-0">[{log.module}]</span>
                <span className="text-slate-300 text-left">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
