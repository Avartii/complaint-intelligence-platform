import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Mic, 
  MicOff, 
  Volume2, 
  Sparkles, 
  Globe, 
  Check, 
  Play, 
  RotateCcw, 
  ArrowRight,
  Radio
} from 'lucide-react';

interface VoiceIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyVoiceTranscript: (data: { title: string; description: string; detectedLanguage: string }) => void;
  theme?: 'dark' | 'light';
}

const SAMPLE_SPEECHES = [
  {
    lang: 'English (US)',
    code: 'en-US',
    flag: '🇺🇸',
    original: 'There is a massive water pipe burst behind 450 Pine Street. Clean water is gushing into the street and basement garages are flooding.',
    translated: 'Water main rupture flooding roadway and basement garages behind 450 Pine Street',
    suggestedTitle: 'Burst water main flooding Pine Street sidewalk & garages'
  },
  {
    lang: 'Español (Spanish)',
    code: 'es-ES',
    flag: '🇲🇽',
    original: 'Hay un cable eléctrico caído en la esquina de Calle 8 y Broadway. Está echando chispas y es muy peligroso para los peatones.',
    translated: 'Downed live electrical wire sparking at 8th & Broadway corner creating immediate pedestrian hazard.',
    suggestedTitle: 'Sparking downed electrical wire hazard at 8th & Broadway'
  },
  {
    lang: 'हिन्दी (Hindi)',
    code: 'hi-IN',
    flag: '🇮🇳',
    original: 'मार्केट स्ट्रीट पर सड़क पर बहुत गहरा गड्ढा हो गया है, आज सुबह दो गाड़ियाँ टकराने से बची हैं।',
    translated: 'Very deep hazardous pothole on Market Street causing severe vehicle near-misses.',
    suggestedTitle: 'Deep dangerous pothole causing vehicular hazards on Market St'
  },
  {
    lang: 'Français (French)',
    code: 'fr-FR',
    flag: '🇫🇷',
    original: 'Le conteneur à déchets public déborde depuis 4 jours au coin de la rue. Les sacs poubelles sont déchirés.',
    translated: 'Public waste dumpster overflowing for 4 days at street corner with torn bags and health hazard.',
    suggestedTitle: 'Overflowing public waste dumpster creating sanitation hazard'
  }
];

