
import React, { useState, useEffect } from 'react';
import { PasswordOptions, PasswordResult, Theme, SavedEntry } from './types';
import { generateMnemonicPassword, generateRandomSentence } from './services/geminiService';
import PasswordDisplay from './components/PasswordDisplay';
import VaultPanel from './components/VaultPanel';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [sentence, setSentence] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PasswordResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [history, setHistory] = useState<SavedEntry[]>([]);
  const [saved, setSaved] = useState<SavedEntry[]>([]);
  
  const [options, setOptions] = useState<PasswordOptions>({
    includeText: true,
    includeNumbers: true,
    includeSymbols: true,
    uppercase: true,
    maxLength: 16
  });

  // Persistance Layer
  useEffect(() => {
    const savedHistory = localStorage.getItem('sentenpass_history');
    const savedVault = localStorage.getItem('sentenpass_vault');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedVault) setSaved(JSON.parse(savedVault));
    
    const preferredTheme = localStorage.getItem('sentenpass_theme') as Theme;
    if (preferredTheme) setTheme(preferredTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem('sentenpass_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('sentenpass_vault', JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('sentenpass_theme', theme);
  }, [theme]);

  const handleGenerate = async () => {
    if (!sentence.trim()) {
      setError("Input a transmission (sentence) first.");
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const res = await generateMnemonicPassword(sentence, options);
      setResult(res);
      
      // Add to history
      const newEntry: SavedEntry = {
        ...res,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now()
      };
      setHistory(prev => [newEntry, ...prev].slice(0, 20)); // Keep last 20
    } catch (err: any) {
      setError(err.message || "Interruption in signal.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (entry: PasswordResult) => {
    const newSavedEntry: SavedEntry = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    if (!saved.find(s => s.password === entry.password)) {
      setSaved(prev => [newSavedEntry, ...prev]);
    }
  };

  const handleDeleteHistory = (id: string) => setHistory(prev => prev.filter(h => h.id !== id));
  const handleDeleteSaved = (id: string) => setSaved(prev => prev.filter(s => s.id !== id));

  const handleRandomize = async () => {
    setLoading(true);
    try {
      const s = await generateRandomSentence();
      setSentence(s);
    } catch (err) {
      setSentence("Cybernetic systems are active in the night.");
    } finally {
      setLoading(false);
    }
  };

  const toggleOption = (key: keyof PasswordOptions) => {
    if (typeof options[key] === 'boolean') {
      setOptions(prev => ({ ...prev, [key]: !prev[key] }));
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-500 flex flex-col items-center px-4 py-12 selection:bg-cyber-accent/30">
      {/* Navbar / Header */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-12">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-cyber-accent rounded-lg flex items-center justify-center neon-glow">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-800 dark:text-white uppercase">
            Senten<span className="text-cyber-accent">Pass</span>
          </h1>
        </div>
        
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-3 rounded-full glass hover:scale-110 transition-transform text-slate-600 dark:text-slate-300"
        >
          {theme === 'dark' ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>

      {/* Main Layout Grid */}
      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-start">
        
        {/* Left Column: Generator */}
        <div className="lg:col-span-7 space-y-8">
          <div className="text-center lg:text-left">
              <h2 className="text-4xl md:text-5xl font-black mb-4 dark:text-white leading-tight">
                  MEMORABLE <span className="text-cyber-accent neon-text">SHIELDS</span>
              </h2>
              <p className="text-cyber-muted max-w-md">
                  Transform any sentence into a military-grade password using neural-mnemonic derivation.
              </p>
          </div>

          <div className="glass p-6 md:p-10 rounded-[2rem] border border-white/5 shadow-2xl space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs uppercase font-bold tracking-widest text-cyber-accent">Neural Input</label>
                <button 
                  onClick={handleRandomize}
                  disabled={loading}
                  className="text-xs text-cyber-muted hover:text-cyber-accent transition-colors flex items-center gap-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Random Sentence
                </button>
              </div>
              <textarea 
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder="Ex: My dog is faster than light..."
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl p-4 min-h-[100px] text-lg outline-none focus:ring-2 focus:ring-cyber-accent/50 transition-all dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { id: 'includeText', label: 'Letters', icon: 'A' },
                { id: 'includeNumbers', label: 'Numbers', icon: '1' },
                { id: 'includeSymbols', label: 'Symbols', icon: '#' },
                { id: 'uppercase', label: 'Caps', icon: 'U' }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => toggleOption(opt.id as keyof PasswordOptions)}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                    options[opt.id as keyof PasswordOptions] 
                      ? 'border-cyber-accent bg-cyber-accent/10 text-cyber-accent' 
                      : 'border-slate-200 dark:border-white/5 text-cyber-muted opacity-60'
                  }`}
                >
                  <span className="text-xl font-black">{opt.icon}</span>
                  <span className="text-[10px] uppercase font-bold tracking-tighter">{opt.label}</span>
                </button>
              ))}
            </div>

            <div className="px-1">
               <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-cyber-muted">Length Profile: {options.maxLength}</label>
               </div>
               <input 
                type="range" 
                min="8" 
                max="64" 
                value={options.maxLength}
                onChange={(e) => setOptions(prev => ({ ...prev, maxLength: parseInt(e.target.value) }))}
                className="w-full accent-cyber-accent h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
               />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyber-accent to-cyber-secondary p-5 rounded-2xl text-white font-bold tracking-widest uppercase hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg neon-glow"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : "Initialize Key Generation"}
            </button>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm text-center">
                {error}
              </div>
            )}
          </div>

          {/* Current Result */}
          <PasswordDisplay 
            result={result} 
            loading={loading} 
            onSave={handleSave} 
            isSaved={saved.some(s => s.password === result?.password)}
          />
        </div>

        {/* Right Column: Vault & History */}
        <div className="lg:col-span-5 space-y-8">
           <div className="lg:sticky lg:top-8">
             <div className="mb-4 px-2">
                <h3 className="text-sm font-black uppercase tracking-widest text-cyber-accent">Secured Data</h3>
             </div>
             <VaultPanel 
                history={history} 
                saved={saved} 
                onDeleteHistory={handleDeleteHistory}
                onDeleteSaved={handleDeleteSaved}
                onSaveFromHistory={handleSave}
             />
           </div>
        </div>
      </main>

      {/* Background Elements */}
      <div className="fixed -z-10 top-0 left-0 w-full h-full pointer-events-none opacity-20 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyber-accent rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-cyber-secondary rounded-full blur-[100px]" />
      </div>

      <footer className="mt-12 py-8 text-cyber-muted text-xs uppercase tracking-[0.2em] font-medium flex flex-col items-center gap-2">
        <div className="w-12 h-1 bg-cyber-accent/30 rounded-full mb-4 animate-pulse-slow"></div>
        <p>© 2024 SentenPass Neural Engine</p>
      </footer>
    </div>
  );
};

export default App;
