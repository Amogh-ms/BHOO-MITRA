import React from 'react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { navigate, t, languageMeta } = useApp();

  return (
    <footer className="bg-[#14221B] text-[#E6ECE8] border-t border-[#243B30] mt-16">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={32} />
            <span className="font-bold text-lg tracking-tight text-white">BHOO-MITRA</span>
          </div>
          <p className="text-sm text-[#B7C7BE] max-w-md leading-relaxed">
            {t.brandTagline}. {t.demoBannerText}
          </p>
          <p className="text-xs text-[#91A79B]">
            {languageMeta.coverage === 'full-ui'
              ? t.translationCoverageNote
              : `${t.translationCoverageNote} (${languageMeta.nativeName})`}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">{t.navServices}</h3>
          <ul className="space-y-2 text-sm text-[#B7C7BE]">
            <li>
              <button type="button" onClick={() => navigate('book')} className="hover:text-white cursor-pointer">
                {t.navBook}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('track')} className="hover:text-white cursor-pointer">
                {t.navTrack}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('reports')} className="hover:text-white cursor-pointer">
                {t.navReports}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('download')} className="hover:text-white cursor-pointer">
                {t.downloadPdf}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('centres')} className="hover:text-white cursor-pointer">
                {t.navCentres}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">{t.navHelp}</h3>
          <ul className="space-y-2 text-sm text-[#B7C7BE]">
            <li>
              <button type="button" onClick={() => navigate('about')} className="hover:text-white cursor-pointer">
                {t.navAbout}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('help')} className="hover:text-white cursor-pointer">
                {t.navHelp}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('ai')} className="hover:text-white cursor-pointer">
                {t.navAi}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('contact')} className="hover:text-white cursor-pointer">
                {t.navContact}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="text-[#FDE68A] hover:underline font-medium cursor-pointer"
              >
                {t.navAdmin}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#243B30] py-4 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#91A79B]">
          <span>BHOO-MITRA © {new Date().getFullYear()} · Community Agriculture Prototype</span>
          <span>
            LocalStorage Demo Persistence · SQLite/MySQL &amp; Python Flask Ready Architecture
          </span>
        </div>
      </div>
    </footer>
  );
};
