
import React, { useState } from 'react';
import { SavedEntry } from '../types';

interface Props {
  history: SavedEntry[];
  saved: SavedEntry[];
  onDeleteHistory: (id: string) => void;
  onDeleteSaved: (id: string) => void;
  onSaveFromHistory: (entry: SavedEntry) => void;
}

const VaultPanel: React.FC<Props> = ({ history, saved, onDeleteHistory, onDeleteSaved, onSaveFromHistory }) => {
  const [activeTab, setActiveTab] = useState<'history' | 'saved'>('history');
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);

  const items = activeTab === 'history' ? history : saved;

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(saved, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `SentenPass_Vault_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="w-full glass rounded-[2rem] border border-white/5 overflow-hidden shadow-2xl transition-all">
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
         <div className="flex gap-2">
            <button
                onClick={() => setActiveTab('history')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTab === 'history' ? 'bg-cyber-accent text-white' : 'text-cyber-muted hover:text-slate-300 bg-white/5'
                }`}
                >
                History
            </button>
            <button
                onClick={() => setActiveTab('saved')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTab === 'saved' ? 'bg-yellow-500 text-black' : 'text-cyber-muted hover:text-slate-300 bg-white/5'
                }`}
                >
                Vault
            </button>
         </div>

         <div className="flex gap-2">
            <button 
                onClick={handleExport}
                className="p-2 glass-compact rounded-lg text-cyber-muted hover:text-cyber-accent transition-colors"
                title="Export Vault (JSON)"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
            </button>
            <button 
                onClick={() => setIsPrivacyMode(!isPrivacyMode)}
                className={`p-2 glass-compact rounded-lg transition-colors ${isPrivacyMode ? 'text-cyber-accent' : 'text-cyber-muted'}`}
                title={isPrivacyMode ? "Disable Cloak" : "Enable Cloak (Privacy Mode)"}
            >
                {isPrivacyMode ? (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                   </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                )}
            </button>
         </div>
      </div>

      <div className="p-4 max-h-[500px] overflow-y-auto space-y-3 custom-scrollbar">
        {items.length === 0 ? (
          <div className="py-12 text-center text-cyber-muted opacity-50 italic text-sm">
            {activeTab === 'history' ? "History is blank." : "Vault is empty."}
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="group glass-compact p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <code className={`text-cyber-accent font-bold font-mono truncate text-sm transition-all duration-300 ${isPrivacyMode ? 'blur-sm select-none group-hover:blur-none' : ''}`}>
                    {item.password}
                  </code>
                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                    item.strength === 'legendary' ? 'bg-violet-500' : 
                    item.strength === 'strong' ? 'bg-emerald-500' :
                    item.strength === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                  } text-white`}>
                    {item.strength}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 truncate italic">"{item.mnemonic}"</p>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => copy(item.password)}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-cyber-muted hover:text-cyber-accent transition-colors"
                  title="Copy"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                </button>
                {activeTab === 'history' && (
                  <button
                    onClick={() => onSaveFromHistory(item)}
                    className="p-1.5 hover:bg-white/10 rounded-lg text-cyber-muted hover:text-yellow-500 transition-colors"
                    title="Save to Vault"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </button>
                )}
                <button
                  onClick={() => activeTab === 'history' ? onDeleteHistory(item.id) : onDeleteSaved(item.id)}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-cyber-muted hover:text-red-500 transition-colors"
                  title="Delete"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VaultPanel;
