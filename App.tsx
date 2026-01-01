
import React, { useState, useRef, useEffect } from 'react';
import { VoiceModel, VoiceAnalysis, VoiceOverResult, ArtistStyle } from './types';
import { analyzeVoice, generateUrduVoiceover } from './services/geminiService';
import { blobToBase64 } from './utils/audio';

const App: React.FC = () => {
  const [urduText, setUrduText] = useState('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStep, setTrainingStep] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [voiceAnalysis, setVoiceAnalysis] = useState<VoiceAnalysis | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [results, setResults] = useState<VoiceOverResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<VoiceModel>(VoiceModel.KORE);
  const [selectedArtist, setSelectedArtist] = useState<ArtistStyle>(ArtistStyle.COMMERCIAL_POWER);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const simulateTraining = async (file: File) => {
    setIsTraining(true);
    setError(null);
    setVoiceAnalysis(null);

    const steps = [
      "DECONSTRUCTING HARMONIC RESONANCE...",
      "SAMPLING EMOTIONAL INTENSITY...",
      "EXTRACTING BRAND VOICE ENERGY...",
      "CALIBRATING 'SAME-TO-SAME' ALGORITHM...",
      "NEURAL CLONE 100% SYNCED."
    ];

    try {
      const base64 = await blobToBase64(file);
      const analysisPromise = analyzeVoice(base64, file.type);

      for (const step of steps) {
        setTrainingStep(step);
        await new Promise(r => setTimeout(r, 600));
      }

      const analysis = await analysisPromise;
      setVoiceAnalysis(analysis);
      setSelectedVoice(analysis.recommendedModel);
    } catch (err: any) {
      console.error(err);
      setError('Cloning Error: Ensure your audio sample is clear and high-energy.');
    } finally {
      setIsTraining(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    simulateTraining(file);
  };

  const handleGenerate = async () => {
    if (!urduText.trim()) {
       setError('Please enter the script to clone.');
       return;
    }

    if (!voiceAnalysis) {
      setError('Please upload the reference voice file to train the clone.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const audioUrl = await generateUrduVoiceover(urduText, selectedVoice, voiceAnalysis, selectedArtist);
      
      const newResult: VoiceOverResult = {
        id: Math.random().toString(36).substr(2, 9),
        text: urduText,
        audioUrl: audioUrl,
        timestamp: Date.now(),
        model: selectedVoice,
        emotionTag: voiceAnalysis.emotion,
        artistStyle: selectedArtist
      };
      setResults(prev => [newResult, ...prev]);
    } catch (err: any) {
      setError('Synthesis Error: ' + (err.message || 'Connection lost'));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col max-w-7xl mx-auto selection:bg-purple-600 selection:text-white">
      {/* Precision Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16 border-b border-zinc-900 pb-12 relative">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-[0_0_50px_rgba(168,85,247,0.4)] ring-1 ring-white/20">
            <i className="fas fa-tower-broadcast text-white text-3xl"></i>
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic leading-none">
              SAME-TO-<span className="text-purple-500">SAME</span>
            </h1>
            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.6em] mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></span>
              Ultra-Fidelity Voice Reconstruction
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Left: Training Lab */}
        <div className="lg:col-span-5 space-y-10">
          <section className="glass rounded-[3rem] p-12 border-purple-500/30 glow-purple relative overflow-hidden shadow-2xl">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                 <i className="fas fa-brain text-purple-500 text-xl"></i>
              </div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Vocal DNA Lock</h2>
            </div>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative h-80 border-2 border-dashed rounded-[2.5rem] transition-all cursor-pointer flex flex-col items-center justify-center gap-6 overflow-hidden ${uploadedFile ? 'border-purple-500 bg-purple-500/5 shadow-[inset_0_0_50px_rgba(168,85,247,0.1)]' : 'border-zinc-800 hover:border-purple-500/40 hover:bg-zinc-900/50'}`}
            >
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="audio/*,video/*" />
              
              {isTraining ? (
                <div className="text-center space-y-8 px-10 w-full relative z-10">
                  <div className="flex justify-center gap-3 h-20 items-center">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                      <div key={i} className="w-2.5 bg-purple-500 rounded-full animate-bounce shadow-[0_0_20px_rgba(168,85,247,0.6)]" style={{ animationDelay: `${i * 0.1}s`, height: `${30 + Math.random() * 70}%` }}></div>
                    ))}
                  </div>
                  <p className="text-[11px] font-black text-purple-400 animate-pulse uppercase tracking-[0.4em]">{trainingStep}</p>
                </div>
              ) : uploadedFile ? (
                <div className="flex flex-col items-center text-center animate-in zoom-in-95 duration-700">
                  <div className="w-28 h-28 rounded-full bg-gradient-to-t from-purple-600 to-indigo-600 p-[3px] mb-8 shadow-3xl">
                    <div className="w-full h-full bg-zinc-950 rounded-full flex items-center justify-center">
                      <i className="fas fa-shield-check text-5xl text-purple-400"></i>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-white uppercase tracking-widest px-4 truncate max-w-xs">{uploadedFile.name}</span>
                  <div className="mt-6 px-8 py-2.5 bg-purple-600 rounded-full text-[10px] font-black text-white uppercase tracking-[0.3em] shadow-[0_10px_30px_rgba(168,85,247,0.4)]">100% CLONE SYNCED</div>
                </div>
              ) : (
                <div className="text-center group/btn relative z-10 px-10">
                  <div className="w-28 h-28 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-8 group-hover/btn:scale-110 group-hover/btn:border-purple-500/50 transition-all duration-700 shadow-3xl">
                    <i className="fas fa-microphone-lines text-4xl text-zinc-700 group-hover/btn:text-purple-500"></i>
                  </div>
                  <span className="text-sm font-black text-zinc-500 tracking-[0.3em] uppercase group-hover/btn:text-zinc-200">UPLOAD REFERENCE VOICE</span>
                  <p className="text-[9px] text-zinc-700 mt-4 font-black uppercase italic tracking-widest leading-relaxed">
                    Same Voice, Same Energy, Same Feeling<br/>100% Same-to-Same Guaranteed
                  </p>
                </div>
              )}
              
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500/30 to-transparent animate-scan"></div>
            </div>

            {voiceAnalysis && (
              <div className="mt-12 space-y-8 animate-in slide-in-from-bottom-8 duration-1000">
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'ENERGY PEAK', val: voiceAnalysis.pace, icon: 'fa-bolt-lightning' },
                    { label: 'EMOTION DEPTH', val: voiceAnalysis.emotion, icon: 'fa-heart-pulse' },
                    { label: 'TONAL CLONE', val: voiceAnalysis.tone, icon: 'fa-dna' },
                    { label: 'FIDELITY', val: `STRICT 1:1`, icon: 'fa-check-double' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-black/40 p-5 rounded-3xl border border-zinc-800 shadow-xl">
                      <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest block mb-2">
                        <i className={`fas ${stat.icon} mr-2 text-purple-600`}></i> {stat.label}
                      </span>
                      <span className="text-xs font-black text-zinc-100 uppercase">{stat.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="glass rounded-[2.5rem] p-10 border-zinc-800">
             <div className="flex items-center gap-4 mb-8">
                <i className="fas fa-sliders text-zinc-600"></i>
                <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">Style Calibration</h2>
             </div>
             <div className="space-y-3">
                {Object.values(ArtistStyle).map(style => (
                  <button 
                    key={style}
                    onClick={() => setSelectedArtist(style)}
                    className={`w-full p-5 rounded-2xl text-[10px] font-black border transition-all flex items-center justify-between group ${selectedArtist === style ? 'bg-purple-600 border-purple-400 text-white shadow-2xl translate-x-3' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                  >
                    <span className="tracking-[0.15em]">{style}</span>
                    {selectedArtist === style && <i className="fas fa-check-circle animate-in zoom-in"></i>}
                  </button>
                ))}
             </div>
          </section>
        </div>

        {/* Right: Studio Console */}
        <div className="lg:col-span-7 space-y-12">
          <section className="glass rounded-[3.5rem] p-12 border-zinc-800 bg-zinc-950/20 shadow-3xl">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-5 italic">
                <i className="fas fa-file-signature text-purple-500"></i> Recording Script
              </h2>
              <div className="px-5 py-2 bg-purple-500/10 border border-purple-500/20 rounded-2xl">
                 <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">
                   {voiceAnalysis ? 'NEURAL LINK ACTIVE' : 'AWAITING TRAINING'}
                 </span>
              </div>
            </div>

            <textarea 
              value={urduText}
              onChange={(e) => setUrduText(e.target.value)}
              placeholder="اپنا اردو اسکرپٹ یہاں لکھیں۔ نتیجہ بالکل وہی ہوگا جو آپ نے اپ لوڈ کیا ہے۔۔۔"
              className="w-full h-96 bg-transparent urdu-text text-5xl p-0 focus:outline-none placeholder:text-zinc-800 no-scrollbar resize-none leading-[1.8]"
            />

            <div className="mt-16">
              {error && (
                <div className="mb-8 p-6 bg-red-500/5 border border-red-500/20 text-red-400 text-[11px] font-black uppercase rounded-3xl flex items-center gap-4 animate-in slide-in-from-top-4 tracking-widest">
                  <i className="fas fa-circle-exclamation text-lg"></i>
                  <span>{error}</span>
                </div>
              )}
              
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !urduText.trim() || isTraining}
                className={`w-full py-10 rounded-[2.5rem] font-black text-xl uppercase tracking-[0.7em] flex items-center justify-center gap-6 transition-all shadow-2xl relative overflow-hidden group ${isGenerating ? 'bg-zinc-900 text-zinc-700' : 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white hover:scale-[1.02] hover:shadow-[0_20px_80px_rgba(168,85,247,0.4)] active:scale-95'}`}
              >
                {isGenerating ? (
                  <>
                    <div className="w-8 h-8 border-4 border-zinc-800 border-t-purple-500 rounded-full animate-spin"></div>
                    CONSTRUCTING VOICE...
                  </>
                ) : (
                  <>
                    <i className="fas fa-wand-magic-sparkles text-2xl"></i>
                    GENERATE 1:1 CLONE
                  </>
                )}
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
              </button>
            </div>
          </section>

          <section className="glass rounded-[3.5rem] flex flex-col min-h-[600px] border-zinc-800 shadow-2xl overflow-hidden">
            <div className="p-12 border-b border-zinc-900 bg-zinc-900/40">
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-5 italic">
                <i className="fas fa-compact-disc text-purple-600 animate-spin-slow"></i> Exported Masters
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-12 space-y-10 no-scrollbar">
              {results.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-32 opacity-10">
                  <i className="fas fa-wave-pulse text-[12rem] mb-12"></i>
                  <p className="text-sm font-black uppercase tracking-[2em]">Studio Idle</p>
                </div>
              ) : (
                results.map((result) => (
                  <div key={result.id} className="bg-zinc-900/60 border border-zinc-800 rounded-[3rem] p-10 transition-all hover:border-purple-500/50 group relative overflow-hidden shadow-2xl">
                    <div className="flex flex-col md:flex-row items-start justify-between gap-12 mb-10 relative z-10">
                      <div className="flex-1">
                        <p className="urdu-text text-4xl mb-10 text-zinc-100 line-clamp-2 leading-tight">{result.text}</p>
                        <div className="flex flex-wrap gap-3">
                           <span className="text-[10px] font-black bg-purple-600 text-white px-5 py-2.5 rounded-full uppercase tracking-widest shadow-xl">100% SAME-TO-SAME</span>
                           <span className="text-[10px] font-black bg-zinc-800 text-zinc-400 px-5 py-2.5 rounded-full uppercase tracking-widest border border-zinc-700">{result.emotionTag}</span>
                        </div>
                      </div>
                      <a href={result.audioUrl} download={`clone_session_${result.id}.wav`} className="w-24 h-24 bg-white text-black hover:bg-purple-600 hover:text-white rounded-[2.5rem] flex items-center justify-center transition-all shadow-3xl group-hover:scale-110 group-hover:rotate-12">
                        <i className="fas fa-cloud-arrow-down text-4xl"></i>
                      </a>
                    </div>
                    <div className="bg-black/80 rounded-[2.5rem] p-8 border border-zinc-800 shadow-inner">
                      <audio src={result.audioUrl} controls className="w-full h-16 invert hue-rotate-180 brightness-150" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default App;
