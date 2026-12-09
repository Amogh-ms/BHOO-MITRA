import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  MapPin,
  Search,
  Sprout,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES, SOIL_SAMPLE_TYPES, TIME_SLOTS } from '../data/indianStates';
import type { Appointment, AppointmentStatus, SoilSampleType } from '../types/models';
import { PageBanner, StatusLabel } from '../components/UiPrimitives';
import { downloadSoilReportPdf } from '../utils/pdfReport';

export const DashboardPage: React.FC = () => {
  const {
    t,
    currentFarmer,
    appointments,
    reports,
    notifications,
    markAllNotificationsRead,
    navigate,
    setTrackSearchId,
  } = useApp();

  if (!currentFarmer) {
    return (
      <div>
        <PageBanner title={t.dashboardTitle} subtitle={t.loginSubtitle} />
        <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-4">
          <p className="text-sm text-[#4E6156]">
            Please sign in to view your Farmer Dashboard, appointments, reports, and notifications.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-5 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.navLogin}
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="px-5 py-2.5 border border-[#CBD8C9] text-[#14221B] text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.navRegister}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const myAppointments = appointments.filter((a) => a.farmerId === currentFarmer.id);
  const myReports = reports.filter((r) => r.farmerId === currentFarmer.id);
  const myNotifications = notifications.filter((n) => n.farmerId === currentFarmer.id);
  const unreadCount = myNotifications.filter((n) => !n.isRead).length;

  const pendingCount = myAppointments.filter((a) => a.status === 'Pending').length;
  const approvedCount = myAppointments.filter((a) =>
    ['Approved', 'Sample Collected', 'Testing in Progress'].includes(a.status)
  ).length;
  const completedCount = myAppointments.filter((a) => a.status === 'Report Ready').length;

  const chartData: Array<{ label: string; count: number; color: string }> = [
    { label: t.statusPending, count: pendingCount, color: '#D97706' },
    {
      label: t.statusApproved,
      count: myAppointments.filter((a) => a.status === 'Approved').length,
      color: '#16A34A',
    },
    {
      label: t.statusSampleCollected,
      count: myAppointments.filter((a) => a.status === 'Sample Collected').length,
      color: '#0284C7',
    },
    {
      label: t.statusTestingInProgress,
      count: myAppointments.filter((a) => a.status === 'Testing in Progress').length,
      color: '#4F46E5',
    },
    { label: t.statusReportReady, count: completedCount, color: '#1B4D3E' },
  ];
  const maxChart = Math.max(1, ...chartData.map((d) => d.count));

  return (
    <div>
      <PageBanner
        title={`${t.dashboardTitle} · ${currentFarmer.name}`}
        subtitle={`${currentFarmer.village}, ${currentFarmer.taluk}, ${currentFarmer.district}, ${currentFarmer.state}`}
        action={
          <button
            type="button"
            onClick={() => navigate('book')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>{t.navBook}</span>
          </button>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-4">
            <div className="text-xs font-medium text-[#4E6156]">{t.totalAppointments}</div>
            <div className="text-2xl font-bold text-[#14221B] mt-1 tabular-nums">
              {myAppointments.length}
            </div>
          </div>
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-4">
            <div className="text-xs font-medium text-[#4E6156]">{t.pendingAppointments}</div>
            <div className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">{pendingCount}</div>
          </div>
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-4">
            <div className="text-xs font-medium text-[#4E6156]">{t.approvedAppointments}</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {approvedCount}
            </div>
          </div>
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-4">
            <div className="text-xs font-medium text-[#4E6156]">{t.completedTests}</div>
            <div className="text-2xl font-bold text-[#1B4D3E] mt-1 tabular-nums">
              {completedCount}
            </div>
          </div>
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-4 col-span-2 lg:col-span-1">
            <div className="text-xs font-medium text-[#4E6156]">{t.availableReports}</div>
            <div className="text-2xl font-bold text-[#1B4D3E] mt-1 tabular-nums">
              {myReports.length}
            </div>
          </div>
        </div>

        {/* Analytics Chart + Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#14221B]">Appointment Stage Overview</h2>
              <button
                type="button"
                onClick={() => navigate('appointments')}
                className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
              >
                View My Appointments →
              </button>
            </div>

            <div className="space-y-3 pt-2">
              {chartData.map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#4E6156]">{bar.label}</span>
                    <span className="font-mono font-semibold text-[#14221B] tabular-nums">
                      {bar.count}
                    </span>
                  </div>
                  <div className="h-3 bg-[#F3F6F1] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${(bar.count / maxChart) * 100}%`,
                        backgroundColor: bar.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EDF2EA] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('reports')}
                className="px-3.5 py-2 text-xs font-semibold border border-[#CBD8C9] rounded-lg hover:bg-[#F3F6F1] cursor-pointer"
              >
                {t.navReports}
              </button>
              <button
                type="button"
                onClick={() => navigate('download')}
                className="px-3.5 py-2 text-xs font-semibold border border-[#CBD8C9] rounded-lg hover:bg-[#F3F6F1] cursor-pointer"
              >
                {t.downloadPdf}
              </button>
              <button
                type="button"
                onClick={() => navigate('centres')}
                className="px-3.5 py-2 text-xs font-semibold border border-[#CBD8C9] rounded-lg hover:bg-[#F3F6F1] cursor-pointer"
              >
                {t.navCentres}
              </button>
            </div>
          </div>

          {/* Notifications Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E2E8DF] rounded-xl p-6 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#EDF2EA]">
              <h2 className="text-base font-bold text-[#14221B] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#1B4D3E]" />
                <span>
                  {t.notificationsTitle} ({unreadCount})
                </span>
              </h2>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  {t.markAllRead}
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto">
              {myNotifications.length === 0 ? (
                <p className="text-xs text-[#4E6156] py-6 text-center">{t.noNotifications}</p>
              ) : (
                myNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-lg border text-xs space-y-1 ${
                      n.isRead
                        ? 'bg-[#FAFBF9] border-[#EDF2EA] text-[#4E6156]'
                        : 'bg-[#F3F8F4] border-[#B7DFC2] text-[#14221B]'
                    }`}
                  >
                    <p className="font-medium leading-relaxed">{n.message}</p>
                    <div className="text-[11px] text-[#5F7267] tabular-nums">
                      {new Date(n.createdAt).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Appointments & Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#14221B]">Recent Appointments</h2>
            {myAppointments.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <p className="text-sm text-[#4E6156]">No soil testing appointments yet.</p>
                <button
                  type="button"
                  onClick={() => navigate('book')}
                  className="px-4 py-2 bg-[#1B4D3E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {t.heroCtaBook}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8DF] text-[#4E6156]">
                      <th className="py-2.5 pe-3 font-semibold">ID</th>
                      <th className="py-2.5 pe-3 font-semibold">{t.soilSampleType}</th>
                      <th className="py-2.5 pe-3 font-semibold">{t.preferredDate}</th>
                      <th className="py-2.5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2EA]">
                    {myAppointments.slice(0, 5).map((a) => (
                      <tr key={a.id} className="hover:bg-[#FAFBF9]">
                        <td className="py-2.5 pe-3 font-mono font-semibold text-[#1B4D3E]">
                          <button
                            type="button"
                            onClick={() => {
                              setTrackSearchId(a.id);
                              navigate('track');
                            }}
                            className="hover:underline cursor-pointer"
                          >
                            {a.id}
                          </button>
                        </td>
                        <td className="py-2.5 pe-3 text-[#14221B]">{a.soilSampleType}</td>
                        <td className="py-2.5 pe-3 text-[#4E6156] tabular-nums">
                          {a.preferredDate}
                        </td>
                        <td className="py-2.5">
                          <StatusLabel status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#14221B]">{t.availableReports}</h2>
            {myReports.length === 0 ? (
              <p className="text-xs text-[#4E6156] py-8 text-center">
                Soil testing reports will appear here once laboratory testing is completed.
              </p>
            ) : (
              <div className="space-y-3">
                {myReports.map((r) => (
                  <div
                    key={r.reportId}
                    className="p-3.5 border border-[#E2E8DF] rounded-lg flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono font-semibold text-[#1B4D3E]">
                        {r.reportId} · {r.sampleId}
                      </div>
                      <div className="text-xs text-[#4E6156] mt-0.5">
                        {r.soilType} · pH {r.phValue}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadSoilReportPdf(r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1B4D3E] text-white text-xs font-semibold rounded-lg hover:bg-[#143D30] shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BookAppointmentPage: React.FC = () => {
  const {
    t,
    currentFarmer,
    centres,
    draftCentreId,
    draftCentreName,
    draftLandLocation,
    setDraftLandLocation,
    createAppointment,
    navigate,
    setTrackSearchId,
  } = useApp();

  const [farmerName, setFarmerName] = useState(currentFarmer?.name || '');
  const [mobile, setMobile] = useState(currentFarmer?.mobile || '');
  const [email, setEmail] = useState(currentFarmer?.email || '');
  const [state, setState] = useState(currentFarmer?.state || 'Karnataka');
  const [district, setDistrict] = useState(currentFarmer?.district || '');
  const [taluk, setTaluk] = useState(currentFarmer?.taluk || '');
  const [village, setVillage] = useState(currentFarmer?.village || '');
  const [surveyNumber, setSurveyNumber] = useState('');
  const [landArea, setLandArea] = useState('');
  const [soilSampleType, setSoilSampleType] = useState<SoilSampleType>('Red Loamy Soil');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 86400000 * 3);
    return d.toISOString().split('T')[0];
  });
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [centreId, setCentreId] = useState(draftCentreId || centres[0]?.id || '');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);

  useEffect(() => {
    if (draftCentreId) setCentreId(draftCentreId);
  }, [draftCentreId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !farmerName.trim() ||
      !mobile.trim() ||
      !email.trim() ||
      !state.trim() ||
      !district.trim() ||
      !taluk.trim() ||
      !village.trim() ||
      !landArea.trim() ||
      !preferredDate
    ) {
      setError(t.errRequired);
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError(t.errMobileInvalid);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.errEmailInvalid);
      return;
    }

    const chosenCentre = centres.find((c) => c.id === centreId);
    const resolvedCentreName =
      chosenCentre?.name ||
      (centreId === draftCentreId && draftCentreName ? draftCentreName : centres[0]?.name) ||
      'Selected Soil Testing Centre';

    const created = createAppointment({
      farmerId: currentFarmer?.id || `GUEST-${mobile.trim()}`,
      farmerName: farmerName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      state,
      district: district.trim(),
      taluk: taluk.trim(),
      village: village.trim(),
      surveyNumber: surveyNumber.trim(),
      landArea: landArea.trim(),
      soilSampleType,
      preferredDate,
      preferredTime,
      preferredCentreId: chosenCentre?.id || centreId || centres[0]?.id || '',
      preferredCentreName: resolvedCentreName,
      landLocation: draftLandLocation,
      additionalInfo: additionalInfo.trim(),
    });

    setConfirmed(created);
  };

  if (confirmed) {
    return (
      <div>
        <PageBanner title={t.bookingSuccessTitle} />
        <div className="max-w-2xl mx-auto px-4 lg:px-8 py-12">
          <div className="bg-white border border-[#B7DFC2] rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#1B4D3E]" />
              <div>
                <h2 className="text-xl font-bold text-[#14221B]">{t.bookingSuccessTitle}</h2>
                <p className="text-xs text-[#4E6156]">
                  Status starts as <strong>{t.statusPending}</strong> until verified by an administrator.
                </p>
              </div>
            </div>

            <div className="bg-[#F3F6F1] border border-[#D4DFCF] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#4E6156]">{t.appointmentIdLabel}</div>
                <div className="text-2xl font-mono font-bold text-[#1B4D3E] tabular-nums">
                  {confirmed.id}
                </div>
              </div>
              <StatusLabel status={confirmed.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#4E6156]">
              <div>
                <span className="font-semibold text-[#14221B]">{t.farmerName}:</span>{' '}
                {confirmed.farmerName}
              </div>
              <div>
                <span className="font-semibold text-[#14221B]">{t.soilSampleType}:</span>{' '}
                {confirmed.soilSampleType}
              </div>
              <div>
                <span className="font-semibold text-[#14221B]">{t.preferredDate}:</span>{' '}
                {confirmed.preferredDate} ({confirmed.preferredTime})
              </div>
              <div>
                <span className="font-semibold text-[#14221B]">{t.preferredCentre}:</span>{' '}
                {confirmed.preferredCentreName}
              </div>
            </div>

            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setTrackSearchId(confirmed.id);
                  navigate('track');
                }}
                className="px-5 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                {t.navTrack}
              </button>
              {currentFarmer && (
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="px-5 py-2.5 border border-[#CBD8C9] text-[#14221B] text-sm font-semibold rounded-lg cursor-pointer"
                >
                  {t.navDashboard}
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="px-4 py-2.5 text-sm font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBanner title={t.bookTitle} subtitle={t.bookSubtitle} />

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-10 space-y-6">
        {!currentFarmer && (
          <div className="bg-[#F3F6F1] border border-[#D4DFCF] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#14221B]">
            <span>
              Tip: Log in or register first so this appointment appears automatically on your Farmer Dashboard.
            </span>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-3 py-1.5 bg-[#1B4D3E] text-white font-semibold rounded-md cursor-pointer"
            >
              {t.navLogin}
            </button>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E8DF] rounded-xl p-6 sm:p-8 space-y-5"
        >
          {error && (
            <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.farmerName} *
              </label>
              <input
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.mobileNumber} *
              </label>
              <input
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.email} *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.state} *
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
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
                {t.district} *
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.taluk} *
              </label>
              <input
                type="text"
                value={taluk}
                onChange={(e) => setTaluk(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.village} *
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.surveyNumber}
              </label>
              <input
                type="text"
                value={surveyNumber}
                onChange={(e) => setSurveyNumber(e.target.value)}
                placeholder="SY-42/1"
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.landArea} *
              </label>
              <input
                type="text"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                placeholder="2.5 Acres"
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.soilSampleType} *
              </label>
              <select
                value={soilSampleType}
                onChange={(e) => setSoilSampleType(e.target.value as SoilSampleType)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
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
                {t.preferredDate} *
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.preferredTime} *
              </label>
              <select
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#14221B]">
                {t.preferredCentre} *
              </label>
              <button
                type="button"
                onClick={() => navigate('centres')}
                className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 inline me-1" />
                Choose on Google Map →
              </button>
            </div>
            <select
              value={centreId}
              onChange={(e) => setCentreId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
            >
              {draftCentreId &&
                draftCentreName &&
                !centres.some((c) => c.id === draftCentreId) && (
                  <option value={draftCentreId}>{draftCentreName} (Selected on Map)</option>
                )}
              {centres.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.district}, {c.state} - {c.pincode})
                </option>
              ))}
            </select>
          </div>

          {draftLandLocation && (
            <div className="bg-[#F3F6F1] border border-[#D4DFCF] rounded-lg p-3 flex items-center justify-between text-xs">
              <span className="font-medium text-[#1B4D3E] tabular-nums">
                Selected Farm Coordinates: {draftLandLocation.lat.toFixed(5)},{' '}
                {draftLandLocation.lng.toFixed(5)}
              </span>
              <button
                type="button"
                onClick={() => setDraftLandLocation(null)}
                className="text-red-700 hover:underline cursor-pointer"
              >
                {t.clear}
              </button>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#14221B] mb-1">
              {t.additionalInfo}
            </label>
            <textarea
              rows={3}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Current crop, irrigation source, or soil observations..."
              className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            {t.submit}
          </button>
        </form>
      </div>
    </div>
  );
};

export const MyAppointmentsPage: React.FC = () => {
  const { t, currentFarmer, appointments, navigate, setTrackSearchId } = useApp();
  const [statusFilter, setStatusFilter] = useState<'ALL' | AppointmentStatus>('ALL');

  const list = useMemo(() => {
    if (!currentFarmer) return [];
    return appointments
      .filter((a) => a.farmerId === currentFarmer.id)
      .filter((a) => statusFilter === 'ALL' || a.status === statusFilter);
  }, [appointments, currentFarmer, statusFilter]);

  return (
    <div>
      <PageBanner
        title="My Appointments"
        subtitle="View all submitted soil testing appointments and jump directly to stage tracking."
        action={
          <button
            type="button"
            onClick={() => navigate('book')}
            className="px-4 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            {t.navBook}
          </button>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 space-y-6">
        {!currentFarmer ? (
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-[#4E6156]">Please sign in to view your saved appointments.</p>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-5 py-2 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.navLogin}
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  'ALL',
                  'Pending',
                  'Approved',
                  'Sample Collected',
                  'Testing in Progress',
                  'Report Ready',
                  'Rejected',
                ] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                      : 'bg-white text-[#4E6156] border-[#D4DFCF] hover:bg-[#F3F6F1]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {list.length === 0 ? (
              <div className="bg-white border border-[#E2E8DF] rounded-xl p-8 text-center text-sm text-[#4E6156]">
                No appointments match the selected filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {list.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white border border-[#E2E8DF] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#1B4D3E]">{a.id}</span>
                        <div className="text-xs text-[#4E6156] mt-0.5">
                          {a.village}, {a.district} · {a.landArea}
                        </div>
                      </div>
                      <StatusLabel status={a.status} />
                    </div>
                    <div className="text-xs text-[#4E6156] space-y-1">
                      <div>
                        <strong>{t.soilSampleType}:</strong> {a.soilSampleType}
                      </div>
                      <div>
                        <strong>{t.preferredDate}:</strong> {a.preferredDate} ({a.preferredTime})
                      </div>
                      <div>
                        <strong>{t.preferredCentre}:</strong> {a.preferredCentreName}
                      </div>
                      {a.adminRemarks && (
                        <div>
                          <strong>Admin Note:</strong> {a.adminRemarks}
                        </div>
                      )}
                    </div>
                    <div className="pt-2 border-t border-[#EDF2EA] flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setTrackSearchId(a.id);
                          navigate('track');
                        }}
                        className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                      >
                        {t.trackButton} →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export const TrackAppointmentPage: React.FC = () => {
  const { t, appointments, reports, trackSearchId, setTrackSearchId, navigate } = useApp();
  const [inputCode, setInputCode] = useState(trackSearchId || 'BM-2026-1001');

  useEffect(() => {
    if (trackSearchId) setInputCode(trackSearchId);
  }, [trackSearchId]);

  const found = useMemo(() => {
    const clean = inputCode.trim().toUpperCase();
    return appointments.find((a) => a.id.toUpperCase() === clean) || null;
  }, [appointments, inputCode]);

  const linkedReport = useMemo(() => {
    if (!found) return null;
    return reports.find((r) => r.appointmentId === found.id) || null;
  }, [found, reports]);

  const stages: Array<{ key: AppointmentStatus; label: string }> = [
    { key: 'Pending', label: t.statusPending },
    { key: 'Approved', label: t.statusApproved },
    { key: 'Sample Collected', label: t.statusSampleCollected },
    { key: 'Testing in Progress', label: t.statusTestingInProgress },
    { key: 'Report Ready', label: t.statusReportReady },
  ];

  const activeStageIndex = found ? stages.findIndex((s) => s.key === found.status) : -1;

  return (
    <div>
      <PageBanner title={t.trackTitle} subtitle={t.enterAppointmentId} />

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-10 space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setTrackSearchId(inputCode.trim());
          }}
          className="bg-white border border-[#E2E8DF] rounded-xl p-4 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4E6156] absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="BM-2026-1001"
              className="w-full ps-9 pe-3 py-2.5 text-sm font-mono border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg hover:bg-[#143D30] cursor-pointer"
          >
            {t.trackButton}
          </button>
        </form>

        {/* Quick Sample IDs */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E6156]">
          <span>Recent IDs:</span>
          {appointments.slice(0, 4).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setInputCode(a.id);
                setTrackSearchId(a.id);
              }}
              className="px-2.5 py-1 bg-white border border-[#D4DFCF] rounded font-mono hover:border-[#1B4D3E] cursor-pointer"
            >
              {a.id}
            </button>
          ))}
        </div>

        {!found ? (
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-8 text-center space-y-2">
            <ClipboardList className="w-8 h-8 text-[#4E6156] mx-auto" />
            <p className="text-sm font-semibold text-[#14221B]">
              No appointment found for "{inputCode}"
            </p>
            <p className="text-xs text-[#4E6156]">
              Check the ID format (e.g. BM-2026-1001) or book a new soil test appointment.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EDF2EA]">
              <div>
                <div className="text-xs text-[#4E6156]">{t.appointmentIdLabel}</div>
                <h2 className="text-2xl font-mono font-bold text-[#1B4D3E]">{found.id}</h2>
                <p className="text-xs text-[#4E6156] mt-1">
                  {found.farmerName} · {found.village}, {found.district} ({found.soilSampleType})
                </p>
              </div>
              <StatusLabel status={found.status} />
            </div>

            {found.status === 'Rejected' ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900">
                <strong>{t.statusRejected}:</strong>{' '}
                {found.adminRemarks || 'Appointment could not be approved. Please book another slot.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {stages.map((st, idx) => {
                  const completed = idx <= activeStageIndex;
                  const current = idx === activeStageIndex;
                  return (
                    <div
                      key={st.key}
                      className={`p-3.5 rounded-lg border text-xs space-y-1 ${
                        current
                          ? 'bg-[#E6F4EA] border-[#1B4D3E] text-[#14221B] font-semibold'
                          : completed
                          ? 'bg-[#F3F8F4] border-[#B7DFC2] text-[#1B4D3E]'
                          : 'bg-[#FAFBF9] border-[#E2E8DF] text-[#7A8C82]'
                      }`}
                    >
                      <div className="font-mono text-[11px] tabular-nums">0{idx + 1}</div>
                      <div className="leading-snug">{st.label}</div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#4E6156] pt-2 border-t border-[#EDF2EA]">
              <div>
                <strong className="text-[#14221B]">{t.preferredCentre}:</strong>{' '}
                {found.preferredCentreName}
              </div>
              <div>
                <strong className="text-[#14221B]">{t.preferredDate}:</strong>{' '}
                {found.preferredDate} · {found.preferredTime}
              </div>
              {found.adminRemarks && (
                <div className="sm:col-span-2">
                  <strong className="text-[#14221B]">Administrator Remarks:</strong>{' '}
                  {found.adminRemarks}
                </div>
              )}
            </div>

            {linkedReport && (
              <div className="bg-[#F3F6F1] border border-[#B7DFC2] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#1B4D3E]">
                  <FileText className="w-5 h-5" />
                  <span>Soil Report {linkedReport.reportId} Ready</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('reports')}
                    className="px-3.5 py-2 bg-white border border-[#CBD8C9] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {t.viewReport}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadSoilReportPdf(linkedReport)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1B4D3E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloadPdf}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
