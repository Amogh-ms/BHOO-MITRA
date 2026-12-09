import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES, SOIL_SAMPLE_TYPES } from '../data/indianStates';
import type { AppointmentStatus, SoilReport } from '../types/models';
import { downloadSoilReportPdf } from '../utils/pdfReport';
import { PageBanner, StatusLabel } from '../components/UiPrimitives';

type AdminTab = 'overview' | 'appointments' | 'reports' | 'farmers' | 'centres' | 'notifications';

const STATUS_OPTIONS: AppointmentStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
  'Sample Collected',
  'Testing in Progress',
  'Report Ready',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    t,
    adminToken,
    setAdminToken,
    farmers,
    appointments,
    reports,
    centres,
    notifications,
    updateAppointmentStatus,
    addSoilReport,
    addTestingCentre,
    deleteTestingCentre,
    sendFarmerNotification,
  } = useApp();

  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'unclaimed' | 'claimed' | 'env-configured'>('claimed');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState<string>('ALL');
  const [remarksByAppt, setRemarksByAppt] = useState<Record<string, string>>({});
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Farmer directory filter
  const [farmerSearch, setFarmerSearch] = useState('');

  // Report creation form state
  const [selectedApptId, setSelectedApptId] = useState('');
  const [sampleId, setSampleId] = useState('');
  const [soilType, setSoilType] = useState<string>(SOIL_SAMPLE_TYPES[0]);
  const [testingDate, setTestingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [phValue, setPhValue] = useState('6.8');
  const [ecValue, setEcValue] = useState('0.42');
  const [ocValue, setOcValue] = useState('0.58');
  const [nitrogen, setNitrogen] = useState('290');
  const [phosphorus, setPhosphorus] = useState('24');
  const [potassium, setPotassium] = useState('185');
  const [labRemarks, setLabRemarks] = useState('');
  const [uploadedPdfDataUrl, setUploadedPdfDataUrl] = useState<string | undefined>(undefined);
  const [uploadedPdfName, setUploadedPdfName] = useState<string | undefined>(undefined);
  const [reportFormError, setReportFormError] = useState<string | null>(null);

  // New demo testing centre form state
  const [ctrName, setCtrName] = useState('');
  const [ctrAddress, setCtrAddress] = useState('');
  const [ctrDistrict, setCtrDistrict] = useState('');
  const [ctrState, setCtrState] = useState(INDIAN_STATES[13] || 'Maharashtra');
  const [ctrPincode, setCtrPincode] = useState('');
  const [ctrPhone, setCtrPhone] = useState('');
  const [ctrEmail, setCtrEmail] = useState('');
  const [ctrHours, setCtrHours] = useState('Mon–Sat · 09:30 AM – 05:00 PM');
  const [ctrLat, setCtrLat] = useState('21.1458');
  const [ctrLng, setCtrLng] = useState('79.0882');
  const [centreError, setCentreError] = useState<string | null>(null);

  // Notification form state
  const [notifFarmerId, setNotifFarmerId] = useState('');
  const [notifApptId, setNotifApptId] = useState('');
  const [notifMessage, setNotifMessage] = useState('');

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      setAuthStatusLoading(true);
      try {
        const headers: Record<string, string> = {};
        if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
        const res = await fetch('/api/admin/status', { headers });
        const data = await res.json();
        if (!active) return;
        if (data?.mode) setAuthMode(data.mode);
        if (adminToken && !data?.authenticated) {
          setAdminToken(null);
        }
      } catch {
        // Keep current state if server check temporarily unreachable
      } finally {
        if (active) setAuthStatusLoading(false);
      }
    };
    void checkStatus();
    return () => {
      active = false;
    };
  }, [adminToken, setAdminToken]);

  // Pre-fill linked appointment defaults for report form
  useEffect(() => {
    if (!selectedApptId && appointments.length > 0) {
      const candidate =
        appointments.find((a) => a.status !== 'Rejected' && a.status !== 'Report Ready') ||
        appointments[0];
      setSelectedApptId(candidate.id);
      setSoilType(candidate.soilSampleType);
      setSampleId(`SMP-${candidate.id.replace('BM-', '')}`);
    }
  }, [appointments, selectedApptId]);

  useEffect(() => {
    if (!notifFarmerId && farmers.length > 0) {
      setNotifFarmerId(farmers[0].id);
    }
  }, [farmers, notifFarmerId]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 6) {
      setAuthError('Passcode must be at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcode confirmation does not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Failed to initialize admin passcode.');
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setAuthMode('claimed');
      setAdminToken(data.token);
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Invalid admin passcode.');
        return;
      }
      setPasscode('');
      setAdminToken(data.token);
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setAdminToken(null);
  };

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 4500);
  };

  const filteredAppointments = useMemo(() => {
    const q = apptSearch.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchesStatus = apptStatusFilter === 'ALL' || a.status === apptStatusFilter;
      const matchesQuery =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.farmerName.toLowerCase().includes(q) ||
        a.district.toLowerCase().includes(q) ||
        a.village.toLowerCase().includes(q) ||
        a.mobile.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [appointments, apptSearch, apptStatusFilter]);

  const filteredFarmers = useMemo(() => {
    const q = farmerSearch.trim().toLowerCase();
    return farmers.filter(
      (f) =>
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.mobile.includes(q) ||
        f.district.toLowerCase().includes(q) ||
        f.state.toLowerCase().includes(q)
    );
  }, [farmers, farmerSearch]);

  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReportFormError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setUploadedPdfDataUrl(undefined);
      setUploadedPdfName(undefined);
      return;
    }
    if (file.type !== 'application/pdf') {
      setReportFormError('Only PDF files (.pdf) are supported for laboratory report upload.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setReportFormError('PDF size must be under 1.5 MB for browser localStorage demonstration.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPdfDataUrl(reader.result);
        setUploadedPdfName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    setReportFormError(null);
    const linked = appointments.find((a) => a.id === selectedApptId);
    if (!linked) {
      setReportFormError('Please select a valid appointment.');
      return;
    }
    const ph = Number(phValue);
    const ec = Number(ecValue);
    const oc = Number(ocValue);
    const n = Number(nitrogen);
    const p = Number(phosphorus);
    const k = Number(potassium);
    if ([ph, ec, oc, n, p, k].some((val) => Number.isNaN(val) || val < 0)) {
      setReportFormError('All soil parameter values must be valid non-negative numbers.');
      return;
    }
    const created: SoilReport = addSoilReport({
      appointmentId: linked.id,
      farmerId: linked.farmerId,
      farmerName: linked.farmerName,
      sampleId: sampleId.trim() || `SMP-${linked.id.replace('BM-', '')}`,
      soilType: soilType || linked.soilSampleType,
      testingDate,
      phValue: ph,
      electricalConductivity: ec,
      organicCarbon: oc,
      nitrogen: n,
      phosphorus: p,
      potassium: k,
      labRemarks:
        labRemarks.trim() ||
        'Prototype demonstration soil report recorded by BHOO-MITRA Admin panel.',
      isDemoData: true,
      uploadedPdfDataUrl,
      uploadedPdfName,
    });
    setUploadedPdfDataUrl(undefined);
    setUploadedPdfName(undefined);
    setLabRemarks('');
    showToast(
      `Report ${created.reportId} published for ${linked.id}. Linked appointment marked "Report Ready" and farmer notified.`
    );
  };

  const handleAddCentre = (e: React.FormEvent) => {
    e.preventDefault();
    setCentreError(null);
    if (!ctrName.trim() || !ctrAddress.trim() || !ctrDistrict.trim() || !ctrPincode.trim()) {
      setCentreError('Name, address, district, and PIN code are required.');
      return;
    }
    const latNum = Number(ctrLat);
    const lngNum = Number(ctrLng);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      setCentreError('Latitude and Longitude must be valid decimal coordinates.');
      return;
    }
    const added = addTestingCentre({
      name: ctrName.trim(),
      address: ctrAddress.trim(),
      district: ctrDistrict.trim(),
      state: ctrState,
      pincode: ctrPincode.trim(),
      phone: ctrPhone.trim() || 'Not listed (Demo)',
      email: ctrEmail.trim() || 'demo-centre@bhoomitra.example',
      hours: ctrHours.trim() || 'Mon–Sat · 09:30 AM – 05:00 PM',
      lat: latNum,
      lng: lngNum,
      isDemoLocation: true,
    });
    setCtrName('');
    setCtrAddress('');
    setCtrDistrict('');
    setCtrPincode('');
    setCtrPhone('');
    setCtrEmail('');
    showToast(`Demo centre "${added.name}" added to Nearby Centres directory.`);
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifFarmerId || !notifMessage.trim()) return;
    sendFarmerNotification(notifFarmerId, notifApptId.trim() || 'GENERAL', notifMessage.trim());
    setNotifMessage('');
    showToast('Notification dispatched to the selected farmer dashboard.');
  };

  // Unauthenticated Admin Gate
  if (!adminToken) {
    return (
      <div>
        <PageBanner
          title={t.navAdmin}
          subtitle="Laboratory & coordinator portal for approving appointments, updating sample collection progress, publishing soil reports, and managing demo centres."
        />
        <div className="max-w-md mx-auto px-4 py-12">
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#1B4D3E]/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#1B4D3E]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14221B]">
                  {authMode === 'unclaimed' ? 'Initialize Prototype Admin Access' : 'Admin Sign In'}
                </h2>
                <p className="text-xs text-[#4E6156]">
                  Server-verified session token (prototype evaluation mode)
                </p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 leading-relaxed">
              {authMode === 'unclaimed'
                ? 'First-run setup: create an admin passcode (6+ characters) for this server session. No default password is hardcoded.'
                : authMode === 'env-configured'
                ? 'Enter the administrator passcode configured via ADMIN_PASSCODE environment settings.'
                : 'Enter the claimed prototype admin passcode to open the Coordinator Dashboard.'}
            </div>

            {authStatusLoading ? (
              <div className="py-6 text-center text-xs text-[#4E6156]">{t.loading}</div>
            ) : authMode === 'unclaimed' ? (
              <form onSubmit={handleBootstrap} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    Create Admin Passcode
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#4E6156] absolute start-3 top-2.5" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full ps-9 pe-3 py-2 text-sm bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    Confirm Admin Passcode
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#4E6156] absolute start-3 top-2.5" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      placeholder="Re-enter passcode"
                      className="w-full ps-9 pe-3 py-2 text-sm bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
                    />
                  </div>
                </div>
                {authError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 px-4 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting ? t.loading : 'Set Passcode & Open Admin Panel'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    Admin Passcode
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#4E6156] absolute start-3 top-2.5" />
                    <input
                      type="password"
                      required
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter admin passcode"
                      className="w-full ps-9 pe-3 py-2 text-sm bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
                    />
                  </div>
                </div>
                {authError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 px-4 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting ? t.loading : 'Sign In to Admin Panel'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        title="BHOO-MITRA Coordinator & Lab Admin Panel"
        subtitle="Manage soil testing approvals, sample workflow stages, A4 PDF soil health reports, demo centres, and farmer notifications."
        action={
          <button
            type="button"
            onClick={() => void handleAdminLogout()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.navLogout}</span>
          </button>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6 space-y-6">
        {feedbackBanner && (
          <div className="bg-[#E6F4EA] border border-[#B7DFC2] text-[#1B4D3E] px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
            <span>{feedbackBanner}</span>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E2E8DF] pb-3">
          {(
            [
              { id: 'overview', label: 'Overview', icon: ShieldCheck },
              {
                id: 'appointments',
                label: `Appointments (${appointments.length})`,
                icon: FileText,
              },
              { id: 'reports', label: `Soil Reports & PDF (${reports.length})`, icon: FilePlus2 },
              { id: 'farmers', label: `Farmers (${farmers.length})`, icon: Users },
              { id: 'centres', label: `Demo Centres (${centres.length})`, icon: Building2 },
              { id: 'notifications', label: 'Notifications', icon: Bell },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1B4D3E] text-white'
                    : 'bg-white border border-[#E2E8DF] text-[#4E6156] hover:border-[#1B4D3E] hover:text-[#1B4D3E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E2E8DF] rounded-xl p-5">
                <div className="text-xs text-[#4E6156]">Registered Farmers</div>
                <div className="text-3xl font-bold text-[#14221B] mt-1 tabular-nums">
                  {farmers.length}
                </div>
              </div>
              <div className="bg-white border border-[#E2E8DF] rounded-xl p-5">
                <div className="text-xs text-[#4E6156]">Total Appointments</div>
                <div className="text-3xl font-bold text-[#14221B] mt-1 tabular-nums">
                  {appointments.length}
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                <div className="text-xs text-amber-900">Pending Verification</div>
                <div className="text-3xl font-bold text-amber-950 mt-1 tabular-nums">
                  {pendingCount}
                </div>
              </div>
              <div className="bg-[#F3F8F4] border border-[#CBE0D1] rounded-xl p-5">
                <div className="text-xs text-[#1B4D3E]">Published Soil Reports</div>
                <div className="text-3xl font-bold text-[#1B4D3E] mt-1 tabular-nums">
                  {reports.length}
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8DF] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#14221B]">
                  Pending Verification Queue ({pendingCount})
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('appointments')}
                  className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  Open Full Appointment Manager →
                </button>
              </div>
              {pendingCount === 0 ? (
                <p className="text-xs text-[#4E6156]">
                  All submitted appointments have been reviewed.
                </p>
              ) : (
                <div className="divide-y divide-[#EDF2EA]">
                  {appointments
                    .filter((a) => a.status === 'Pending')
                    .map((appt) => (
                      <div
                        key={appt.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#1B4D3E]">
                              {appt.id}
                            </span>
                            <StatusLabel status={appt.status} />
                          </div>
                          <div className="text-sm font-semibold text-[#14221B]">
                            {appt.farmerName} · {appt.village}, {appt.district} ({appt.state})
                          </div>
                          <div className="text-xs text-[#4E6156]">
                            {appt.soilSampleType} · {appt.landArea} · {appt.preferredDate} (
                            {appt.preferredTime})
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              updateAppointmentStatus(
                                appt.id,
                                'Approved',
                                'Verified & approved by BHOO-MITRA Coordinator.'
                              );
                              showToast(`Appointment ${appt.id} approved.`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1B4D3E] text-white text-xs font-semibold rounded-lg hover:bg-[#143D30] cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateAppointmentStatus(
                                appt.id,
                                'Rejected',
                                'Sample details require clarification before lab scheduling.'
                              );
                              showToast(`Appointment ${appt.id} marked Rejected.`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded-lg hover:bg-red-100 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* APPOINTMENTS TAB */}
        {activeTab === 'appointments' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E2E8DF] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#4E6156] absolute start-3 top-2.5" />
                <input
                  type="text"
                  value={apptSearch}
                  onChange={(e) => setApptSearch(e.target.value)}
                  placeholder="Search by Appointment ID, farmer name, mobile, village..."
                  className="w-full ps-9 pe-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
                />
              </div>
              <select
                value={apptStatusFilter}
                onChange={(e) => setApptStatusFilter(e.target.value)}
                aria-label="Filter appointments by status"
                className="px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
              >
                <option value="ALL">All Statuses</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {filteredAppointments.map((appt) => {
                const draftRemark = remarksByAppt[appt.id] ?? appt.adminRemarks ?? '';
                return (
                  <div
                    key={appt.id}
                    className="bg-white border border-[#E2E8DF] rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#1B4D3E]">
                            {appt.id}
                          </span>
                          <StatusLabel status={appt.status} />
                          <span className="text-xs text-[#4E6156] tabular-nums">
                            {appt.preferredDate} · {appt.preferredTime}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-[#14221B]">
                          {appt.farmerName} ({appt.mobile}) — {appt.village}, {appt.taluk},{' '}
                          {appt.district}, {appt.state}
                        </div>
                        <div className="text-xs text-[#4E6156]">
                          Sample: <strong>{appt.soilSampleType}</strong> · Area:{' '}
                          <strong>{appt.landArea}</strong> · Centre:{' '}
                          <strong>{appt.preferredCentreName || 'Not specified'}</strong>
                          {appt.surveyNumber ? ` · Survey: ${appt.surveyNumber}` : ''}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {appt.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                updateAppointmentStatus(
                                  appt.id,
                                  'Approved',
                                  draftRemark || 'Approved by coordinator.'
                                );
                                showToast(`${appt.id} updated to Approved.`);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1B4D3E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateAppointmentStatus(
                                  appt.id,
                                  'Rejected',
                                  draftRemark || 'Booking rejected pending valid sample info.'
                                );
                                showToast(`${appt.id} updated to Rejected.`);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApptId(appt.id);
                            setSoilType(appt.soilSampleType);
                            setSampleId(`SMP-${appt.id.replace('BM-', '')}`);
                            setActiveTab('reports');
                          }}
                          className="px-3 py-1.5 bg-[#F3F6F1] text-[#1B4D3E] border border-[#D4DFCF] text-xs font-semibold rounded-lg hover:bg-[#E4ECE0] cursor-pointer"
                        >
                          Publish Soil Report
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[#EDF2EA] items-end">
                      <div className="md:col-span-7">
                        <label className="block text-[11px] font-semibold text-[#4E6156] mb-1">
                          Coordinator / Lab Remarks
                        </label>
                        <input
                          type="text"
                          value={draftRemark}
                          onChange={(e) =>
                            setRemarksByAppt((prev) => ({ ...prev, [appt.id]: e.target.value }))
                          }
                          placeholder="Add verification note or lab instruction for farmer..."
                          className="w-full px-3 py-1.5 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
                        />
                      </div>
                      <div className="md:col-span-5 flex items-center gap-2">
                        <div className="flex-1">
                          <label className="block text-[11px] font-semibold text-[#4E6156] mb-1">
                            Update Status Stage
                          </label>
                          <select
                            value={appt.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as AppointmentStatus;
                              updateAppointmentStatus(appt.id, nextStatus, draftRemark);
                              showToast(`${appt.id} updated to "${nextStatus}".`);
                            }}
                            className="w-full px-3 py-1.5 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SOIL REPORTS & PDF UPLOAD TAB */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateReport}
              className="lg:col-span-6 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#14221B]">
                  Publish / Upload Soil Testing Report
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 rounded">
                  DEMO DATA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    Linked Appointment
                  </label>
                  <select
                    value={selectedApptId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedApptId(id);
                      const found = appointments.find((a) => a.id === id);
                      if (found) {
                        setSoilType(found.soilSampleType);
                        setSampleId(`SMP-${found.id.replace('BM-', '')}`);
                      }
                    }}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  >
                    {appointments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} — {a.farmerName} ({a.village}, {a.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.sampleId}
                  </label>
                  <input
                    type="text"
                    required
                    value={sampleId}
                    onChange={(e) => setSampleId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.testingDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={testingDate}
                    onChange={(e) => setTestingDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.soilType}
                  </label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  >
                    {SOIL_SAMPLE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.phValue}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="14"
                    required
                    value={phValue}
                    onChange={(e) => setPhValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.ecValue} (dS/m)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={ecValue}
                    onChange={(e) => setEcValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.organicCarbon} (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={ocValue}
                    onChange={(e) => setOcValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.nitrogen} (kg/ha)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={nitrogen}
                    onChange={(e) => setNitrogen(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.phosphorus} (kg/ha)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={phosphorus}
                    onChange={(e) => setPhosphorus(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.potassium} (kg/ha)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={potassium}
                    onChange={(e) => setPotassium(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  {t.labRemarks}
                </label>
                <textarea
                  rows={2}
                  value={labRemarks}
                  onChange={(e) => setLabRemarks(e.target.value)}
                  placeholder="Soil conditioning and balanced nutrient suggestions..."
                  className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>

              <div className="bg-[#FAFBF9] border border-dashed border-[#B6C7B2] rounded-lg p-3 space-y-1.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#1B4D3E] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Optional: Attach External Lab PDF (max 1.5 MB)</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handlePdfUpload}
                    className="sr-only"
                  />
                </label>
                <p className="text-[11px] text-[#4E6156]">
                  {uploadedPdfName
                    ? `Attached PDF: ${uploadedPdfName}`
                    : 'If omitted, BHOO-MITRA automatically generates a formatted A4 PDF report.'}
                </p>
              </div>

              {reportFormError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{reportFormError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Publish Report &amp; Mark Appointment Ready
              </button>
            </form>

            <div className="lg:col-span-6 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#14221B]">
                Published Report History ({reports.length})
              </h2>
              <div className="divide-y divide-[#EDF2EA]">
                {reports.map((r) => (
                  <div
                    key={r.reportId}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1B4D3E]">
                          {r.reportId}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded">
                          DEMO DATA
                        </span>
                        {r.uploadedPdfName && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
                            Uploaded PDF
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-[#14221B]">
                        {r.farmerName} · Appt {r.appointmentId}
                      </div>
                      <div className="text-[11px] text-[#4E6156] tabular-nums">
                        pH {r.phValue} · OC {r.organicCarbon}% · N {r.nitrogen} / P {r.phosphorus} / K{' '}
                        {r.potassium} kg/ha
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadSoilReportPdf(r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1B4D3E] text-white text-xs font-semibold rounded-lg hover:bg-[#143D30] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FARMERS DIRECTORY TAB */}
        {activeTab === 'farmers' && (
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#14221B]">
                Registered Farmers ({filteredFarmers.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#4E6156] absolute start-3 top-2.5" />
                <input
                  type="text"
                  value={farmerSearch}
                  onChange={(e) => setFarmerSearch(e.target.value)}
                  placeholder="Search name, mobile, district..."
                  className="w-full ps-9 pe-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F3F6F1] border-b border-[#E2E8DF] text-[#14221B]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Farmer ID</th>
                    <th className="py-2.5 px-3 font-semibold">{t.farmerName}</th>
                    <th className="py-2.5 px-3 font-semibold">{t.mobileNumber}</th>
                    <th className="py-2.5 px-3 font-semibold">Location</th>
                    <th className="py-2.5 px-3 font-semibold">Language</th>
                    <th className="py-2.5 px-3 font-semibold">Account Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2EA]">
                  {filteredFarmers.map((f) => (
                    <tr key={f.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#1B4D3E]">{f.id}</td>
                      <td className="py-2.5 px-3 font-medium text-[#14221B]">{f.name}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums">{f.mobile}</td>
                      <td className="py-2.5 px-3 text-[#4E6156]">
                        {f.village}, {f.taluk}, {f.district}, {f.state}
                      </td>
                      <td className="py-2.5 px-3 uppercase font-mono">{f.preferredLanguage}</td>
                      <td className="py-2.5 px-3">
                        {f.isDemoAccount ? (
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded">
                            Demo Seed
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#F3F8F4] text-[#1B4D3E] border border-[#CBE0D1] rounded">
                            Registered
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DEMO CENTRES TAB */}
        {activeTab === 'centres' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddCentre}
              className="lg:col-span-5 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-[#14221B]">
                Add Verified / Demo Soil Testing Centre
              </h2>
              <p className="text-xs text-[#4E6156]">
                Entries added here appear immediately in the Google Maps Nearby Centres locator and
                appointment booking dropdown.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  Centre Name *
                </label>
                <input
                  type="text"
                  required
                  value={ctrName}
                  onChange={(e) => setCtrName(e.target.value)}
                  placeholder="e.g. Demo Soil Health Lab, Nashik"
                  className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={ctrAddress}
                  onChange={(e) => setCtrAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.district} *
                  </label>
                  <input
                    type="text"
                    required
                    value={ctrDistrict}
                    onChange={(e) => setCtrDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    {t.state}
                  </label>
                  <select
                    value={ctrState}
                    onChange={(e) => setCtrState(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={ctrPincode}
                    onChange={(e) => setCtrPincode(e.target.value)}
                    placeholder="6 digits"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">Phone</label>
                  <input
                    type="text"
                    value={ctrPhone}
                    onChange={(e) => setCtrPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={ctrLat}
                    onChange={(e) => setCtrLat(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14221B] mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={ctrLng}
                    onChange={(e) => setCtrLng(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">Hours</label>
                <input
                  type="text"
                  value={ctrHours}
                  onChange={(e) => setCtrHours(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>

              {centreError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
                  {centreError}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Demo Testing Centre</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-3">
              <h2 className="text-base font-bold text-[#14221B]">
                Active Demo Centres ({centres.length})
              </h2>
              <div className="divide-y divide-[#EDF2EA]">
                {centres.map((c) => (
                  <div key={c.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#14221B]">{c.name}</span>
                        {c.isDemoLocation && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded">
                            Demo Centre
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4E6156]">
                        {c.address}, {c.district}, {c.state} – {c.pincode}
                      </p>
                      <p className="text-[11px] font-mono text-[#5F7267]">
                        {c.lat.toFixed(4)}, {c.lng.toFixed(4)} · {c.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteTestingCentre(c.id);
                        showToast(`Removed centre "${c.name}".`);
                      }}
                      title="Delete centre"
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'notifications' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSendNotification}
              className="lg:col-span-5 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#14221B]">
                Send Farmer Notification
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  Select Farmer
                </label>
                <select
                  value={notifFarmerId}
                  onChange={(e) => setNotifFarmerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                >
                  {farmers.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.mobile}) — {f.district}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  Appointment ID (optional)
                </label>
                <input
                  type="text"
                  value={notifApptId}
                  onChange={(e) => setNotifApptId(e.target.value)}
                  placeholder="e.g. BM-2026-1002"
                  className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">Message *</label>
                <textarea
                  rows={3}
                  required
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder="Write sample collection reminder or lab update..."
                  className="w-full px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Notification</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-3">
              <h2 className="text-base font-bold text-[#14221B]">
                Recent System Notifications ({notifications.length})
              </h2>
              <div className="divide-y divide-[#EDF2EA] max-h-[420px] overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[#4E6156]">
                      <span className="font-mono font-semibold text-[#1B4D3E]">
                        {n.appointmentId} · {n.eventType}
                      </span>
                      <span className="tabular-nums">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[#14221B] leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
