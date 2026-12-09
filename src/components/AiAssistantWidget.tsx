import React, { useRef, useState } from 'react';
import { Bot, Send, Trash2, X, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ChatMessage } from '../types/models';
import { buildFaqFallbackReply } from '../utils/faqFallback';

interface ChatPanelProps {
  embedded?: boolean;
  onClose?: () => void;
}

export const AiChatPanel: React.FC<ChatPanelProps> = ({ embedded = false, onClose }) => {
  const { language, languageMeta, t, chatMessages, appendChatMessage, clearChatMessages, navigate } =
    useApp();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [useFaqFallback, setUseFaqFallback] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const suggested = [t.aiSuggested1, t.aiSuggested2, t.aiSuggested3, t.aiSuggested4];

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || sending) return;

    if (!customText) setInput('');
    setApiError(null);

    const userMsg: ChatMessage = {
      id: `USR-${Date.now()}`,
      role: 'user',
      text,
      languageCode: language,
      source: 'gemini',
      timestamp: new Date().toISOString(),
    };
    appendChatMessage(userMsg);

    if (useFaqFallback) {
      const reply = buildFaqFallbackReply(text, language);
      appendChatMessage({
        id: `BOT-${Date.now()}`,
        role: 'assistant',
        text: reply,
        languageCode: language,
        source: 'faq-fallback',
        timestamp: new Date().toISOString(),
      });
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          languageCode: language,
          history: chatMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApiError(data?.error || 'AI service unavailable.');
        return;
      }
      appendChatMessage({
        id: `BOT-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        languageCode: language,
        source: 'gemini',
        timestamp: new Date().toISOString(),
      });
    } catch {
      setApiError('Unable to reach BHOO-MITRA AI server.');
    } finally {
      setSending(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  };

  return (
    <div
      className={`flex flex-col bg-white border border-[#D4DFCF] ${
        embedded ? 'rounded-xl h-[600px]' : 'rounded-xl shadow-2xl w-[360px] sm:w-[400px] h-[520px]'
      } overflow-hidden`}
    >
      {/* Header */}
      <div className="bg-[#1B4D3E] text-white px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-[#A7F3D0]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold truncate">{t.aiTitle}</h3>
            <p className="text-[11px] text-[#C8DDD2] truncate">
              {languageMeta.nativeName} · {useFaqFallback ? 'FAQ Fallback Mode' : 'Gemini AI'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={clearChatMessages}
            title={t.aiClearChat}
            className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {!embedded && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Assistant"
              className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Disclaimer & Mode Switch */}
      <div className="bg-[#FAFBF9] border-b border-[#E2E8DF] px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] text-[#4E6156]">
        <span>{t.aiDisclaimer}</span>
        <button
          type="button"
          onClick={() => setUseFaqFallback((v) => !v)}
          className="underline font-medium text-[#1B4D3E] shrink-0 cursor-pointer"
        >
          {useFaqFallback ? 'Use Live AI' : 'Demo FAQ'}
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAFBF9]">
        <div className="bg-white border border-[#E2E8DF] rounded-xl p-3 text-xs text-[#14221B] leading-relaxed">
          <p>{t.aiWelcome}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {suggested.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void handleSend(q)}
                className="text-start text-[11px] px-2.5 py-1.5 bg-[#F3F6F1] hover:bg-[#E4ECE0] text-[#1B4D3E] rounded-lg transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
          <div className="mt-2.5 pt-2 border-t border-[#EDF2EA] flex flex-wrap gap-3 text-[11px]">
            <button
              type="button"
              onClick={() => {
                navigate('book');
                if (onClose) onClose();
              }}
              className="text-[#1B4D3E] font-semibold hover:underline cursor-pointer"
            >
              → {t.navBook}
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('track');
                if (onClose) onClose();
              }}
              className="text-[#1B4D3E] font-semibold hover:underline cursor-pointer"
            >
              → {t.navTrack}
            </button>
          </div>
        </div>

        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#1B4D3E] text-white'
                  : 'bg-white border border-[#E2E8DF] text-[#14221B]'
              }`}
            >
              {msg.text}
              {msg.role === 'assistant' && (
                <div className="mt-1.5 pt-1 border-t border-[#EDF2EA] text-[10px] text-[#5F7267]">
                  {msg.source === 'faq-fallback'
                    ? 'Demo FAQ Fallback · Educational info'
                    : 'AI-Generated Guidance · Verify with Soil Lab'}
                </div>
              )}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-white border border-[#E2E8DF] rounded-xl px-3.5 py-2 text-xs text-[#4E6156]">
              {t.loading}
            </div>
          </div>
        )}

        {apiError && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{apiError}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setUseFaqFallback(true);
                setApiError(null);
                const lastUser = [...chatMessages].reverse().find((m) => m.role === 'user');
                if (lastUser) {
                  appendChatMessage({
                    id: `BOT-${Date.now()}`,
                    role: 'assistant',
                    text: buildFaqFallbackReply(lastUser.text, language),
                    languageCode: language,
                    source: 'faq-fallback',
                    timestamp: new Date().toISOString(),
                  });
                }
              }}
              className="px-2.5 py-1 bg-amber-900 text-white rounded text-[11px] font-semibold cursor-pointer"
            >
              Switch to Demo FAQ Mode
            </button>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="p-3 bg-white border-t border-[#E2E8DF] flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.aiPlaceholder}
          className="flex-1 px-3 py-2 text-xs bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label={t.send}
          className="px-3 py-2 bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143D30] disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export const FloatingAiAssistant: React.FC = () => {
  const { route } = useApp();
  const [open, setOpen] = useState(false);

  // Don't double-render floating widget on the dedicated full-page AI view
  if (route === 'ai') return null;

  return (
    <div className="fixed bottom-5 end-5 z-40">
      {open ? (
        <AiChatPanel onClose={() => setOpen(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#1B4D3E] hover:bg-[#143D30] text-white rounded-full shadow-lg border border-white/20 transition-transform hover:scale-[1.02] cursor-pointer"
          aria-label="AI Bhoo-Mitra"
        >
          <span className="w-7 h-7 rounded-full bg-white overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/image_4f3ab9c3.png"
              alt="AI Bhoo-Mitra"
              className="w-full h-full object-contain scale-[1.45]"
            />
          </span>
          <span className="text-xs font-semibold hidden sm:inline whitespace-nowrap">
            AI Bhoo-Mitra
          </span>
        </button>
      )}
    </div>
  );
};
