import React, { useState } from 'react';
import { Bot, ExternalLink, Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { answerFiscalQuestion, type RagResponse } from '../engines/ragAssistant';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  rag?: RagResponse;
}

const SUGGESTIONS = [
  'Comment remplir la déclaration G50 ?',
  'Comment calculer l’IBS ?',
  'Quelle écriture comptable pour une vente TVA 19 % ?',
  'ما الفرق بين النظام الحقيقي ونظام IFU؟',
  'ما هي التصريحات الجبائية المطلوبة لهذا الشهر؟',
];

export const AssistantPage: React.FC = () => {
  const { lang, navigate } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        lang === 'fr'
          ? 'Bonjour ! Je suis l’assistant documentaire RAG de SaifiFisc DZ. Posez vos questions en français ou en arabe : mes réponses s’appuient exclusivement sur la base vérifiée avec citations légales.'
          : 'مرحباً! أنا المساعد الذكي الموثق لمنصة SaifiFisc DZ. اطرح سؤالك بالعربية أو الفرنسية، وأسترجع لك الإجابة حصرياً من قاعدة المعرفة الموثقة مع المراجع القانونية.',
    },
  ]);

  const ask = (question: string) => {
    if (!question.trim()) return;
    const rag = answerFiscalQuestion(question, lang);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: question },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: rag.answer, rag },
    ]);
    setInput('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <Bot className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          {lang === 'fr' ? 'Assistant IA — Fiscalité & SCF (RAG local)' : 'المساعد الذكي للمحاسبة والجباية'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? 'Zéro donnée envoyée à l’extérieur : recherche ancrée dans notre base structurée avec citations officielles.'
            : 'لا تُرسل أي بيانات حساسة للخارج: استرجاع مباشر من قاعدة المعرفة الموثقة مع المراجع.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => ask(s)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-[#0d1b2e] dark:text-slate-200"
          >
            <Sparkles className="h-3 w-3 text-emerald-600" />
            {s}
          </button>
        ))}
      </div>

      <div className="flex h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#0b192c] text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                }`}
              >
                <p>{m.text}</p>
                {m.rag && (
                  <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-2.5 text-xs dark:border-slate-700">
                    {m.rag.ruleSummary && <p className="font-medium text-emerald-800 dark:text-emerald-300">{m.rag.ruleSummary}</p>}
                    {m.rag.exceptionNote && <p className="text-slate-500 dark:text-slate-400">{m.rag.exceptionNote}</p>}
                    {m.rag.followUpQuestion && (
                      <p className="italic text-slate-600 dark:text-slate-300">{m.rag.followUpQuestion}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {lang === 'fr' ? `Exercice ${m.rag.fiscalYear}` : `سنة ${m.rag.fiscalYear}`}
                      </span>
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {lang === 'fr' ? `Confiance : ${m.rag.confidence}` : `الثقة: ${m.rag.confidence}`}
                      </span>
                      {m.rag.citations.map((c, idx) => (
                        <button
                          key={idx}
                          onClick={() => navigate(c.route)}
                          className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-950 dark:text-emerald-300"
                        >
                          {c.label} <ExternalLink className="h-2.5 w-2.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={lang === 'fr' ? 'Posez votre question fiscale ou comptable...' : 'اطرح سؤالك المحاسبي أو الجبائي...'}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            <Send className="h-4 w-4" />
            {lang === 'fr' ? 'Envoyer' : 'إرسال'}
          </button>
        </form>
      </div>
    </div>
  );
};
