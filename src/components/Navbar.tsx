import React, { useState } from 'react';
import { Globe, LogOut, Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../i18n';
import type { LanguageCode, PageRoute } from '../types/models';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    language,
    setLanguage,
    t,
    currentFarmer,
    logoutFarmer,
    notifications,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = currentFarmer
    ? notifications.filter((n) => n.farmerId === currentFarmer.id && !n.isRead).length
    : 0;

  const navLinks: Array<{ id: PageRoute; label: string }> = [
    { id: 'home', label: t.navHome },
    { id: 'about', label: t.navAbout },
    { id: 'services', label: t.navServices },
    { id: 'book', label: t.navBook },
    { id: 'track', label: t.navTrack },
    { id: 'reports', label: t.navReports },
    { id: 'centres', label: t.navCentres },
    { id: 'ai', label: t.navAi },
    { id: 'contact', label: t.navContact },
  ];

  const handleNav = (id: PageRoute) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4FBF5]/95 backdrop-blur-sm border-b border-[#CBE2CE]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 rounded-lg"
        >
          <BrandLogo size={34} />
          <span className="font-bold text-lg tracking-tight text-[#1B4D3E]">BHOO-MITRA</span>
        </button>

        {/* Desktop Primary Links */}
        <nav className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#4E6156]">
          {navLinks.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1B4D3E] border-[#1B4D3E] font-semibold'
                    : 'border-transparent hover:text-[#1B4D3E] hover:border-[#A7C4B5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Language Selector + Auth Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <label className="relative flex items-center">
            <Globe className="w-4 h-4 text-[#1B4D3E] absolute start-2.5 pointer-events-none" />
            <select
              aria-label={t.preferredLanguage}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="ps-8 pe-2 py-1.5 text-xs font-medium bg-[#F3F6F1] text-[#14221B] border border-[#D4DFCF] rounded-lg hover:border-[#1B4D3E] transition-colors cursor-pointer max-w-[148px]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.englishName})
                </option>
              ))}
            </select>
          </label>

          {currentFarmer ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143D30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>{t.navDashboard}</span>
                {unreadCount > 0 && (
                  <span className="ms-1 px-1.5 py-0.5 text-[10px] bg-[#FDE68A] text-[#14221B] rounded tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={logoutFarmer}
                title={t.navLogout}
                className="p-2 text-[#4E6156] hover:text-[#B91C1C] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="px-3 py-1.5 text-xs font-semibold text-[#1B4D3E] border border-[#CBD8C9] rounded-lg hover:bg-[#F3F6F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.navLogin}
              </button>
              <button
                type="button"
                onClick={() => handleNav('register')}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143D30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.navRegister}
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden p-2 rounded-lg text-[#1B4D3E] hover:bg-[#F3F6F1] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#E2E8DF] bg-white px-4 py-4 space-y-2 shadow-lg max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  route === item.id
                    ? 'bg-[#1B4D3E] text-white'
                    : 'bg-[#FAFBF9] text-[#14221B] hover:bg-[#F3F6F1]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('help')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                route === 'help' ? 'bg-[#1B4D3E] text-white' : 'bg-[#FAFBF9] text-[#14221B]'
              }`}
            >
              {t.navHelp}
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                route === 'admin' ? 'bg-[#8B5E3C] text-white' : 'bg-[#F5EFE6] text-[#5C3D26]'
              }`}
            >
              {t.navAdmin}
            </button>
          </div>

          <div className="pt-3 border-t border-[#E2E8DF] flex flex-wrap gap-2">
            {currentFarmer ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="flex-1 py-2.5 px-4 bg-[#1B4D3E] text-white rounded-lg text-sm font-semibold"
                >
                  {t.navDashboard} ({currentFarmer.name.split(' ')[0]})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logoutFarmer();
                    setMobileOpen(false);
                  }}
                  className="py-2.5 px-4 border border-red-200 text-red-700 rounded-lg text-sm font-semibold"
                >
                  {t.navLogout}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="flex-1 py-2.5 px-4 border border-[#1B4D3E] text-[#1B4D3E] rounded-lg text-sm font-semibold"
                >
                  {t.navLogin}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register')}
                  className="flex-1 py-2.5 px-4 bg-[#1B4D3E] text-white rounded-lg text-sm font-semibold"
                >
                  {t.navRegister}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
