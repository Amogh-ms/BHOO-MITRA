import type { LanguageCode } from '../types/models';

export interface LanguageMeta {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  coverage: 'full-ui' | 'core-ui';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', englishName: 'English', nativeName: 'English', dir: 'ltr', coverage: 'full-ui' },
  { code: 'as', englishName: 'Assamese', nativeName: 'অসমীয়া', dir: 'ltr', coverage: 'core-ui' },
  { code: 'bn', englishName: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', coverage: 'full-ui' },
  { code: 'brx', englishName: 'Bodo', nativeName: 'बड़ो', dir: 'ltr', coverage: 'core-ui' },
  { code: 'doi', englishName: 'Dogri', nativeName: 'डोगरी', dir: 'ltr', coverage: 'core-ui' },
  { code: 'gu', englishName: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr', coverage: 'full-ui' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', coverage: 'full-ui' },
  { code: 'kn', englishName: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr', coverage: 'full-ui' },
  { code: 'ks', englishName: 'Kashmiri', nativeName: 'کٲشُر', dir: 'rtl', coverage: 'core-ui' },
  { code: 'kok', englishName: 'Konkani', nativeName: 'कोंकणी', dir: 'ltr', coverage: 'core-ui' },
  { code: 'mai', englishName: 'Maithili', nativeName: 'मैथिली', dir: 'ltr', coverage: 'core-ui' },
  { code: 'ml', englishName: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', coverage: 'full-ui' },
  { code: 'mni', englishName: 'Manipuri (Meitei)', nativeName: 'ꯃꯤꯇꯩ ꯂꯣꯟ', dir: 'ltr', coverage: 'core-ui' },
  { code: 'mr', englishName: 'Marathi', nativeName: 'मराठी', dir: 'ltr', coverage: 'full-ui' },
  { code: 'ne', englishName: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', coverage: 'core-ui' },
  { code: 'or', englishName: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr', coverage: 'core-ui' },
  { code: 'pa', englishName: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr', coverage: 'full-ui' },
  { code: 'sa', englishName: 'Sanskrit', nativeName: 'संस्कृतम्', dir: 'ltr', coverage: 'core-ui' },
  { code: 'sat', englishName: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', dir: 'ltr', coverage: 'core-ui' },
  { code: 'sd', englishName: 'Sindhi', nativeName: 'سنڌي', dir: 'rtl', coverage: 'core-ui' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr', coverage: 'full-ui' },
  { code: 'te', englishName: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr', coverage: 'full-ui' },
  { code: 'ur', englishName: 'Urdu', nativeName: 'اردو', dir: 'rtl', coverage: 'full-ui' },
];

export interface TranslationBundle {
  brandTagline: string;
  navHome: string;
  navAbout: string;
  navServices: string;
  navBook: string;
  navTrack: string;
  navReports: string;
  navCentres: string;
  navAi: string;
  navContact: string;
  navHelp: string;
  navLogin: string;
  navRegister: string;
  navDashboard: string;
  navAdmin: string;
  navLogout: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaBook: string;
  heroCtaCentres: string;
  kpiLanguages: string;
  kpiStages: string;
  kpiReportFormat: string;
  kpiAiSupport: string;
  demoBannerText: string;
  // Forms & Common
  submit: string;
  cancel: string;
  save: string;
  search: string;
  filter: string;
  downloadPdf: string;
  viewReport: string;
  back: string;
  clear: string;
  send: string;
  loading: string;
  // Auth
  farmerName: string;
  mobileNumber: string;
  email: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  preferredLanguage: string;
  password: string;
  confirmPassword: string;
  registerTitle: string;
  registerSubtitle: string;
  loginTitle: string;
  loginSubtitle: string;
  demoAuthNotice: string;
  useDemoFarmerBtn: string;
  // Validation Errors
  errRequired: string;
  errMobileInvalid: string;
  errEmailInvalid: string;
  errPasswordShort: string;
  errPasswordMismatch: string;
  errLoginInvalid: string;
  errDuplicateMobile: string;
  // Booking
  bookTitle: string;
  bookSubtitle: string;
  surveyNumber: string;
  landArea: string;
  soilSampleType: string;
  preferredDate: string;
  preferredTime: string;
  preferredCentre: string;
  additionalInfo: string;
  bookingSuccessTitle: string;
  appointmentIdLabel: string;
  // Statuses
  statusPending: string;
  statusApproved: string;
  statusRejected: string;
  statusSampleCollected: string;
  statusTestingInProgress: string;
  statusReportReady: string;
  // Dashboard & Tracking
  dashboardTitle: string;
  totalAppointments: string;
  pendingAppointments: string;
  approvedAppointments: string;
  completedTests: string;
  availableReports: string;
  notificationsTitle: string;
  markAllRead: string;
  noNotifications: string;
  trackTitle: string;
  enterAppointmentId: string;
  trackButton: string;
  // Reports
  reportsTitle: string;
  reportId: string;
  sampleId: string;
  soilType: string;
  testingDate: string;
  phValue: string;
  ecValue: string;
  organicCarbon: string;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  labRemarks: string;
  demoReportBadge: string;
  // Maps & Centres
  centresTitle: string;
  searchLocationPlaceholder: string;
  useMyLocation: string;
  pickLandLocation: string;
  getDirections: string;
  selectForBooking: string;
  demoCentreBadge: string;
  // AI Assistant
  aiTitle: string;
  aiWelcome: string;
  aiPlaceholder: string;
  aiClearChat: string;
  aiDisclaimer: string;
  aiSuggested1: string;
  aiSuggested2: string;
  aiSuggested3: string;
  aiSuggested4: string;
  // Meta honesty
  translationCoverageNote: string;
  untranslatedReferenceNote: string;
}
