import React, { useState, useEffect } from 'react';
import { 
  Send, 
  MapPin, 
  Camera, 
  Sparkles, 
  CheckCircle2, 
  Navigation, 
  ArrowRight,
  ShieldCheck,
  FileCheck,
  Building2,
  Clock,
  ThumbsUp,
  Mail,
  ShieldAlert,
  Mic
} from 'lucide-react';
import { Complaint, UserProfile } from '../../types';
import { analyzeComplaintNLP, calculateSLADeadline } from '../../services/aiEngine';
import { sendEmailNotification } from '../../services/complaintsApi';
import { VoiceIntakeModal } from './VoiceIntakeModal';
import confetti from 'canvas-confetti';

interface ComplaintFormProps {
  existingComplaints: Complaint[];
  onSubmitSuccess: (newComplaint: Complaint) => void;
  onTrackSubmittedTicket: (ticketId: string) => void;
  currentUser: UserProfile | null;
}

const QUICK_TOPICS = [
  { icon: '💧', label: 'Water Leak / Burst Pipe', category: 'Water Supply & Drainage', defaultText: 'Severe water pipe leak flooding sidewalk' },
  { icon: '🛣️', label: 'Pothole / Broken Road', category: 'Roads & Public Infrastructure', defaultText: 'Deep hazardous pothole damaging car tires' },
  { icon: '💡', label: 'Streetlight / Power Outage', category: 'Electricity & Power Grid', defaultText: 'Streetlight is broken and dark at night' },
  { icon: '🗑️', label: 'Garbage & Waste Overflow', category: 'Solid Waste & Sanitation', defaultText: 'Overflowing garbage dump not collected' },
  { icon: '🚦', label: 'Traffic Signal Failure', category: 'Traffic & Public Transit', defaultText: 'Traffic light is completely dark and hazardous' },
  { icon: '⚡', label: 'Live Wire / Urgent Hazard', category: 'Public Safety & Hazards', defaultText: 'Dangerous sparking wire or hazard near sidewalk' },
];

