import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Layers, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  BrainCircuit, 
  Send, 
  Building2, 
  ChevronDown, 
  ChevronUp,
  Award,
  TrendingUp
} from 'lucide-react';

interface AboutPlatformModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Instant Citizen Intake & Geotagging',
    desc: 'Residents submit real-world civic issues in seconds via phone or web with photos, GPS coordinates, and descriptions.',
    icon: '📍',
    badge: 'Step 1'
  },
  {
    step: '02',
    title: 'AI NLP Understanding & Severity Triage',
    desc: 'Natural Language Processing classifies the domain (Water, Power, Roads, etc.), analyzes urgency (1–5 scale), extracts key entities, and sets dynamic SLA deadlines.',
    icon: '⚡',
    badge: 'Step 2'
  },
  {
    step: '03',
    title: 'Semantic Deduplication & Master Clustering',
    desc: 'Vector embeddings identify duplicate complaints in the same area (e.g. 15 reports for 1 water burst), linking them to a Master Incident to eliminate redundant dispatches.',
    icon: '🧩',
    badge: 'Step 3'
  },
  {
    step: '04',
    title: 'Automated Department Routing & Dispatch',
    desc: 'Tickets are instantly routed to the responsible municipal department (Roads, Water, Electrical, Sanitation) with crew load-balancing.',
    icon: '🏢',
    badge: 'Step 4'
  },
  {
    step: '05',
    title: 'Transparent Resolution & Geospatial Hotspot Analytics',
    desc: 'Residents track live progress while municipal leaders analyze geographic heatmaps, overdue SLA risks, and systemic problem zones.',
    icon: '📈',
    badge: 'Step 5'
  }
];

const FAQS = [
  {
    q: 'How does AI duplicate detection work?',
    a: 'The platform generates semantic vector tokens from the complaint text combined with geographic proximity calculations. If a similar issue is reported within a 500m radius, the system clusters them under a single Master Incident Ticket.'
  },
  {
    q: 'What is a Service Level Agreement (SLA)?',
    a: 'SLA is the maximum guaranteed time to respond and remediate an issue. Critical life-safety issues have a 4-hour SLA window, while standard infrastructure repairs operate within 24-48 hours.'
  },
  {
    q: 'Can citizens track complaints without signing up?',
    a: 'Yes! Anyone with a tracking code (e.g. #CMP-1002) can search and view real-time progress, assigned crews, and resolution notes directly from the portal.'
  },
  {
    q: 'What departments are integrated?',
    a: 'Water & Sewage Works, Power & Electrical Grid, Roads & Public Infrastructure, Solid Waste & Sanitation, Traffic & Transit, Public Safety, and Municipal Accounts & Billing.'
  }
];

export const AboutPlatformModal: React.FC<AboutPlatformModalProps> = ({
  isOpen,
  onClose,
  theme = 'dark'
}) => {
  if (!isOpen) return null;

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col transition-all">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                About RESOLVEX Intelligence Platform
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                How our AI turns messy civic complaints into fast, verified municipal resolutions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1 text-xs">
          
          {/* Hero Overview */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-zinc-950 p-6 rounded-3xl border border-emerald-200 dark:border-emerald-500/20 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <BrainCircuit className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Next-Generation Civic AI Infrastructure</span>
            </div>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
              Traditional city hotlines are overwhelmed with repetitive calls, manual routing errors, and delayed field responses. RESOLVEX uses multimodal NLP, semantic clustering, and geospatial intelligence to understand complaints in real time, merge duplicate reports, and ensure rapid, accountable problem resolution.
            </p>

            {/* Impact Highlights */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-white/80 dark:bg-zinc-900/80 p-3 rounded-2xl border border-emerald-200 dark:border-zinc-800 text-center">
                <span className="text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400 block">75%</span>
                <span className="text-[10px] text-zinc-500 font-medium">Faster Triage &amp; Dispatch</span>
              </div>
              <div className="bg-white/80 dark:bg-zinc-900/80 p-3 rounded-2xl border border-emerald-200 dark:border-zinc-800 text-center">
                <span className="text-lg font-extrabold font-mono text-sky-600 dark:text-sky-400 block">90%+</span>
                <span className="text-[10px] text-zinc-500 font-medium">Duplicate Reduction</span>
              </div>
              <div className="bg-white/80 dark:bg-zinc-900/80 p-3 rounded-2xl border border-emerald-200 dark:border-zinc-800 text-center">
                <span className="text-lg font-extrabold font-mono text-amber-600 dark:text-amber-400 block">94.2%</span>
                <span className="text-[10px] text-zinc-500 font-medium">SLA Compliance Rate</span>
              </div>
            </div>
          </div>

          {/* 5-Step Architecture Pipeline */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              The 5-Step AI Intelligence Pipeline
            </h3>

            <div className="space-y-3">
              {HOW_IT_WORKS_STEPS.map((step, idx) => (
                <div 
                  key={idx} 
                  className="bg-zinc-50 dark:bg-zinc-950/60 p-4.5 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 flex items-start gap-4 hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-all shadow-sm"
                >
                  <div className="w-10 h-10 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                    {step.icon}
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{step.title}</h4>
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                        {step.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Frequently Asked Questions
            </h3>

            <div className="space-y-2">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div 
                    key={idx} 
                    className="bg-white dark:bg-zinc-950/80 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-all shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-4 text-left flex items-center justify-between gap-3 font-bold text-xs text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-emerald-500" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-850 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between flex-shrink-0">
          <span className="text-[11px] text-zinc-500">RESOLVEX AI Civic Platform • Open for all residents &amp; officers</span>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md"
          >
            Got It!
          </button>
        </div>

      </div>
    </div>
  );
};
