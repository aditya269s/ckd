export type UserRole = 'ADMIN' | 'DOCTOR' | 'PATIENT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  specialty?: string;
  patientId?: string;
}

export interface CKDPredictionInput {
  age: number;
  bp: number; // Blood Pressure
  sg: number; // Specific Gravity
  al: number; // Albumin (0-5)
  su: number; // Sugar (0-5)
  rbc: 'normal' | 'abnormal';
  pc: 'normal' | 'abnormal';
  pcc: 'present' | 'notpresent';
  ba: 'present' | 'notpresent';
  bgr: number; // Blood Glucose Random
  bu: number; // Blood Urea
  sc: number; // Serum Creatinine
  sod: number; // Sodium
  pot: number; // Potassium
  hemo: number; // Hemoglobin
  pcv: number; // Packed Cell Volume
  wbcc: number; // White Blood Cell Count
  rbcc: number; // Red Blood Cell Count
  htn: 'yes' | 'no'; // Hypertension
  dm: 'yes' | 'no'; // Diabetes Mellitus
  cad: 'yes' | 'no'; // Coronary Artery Disease
  appet: 'good' | 'poor'; // Appetite
  pe: 'yes' | 'no'; // Pedal Edema
  ane: 'yes' | 'no'; // Anemia
}

export interface SHAPContribution {
  feature: string;
  displayName: string;
  value: number | string;
  shapValue: number; // positive increases risk, negative decreases risk
  medicalExplanation: string;
  category: 'clinical' | 'lab' | 'lifestyle';
}

export interface PredictionResult {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  date: string;
  inputs: CKDPredictionInput;
  prediction: 'CKD' | 'NO_CKD';
  probability: number; // 0.0 to 1.0
  confidence: number; // 0.0 to 1.0
  riskLevel: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  modelUsed: 'XGBoost (Best)' | 'LightGBM' | 'Random Forest' | 'Gradient Boosting' | 'CatBoost';
  shapContributions: SHAPContribution[];
  doctorFriendlyExplanation: string;
  patientFriendlyExplanation: string;
  recommendations: {
    diet: string[];
    lifestyle: string[];
    medical: string[];
    waterIntake: string;
  };
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  reason: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  ipAddress: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR';
  module: 'ML_ENGINE' | 'EXPLAIN_AI' | 'AGENT_CORE' | 'DB_POOL' | 'AUTH_JWT' | 'PDF_GEN';
  message: string;
}

export interface ModelMetadata {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  aucRoc: number;
  trainingTime: string; // ms
  lastTrained: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  mode?: 'PATIENT' | 'DOCTOR';
  tokenCount?: number;
  citations?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  date: string;
  messages: ChatMessage[];
}
