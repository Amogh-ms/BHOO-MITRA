export type LanguageCode =
  | 'en'
  | 'as'
  | 'bn'
  | 'brx'
  | 'doi'
  | 'gu'
  | 'hi'
  | 'kn'
  | 'ks'
  | 'kok'
  | 'mai'
  | 'ml'
  | 'mni'
  | 'mr'
  | 'ne'
  | 'or'
  | 'pa'
  | 'sa'
  | 'sat'
  | 'sd'
  | 'ta'
  | 'te'
  | 'ur';

export type AppointmentStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Sample Collected'
  | 'Testing in Progress'
  | 'Report Ready';

export type SoilSampleType =
  | 'Alluvial Soil'
  | 'Black Cotton Soil'
  | 'Red Loamy Soil'
  | 'Laterite Soil'
  | 'Sandy Soil'
  | 'Clayey Soil'
  | 'Loamy Soil';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface Farmer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  preferredLanguage: LanguageCode;
  passwordHash: string;
  isDemoAccount?: boolean;
  createdAt: string;
}

export interface Appointment {
  id: string;
  farmerId: string;
  farmerName: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  surveyNumber: string;
  landArea: string;
  soilSampleType: SoilSampleType;
  preferredDate: string;
  preferredTime: string;
  preferredCentreId: string;
  preferredCentreName: string;
  landLocation: LatLngPoint | null;
  additionalInfo: string;
  status: AppointmentStatus;
  adminRemarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface SoilReport {
  reportId: string;
  appointmentId: string;
  farmerId: string;
  farmerName: string;
  sampleId: string;
  soilType: string;
  testingDate: string;
  phValue: number;
  electricalConductivity: number;
  organicCarbon: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  labRemarks: string;
  isDemoData: boolean;
  uploadedPdfDataUrl?: string;
  uploadedPdfName?: string;
  createdAt: string;
}

export interface TestingCentre {
  id: string;
  name: string;
  address: string;
  district: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  hours: string;
  lat: number;
  lng: number;
  isDemoLocation: boolean;
}

export interface AppNotification {
  id: string;
  farmerId: string;
  appointmentId: string;
  eventType:
    | 'submitted'
    | 'approved'
    | 'rejected'
    | 'sample_collected'
    | 'testing_started'
    | 'report_ready'
    | 'admin_notice';
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'register'
  | 'login'
  | 'dashboard'
  | 'book'
  | 'appointments'
  | 'track'
  | 'reports'
  | 'download'
  | 'centres'
  | 'ai'
  | 'contact'
  | 'help'
  | 'admin';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  languageCode: LanguageCode;
  source: 'gemini' | 'faq-fallback';
  timestamp: string;
}
