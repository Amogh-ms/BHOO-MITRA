import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  FlaskConical,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { saveContactMessage } from '../services/storageService';
import { PageBanner } from '../components/UiPrimitives';

const HERO_IMG = '/src/assets/images/hero_indian_farmland_1796802269401.jpg';
const SOIL_IMG = '/src/assets/images/soil_sample_collection_1796802267999.jpg';
const LAB_IMG = '/src/assets/images/soil_testing_lab_1796802268216.jpg';
const FARMER_IMG = '/src/assets/images/farmer_mobile_field_1796802268279.jpg';

export const HomePage: React.FC = () => {
  const { navigate, t, centres, currentFarmer } = useApp();

  return (
    <div className="space-y-16">
      {/* Hero Split */}
      <section className="bg-gradient-to-br from-[#F2FAF3] via-[#E8F5E9] to-[#DCF0DF] border-b border-[#C8E2CB]">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="text-xs font-semibold text-[#8B5E3C] tracking-wide">
              BHOO-MITRA · {t.brandTagline}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#14221B] leading-[1.12] tracking-tight">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#4E6156] leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('book')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.heroCtaBook}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('centres')}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#CBD8C9] hover:bg-[#F3F6F1] text-[#14221B] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#1B4D3E]" />
                <span>{t.heroCtaCentres}</span>
              </button>
              {!currentFarmer && (
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="px-4 py-3 text-sm font-semibold text-[#1B4D3E] hover:underline whitespace-nowrap cursor-pointer"
                >
                  {t.navLogin} →
                </button>
              )}
            </div>

            <div className="pt-2 text-xs text-[#5F7267] border-t border-[#EDF2EA]">
              {t.demoBannerText}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-[#D4DFCF] bg-[#F3F6F1]">
              <img
                src={HERO_IMG}
                alt="Lush Indian agricultural farmland at golden hour"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 text-white">
                <p className="text-xs font-medium text-[#D1FAE5]">
                  {centres.length} Demo Centres · BM-2026 Live Tracking
                </p>
                <p className="text-sm font-semibold mt-0.5">
                  Multilingual Soil Health &amp; Appointment Workflow
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI Strip */}
        <div className="border-t border-[#C8E2CB] bg-[#E1F2E3]">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1B4D3E] tabular-nums">23</div>
              <div className="text-sm font-medium text-[#4E6156]">{t.kpiLanguages}</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1B4D3E] tabular-nums">6</div>
              <div className="text-sm font-medium text-[#4E6156]">{t.kpiStages}</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1B4D3E]">PDF</div>
              <div className="text-sm font-medium text-[#4E6156]">{t.kpiReportFormat}</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-[#1B4D3E]">AI + FAQ</div>
              <div className="text-sm font-medium text-[#4E6156]">{t.kpiAiSupport}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial 3-Step Workflow Section */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#14221B]">
            How BHOO-MITRA Supports Farmers
          </h2>
          <p className="text-sm sm:text-base text-[#4E6156]">
            From selecting a soil testing centre and booking a slot to tracking laboratory stages and downloading your digital PDF soil report.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white border border-[#E2E8DF] rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F3F6F1] overflow-hidden">
              <img
                src={SOIL_IMG}
                alt="Farmer hands holding rich organic agricultural soil with a green seedling"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4 bg-[#F5EFE6]">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#8B5E3C] tabular-nums">
                  01. Appointment &amp; Soil Sampling
                </div>
                <h3 className="text-xl font-bold text-[#14221B]">
                  Guided Sample Collection &amp; Slot Booking
                </h3>
                <p className="text-sm text-[#4E6156] leading-relaxed">
                  Select your preferred date, soil type, and nearby demo testing centre. Every request receives a unique BM-2026 ID and starts in Pending status for transparent review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('book')}
                className="self-start text-sm font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
              >
                {t.navBook} →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8DF] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F3F6F1] overflow-hidden">
                <img
                  src={LAB_IMG}
                  alt="Clean modern agricultural soil testing laboratory bench"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2 flex-1 bg-[#F5EFE6]">
                <div className="text-xs font-semibold text-[#8B5E3C] tabular-nums">
                  02. 6-Stage Sample Tracking
                </div>
                <h3 className="text-lg font-bold text-[#14221B]">
                  Track Every Lab Milestone
                </h3>
                <p className="text-sm text-[#4E6156] leading-relaxed">
                  Follow progress from Pending and Approved through Sample Collected, Testing in Progress, and Report Ready with instant in-app notifications.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('track')}
                  className="pt-2 inline-block text-sm font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  {t.navTrack} →
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8DF] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F3F6F1] overflow-hidden">
                <img
                  src={FARMER_IMG}
                  alt="Indian farmer checking digital soil report on mobile phone"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2 flex-1 bg-[#F5EFE6]">
                <div className="text-xs font-semibold text-[#8B5E3C] tabular-nums">
                  03. Digital PDF Reports &amp; AI
                </div>
                <h3 className="text-lg font-bold text-[#14221B]">
                  Accessible Soil Reports in 23 Languages
                </h3>
                <p className="text-sm text-[#4E6156] leading-relaxed">
                  View pH, EC, Organic Carbon, and NPK metrics clearly, download A4 PDF reports, and ask the AI Agriculture Assistant questions in your native language.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('reports')}
                  className="pt-2 inline-block text-sm font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  {t.navReports} →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Action Directory Strip */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-8">
        <div className="bg-[#F5EFE6] border border-[#E3D5C5] rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl font-bold text-[#14221B]">
              Try Sample Tracking or Evaluator Admin Workflow
            </h2>
            <p className="text-sm text-[#5C3D26]">
              Use sample Appointment ID <span className="font-mono font-semibold">BM-2026-1001</span> to inspect a completed demo report, or open the Admin Panel to approve pending bookings and upload soil test data.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('track')}
              className="px-4 py-2.5 bg-white border border-[#D4C3B0] text-[#14221B] text-sm font-semibold rounded-lg hover:bg-[#FAF6F0] cursor-pointer"
            >
              {t.navTrack}
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-4 py-2.5 bg-[#8B5E3C] hover:bg-[#724C30] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.navAdmin}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { t, navigate, languageMeta } = useApp();

  return (
    <div>
      <PageBanner
        title={t.navAbout}
        subtitle="BHOO-MITRA is an Indian agriculture-focused digital soil testing prototype designed for farmer accessibility across 23 languages."
      />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 space-y-10">
        {languageMeta.code !== 'en' && (
          <div className="bg-[#F3F6F1] border border-[#D4DFCF] rounded-lg px-4 py-2.5 text-xs text-[#4E6156]">
            {t.untranslatedReferenceNote}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#14221B]">Project Mission</h2>
              <p className="text-sm text-[#4E6156] leading-relaxed">
                Many small and marginal farmers face language barriers, unclear laboratory turnaround times, and difficulty locating nearby soil testing facilities. BHOO-MITRA bridges this gap with a unified digital portal where farmers can register, book soil sample slots, locate nearby centres on Google Maps, track every testing stage, and download structured PDF soil reports.
              </p>
              <p className="text-sm text-[#4E6156] leading-relaxed">
                For this Community Project Final Phase Evaluation prototype, data is persisted locally in browser <code className="font-mono text-xs bg-[#F3F6F1] px-1.5 py-0.5 rounded">localStorage</code> while mirroring clean relational schemas (<code className="font-mono text-xs bg-[#F3F6F1] px-1.5 py-0.5 rounded">docs/schema.sql</code>) and Python Flask REST endpoints (<code className="font-mono text-xs bg-[#F3F6F1] px-1.5 py-0.5 rounded">docs/flask_app_blueprint.py</code>) for seamless migration to SQLite or MySQL in production.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 space-y-2">
              <h3 className="text-base font-bold text-amber-950">Important Prototype Disclosures</h3>
              <ul className="text-sm text-amber-900 space-y-1.5 list-disc ps-5">
                <li>Not affiliated with any Government of India ministry or official Soil Health Card portal.</li>
                <li>Testing centres and sample soil reports marked DEMO DATA are demonstration records only.</li>
                <li>Farmer registration/login in browser localStorage is for prototype demonstration and not production authentication security.</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#E2E8DF] rounded-xl overflow-hidden">
              <img
                src={LAB_IMG}
                alt="Soil testing lab workbench"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="p-5 space-y-3">
                <h3 className="text-base font-bold text-[#14221B]">Architecture Highlights</h3>
                <ul className="text-sm text-[#4E6156] space-y-2">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5" />
                    <span>Server-side AI proxy protecting API credentials</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FlaskConical className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5" />
                    <span>6-stage human-verified appointment workflow (no auto-approval)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5" />
                    <span>Client-side A4 PDF Soil Health Report generation</span>
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => navigate('services')}
                  className="w-full mt-2 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg hover:bg-[#143D30] cursor-pointer"
                >
                  Explore {t.navServices}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ServicesPage: React.FC = () => {
  const { t, navigate, languageMeta } = useApp();

  const services = [
    {
      num: '01',
      title: 'Soil pH & Electrical Conductivity (EC)',
      desc: 'Determines soil acidity/alkalinity and soluble salt levels to guide crop suitability and soil reclamation.',
      icon: <FlaskConical className="w-5 h-5 text-[#1B4D3E]" />,
    },
    {
      num: '02',
      title: 'Macronutrient Analysis (N, P, K)',
      desc: 'Measures available Nitrogen, Phosphorus, and Potassium in kg/ha alongside Organic Carbon percentage.',
      icon: <Sprout className="w-5 h-5 text-[#1B4D3E]" />,
    },
    {
      num: '03',
      title: 'Appointment Scheduling & Sample Tracking',
      desc: 'Book a slot at nearby demo testing centres and track all 6 stages from Pending to Report Ready.',
      icon: <CalendarCheck className="w-5 h-5 text-[#1B4D3E]" />,
    },
    {
      num: '04',
      title: 'Digital Soil Report & PDF Download',
      desc: 'Inspect color + text nutrient status indicators and download printable A4 PDF reports anytime.',
      icon: <FileText className="w-5 h-5 text-[#1B4D3E]" />,
    },
  ];

  return (
    <div>
      <PageBanner
        title={t.navServices}
        subtitle="Comprehensive soil health workflows designed for clarity, speed, and regional language accessibility."
        action={
          <button
            type="button"
            onClick={() => navigate('book')}
            className="px-5 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg hover:bg-[#143D30] cursor-pointer"
          >
            {t.heroCtaBook}
          </button>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 space-y-10">
        {languageMeta.code !== 'en' && (
          <div className="bg-[#F3F6F1] border border-[#D4DFCF] rounded-lg px-4 py-2.5 text-xs text-[#4E6156]">
            {t.untranslatedReferenceNote}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((s) => (
            <div
              key={s.num}
              className="bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#8B5E3C] tabular-nums">{s.num}.</span>
                {s.icon}
              </div>
              <h2 className="text-lg font-bold text-[#14221B]">{s.title}</h2>
              <p className="text-sm text-[#4E6156] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E2E8DF] rounded-xl p-6 lg:p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#14221B]">Field Soil Sample Collection Guide</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-sm text-[#4E6156]">
            <div>
              <div className="font-bold text-[#1B4D3E] mb-1">Step 1 · Clear Surface</div>
              <p>Remove surface weeds, crop residue, and stones without scraping away topsoil.</p>
            </div>
            <div>
              <div className="font-bold text-[#1B4D3E] mb-1">Step 2 · V-Shaped Cut</div>
              <p>Dig a 15 cm (6 inch) deep V-shaped pit at 8–10 zig-zag locations across your plot.</p>
            </div>
            <div>
              <div className="font-bold text-[#1B4D3E] mb-1">Step 3 · Mix &amp; Shade Dry</div>
              <p>Mix all sub-samples thoroughly on a clean cloth and dry naturally in shade (never heat).</p>
            </div>
            <div>
              <div className="font-bold text-[#1B4D3E] mb-1">Step 4 · Label 500g Bag</div>
              <p>Quarter down to ~500g, place in a clean pouch, and write your Appointment ID clearly.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { t, currentFarmer } = useApp();
  const [name, setName] = useState(currentFarmer?.name || '');
  const [mobile, setMobile] = useState(currentFarmer?.mobile || '');
  const [email, setEmail] = useState(currentFarmer?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !mobile.trim() || !subject.trim() || !message.trim()) {
      setError(t.errRequired);
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError(t.errMobileInvalid);
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.errEmailInvalid);
      return;
    }

    saveContactMessage({
      id: `MSG-${Date.now().toString(36).toUpperCase()}`,
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    setSent(true);
    setSubject('');
    setMessage('');
  };

  return (
    <div>
      <PageBanner
        title={t.navContact}
        subtitle="Reach out to the BHOO-MITRA prototype support team for feedback, regional language suggestions, or centre onboarding."
      />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#14221B]">Prototype Support Desk</h2>
            <div className="space-y-3 text-sm text-[#4E6156]">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#1B4D3E]" />
                <span className="tabular-nums">+91 80 0000 1000 (Demo Helpline)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#1B4D3E]" />
                <span>support@bhoomitra.example</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5" />
                <span>Community Project Evaluation Desk · Bengaluru, India</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E2E8DF] rounded-xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#14221B]">Send Inquiry</h2>
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {error}
              </div>
            )}
            {sent && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Thank you! Your message has been recorded in local prototype storage.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  {t.farmerName} *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  {t.mobileNumber} *
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  {t.email}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14221B] mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.submit}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const HelpPage: React.FC = () => {
  const { t, navigate, languageMeta } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I book a soil testing appointment on BHOO-MITRA?',
      a: 'Register or log in as a farmer, open "Book Appointment", enter your plot details, preferred date/time, and choose a nearby testing centre. Your booking receives a unique BM-2026-XXXX ID and remains Pending until verified by an administrator.',
    },
    {
      q: 'Why are my appointment requests initially marked Pending?',
      a: 'BHOO-MITRA never auto-approves appointments. An administrator reviews slot availability and sample details before updating the status to Approved, Sample Collected, Testing in Progress, and finally Report Ready.',
    },
    {
      q: 'Will switching among the 23 languages erase my typed form inputs?',
      a: 'No. Switching the language selector in the header updates translations immediately in place without reloading the page or clearing any active form inputs.',
    },
    {
      q: 'How do I download my PDF Soil Testing Report?',
      a: 'Once your appointment status reaches Report Ready, open "Soil Reports" or "Download Reports" from your dashboard and click "Download PDF" to save a formatted A4 PDF copy.',
    },
    {
      q: 'Are the soil testing centres and sample reports real government records?',
      a: 'No. This is an academic and community project prototype. All pre-loaded testing centres, sample reports, and localStorage accounts are clearly labelled DEMO DATA / DEMO LOCATIONS.',
    },
  ];

  return (
    <div>
      <PageBanner
        title={t.navHelp}
        subtitle="Frequently asked questions on soil sample collection, appointment tracking, multilingual switching, and report downloads."
        action={
          <button
            type="button"
            onClick={() => navigate('ai')}
            className="px-4 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg hover:bg-[#143D30] cursor-pointer"
          >
            Ask {t.navAi}
          </button>
        }
      />

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-10 space-y-4">
        {languageMeta.code !== 'en' && (
          <div className="bg-[#F3F6F1] border border-[#D4DFCF] rounded-lg px-4 py-2.5 text-xs text-[#4E6156]">
            {t.untranslatedReferenceNote}
          </div>
        )}

        {faqs.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="bg-white border border-[#E2E8DF] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-5 py-4 text-start flex items-center justify-between gap-4 hover:bg-[#FAFBF9] cursor-pointer"
              >
                <span className="flex items-center gap-2.5 text-sm font-bold text-[#14221B]">
                  <HelpCircle className="w-4 h-4 text-[#1B4D3E] shrink-0" />
                  <span>{item.q}</span>
                </span>
                {open ? (
                  <ChevronUp className="w-4 h-4 text-[#4E6156] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#4E6156] shrink-0" />
                )}
              </button>
              {open && (
                <div className="px-5 pb-4 pt-1 text-sm text-[#4E6156] leading-relaxed border-t border-[#EDF2EA]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
