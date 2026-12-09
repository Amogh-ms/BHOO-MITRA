import React, { useState } from 'react';
import { AlertCircle, KeyRound, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES } from '../data/indianStates';
import { SUPPORTED_LANGUAGES } from '../i18n';
import type { LanguageCode } from '../types/models';
import { PageBanner } from '../components/UiPrimitives';

export const RegisterPage: React.FC = () => {
  const { t, language, registerFarmer, navigate } = useApp();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('');
  const [taluk, setTaluk] = useState('');
  const [village, setVillage] = useState('');
  const [prefLang, setPrefLang] = useState<LanguageCode>(language);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !name.trim() ||
      !mobile.trim() ||
      !email.trim() ||
      !state.trim() ||
      !district.trim() ||
      !taluk.trim() ||
      !village.trim() ||
      !password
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

    if (password.length < 6) {
      setError(t.errPasswordShort);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.errPasswordMismatch);
      return;
    }

    setSubmitting(true);
    const res = await registerFarmer({
      name,
      mobile,
      email,
      state,
      district,
      taluk,
      village,
      preferredLanguage: prefLang,
      password,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    navigate('dashboard');
  };

  return (
    <div>
      <PageBanner title={t.registerTitle} subtitle={t.registerSubtitle} />

      <div className="max-w-3xl mx-auto px-4 lg:px-8 py-10 space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{t.demoAuthNotice}</span>
        </div>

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
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                placeholder="9876543210"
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
                placeholder="farmer@example.com"
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.preferredLanguage} *
              </label>
              <select
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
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
                {t.password} *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14221B] mb-1">
                {t.confirmPassword} *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
            >
              Already registered? {t.navLogin}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t.navRegister}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { t, loginFarmer, navigate } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError(t.errRequired);
      return;
    }
    setLoading(true);
    const res = await loginFarmer(identifier, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('dashboard');
  };

  return (
    <div>
      <PageBanner title={t.loginTitle} subtitle={t.loginSubtitle} />

      <div className="max-w-lg mx-auto px-4 lg:px-8 py-10 space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>{t.demoAuthNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIdentifier('9876543210');
              setPassword('demo123');
            }}
            className="px-3 py-1.5 bg-amber-900 text-white rounded-md font-semibold text-xs hover:bg-amber-800 cursor-pointer"
          >
            {t.useDemoFarmerBtn} (9876543210 / demo123)
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E8DF] rounded-xl p-6 sm:p-8 space-y-4"
        >
          {error && (
            <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#14221B] mb-1">
              {t.mobileNumber} / {t.email} *
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="9876543210"
              className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14221B] mb-1">
              {t.password} *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-[#D4DFCF] rounded-lg bg-[#FAFBF9]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>{t.navLogin}</span>
          </button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => navigate('register')}
              className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
            >
              New farmer? {t.navRegister} →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
