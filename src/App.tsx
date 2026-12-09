import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingAiAssistant } from './components/AiAssistantWidget';
import {
  AboutPage,
  ContactPage,
  HelpPage,
  HomePage,
  ServicesPage,
} from './pages/HomePage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import {
  BookAppointmentPage,
  DashboardPage,
  MyAppointmentsPage,
  TrackAppointmentPage,
} from './pages/FarmerPortalPages';
import {
  AiAssistantPage,
  CentresPage,
  DownloadReportsPage,
  ReportsPage,
} from './pages/ReportsPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const PortalShell: React.FC = () => {
  const { ready, route, t } = useApp();
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'services':
        return <ServicesPage />;
      case 'register':
        return <RegisterPage />;
      case 'login':
        return <LoginPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'book':
        return <BookAppointmentPage />;
      case 'appointments':
        return <MyAppointmentsPage />;
      case 'track':
        return <TrackAppointmentPage />;
      case 'reports':
        return <ReportsPage />;
      case 'download':
        return <DownloadReportsPage />;
      case 'centres':
        return <CentresPage quotaExceeded={quotaExceeded} />;
      case 'ai':
        return <AiAssistantPage />;
      case 'contact':
        return <ContactPage />;
      case 'help':
        return <HelpPage />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#E8F5E9] text-[#14221B]">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar />

      <main className="flex-1">
        {ready ? (
          renderPage()
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#4E6156]">
            {t.loading}
          </div>
        )}
      </main>

      <Footer />
      <FloatingAiAssistant />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <PortalShell />
    </AppProvider>
  );
}
