import { PredictionResult, ModelMetadata, Appointment, AuditLog, SystemLog, CKDPredictionInput } from '../types';

// Standard normal inputs for a healthy patient
export const defaultHealthyInputs: CKDPredictionInput = {
  age: 42,
  bp: 75,
  sg: 1.020,
  al: 0,
  su: 0,
  rbc: 'normal',
  pc: 'normal',
  pcc: 'notpresent',
  ba: 'notpresent',
  bgr: 95,
  bu: 30,
  sc: 0.8,
  sod: 138,
  pot: 4.1,
  hemo: 15.2,
  pcv: 46,
  wbcc: 7200,
  rbcc: 5.1,
  htn: 'no',
  dm: 'no',
  cad: 'no',
  appet: 'good',
  pe: 'no',
  ane: 'no'
};

// High-risk inputs for a diabetic/hypertensive CKD patient
export const defaultCKDInputs: CKDPredictionInput = {
  age: 64,
  bp: 90,
  sg: 1.010,
  al: 3,
  su: 1,
  rbc: 'abnormal',
  pc: 'abnormal',
  pcc: 'present',
  ba: 'notpresent',
  bgr: 185,
  bu: 110,
  sc: 4.2,
  sod: 131,
  pot: 5.4,
  hemo: 9.4,
  pcv: 28,
  wbcc: 11200,
  rbcc: 3.2,
  htn: 'yes',
  dm: 'yes',
  cad: 'yes',
  appet: 'poor',
  pe: 'yes',
  ane: 'yes'
};

// Machine Learning Models Comparison Metadata
export const mockModelsMetadata: ModelMetadata[] = [
  {
    name: 'XGBoost (Best)',
    accuracy: 0.992,
    precision: 0.988,
    recall: 0.995,
    f1: 0.991,
    aucRoc: 0.998,
    trainingTime: '245',
    lastTrained: '2026-03-01 14:30:22'
  },
  {
    name: 'LightGBM',
    accuracy: 0.988,
    precision: 0.984,
    recall: 0.991,
    f1: 0.987,
    aucRoc: 0.996,
    trainingTime: '180',
    lastTrained: '2026-03-01 14:31:05'
  },
  {
    name: 'Random Forest',
    accuracy: 0.981,
    precision: 0.978,
    recall: 0.983,
    f1: 0.980,
    aucRoc: 0.994,
    trainingTime: '310',
    lastTrained: '2026-03-01 14:28:45'
  },
  {
    name: 'CatBoost',
    accuracy: 0.985,
    precision: 0.981,
    recall: 0.988,
    f1: 0.984,
    aucRoc: 0.995,
    trainingTime: '420',
    lastTrained: '2026-03-01 14:32:10'
  },
  {
    name: 'Gradient Boosting',
    accuracy: 0.976,
    precision: 0.970,
    recall: 0.981,
    f1: 0.975,
    aucRoc: 0.991,
    trainingTime: '290',
    lastTrained: '2026-03-01 14:29:15'
  }
];