export const VoiceIntakeModal: React.FC<VoiceIntakeModalProps> = ({
  isOpen,
  onClose,
  onApplyVoiceTranscript,
  theme = 'dark'
}) => {
  if (!isOpen) return null;

  const [isRecording, setIsRecording] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en-US');
  const [transcript, setTranscript] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('English');
  const [statusMessage, setStatusMessage] = useState('Tap microphone to speak or pick a simulated voice sample');
  const [waveHeights, setWaveHeights] = useState<number[]>([12, 24, 40, 18, 32, 48, 20, 36, 16]);

  const recognitionRef = useRef<any>(null);

  // Animate sound waves while recording
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setWaveHeights(prev => prev.map(() => Math.floor(10 + Math.random() * 45)));
      }, 100);
    } else {
      setWaveHeights([12, 18, 14, 16, 12, 15, 14, 12, 10]);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Setup Web Speech API if supported
  const startBrowserListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback if browser doesn't support Web Speech API
      triggerSimulation(SAMPLE_SPEECHES[0]);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = selectedLang;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsRecording(true);
        setStatusMessage('Listening to your voice... Speak clearly into microphone.');
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
        setTranslatedText(currentTranscript);
        setDetectedLanguage(selectedLang === 'es-ES' ? 'Spanish' : selectedLang === 'hi-IN' ? 'Hindi' : selectedLang === 'fr-FR' ? 'French' : 'English');
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition notice:', err);
        setIsRecording(false);
        setStatusMessage('Microphone access unavailable. Using smart audio simulation below.');
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (transcript.length > 5) {
          setStatusMessage('Voice recorded and processed! Click Apply to fill report.');
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {
      console.warn('Speech recognition init error:', e);
      triggerSimulation(SAMPLE_SPEECHES[0]);
    }
  };

  const stopBrowserListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  // Smart Voice Simulation
  const triggerSimulation = (sample: typeof SAMPLE_SPEECHES[0]) => {
    setIsRecording(true);
    setTranscript('');
    setTranslatedText('');
    setStatusMessage(`Simulating voice intake in ${sample.lang}...`);

    let charIdx = 0;
    const typingInterval = setInterval(() => {
      if (charIdx < sample.original.length) {
        setTranscript(sample.original.slice(0, charIdx + 4));
        charIdx += 4;
      } else {
        clearInterval(typingInterval);
        setIsRecording(false);
        setTranscript(sample.original);
        setTranslatedText(sample.translated);
        setDetectedLanguage(sample.lang);
        setStatusMessage(`✅ Voice transcribed and auto-translated into English!`);
      }
    }, 40);
  };

  const handleApply = () => {
    const finalTitle = translatedText 
      ? translatedText.slice(0, 75)
      : transcript 
      ? transcript.slice(0, 75)
      : 'Spoken Civic Incident Report';

    const finalDesc = transcript 
      ? `[Spoken in ${detectedLanguage}]: "${transcript}"\n[AI Translation]: "${translatedText || transcript}"`
      : 'Civic issue recorded via voice input.';

    onApplyVoiceTranscript({
      title: finalTitle,
      description: finalDesc,
      detectedLanguage
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden my-auto transition-all">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Mic className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                Citizen Voice &amp; Multilingual Intake
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Speak your complaint naturally in any language
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopBrowserListening();
              onClose();
            }}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-xs">
          
          {/* Microphone Central Action Area */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 py-2">
            
            {/* Pulsing Mic Button */}
            <div className="relative">
              {isRecording && (
                <div className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping"></div>
              )}
              <button
                type="button"
                onClick={isRecording ? stopBrowserListening : startBrowserListening}
                className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all ${
                  isRecording 
                    ? 'bg-rose-600 hover:bg-rose-700 scale-105 shadow-rose-600/30' 
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30 hover:scale-105'
                }`}
              >
                {isRecording ? (
                  <MicOff className="w-8 h-8 stroke-[2.5]" />
                ) : (
                  <Mic className="w-8 h-8 stroke-[2.5]" />
                )}
              </button>
            </div>

            {/* Audio Waveform Animation */}
            <div className="flex items-center gap-1 h-12">
              {waveHeights.map((h, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-150 ${
                    isRecording 
                      ? 'bg-emerald-500' 
                      : 'bg-zinc-200 dark:bg-zinc-800'
                  }`}
                  style={{ height: `${h}px` }}
                ></div>
              ))}
            </div>

            {/* Live Status */}
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {statusMessage}
            </p>
          </div>

          {/* Transcript Box */}
          {transcript && (
            <div className="space-y-2 bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-zinc-400">
                  Detected Voice ({detectedLanguage}):
                </span>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Auto-Transcribed
                </span>
              </div>
              <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed italic">
                "{transcript}"
              </p>

              {translatedText && translatedText !== transcript && (
                <div className="pt-2 mt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
                    AI English Translation:
                  </span>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    "{translatedText}"
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Simulated Preset Speeches (for quick testing) */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 block">
              Or Click a 1-Click Multilingual Voice Sample:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_SPEECHES.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => triggerSimulation(sample)}
                  className="p-2.5 bg-white dark:bg-zinc-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-400 rounded-xl text-left transition-all shadow-sm group flex items-center justify-between"
                >
                  <div className="truncate">
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block group-hover:text-emerald-600">
                      {sample.flag} {sample.lang.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-zinc-400 block truncate">
                      {sample.suggestedTitle}
                    </span>
                  </div>
                  <Play className="w-3 h-3 text-zinc-400 group-hover:text-emerald-500 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setTranscript('');
              setTranslatedText('');
              setStatusMessage('Cleared transcript. Tap mic to record again.');
            }}
            className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center gap-1 font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={!transcript.trim()}
            onClick={handleApply}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-40"
          >
            <span>Apply to Report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
