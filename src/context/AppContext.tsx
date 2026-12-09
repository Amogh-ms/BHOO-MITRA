import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getLanguageMeta, getTranslation, type LanguageMeta, type TranslationBundle } from '../i18n';
import {
  generateAppointmentId,
  getAppointments,
  getCentres,
  getChatHistory,
  getCurrentFarmerId,
  getFarmers,
  getNotifications,
  getReports,
  getSavedLanguage,
  initializeDemoSeed,
  mapStatusToNotificationEvent,
  saveAppointments,
  saveCentres,
  saveChatHistory,
  saveFarmers,
  saveLanguage,
  saveNotifications,
  saveReports,
  setCurrentFarmerId,
  sha256Hex,
} from '../services/storageService';
import type {
  AppNotification,
  Appointment,
  AppointmentStatus,
  ChatMessage,
  Farmer,
  LanguageCode,
  LatLngPoint,
  PageRoute,
  SoilReport,
  TestingCentre,
} from '../types/models';

interface AppContextValue {
  ready: boolean;
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  languageMeta: LanguageMeta;
  t: TranslationBundle;
  farmers: Farmer[];
  currentFarmer: Farmer | null;
  registerFarmer: (input: {
    name: string;
    mobile: string;
    email: string;
    state: string;
    district: string;
    taluk: string;
    village: string;
    preferredLanguage: LanguageCode;
    password: string;
  }) => Promise<{ ok: true; farmer: Farmer } | { ok: false; error: string }>;
  loginFarmer: (identifier: string, password: string) => Promise<{ ok: true; farmer: Farmer } | { ok: false; error: string }>;
  logoutFarmer: () => void;
  appointments: Appointment[];
  createAppointment: (
    input: Omit<Appointment, 'id' | 'status' | 'adminRemarks' | 'createdAt' | 'updatedAt'>
  ) => Appointment;
  updateAppointmentStatus: (
    appointmentId: string,
    status: AppointmentStatus,
    adminRemarks: string
  ) => void;
  reports: SoilReport[];
  addSoilReport: (report: Omit<SoilReport, 'reportId' | 'createdAt'>) => SoilReport;
  centres: TestingCentre[];
  addTestingCentre: (centre: Omit<TestingCentre, 'id'>) => TestingCentre;
  deleteTestingCentre: (id: string) => void;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  sendFarmerNotification: (farmerId: string, appointmentId: string, message: string) => void;
  draftCentreId: string;
  setDraftCentreId: (id: string) => void;
  draftCentreName: string;
  setDraftCentreName: (name: string) => void;
  draftLandLocation: LatLngPoint | null;
  setDraftLandLocation: (pt: LatLngPoint | null) => void;
  trackSearchId: string;
  setTrackSearchId: (id: string) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  chatMessages: ChatMessage[];
  appendChatMessage: (msg: ChatMessage) => void;
  clearChatMessages: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState<PageRoute>('home');
  const [language, setLanguageState] = useState<LanguageCode>(() => getSavedLanguage());
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [currentFarmerId, setCurrentFarmerIdState] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reports, setReports] = useState<SoilReport[]>([]);
  const [centres, setCentres] = useState<TestingCentre[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [draftCentreId, setDraftCentreId] = useState<string>('');
  const [draftCentreName, setDraftCentreName] = useState<string>('');
  const [draftLandLocation, setDraftLandLocation] = useState<LatLngPoint | null>(null);
  const [trackSearchId, setTrackSearchId] = useState<string>('BM-2026-1001');
  // Held in memory only for security compliance
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => getChatHistory());

  useEffect(() => {
    let active = true;
    initializeDemoSeed().then(() => {
      if (!active) return;
      setFarmers(getFarmers());
      setCurrentFarmerIdState(getCurrentFarmerId());
      setAppointments(getAppointments());
      setReports(getReports());
      setCentres(getCentres());
      setNotifications(getNotifications());
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const languageMeta = useMemo(() => getLanguageMeta(language), [language]);
  const t = useMemo(() => getTranslation(language), [language]);

  useEffect(() => {
    document.documentElement.dir = languageMeta.dir;
    document.documentElement.lang = languageMeta.code;
  }, [languageMeta]);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    saveLanguage(lang);
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentFarmer = useMemo(
    () => farmers.find((f) => f.id === currentFarmerId) ?? null,
    [farmers, currentFarmerId]
  );

  const registerFarmer: AppContextValue['registerFarmer'] = useCallback(
    async (input) => {
      const existing = getFarmers();
      if (existing.some((f) => f.mobile === input.mobile.trim())) {
        return { ok: false, error: t.errDuplicateMobile };
      }
      const passwordHash = await sha256Hex(input.password);
      const newFarmer: Farmer = {
        id: `FRM-${Date.now().toString(36).toUpperCase()}`,
        name: input.name.trim(),
        mobile: input.mobile.trim(),
        email: input.email.trim().toLowerCase(),
        state: input.state,
        district: input.district.trim(),
        taluk: input.taluk.trim(),
        village: input.village.trim(),
        preferredLanguage: input.preferredLanguage,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      const updated = [newFarmer, ...existing];
      saveFarmers(updated);
      setFarmers(updated);
      setCurrentFarmerId(newFarmer.id);
      setCurrentFarmerIdState(newFarmer.id);
      return { ok: true, farmer: newFarmer };
    },
    [t.errDuplicateMobile]
  );

  const loginFarmer: AppContextValue['loginFarmer'] = useCallback(
    async (identifier, password) => {
      const cleanId = identifier.trim().toLowerCase();
      const pwHash = await sha256Hex(password);
      const list = getFarmers();
      const matched = list.find(
        (f) =>
          (f.mobile.toLowerCase() === cleanId || f.email.toLowerCase() === cleanId) &&
          f.passwordHash === pwHash
      );
      if (!matched) {
        return { ok: false, error: t.errLoginInvalid };
      }
      setCurrentFarmerId(matched.id);
      setCurrentFarmerIdState(matched.id);
      return { ok: true, farmer: matched };
    },
    [t.errLoginInvalid]
  );

  const logoutFarmer = useCallback(() => {
    setCurrentFarmerId(null);
    setCurrentFarmerIdState(null);
    setRoute('home');
  }, []);

  const createAppointment: AppContextValue['createAppointment'] = useCallback((input) => {
    const existing = getAppointments();
    const now = new Date().toISOString();
    const id = generateAppointmentId(existing);
    const created: Appointment = {
      ...input,
      id,
      status: 'Pending', // Never auto-approve
      adminRemarks: '',
      createdAt: now,
      updatedAt: now,
    };
    const updatedAppts = [created, ...existing];
    saveAppointments(updatedAppts);
    setAppointments(updatedAppts);

    const existingNotifs = getNotifications();
    const newNotif: AppNotification = {
      id: `NTF-${Date.now().toString(36).toUpperCase()}`,
      farmerId: created.farmerId,
      appointmentId: created.id,
      eventType: 'submitted',
      message: `Appointment ${created.id} submitted for ${created.village} (${created.soilSampleType}). Status: Pending verification.`,
      isRead: false,
      createdAt: now,
    };
    const updatedNotifs = [newNotif, ...existingNotifs];
    saveNotifications(updatedNotifs);
    setNotifications(updatedNotifs);

    return created;
  }, []);

  const updateAppointmentStatus: AppContextValue['updateAppointmentStatus'] = useCallback(
    (appointmentId, status, adminRemarks) => {
      const existing = getAppointments();
      const now = new Date().toISOString();
      let targetFarmerId = '';
      const updated = existing.map((appt) => {
        if (appt.id !== appointmentId) return appt;
        targetFarmerId = appt.farmerId;
        return {
          ...appt,
          status,
          adminRemarks: adminRemarks.trim() || appt.adminRemarks,
          updatedAt: now,
        };
      });
      saveAppointments(updated);
      setAppointments(updated);

      if (targetFarmerId) {
        const existingNotifs = getNotifications();
        const newNotif: AppNotification = {
          id: `NTF-${Date.now().toString(36).toUpperCase()}`,
          farmerId: targetFarmerId,
          appointmentId,
          eventType: mapStatusToNotificationEvent(status),
          message: `Appointment ${appointmentId} updated to "${status}".${
            adminRemarks.trim() ? ` Note: ${adminRemarks.trim()}` : ''
          }`,
          isRead: false,
          createdAt: now,
        };
        const updatedNotifs = [newNotif, ...existingNotifs];
        saveNotifications(updatedNotifs);
        setNotifications(updatedNotifs);
      }
    },
    []
  );

  const addSoilReport: AppContextValue['addSoilReport'] = useCallback((reportInput) => {
    const existingReports = getReports();
    const now = new Date().toISOString();
    const reportId = `RPT-${new Date().getFullYear()}-${801 + existingReports.length}`;
    const created: SoilReport = {
      ...reportInput,
      reportId,
      createdAt: now,
    };
    const updatedReports = [created, ...existingReports];
    saveReports(updatedReports);
    setReports(updatedReports);

    // Also update linked appointment to Report Ready if applicable
    const existingAppts = getAppointments();
    const updatedAppts = existingAppts.map((a) =>
      a.id === created.appointmentId
        ? {
            ...a,
            status: 'Report Ready' as AppointmentStatus,
            adminRemarks: created.labRemarks || a.adminRemarks,
            updatedAt: now,
          }
        : a
    );
    saveAppointments(updatedAppts);
    setAppointments(updatedAppts);

    const existingNotifs = getNotifications();
    const newNotif: AppNotification = {
      id: `NTF-${Date.now().toString(36).toUpperCase()}`,
      farmerId: created.farmerId,
      appointmentId: created.appointmentId,
      eventType: 'report_ready',
      message: `Soil Testing Report ${reportId} is now ready for appointment ${created.appointmentId}.`,
      isRead: false,
      createdAt: now,
    };
    const updatedNotifs = [newNotif, ...existingNotifs];
    saveNotifications(updatedNotifs);
    setNotifications(updatedNotifs);

    return created;
  }, []);

  const addTestingCentre: AppContextValue['addTestingCentre'] = useCallback((centreInput) => {
    const existing = getCentres();
    const created: TestingCentre = {
      ...centreInput,
      id: `CTR-DEMO-${Date.now().toString(36).toUpperCase()}`,
    };
    const updated = [created, ...existing];
    saveCentres(updated);
    setCentres(updated);
    return created;
  }, []);

  const deleteTestingCentre = useCallback((id: string) => {
    const updated = getCentres().filter((c) => c.id !== id);
    saveCentres(updated);
    setCentres(updated);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentFarmerId) return;
    const updated = getNotifications().map((n) =>
      n.farmerId === currentFarmerId ? { ...n, isRead: true } : n
    );
    saveNotifications(updated);
    setNotifications(updated);
  }, [currentFarmerId]);

  const sendFarmerNotification = useCallback(
    (farmerId: string, appointmentId: string, message: string) => {
      const existing = getNotifications();
      const created: AppNotification = {
        id: `NTF-${Date.now().toString(36).toUpperCase()}`,
        farmerId,
        appointmentId,
        eventType: 'admin_notice',
        message: message.trim(),
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      const updated = [created, ...existing];
      saveNotifications(updated);
      setNotifications(updated);
    },
    []
  );

  const appendChatMessage = useCallback((msg: ChatMessage) => {
    setChatMessages((prev) => {
      const next = [...prev, msg];
      saveChatHistory(next);
      return next;
    });
  }, []);

  const clearChatMessages = useCallback(() => {
    setChatMessages([]);
    saveChatHistory([]);
  }, []);

  const value: AppContextValue = {
    ready,
    route,
    navigate,
    language,
    setLanguage,
    languageMeta,
    t,
    farmers,
    currentFarmer,
    registerFarmer,
    loginFarmer,
    logoutFarmer,
    appointments,
    createAppointment,
    updateAppointmentStatus,
    reports,
    addSoilReport,
    centres,
    addTestingCentre,
    deleteTestingCentre,
    notifications,
    markAllNotificationsRead,
    sendFarmerNotification,
    draftCentreId,
    setDraftCentreId,
    draftCentreName,
    setDraftCentreName,
    draftLandLocation,
    setDraftLandLocation,
    trackSearchId,
    setTrackSearchId,
    adminToken,
    setAdminToken,
    chatMessages,
    appendChatMessage,
    clearChatMessages,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
