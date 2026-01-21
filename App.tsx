
import React, { useState, useRef, useEffect } from 'react';
import { AppStatus, HeroData, SuggestedName, ModalType, ChatMessage } from './types';
import { generateHeroNames, generateHeroImage, editHeroImage, generateRandomConcept, getSupportResponse } from './services/geminiService';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [description, setDescription] = useState('');
  const [heroName, setHeroName] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [suggestions, setSuggestions] = useState<SuggestedName[]>([]);
  const [hero, setHero] = useState<HeroData | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  
  // Support Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleGenerateNames = async () => {
    if (!description.trim()) return;
    setStatus(AppStatus.GENERATING_NAMES);
    setError(null);
    try {
      const names = await generateHeroNames(description);
      setSuggestions(names);
    } catch (err) {
      setError("Failed to generate names. Try again.");
    } finally {
      setStatus(AppStatus.IDLE);
    }
  };

  const handleAssembleHero = async () => {
    if (!heroName.trim() || !description.trim()) return;
    setStatus(AppStatus.GENERATING_HERO);
    setError(null);
    try {
      const imageUrl = await generateHeroImage(heroName, description);
      if (imageUrl) {
        setHero({ name: heroName, description, imageUrl });
      } else {
        setError("Failed to generate hero image.");
      }
    } catch (err) {
      setError("An error occurred during hero assembly.");
    } finally {
      setStatus(AppStatus.IDLE);
    }
  };

  const handleSurpriseMe = async () => {
    setStatus(AppStatus.SURPRISING);
    setError(null);
    try {
      const concept = await generateRandomConcept();
      setDescription(concept.description);
      setHeroName(concept.name);
      const imageUrl = await generateHeroImage(concept.name, concept.description);
      if (imageUrl) {
        setHero({ name: concept.name, description: concept.description, imageUrl });
      }
    } catch (err) {
      setError("Surprise failed! The multiversal energy fluctuated.");
    } finally {
      setStatus(AppStatus.IDLE);
    }
  };

  const handleEditHero = async () => {
    if (!hero?.imageUrl || !editPrompt.trim()) return;
    setStatus(AppStatus.EDITING_HERO);
    setError(null);
    try {
      const updatedImageUrl = await editHeroImage(hero.imageUrl, editPrompt);
      if (updatedImageUrl) {
        setHero(prev => prev ? { ...prev, imageUrl: updatedImageUrl } : null);
        setEditPrompt('');
      } else {
        setError("Failed to edit image.");
      }
    } catch (err) {
      setError("An error occurred during editing.");
    } finally {
      setStatus(AppStatus.IDLE);
    }
  };

  const handleSendSupportMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = { role: 'user', text: chatInput };
    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    setChatInput('');
    setStatus(AppStatus.SUPPORT_THINKING);
    try {
      const aiResponse = await getSupportResponse(newHistory);
      setChatHistory([...newHistory, { role: 'model', text: aiResponse }]);
    } catch (err) {
      setChatHistory([...newHistory, { role: 'model', text: "Systems offline. Feedback logged locally." }]);
    } finally {
      setStatus(AppStatus.IDLE);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 animate-in fade-in duration-700">
      <header className="text-center mb-12 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/10 blur-[100px] -z-10 rounded-full"></div>
        <h1 className="font-hero text-5xl md:text-7xl font-black mb-4 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-white to-purple-400 drop-shadow-sm">
          HEROFORGE AI
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto font-light">
          Sculpt cinematic icons from thin air. Every hero, every detail, powered by cutting-edge neural imagery.
        </p>
        <div className="mt-6 flex justify-center">
           <Button 
            variant="ghost" 
            className="text-xs uppercase tracking-[0.2em] border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/5"
            onClick={handleSurpriseMe}
            isLoading={status === AppStatus.SURPRISING}
            icon={<i className="fa-solid fa-gift"></i>}
          >
            Surprise Me
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        {/* Input Panel */}
        <section className="space-y-6">
          <div className="card-glass p-8 rounded-[2rem] shadow-2xl border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <i className="fa-solid fa-wand-sparkles text-6xl"></i>
            </div>
            <h2 className="font-hero text-xl mb-6 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">1</span>
              <span className="text-indigo-300 tracking-tight">The Vision</span>
            </h2>
            <textarea
              className="w-full bg-black/40 border border-slate-700/50 rounded-2xl p-5 text-slate-100 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 focus:outline-none transition-all resize-none h-40 shadow-inner"
              placeholder="Describe the atmosphere, powers, and setting... (e.g., Rising from magma, armor made of obsidian, glowing runes, dark city backdrop)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="mt-4">
              <Button 
                onClick={handleGenerateNames} 
                isLoading={status === AppStatus.GENERATING_NAMES}
                variant="secondary"
                className="w-full sm:w-auto"
                icon={<i className="fa-solid fa-brain"></i>}
              >
                Ideate Hero Names
              </Button>
            </div>
          </div>

          {/* Name Generator Component */}
          {suggestions.length > 0 && (
            <div className="card-glass p-8 rounded-[2rem] shadow-2xl border-indigo-500/10 animate-in slide-in-from-bottom-4 duration-500">
              <h2 className="font-hero text-xl mb-6 text-purple-300 flex items-center gap-2">
                <i className="fa-solid fa-tag text-sm"></i>
                Encoded Suggestions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setHeroName(item.name)}
                    className={`text-left p-4 rounded-2xl border transition-all duration-300 group relative overflow-hidden ${
                      heroName === item.name 
                        ? 'border-indigo-500 bg-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.2)]' 
                        : 'border-slate-800 hover:border-slate-600 bg-slate-900/40 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className={`font-bold uppercase tracking-tighter text-lg ${heroName === item.name ? 'text-white' : 'text-slate-300'}`}>
                      {item.name}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest leading-relaxed">
                      {item.reason}
                    </div>
                    {heroName === item.name && (
                      <div className="absolute top-2 right-2 text-indigo-400">
                        <i className="fa-solid fa-circle-check"></i>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card-glass p-8 rounded-[2rem] shadow-2xl border-white/5 relative overflow-hidden">
            <h2 className="font-hero text-xl mb-6 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">2</span>
              <span className="text-indigo-300 tracking-tight">Identity Confirmation</span>
            </h2>
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  className="w-full bg-black/40 border border-slate-700/50 rounded-2xl p-5 text-slate-100 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 focus:outline-none transition-all pl-12"
                  placeholder="Final Hero Name"
                  value={heroName}
                  onChange={(e) => setHeroName(e.target.value)}
                />
                <i className="fa-solid fa-user-shield absolute left-5 top-1/2 -translate-y-1/2 text-slate-600"></i>
              </div>
              <Button 
                className="w-full py-5 rounded-2xl text-lg font-hero tracking-widest shadow-[0_0_40px_rgba(79,70,229,0.3)] hover:shadow-indigo-500/50"
                onClick={handleAssembleHero}
                isLoading={status === AppStatus.GENERATING_HERO}
                icon={<i className="fa-solid fa-bolt-lightning"></i>}
                disabled={!heroName || !description}
              >
                ASSEMBLE CHAMPION
              </Button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-5 rounded-2xl text-red-400 text-sm flex items-center gap-4 animate-bounce">
              <i className="fa-solid fa-triangle-exclamation text-xl"></i>
              <div>
                <p className="font-bold">Encryption Error</p>
                <p className="opacity-80">{error}</p>
              </div>
            </div>
          )}
        </section>

        {/* Display Panel */}
        <section className="sticky top-8 lg:h-[calc(100vh-4rem)]">
          <div className="card-glass p-4 rounded-[2.5rem] overflow-hidden min-h-[500px] h-full flex flex-col relative border-white/10 shadow-3xl">
            {hero?.imageUrl ? (
              <div className="flex flex-col h-full space-y-6">
                <div className="relative group flex-1 rounded-3xl overflow-hidden bg-black/50">
                  <img 
                    src={hero.imageUrl} 
                    alt={hero.name} 
                    className="w-full h-full object-contain md:object-cover shadow-2xl transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
                  <div className="absolute inset-x-0 bottom-0 p-8">
                    <div className="inline-block px-3 py-1 bg-indigo-600 rounded-full text-[10px] uppercase font-bold tracking-widest mb-3">Active Identity</div>
                    <h3 className="font-hero text-4xl md:text-5xl font-black text-white italic tracking-tighter uppercase drop-shadow-2xl">
                      {hero.name}
                    </h3>
                  </div>
                </div>

                {/* Edit Controls */}
                <div className="bg-slate-900/60 p-6 rounded-3xl border border-white/5 backdrop-blur-xl">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                    Quantum Image Adjuster
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="flex-1 bg-black/40 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder="e.g., Change suit color to gold, add lightning sparks..."
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                    />
                    <Button 
                      variant="primary" 
                      className="px-6 rounded-xl"
                      onClick={handleEditHero}
                      isLoading={status === AppStatus.EDITING_HERO}
                      disabled={!editPrompt}
                    >
                      Process
                    </Button>
                  </div>
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {['Night variant', 'Comic book art', 'Add glowing eyes', 'Cinematic rain', 'Battle worn'].map((hint) => (
                      <button 
                        key={hint}
                        onClick={() => setEditPrompt(hint)}
                        className="text-[10px] whitespace-nowrap bg-slate-800/50 hover:bg-indigo-600/30 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white border border-slate-700 transition-all"
                      >
                        {hint}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-6">
                <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                  <i className="fa-solid fa-mask-hero text-4xl text-indigo-500/40"></i>
                </div>
                <div className="space-y-2">
                  <p className="font-hero text-2xl text-slate-500">Awaiting Signal</p>
                  <p className="text-slate-600 max-w-xs mx-auto text-sm leading-relaxed">
                    Once the HeroForge matrix is engaged, your visual manifestation will appear here.
                  </p>
                </div>
              </div>
            )}

            {/* Global Loading Overlays */}
            {(status === AppStatus.GENERATING_HERO || status === AppStatus.EDITING_HERO || status === AppStatus.SURPRISING) && (
              <div className="absolute inset-0 z-50 bg-[#050505]/95 backdrop-blur-xl flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-300">
                <div className="relative mb-10">
                   <div className="w-32 h-32 border-2 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                   <div className="absolute inset-0 flex items-center justify-center">
                    <i className="fa-solid fa-shield-halved text-4xl text-indigo-500 animate-pulse"></i>
                   </div>
                   <div className="absolute -top-4 -right-4 w-12 h-12 bg-indigo-600 rounded-full blur-xl opacity-40 animate-pulse"></div>
                </div>
                <h3 className="font-hero text-3xl mb-4 tracking-tighter italic">
                  {status === AppStatus.SURPRISING ? "RANDOMIZING MULTIVERSE..." : status === AppStatus.GENERATING_HERO ? "ENCODING BIOMETRICS..." : "SYNTHESIZING CHANGES..."}
                </h3>
                <div className="space-y-2">
                   <p className="text-slate-400 text-sm max-w-sm mx-auto uppercase tracking-widest font-bold">
                    Applying Name to Chest Emblem...
                  </p>
                  <p className="text-slate-600 text-xs italic">
                    Gemini Vision is rendering hyper-accurate textures and lighting.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <footer className="mt-32 border-t border-slate-900 pt-12 flex flex-col md:flex-row justify-between items-center gap-8 text-slate-600 text-sm">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-shield-halved text-white text-lg"></i>
          </div>
          <div>
            <span className="font-hero font-bold tracking-tight text-white block">HEROFORGE <span className="text-indigo-600 italic">AI</span></span>
            <span className="text-[10px] uppercase tracking-widest text-slate-700">Experimental Forge v2.5</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          <button onClick={() => setActiveModal('privacy')} className="hover:text-indigo-400 transition-colors uppercase tracking-[0.2em] text-[11px] font-bold">Privacy</button>
          <button onClick={() => setActiveModal('terms')} className="hover:text-indigo-400 transition-colors uppercase tracking-[0.2em] text-[11px] font-bold">Terms</button>
          <button onClick={() => setActiveModal('support')} className="hover:text-indigo-400 transition-colors uppercase tracking-[0.2em] text-[11px] font-bold text-indigo-400 border-b border-indigo-400/30 pb-0.5">Support & Feedback</button>
        </div>
        <p className="text-[10px] uppercase tracking-widest opacity-40">&copy; 2024 HeroForge Nexus. No rights reserved.</p>
      </footer>

      {/* MODAL SYSTEM */}
      {activeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setActiveModal(null)}></div>
          <div className="card-glass w-full max-w-2xl max-h-[80vh] rounded-[2.5rem] relative overflow-hidden flex flex-col shadow-[0_0_100px_rgba(79,70,229,0.2)] border-white/10">
            <header className="p-8 border-b border-white/5 flex justify-between items-center">
              <h2 className="font-hero text-2xl text-indigo-300 uppercase italic tracking-tighter">
                {activeModal === 'privacy' && "Privacy Protocols"}
                {activeModal === 'terms' && "Terms of Use"}
                {activeModal === 'support' && "heroforgeSupport Unit"}
              </h2>
              <button onClick={() => setActiveModal(null)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-8 space-y-6 text-slate-300">
              {activeModal === 'privacy' && (
                <>
                  <p className="text-lg text-white font-semibold">How the Forge Mechanics Work</p>
                  <p>HeroForge AI utilizes a dual-model synthesis approach:</p>
                  <ul className="space-y-4 list-disc pl-5 opacity-80">
                    <li><strong>Concept Core (Gemini 3 Flash):</strong> Analyzes your text descriptions to generate thematic superhero names and structured data.</li>
                    <li><strong>Visual Matrix (Gemini 2.5 Flash Image):</strong> Takes the finalized name and description to render a high-fidelity image. We specifically inject instructions to render your chosen name as a logo on the hero's chest plate or suit.</li>
                    <li><strong>Data Security:</strong> Your descriptions and generated images are ephemeral and processed in real-time. We do not store your heroic manifestations beyond your current session.</li>
                  </ul>
                </>
              )}
              {activeModal === 'terms' && (
                <>
                   <p className="text-lg text-white font-semibold">HeroForge Usage Guidelines</p>
                   <div className="space-y-4 opacity-80">
                     <p>1. <strong>Alignment:</strong> The forge must not be used to create villainous, harmful, or prohibited content. We maintain a "Hero-Only" policy.</p>
                     <p>2. <strong>Intellectual Property:</strong> While we provide the forge, the legal status of AI-generated art is evolving. You are free to use these for personal inspiration.</p>
                     <p>3. <strong>Service Reliability:</strong> Multiversal energy is unstable. We cannot guarantee 100% uptime or that names will always be perfectly legible on suits.</p>
                   </div>
                </>
              )}
              {activeModal === 'support' && (
                <div className="flex flex-col h-[50vh]">
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
                    {chatHistory.length === 0 && (
                      <div className="text-center py-8 opacity-40">
                        <i className="fa-solid fa-robot text-4xl mb-4 block"></i>
                        <p>I am heroforgeSupport. Send me your feedback or ask about the app mechanics!</p>
                      </div>
                    )}
                    {chatHistory.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl ${
                          msg.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-none' 
                            : 'bg-white/10 text-slate-100 rounded-tl-none border border-white/5'
                        }`}>
                          <p className="text-sm">{msg.text}</p>
                        </div>
                      </div>
                    ))}
                    {status === AppStatus.SUPPORT_THINKING && (
                      <div className="flex justify-start">
                        <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5 flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce"></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce [animation-delay:0.2s]"></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <div className="flex gap-2 p-2 bg-black/40 rounded-2xl border border-white/5">
                    <input
                      type="text"
                      className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4"
                      placeholder="Type feedback or questions..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendSupportMessage()}
                    />
                    <button 
                      onClick={handleSendSupportMessage}
                      disabled={!chatInput.trim() || status === AppStatus.SUPPORT_THINKING}
                      className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center hover:bg-indigo-500 transition-colors disabled:opacity-50"
                    >
                      <i className="fa-solid fa-paper-plane text-xs"></i>
                    </button>
                  </div>
                </div>
              )}
            </div>
            {activeModal !== 'support' && (
              <footer className="p-8 border-t border-white/5 bg-white/5">
                <Button variant="ghost" className="w-full" onClick={() => setActiveModal(null)}>Dismiss</Button>
              </footer>
            )}
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