export const ComplaintForm: React.FC<ComplaintFormProps> = ({
  existingComplaints,
  onSubmitSuccess,
  onTrackSubmittedTicket,
  currentUser
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [citizenName, setCitizenName] = useState(currentUser?.name || '');
  const [citizenContact, setCitizenContact] = useState(currentUser?.phone || '');
  const [citizenEmail, setCitizenEmail] = useState(currentUser?.email || '');
  const [address, setAddress] = useState('450 Pine Street, Downtown');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<Complaint | null>(null);
  const [mailPreviewUrl, setMailPreviewUrl] = useState<string | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  // Sync inputs with logged-in user profile details
  useEffect(() => {
    if (currentUser) {
      setCitizenName(currentUser.name);
      setCitizenEmail(currentUser.email);
      if (currentUser.phone) {
        setCitizenContact(currentUser.phone);
      }
    }
  }, [currentUser]);

  // Background NLP analysis
  const [aiInfo, setAiInfo] = useState(() => 
    analyzeComplaintNLP(title, description, { lat: 37.7835, lng: -122.4165, address, district: 'Central' }, existingComplaints)
  );

  useEffect(() => {
    if (title.length > 2 || description.length > 3) {
      const res = analyzeComplaintNLP(title, description, { lat: 37.7835, lng: -122.4165, address, district: 'Central' }, existingComplaints);
      setAiInfo(res);
    }
  }, [title, description, address, existingComplaints]);

  const handleQuickPick = (topic: typeof QUICK_TOPICS[0]) => {
    setSelectedTopic(topic.label);
    if (!title) setTitle(topic.defaultText);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAutoLocate = () => {
    setAddress('850 Market Street (GPS Auto-detected)');
  };

  const handleApplyVoiceTranscript = (data: { title: string; description: string; detectedLanguage: string }) => {
    setTitle(data.title);
    setDescription(data.description);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !citizenName.trim() || !citizenEmail.trim()) return;

    setIsSubmitting(true);

    const newId = `CMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const sla = calculateSLADeadline(aiInfo.urgencyLevel);

    const ticket: Complaint = {
      id: newId,
      trackingNumber: newId,
      title,
      description: description || title,
      citizenName,
      citizenContact: citizenContact || '+1 (555) 019-2831',
      citizenEmail,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'Open',
      priority: aiInfo.urgencyLevel,
      departmentId: aiInfo.predictedDepartment,
      location: {
        lat: 37.7835,
        lng: -122.4165,
        address,
        district: 'Downtown Central'
      },
      imageUrl: imagePreview || (title.toLowerCase().includes('water')
        ? 'https://images.unsplash.com/photo-1541888946425-d0fbb180c5f7?auto=format&fit=crop&w=600&q=80'
        : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80'),
      aiAnalysis: aiInfo,
      slaDeadline: sla,
      isOverdue: false,
      isMasterTicket: false,
      duplicateCount: 0,
      activityLogs: [
        {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          author: 'City Care Desk',
          action: `Received report. Auto-assigned to ${aiInfo.predictedDepartment.replace('dept-', '').toUpperCase()} team.`
        }
      ],
      publicUpvotes: 1
    };

    // Trigger backend email acknowledgment call
    sendEmailNotification({
      email: ticket.citizenEmail,
      name: ticket.citizenName,
      ticketId: ticket.id,
      title: ticket.title,
      priority: ticket.priority,
      department: ticket.departmentId
    }).then(res => {
      if (res.success && res.previewUrl) {
        setMailPreviewUrl(res.previewUrl);
      }
    }).catch(err => {
      console.error('Failed to trigger email notification:', err);
    }).finally(() => {
      onSubmitSuccess(ticket);
      setSubmittedTicket(ticket);
      setIsSubmitting(false);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    });
  };

  // Confirmation View
  if (submittedTicket) {
    return (
      <div className="max-w-xl mx-auto py-10 px-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-6 shadow-xl dark:shadow-2xl transition-all">
          
          <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-500/20">
            <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
              REPORT REGISTERED &amp; ROUTED
            </span>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">Thank You, {submittedTicket.citizenName}!</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
              Your issue has been received and automatically routed to the city response team.
            </p>
            <div className="text-xs text-zinc-600 dark:text-zinc-300 max-w-sm mx-auto font-medium flex flex-col items-center justify-center gap-1.5 mt-2 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-2xl border border-emerald-200/50 dark:border-emerald-800/40">
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span>Acknowledgment email sent to <strong>{submittedTicket.citizenEmail}</strong>.</span>
              </div>
              {mailPreviewUrl && (
                <div className="mt-2 w-full p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-left">
                  <span className="font-bold text-zinc-700 dark:text-zinc-300 text-[10px] uppercase tracking-wider block mb-1">📬 Sandbox Email Sandbox:</span>
                  <p className="text-zinc-500 dark:text-zinc-400 text-[10px] mb-2 leading-relaxed">No SMTP credentials in `.env` — we sent to a temporary sandbox. Click below to view the sent email:</p>
                  <a
                    href={mailPreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] transition-all hover:scale-[1.01]"
                  >
                    <span>Open Sandbox Inbox</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Clean Ticket Info Card */}
          <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-2.5 text-left text-xs">
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 dark:text-zinc-400">Tracking Reference</span>
              <span className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">#{submittedTicket.trackingNumber}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 dark:text-zinc-400">Assigned Department</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{submittedTicket.departmentId.replace('dept-', '').toUpperCase()} Department</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 dark:text-zinc-400">Expected SLA Window</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                {submittedTicket.priority === 'Critical' ? 'Within 4 Hours (Emergency)' : 'Within 24-48 Hours'}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              id="view-live-ticket-status-btn"
              onClick={() => onTrackSubmittedTicket(submittedTicket.id)}
              className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/20 hover:scale-[1.01]"
            >
              <span>Track Live Status</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSubmittedTicket(null);
                setTitle('');
                setDescription('');
                setSelectedTopic(null);
                setImagePreview(null);
              }}
              className="px-5 py-3.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold rounded-2xl text-xs border border-zinc-200 dark:border-zinc-700"
            >
              File Another Report
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-4 px-4 space-y-6">
      
      {/* Hero Welcome Card */}
      <div className="text-center space-y-2 py-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI-Powered Civic Assistance</span>
        </div>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight font-sans">
          Report an Issue in Your Neighborhood
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
          Potholes, water leaks, dark streetlights, or waste overflow — submit in seconds via text or voice, and let our AI dispatch the closest city crew.
        </p>

        {/* Speak / Voice Button Promo */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setIsVoiceModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40 text-xs font-bold shadow-sm transition-all hover:scale-105"
          >
            <Mic className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>🎙️ Speak Issue in Any Language (Voice Note)</span>
          </button>
        </div>
      </div>

      {/* Quick Category Chips */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 block text-center">
          Tap to Select a Common Problem:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {QUICK_TOPICS.map((item, idx) => {
            const isSelected = selectedTopic === item.label;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleQuickPick(item)}
                className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all shadow-sm ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-500 text-emerald-900 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                    : 'bg-white dark:bg-zinc-900/70 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-xs font-semibold leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Clean Form Card */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl transition-colors">
        
        {/* Step 1: Issue Headline */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block">
              1. What is the issue? *
            </label>
            <button
              type="button"
              onClick={() => setIsVoiceModalOpen(true)}
              className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <Mic className="w-3 h-3" />
              <span>Voice Note</span>
            </button>
          </div>
          <input
            id="complaint-title-input"
            type="text"
            required
            placeholder="e.g., Deep pothole damaging tires on 8th Ave, or water pipe rupture"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl px-4 py-3 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>

        {/* Optional Extra details */}
        <div>
          <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 block mb-1.5">
            Additional details (Optional)
          </label>
          <textarea
            id="complaint-desc-input"
            rows={2}
            placeholder="Describe any hazards, traffic impact, or specific landmarks..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl p-3.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>

        {/* Step 2: Location */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>2. Where is it located? *</span>
            </label>
            <button
              type="button"
              onClick={handleAutoLocate}
              className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <Navigation className="w-3 h-3" />
              <span>Use Current GPS</span>
            </button>
          </div>
          <input
            type="text"
            required
            placeholder="Street address or cross intersection"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl px-4 py-3 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>

        {/* Step 3: Name & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <div>
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Your Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g., Jane Doe"
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 block mb-1">Phone / SMS for Updates</label>
            <input
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={citizenContact}
              onChange={(e) => setCitizenContact(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Photo Upload Box */}
        <div>
          <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 block mb-1">Add Photo (Optional)</label>
          <div className="flex items-center gap-3">
            <label className="flex-1 border border-dashed border-zinc-300 dark:border-zinc-800 hover:border-emerald-500 bg-zinc-50 dark:bg-zinc-950 rounded-2xl p-3.5 flex items-center justify-center gap-2 cursor-pointer transition-all">
              <Camera className="w-4 h-4 text-zinc-400" />
              <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                {imagePreview ? 'Photo Selected ✓' : 'Tap to attach or take photo'}
              </span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            {imagePreview && (
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-700 flex-shrink-0 shadow-sm">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>

        {/* Live AI Routing Feedback */}
        {title.length > 3 && (
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-between text-xs text-emerald-900 dark:text-emerald-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>
                Assigned: <strong>{aiInfo.predictedDepartment.replace('dept-', '').toUpperCase()} Department</strong> ({aiInfo.urgencyLevel} Priority)
              </span>
            </div>
            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">Live AI</span>
          </div>
        )}

        {/* Duplicate Notice */}
        {aiInfo.isPotentialDuplicate && (
          <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-500/30 text-xs text-sky-900 dark:text-sky-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 flex-shrink-0" />
            <span>
              A neighbor already submitted this issue. We will combine your reports to prioritize crew dispatch!
            </span>
          </div>
        )}

        {/* Primary Action Button */}
        <button
          id="submit-complaint-btn"
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isSubmitting ? (
            <span>Routing to City Department...</span>
          ) : (
            <>
              <Send className="w-4 h-4 stroke-[2.5]" />
              <span>Submit Complaint Report</span>
            </>
          )}
        </button>

      </form>

      {/* Voice Intake Modal */}
      <VoiceIntakeModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onApplyVoiceTranscript={handleApplyVoiceTranscript}
      />

    </div>
  );
};