// Historical Predictions
export const mockPredictions: PredictionResult[] = [
  {
    id: 'PRD-87391',
    patientName: 'Eleanor Vance',
    patientAge: 62,
    patientGender: 'Female',
    date: '2026-03-03 10:15',
    inputs: {
      ...defaultCKDInputs,
      age: 62,
      sc: 3.8,
      hemo: 10.1,
      al: 3
    },
    prediction: 'CKD',
    probability: 0.88,
    confidence: 0.96,
    riskLevel: 'HIGH',
    modelUsed: 'XGBoost (Best)',
    shapContributions: [
      { feature: 'sc', displayName: 'Serum Creatinine', value: '3.8 mg/dL', shapValue: 0.35, category: 'lab', medicalExplanation: 'Elevated creatinine indicates severe reduction in glomerular filtration rate.' },
      { feature: 'al', displayName: 'Albuminuria (Urinary Protein)', value: 'Grade 3+', shapValue: 0.28, category: 'lab', medicalExplanation: 'High urine protein level demonstrates breakdown of glomerular barrier filtration.' },
      { feature: 'hemo', displayName: 'Hemoglobin', value: '10.1 g/dL', shapValue: 0.18, category: 'lab', medicalExplanation: 'Decreased hemoglobin contributes to renal anemia due to poor erythropoietin production.' },
      { feature: 'dm', displayName: 'Diabetes Mellitus', value: 'Yes', shapValue: 0.15, category: 'lifestyle', medicalExplanation: 'Diabetic nephropathy is a primary driver of renal hyperfiltration damage.' },
      { feature: 'htn', displayName: 'Hypertension', value: 'Yes', shapValue: 0.12, category: 'lifestyle', medicalExplanation: 'Systemic high blood pressure causes physical hyalinization of renal arterioles.' },
      { feature: 'sg', displayName: 'Specific Gravity', value: '1.010', shapValue: 0.08, category: 'clinical', medicalExplanation: 'Low specific gravity represents loss of urine concentration ability in tubules.' },
      { feature: 'sod', displayName: 'Sodium', value: '131 mEq/L', shapValue: 0.05, category: 'lab', medicalExplanation: 'Hyponatremia suggests severe fluid retention and impaired electrolyte clearance.' },
      { feature: 'age', displayName: 'Age', value: '62 yrs', shapValue: 0.03, category: 'clinical', medicalExplanation: 'Natural aging processes reduce baseline nephron count.' }
    ],
    doctorFriendlyExplanation: 'Patient displays high-probability Chronic Kidney Disease (Stage 3b/4 suspect). Key clinical drivers are severe creatinine clearance decay (SC: 3.8 mg/dL) coupled with macroalbuminuria (Grade 3+). Concurrently, severe diabetes mellitus and uncontrolled hypertension reinforce diabetic glomerulosclerosis. Anemic presentation (Hemo 10.1 g/dL) is likely secondary to failed renal synthesis of erythropoietin. Prompt nephrology consult and nephroprotective medication (SGLT2 inhibitors and ACEi/ARB optimization if tolerated) are strongly recommended.',
    patientFriendlyExplanation: 'The AI system has detected a high likelihood of Chronic Kidney Disease. This calculation is heavily based on your high Serum Creatinine (a chemical waste product that your kidneys are struggling to filter out of your blood) and protein (albumin) in your urine, which should not normally leak through. Your diabetes and high blood pressure are also putting extra strain on your kidneys. Please schedule a specialized appointment with a kidney specialist (nephrologist) soon to review these labs and prevent further kidney strain.',
    recommendations: {
      diet: [
        'Strictly restrict sodium intake (< 2,000 mg per day) to manage blood pressure.',
        'Limit protein intake to 0.6-0.8 g/kg of body weight to reduce kidney workload.',
        'Monitor and reduce high-potassium foods (bananas, tomatoes, spinach) to avoid electrolyte dangerous spikes.',
        'Limit phosphorus intake (dairy, carbonated colas, processed meats) to protect bone health.'
      ],
      lifestyle: [
        'Maintain tight control of blood pressure with a goal of < 130/80 mmHg.',
        'Closely monitor daily blood glucose levels; target HbA1c < 7.0%.',
        'Avoid all NSAID painkillers (like Ibuprofen, Naproxen) as they are directly toxic to compromised kidneys.',
        'Maintain light activity (30 minutes of brisk walking 5 times a week).'
      ],
      medical: [
        'Urgently schedule a Nephrologist consultation.',
        'Review current medications to adjust dosages for reduced kidney function.',
        'Perform a 24-hour urine protein collection and an updated GFR estimation.',
        'Monitor blood counts to manage early stage renal anemia.'
      ],
      waterIntake: '1.5 to 2.0 Liters daily, adjusted strictly based on daily weights and presence of swelling (edema).'
    }
  },
  {
    id: 'PRD-41092',
    patientName: 'Marcus Aurelius',
    patientAge: 45,
    patientGender: 'Male',
    date: '2026-03-02 16:45',
    inputs: {
      ...defaultHealthyInputs,
      age: 45,
      sc: 0.9,
      hemo: 15.5,
      al: 0,
      bp: 120
    },
    prediction: 'NO_CKD',
    probability: 0.04,
    confidence: 0.98,
    riskLevel: 'VERY_LOW',
    modelUsed: 'XGBoost (Best)',
    shapContributions: [
      { feature: 'sc', displayName: 'Serum Creatinine', value: '0.9 mg/dL', shapValue: -0.22, category: 'lab', medicalExplanation: 'Normal range serum creatinine confirms healthy glomerular filtration capability.' },
      { feature: 'al', displayName: 'Albuminuria', value: 'Grade 0 (Absent)', shapValue: -0.20, category: 'lab', medicalExplanation: 'No protein leakage indicates intact glomerular filtration barriers.' },
      { feature: 'hemo', displayName: 'Hemoglobin', value: '15.5 g/dL', shapValue: -0.15, category: 'lab', medicalExplanation: 'Optimal hemoglobin suggests healthy red blood cell counts and normal erythropoietin endocrine function.' },
      { feature: 'dm', displayName: 'Diabetes Mellitus', value: 'No', shapValue: -0.12, category: 'lifestyle', medicalExplanation: 'Absence of diabetes eliminates the primary trigger for kidney microvascular damage.' },
      { feature: 'htn', displayName: 'Hypertension', value: 'No', shapValue: -0.10, category: 'lifestyle', medicalExplanation: 'Healthy blood pressure prevents vascular shear stress on renal glomeruli.' },
      { feature: 'pcv', displayName: 'Packed Cell Volume', value: '46%', shapValue: -0.08, category: 'lab', medicalExplanation: 'Normal hematocrit levels align with optimal systemic hydration and blood composition.' }
    ],
    doctorFriendlyExplanation: 'The classification result is negative for Chronic Kidney Disease with extremely high statistical confidence. All critical metabolic markers fall well within normal physiological intervals. The baseline filtration rate (eGFR) calculated from serum creatinine (0.9 mg/dL) is estimated at >90 mL/min/1.73m², confirming robust kidney health. No diabetic or hypertensive renal strain is present.',
    patientFriendlyExplanation: 'Excellent news! The AI prediction shows that your kidneys are functioning normally and you are at a very low risk of Chronic Kidney Disease. Your serum creatinine is perfect (showing that waste products are being cleared efficiently), and you have no leakage of protein in your urine. Keeping a healthy diet, staying hydrated, and managing a healthy blood pressure will help you maintain this excellent kidney status.',
    recommendations: {
      diet: [
        'Continue a balanced, whole-food diet high in vegetables and lean proteins.',
        'Keep sodium intake in the normal healthy range (< 2,300 mg daily).',
        'Limit highly processed sugars and fast food to maintain insulin sensitivity.'
      ],
      lifestyle: [
        'Stay physically active with regular cardiovascular and strength exercises.',
        'Keep high hydration levels (at least 2.5 Liters of water daily).',
        'Undergo standard yearly physical exams with basic blood screening.'
      ],
      medical: [
        'No specialized nephrology interventions needed.',
        'Routinely screen blood glucose and blood pressure during annual checkups.'
      ],
      waterIntake: '2.5 to 3.0 Liters daily for optimal clearance and hydration.'
    }
  },
  {
    id: 'PRD-10294',
    patientName: 'Sophia Lin',
    patientAge: 53,
    patientGender: 'Female',
    date: '2026-03-01 09:20',
    inputs: {
      ...defaultCKDInputs,
      age: 53,
      sc: 1.9,
      hemo: 12.3,
      al: 1,
      bp: 80,
      dm: 'no',
      htn: 'yes'
    },
    prediction: 'CKD',
    probability: 0.65,
    confidence: 0.91,
    riskLevel: 'MODERATE',
    modelUsed: 'XGBoost (Best)',
    shapContributions: [
      { feature: 'sc', displayName: 'Serum Creatinine', value: '1.9 mg/dL', shapValue: 0.22, category: 'lab', medicalExplanation: 'Moderately elevated creatinine suggests early or stage 3 reduction in kidney filtration rate.' },
      { feature: 'htn', displayName: 'Hypertension', value: 'Yes', shapValue: 0.14, category: 'lifestyle', medicalExplanation: 'Active hypertension increases mechanical wear and tear on glomerular capillaries.' },
      { feature: 'al', displayName: 'Albuminuria', value: 'Grade 1+', shapValue: 0.12, category: 'lab', medicalExplanation: 'Mild protein leakage shows early structural compromise of the filter barriers.' },
      { feature: 'sg', displayName: 'Specific Gravity', value: '1.015', shapValue: 0.08, category: 'clinical', medicalExplanation: 'Slightly low specific gravity indicates minor concentration dysfunction.' },
      { feature: 'hemo', displayName: 'Hemoglobin', value: '12.3 g/dL', shapValue: -0.05, category: 'lab', medicalExplanation: 'Adequate hemoglobin levels slightly buffer the global prediction score, indicating no major renal anemia yet.' }
    ],
    doctorFriendlyExplanation: 'The patient shows Moderate Risk (predicted CKD positive, likely Stage 3a/3b). The key drivers are elevated Serum Creatinine (1.9 mg/dL) coupled with microalbuminuria (Grade 1+). Systemic blood pressure is elevated and serves as a continuous stressor. Hemoglobin is preserved (12.3 g/dL), mitigating the systemic anemia component. Intervention should focus on strict blood pressure management (<130/80) with ACE inhibitors/ARBs for renal protection, and lifestyle modification.',
    patientFriendlyExplanation: 'The system has predicted a moderate risk of Chronic Kidney Disease. While your kidneys are still performing many of their functions, your Serum Creatinine (1.9 mg/dL) is higher than it should be, and there is a small trace of protein in your urine (Albumin 1+). This suggests early-stage strain on your filters, likely aggravated by high blood pressure. Taking active steps now with your physician to lower your blood pressure can protect your kidneys from further damage and potentially stabilize your function.',
    recommendations: {
      diet: [
        'Adopt a DASH (Dietary Approaches to Stop Hypertension) diet focusing on low-sodium foods.',
        'Ensure moderate protein intake (no excessive protein supplements).',
        'Reduce consumption of highly processed foods and salt shakers.'
      ],
      lifestyle: [
        'Check your blood pressure daily at home and log it for your doctor.',
        'Commit to moderate exercise (brisk walking, cycling) for 150 minutes a week.',
        'Quit smoking if applicable, as it greatly damages blood vessels in the kidneys.'
      ],
      medical: [
        'Schedule an appointment with your primary care provider or a kidney care clinic.',
        'Discuss starting kidney-protective blood pressure medications like Lisinopril or Losartan.',
        'Retest blood chemistry and urine in 3 months.'
      ],
      waterIntake: '2.0 to 2.2 Liters of pure water per day.'
    }
  },
  {
    id: 'PRD-10295',
    patientName: 'Devon Miller',
    patientAge: 69,
    patientGender: 'Male',
    date: '2026-02-28 11:10',
    inputs: {
      ...defaultCKDInputs,
      age: 69,
      sc: 5.6,
      hemo: 8.2,
      al: 4,
      bp: 95,
      dm: 'yes',
      htn: 'yes',
      pe: 'yes',
      ane: 'yes',
      appet: 'poor'
    },
    prediction: 'CKD',
    probability: 0.97,
    confidence: 0.99,
    riskLevel: 'CRITICAL',
    modelUsed: 'XGBoost (Best)',
    shapContributions: [
      { feature: 'sc', displayName: 'Serum Creatinine', value: '5.6 mg/dL', shapValue: 0.42, category: 'lab', medicalExplanation: 'Extremely high creatinine indicates profound loss of kidney filter performance.' },
      { feature: 'hemo', displayName: 'Hemoglobin', value: '8.2 g/dL', shapValue: 0.25, category: 'lab', medicalExplanation: 'Severe anemia reflecting failed renal erythropoietin secretion.' },
      { feature: 'al', displayName: 'Albuminuria', value: 'Grade 4+', shapValue: 0.24, category: 'lab', medicalExplanation: 'Massive protein leakage signifies critical disruption of glomerular basement membrane.' },
      { feature: 'bu', displayName: 'Blood Urea', value: '110 mg/dL', shapValue: 0.18, category: 'lab', medicalExplanation: 'High level indicates severe accumulation of nitrogenous waste in blood.' },
      { feature: 'pe', displayName: 'Pedal Edema', value: 'Yes', shapValue: 0.15, category: 'clinical', medicalExplanation: 'Active lower limb swelling indicates systemic water retention and impaired fluid excretion.' },
      { feature: 'dm', displayName: 'Diabetes Mellitus', value: 'Yes', shapValue: 0.12, category: 'lifestyle', medicalExplanation: 'Longstanding diabetic nephropathy has advanced to end-stage renal disease factors.' }
    ],
    doctorFriendlyExplanation: 'The patient presents with Critical Stage 4/5 Chronic Kidney Disease. This is supported by severe uremia (BU: 110 mg/dL) and massive creatinine retention (SC: 5.6 mg/dL), predicting an estimated eGFR < 15 mL/min/1.73m². Clinical signs of fluid overload are evident (bilateral pedal edema) alongside severe anemia (Hemo: 8.2 g/dL) requiring potential synthetic EPO therapy and iron evaluation. Urgent preparation for renal replacement therapy (dialysis or preemptive transplant) and intensive care management are indicated.',
    patientFriendlyExplanation: 'The AI system indicates a critical level of kidney strain. Your kidneys are currently struggling to filter toxins from your body, causing a large build-up of waste (Creatinine and Urea) and fluid overload (evidenced by the swelling in your feet and legs). You also have severe anemia (low red blood cells), which explains why you feel extremely fatigued and have a poor appetite. It is crucial that you seek immediate care from a nephrologist to discuss advanced treatment options, regulate your fluid levels, and manage your medications safely.',
    recommendations: {
      diet: [
        'Strictly limit fluid intake to avoid swelling and lung congestion (target < 1.2 Liters total fluid/day).',
        'Extremely low-sodium diet (< 1,500 mg daily).',
        'Strictly restrict high-potassium and high-phosphorus foods to prevent critical heart arrhythmias.',
        'Follow instructions from a specialized renal dietitian.'
      ],
      lifestyle: [
        'Weigh yourself every morning. A sudden weight gain of >2 lbs in a day indicates critical water retention.',
        'Elevate your feet above heart level when resting to reduce swelling.',
        'Avoid all strenuous activity. Ensure safety measures are in place due to weakness and anemia.'
      ],
      medical: [
        'Urgently seek emergency nephrology evaluation.',
        'Evaluate for renal replacement therapies (dialysis access, transplant registry).',
        'Adjust all medications immediately with a clinical pharmacist to prevent medication toxicity.',
        'Consider starting erythropoiesis-stimulating agents (ESAs) as prescribed.'
      ],
      waterIntake: 'Strict fluid restriction. Limit total daily liquids (including soups/teas) to 1.0 - 1.2 Liters max.'
    }
  }
];

