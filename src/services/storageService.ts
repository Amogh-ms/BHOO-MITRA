import type {
  AppNotification,
  Appointment,
  AppointmentStatus,
  ChatMessage,
  ContactMessage,
  Farmer,
  LanguageCode,
  SoilReport,
  TestingCentre,
} from '../types/models';

const KEYS = {
  FARMERS: 'bhoomitra_farmers_v1',
  APPOINTMENTS: 'bhoomitra_appointments_v1',
  REPORTS: 'bhoomitra_reports_v1',
  CENTRES: 'bhoomitra_centres_v1',
  NOTIFICATIONS: 'bhoomitra_notifications_v1',
  CONTACTS: 'bhoomitra_contacts_v1',
  CURRENT_FARMER: 'bhoomitra_current_farmer_id_v1',
  LANGUAGE: 'bhoomitra_lang_v1',
  CHAT_HISTORY: 'bhoomitra_chat_history_v1',
  SEEDED: 'bhoomitra_seeded_v1',
};

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash only if Web Crypto is absent
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return `fb_${Math.abs(h).toString(16)}`;
}

const DEMO_CENTRES: TestingCentre[] = [
  {
    id: 'CTR-DEMO-BLR',
    name: 'Demo Agro Soil Lab — Bengaluru Rural',
    address: 'Survey Plot 14, Krishi Road, Hebbal Sector (DEMO LOCATION)',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    pincode: '560024',
    phone: '+91 80 0000 1001',
    email: 'demo-bengaluru@bhoomitra.example',
    hours: 'Mon–Sat · 09:00 AM – 05:30 PM',
    lat: 13.0358,
    lng: 77.597,
    isDemoLocation: true,
  },
  {
    id: 'CTR-DEMO-PUN',
    name: 'Demo Soil Health Centre — Pune Agri Hub',
    address: 'Plot 22, Shivajinagar Farm Complex (DEMO LOCATION)',
    district: 'Pune',
    state: 'Maharashtra',
    pincode: '411005',
    phone: '+91 20 0000 1002',
    email: 'demo-pune@bhoomitra.example',
    hours: 'Mon–Sat · 09:00 AM – 05:30 PM',
    lat: 18.5308,
    lng: 73.8475,
    isDemoLocation: true,
  },
  {
    id: 'CTR-DEMO-LDH',
    name: 'Demo Soil Testing Unit — Ludhiana Plains',
    address: 'Sector 8, Ferozepur Road Agri Yard (DEMO LOCATION)',
    district: 'Ludhiana',
    state: 'Punjab',
    pincode: '141004',
    phone: '+91 161 000 1003',
    email: 'demo-ludhiana@bhoomitra.example',
    hours: 'Mon–Sat · 08:30 AM – 05:00 PM',
    lat: 30.901,
    lng: 75.807,
    isDemoLocation: true,
  },
  {
    id: 'CTR-DEMO-LKO',
    name: 'Demo Ganga Basin Soil Lab — Lucknow',
    address: 'Bhumi Bhawan Lane, Gomti Nagar Ext (DEMO LOCATION)',
    district: 'Lucknow',
    state: 'Uttar Pradesh',
    pincode: '226010',
    phone: '+91 522 000 1004',
    email: 'demo-lucknow@bhoomitra.example',
    hours: 'Mon–Sat · 09:00 AM – 05:00 PM',
    lat: 26.8467,
    lng: 80.9462,
    isDemoLocation: true,
  },
  {
    id: 'CTR-DEMO-CBE',
    name: 'Demo Kongu Soil Analysis Centre — Coimbatore',
    address: 'Marudhamalai Road, Lawley Sector (DEMO LOCATION)',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: '641003',
    phone: '+91 422 000 1005',
    email: 'demo-coimbatore@bhoomitra.example',
    hours: 'Mon–Sat · 09:00 AM – 05:30 PM',
    lat: 11.0122,
    lng: 76.9355,
    isDemoLocation: true,
  },
  {
    id: 'CTR-DEMO-HYD',
    name: 'Demo Deccan Soil Lab — Hyderabad',
    address: 'Rajendranagar Agri Avenue (DEMO LOCATION)',
    district: 'Rangareddy',
    state: 'Telangana',
    pincode: '500030',
    phone: '+91 40 0000 1006',
    email: 'demo-hyderabad@bhoomitra.example',
    hours: 'Mon–Sat · 09:00 AM – 05:30 PM',
    lat: 17.3249,
    lng: 78.4018,
    isDemoLocation: true,
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function initializeDemoSeed(): Promise<void> {
  if (localStorage.getItem(KEYS.SEEDED) === 'true') return;

  const demoPasswordHash = await sha256Hex('demo123');
  const demoFarmer: Farmer = {
    id: 'FRM-DEMO-001',
    name: 'Ramesh Kumar Gowda (Demo Farmer)',
    mobile: '9876543210',
    email: 'demo.farmer@bhoomitra.example',
    state: 'Karnataka',
    district: 'Bengaluru Rural',
    taluk: 'Devanahalli',
    village: 'Avathi',
    preferredLanguage: 'en',
    passwordHash: demoPasswordHash,
    isDemoAccount: true,
    createdAt: '2026-11-20T09:30:00.000Z',
  };

  const demoAppointments: Appointment[] = [
    {
      id: 'BM-2026-1001',
      farmerId: 'FRM-DEMO-001',
      farmerName: demoFarmer.name,
      mobile: demoFarmer.mobile,
      email: demoFarmer.email,
      state: 'Karnataka',
      district: 'Bengaluru Rural',
      taluk: 'Devanahalli',
      village: 'Avathi',
      surveyNumber: 'SY-42/2B',
      landArea: '3.2 Acres',
      soilSampleType: 'Red Loamy Soil',
      preferredDate: '2026-12-01',
      preferredTime: '09:00 AM - 11:00 AM',
      preferredCentreId: 'CTR-DEMO-BLR',
      preferredCentreName: 'Demo Agro Soil Lab — Bengaluru Rural',
      landLocation: { lat: 13.2471, lng: 77.7123 },
      additionalInfo: 'Preparing plot for ragi and groundnut rotation.',
      status: 'Report Ready',
      adminRemarks: 'Sample verified and demo report uploaded for prototype demonstration.',
      createdAt: '2026-11-28T06:00:00.000Z',
      updatedAt: '2026-12-03T10:15:00.000Z',
    },
    {
      id: 'BM-2026-1002',
      farmerId: 'FRM-DEMO-001',
      farmerName: demoFarmer.name,
      mobile: demoFarmer.mobile,
      email: demoFarmer.email,
      state: 'Karnataka',
      district: 'Bengaluru Rural',
      taluk: 'Devanahalli',
      village: 'Avathi',
      surveyNumber: 'SY-45/1A',
      landArea: '1.8 Acres',
      soilSampleType: 'Loamy Soil',
      preferredDate: '2026-12-12',
      preferredTime: '11:00 AM - 01:00 PM',
      preferredCentreId: 'CTR-DEMO-BLR',
      preferredCentreName: 'Demo Agro Soil Lab — Bengaluru Rural',
      landLocation: { lat: 13.251, lng: 77.719 },
      additionalInfo: 'Vegetable cultivation plot near borewell.',
      status: 'Pending',
      adminRemarks: '',
      createdAt: '2026-12-07T08:00:00.000Z',
      updatedAt: '2026-12-07T08:00:00.000Z',
    },
  ];

  const demoReports: SoilReport[] = [
    {
      reportId: 'RPT-2026-801',
      appointmentId: 'BM-2026-1001',
      farmerId: 'FRM-DEMO-001',
      farmerName: demoFarmer.name,
      sampleId: 'SMP-2026-4401',
      soilType: 'Red Loamy Soil',
      testingDate: '2026-12-03',
      phValue: 6.7,
      electricalConductivity: 0.42,
      organicCarbon: 0.62,
      nitrogen: 245,
      phosphorus: 22.4,
      potassium: 198,
      labRemarks:
        'DEMO SAMPLE DATA ONLY: Neutral pH with medium organic carbon and slightly low available nitrogen. Consult a certified agronomist before nutrient application.',
      isDemoData: true,
      createdAt: '2026-12-03T10:15:00.000Z',
    },
  ];

  const demoNotifications: AppNotification[] = [
    {
      id: 'NTF-DEMO-1',
      farmerId: 'FRM-DEMO-001',
      appointmentId: 'BM-2026-1001',
      eventType: 'report_ready',
      message: 'Demo soil report RPT-2026-801 is ready for appointment BM-2026-1001.',
      isRead: false,
      createdAt: '2026-12-03T10:16:00.000Z',
    },
    {
      id: 'NTF-DEMO-2',
      farmerId: 'FRM-DEMO-001',
      appointmentId: 'BM-2026-1002',
      eventType: 'submitted',
      message: 'Appointment BM-2026-1002 submitted and awaiting admin verification.',
      isRead: false,
      createdAt: '2026-12-07T08:01:00.000Z',
    },
  ];

  writeJson(KEYS.FARMERS, [demoFarmer]);
  writeJson(KEYS.APPOINTMENTS, demoAppointments);
  writeJson(KEYS.REPORTS, demoReports);
  writeJson(KEYS.CENTRES, DEMO_CENTRES);
  writeJson(KEYS.NOTIFICATIONS, demoNotifications);
  writeJson(KEYS.CONTACTS, []);
  localStorage.setItem(KEYS.SEEDED, 'true');
}

export function getSavedLanguage(): LanguageCode {
  const saved = localStorage.getItem(KEYS.LANGUAGE) as LanguageCode | null;
  return saved || 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  localStorage.setItem(KEYS.LANGUAGE, lang);
}

export function getFarmers(): Farmer[] {
  return readJson<Farmer[]>(KEYS.FARMERS, []);
}

export function saveFarmers(farmers: Farmer[]): void {
  writeJson(KEYS.FARMERS, farmers);
}

export function getCurrentFarmerId(): string | null {
  return localStorage.getItem(KEYS.CURRENT_FARMER);
}

export function setCurrentFarmerId(farmerId: string | null): void {
  if (farmerId) {
    localStorage.setItem(KEYS.CURRENT_FARMER, farmerId);
  } else {
    localStorage.removeItem(KEYS.CURRENT_FARMER);
  }
}

export function getAppointments(): Appointment[] {
  return readJson<Appointment[]>(KEYS.APPOINTMENTS, []);
}

export function saveAppointments(list: Appointment[]): void {
  writeJson(KEYS.APPOINTMENTS, list);
}

export function getReports(): SoilReport[] {
  return readJson<SoilReport[]>(KEYS.REPORTS, []);
}

export function saveReports(list: SoilReport[]): void {
  writeJson(KEYS.REPORTS, list);
}

export function getCentres(): TestingCentre[] {
  return readJson<TestingCentre[]>(KEYS.CENTRES, DEMO_CENTRES);
}

export function saveCentres(list: TestingCentre[]): void {
  writeJson(KEYS.CENTRES, list);
}

export function getNotifications(): AppNotification[] {
  return readJson<AppNotification[]>(KEYS.NOTIFICATIONS, []);
}

export function saveNotifications(list: AppNotification[]): void {
  writeJson(KEYS.NOTIFICATIONS, list);
}

export function getContacts(): ContactMessage[] {
  return readJson<ContactMessage[]>(KEYS.CONTACTS, []);
}

export function saveContactMessage(msg: ContactMessage): ContactMessage[] {
  const existing = getContacts();
  const updated = [msg, ...existing];
  writeJson(KEYS.CONTACTS, updated);
  return updated;
}

export function getChatHistory(): ChatMessage[] {
  return readJson<ChatMessage[]>(KEYS.CHAT_HISTORY, []);
}

export function saveChatHistory(messages: ChatMessage[]): void {
  writeJson(KEYS.CHAT_HISTORY, messages.slice(-40));
}

export function generateAppointmentId(existing: Appointment[]): string {
  const year = new Date().getFullYear();
  let seq = 1001 + existing.length;
  const ids = new Set(existing.map((a) => a.id));
  while (ids.has(`BM-${year}-${seq}`)) {
    seq += 1;
  }
  return `BM-${year}-${seq}`;
}

export function mapStatusToNotificationEvent(
  status: AppointmentStatus
): AppNotification['eventType'] {
  switch (status) {
    case 'Approved':
      return 'approved';
    case 'Rejected':
      return 'rejected';
    case 'Sample Collected':
      return 'sample_collected';
    case 'Testing in Progress':
      return 'testing_started';
    case 'Report Ready':
      return 'report_ready';
    default:
      return 'submitted';
  }
}