// Scheduled Appointments
export const mockAppointments: Appointment[] = [
  {
    id: 'APT-1002',
    patientId: 'Eleanor Vance',
    patientName: 'Eleanor Vance',
    doctorName: 'Dr. Sarah Jenkins, MD (Nephrology)',
    date: '2026-03-10',
    time: '09:30 AM',
    status: 'SCHEDULED',
    reason: 'Follow-up on High Risk CKD Prediction and GFR assessment'
  },
  {
    id: 'APT-1003',
    patientId: 'Devon Miller',
    patientName: 'Devon Miller',
    doctorName: 'Dr. Sarah Jenkins, MD (Nephrology)',
    date: '2026-03-05',
    time: '02:00 PM',
    status: 'SCHEDULED',
    reason: 'Urgent consultation for Critical Kidney Failure (eGFR < 15)'
  },
  {
    id: 'APT-1004',
    patientId: 'Sophia Lin',
    patientName: 'Sophia Lin',
    doctorName: 'Dr. Sarah Jenkins, MD (Nephrology)',
    date: '2026-03-14',
    time: '11:00 AM',
    status: 'SCHEDULED',
    reason: 'Initial consultation for Moderate Kidney Strain'
  }
];

// Platform Audit Logs
export const mockAuditLogs: AuditLog[] = [
  {
    id: 'AUD-88203',
    timestamp: '2026-03-03 10:15:32',
    userId: 'DOC-012',
    userName: 'Dr. Sarah Jenkins',
    userRole: 'DOCTOR',
    action: 'Generated Prediction Report (PRD-87391) for Eleanor Vance',
    ipAddress: '192.168.12.45',
    severity: 'INFO'
  },
  {
    id: 'AUD-88202',
    timestamp: '2026-03-03 10:15:02',
    userId: 'DOC-012',
    userName: 'Dr. Sarah Jenkins',
    userRole: 'DOCTOR',
    action: 'Executed CKD Machine Learning Prediction Engine - Model XGBoost',
    ipAddress: '192.168.12.45',
    severity: 'INFO'
  },
  {
    id: 'AUD-88201',
    timestamp: '2026-03-03 09:12:15',
    userId: 'SYS-AGENT',
    userName: 'LLM Agent Gateway',
    userRole: 'ADMIN',
    action: 'RAG Knowledge base initialized with 12 kidney research guidelines',
    ipAddress: '10.0.4.15',
    severity: 'INFO'
  },
  {
    id: 'AUD-88200',
    timestamp: '2026-03-02 23:45:11',
    userId: 'ADMIN-001',
    userName: 'Super Admin',
    userRole: 'ADMIN',
    action: 'Database security policy updated to HIPAA Compliant AES-256 for patient data',
    ipAddress: '172.56.23.90',
    severity: 'WARNING'
  },
  {
    id: 'AUD-88199',
    timestamp: '2026-03-02 16:45:20',
    userId: 'PAT-004',
    userName: 'Marcus Aurelius',
    userRole: 'PATIENT',
    action: 'Self-Prediction run (PRD-41092) with low-risk response',
    ipAddress: '198.51.100.22',
    severity: 'INFO'
  },
  {
    id: 'AUD-88198',
    timestamp: '2026-03-01 14:35:00',
    userId: 'ADMIN-001',
    userName: 'Super Admin',
    userRole: 'ADMIN',
    action: 'Model Retraining Triggered. All five models evaluated. XGBoost saved as Active.',
    ipAddress: '172.56.23.90',
    severity: 'INFO'
  }
];

// System logs
export const mockSystemLogs: SystemLog[] = [
  {
    id: 'SL-1092',
    timestamp: '2026-03-03 10:15:01',
    level: 'INFO',
    module: 'ML_ENGINE',
    message: 'Loaded serial XGBoost model pipeline version 2.4.1-b. Pre-processing pipeline succeeded.'
  },
  {
    id: 'SL-1093',
    timestamp: '2026-03-03 10:15:02',
    level: 'INFO',
    module: 'EXPLAIN_AI',
    message: 'TreeExplainer computed SHAP values for 24 input features in 12ms. Expected value baseline: -0.452.'
  },
  {
    id: 'SL-1094',
    timestamp: '2026-03-03 10:15:03',
    level: 'INFO',
    module: 'AGENT_CORE',
    message: 'LangChain Chat Agent allocated memory block 0x7ffd58. Gemini API requested token size: 840, output size: 450.'
  },
  {
    id: 'SL-1095',
    timestamp: '2026-03-03 10:15:32',
    level: 'INFO',
    module: 'PDF_GEN',
    message: 'Generated static clinical PDF report with high-res base64 SHAP plots, QR code verification signature.'
  },
  {
    id: 'SL-1096',
    timestamp: '2026-03-03 08:00:00',
    level: 'INFO',
    module: 'DB_POOL',
    message: 'Active connections: 14/100. Average response latency: 2.1ms.'
  },
  {
    id: 'SL-1097',
    timestamp: '2026-03-02 23:55:12',
    level: 'WARNING',
    module: 'AUTH_JWT',
    message: 'Failed login attempt for user_id doc_reynolds@hospital.org - IP: 45.2.8.21. Rate limiting rules invoked.'
  }
];

// Pre-constructed Virtual Nephrologist AI responses for mock inputs
export const defaultAIChatSuggestions = [
  "Explain my risk of Chronic Kidney Disease.",
  "Why is Serum Creatinine the most important feature?",
  "What foods should a person with elevated Albumin avoid?",
  "How can I manage high blood pressure to save my kidneys?",
  "Can a patient reverse early-stage kidney damage?"
];
