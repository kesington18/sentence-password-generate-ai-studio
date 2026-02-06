
import React, { useState } from 'react';
import { PasswordResult } from '../types';

interface Props {
  result: PasswordResult | null;
  loading: boolean;
  onSave?: (result: PasswordResult) => void;
  isSaved?: boolean;
}

const PasswordDisplay: React.FC<Props> = ({ result, loading, onSave, isSaved }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="w-full glass rounded-2xl p-8 mb-6 animate-pulse border-cyber-accent/30 border-2">
        <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
        <div className="h-12 bg-slate-300 dark:bg-slate-700 rounded w-full mb-6"></div>
        <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-3/4"></div>
      </div>
    );
  }

  if (!result) return null;

  const strengthColors = {
    weak: 'bg-red-500',
    medium: 'bg-yellow-500',
    strong: 'bg-emerald-500',
    legendary: 'bg-violet-500 neon-glow'
  };

  return (
    <div className="w-full glass rounded-2xl p-6 md:p-8 mb-6 border-cyber-accent/20 border-2 relative overflow-hidden group transition-all">
      <div className="absolute top-0 right-0 p-3 flex gap-2">
        {onSave && (
          <button
            onClick={() => onSave(result)}
            disabled={isSaved}
            className={`p-1.5 rounded-lg border transition-all ${
              isSaved 
                ? 'border-yellow-500/50 text-yellow-500 bg-yellow-500/10' 
                : 'border-white/10 text-slate-400 hover:text-yellow-500 hover:border-yellow-500/50'
            }`}
            title={isSaved ? "Saved to Vault" : "Save to Vault"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </button>
        )}
        <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded ${strengthColors[result.strength]} text-white`}>
          {result.strength} ENTROPY
        </span>
      </div>

      <div className="mb-4">
        <p className="text-xs text-cyber-muted uppercase tracking-tighter mb-1">Mnemonic Device</p>
        <div className="flex items-center gap-2">
          <p className="text-sm italic text-slate-600 dark:text-slate-400">"{result.mnemonic}"</p>
          <button 
            onClick={() => copyToClipboard(result.mnemonic)}
            className="text-xs text-cyber-accent hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Copy Text
          </button>
        </div>
      </div>

      <div className="relative group/input">
        <div className="absolute inset-y-0 right-0 flex items-center pr-2">
          <button
            onClick={() => copyToClipboard(result.password)}
            className="p-2 hover:bg-white/10 rounded-lg transition-all text-cyber-accent hover:scale-110 active:scale-95"
            title="Copy to clipboard"
          >
            {copied ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            )}
          </button>
        </div>
        <div className="bg-slate-200/50 dark:bg-black/40 p-4 rounded-xl border border-white/10 overflow-x-auto whitespace-nowrap">
          <code className="text-2xl md:text-3xl font-mono text-cyber-accent dark:text-violet-400 font-bold tracking-widest">
            {result.password}
          </code>
        </div>
      </div>

      {result.audit && (
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { label: 'Entropy', val: result.audit.entropy, color: 'bg-blue-500' },
            { label: 'Variance', val: result.audit.unpredictability, color: 'bg-purple-500' },
            { label: 'Patterns', val: result.audit.patternResistance, color: 'bg-emerald-500' }
          ].map((item) => (
            <div key={item.label} className="bg-black/10 dark:bg-white/5 p-2 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] uppercase font-bold text-cyber-muted tracking-widest">{item.label}</span>
                <span className="text-[9px] font-mono text-white/50">{item.val}%</span>
              </div>
              <div className="h-1 w-full bg-black/20 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${item.color} transition-all duration-1000`} 
                  style={{ width: `${item.val}%` }} 
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/5">
        <p className="text-[11px] text-slate-500 dark:text-slate-500 leading-relaxed">
          <span className="text-cyber-accent font-black uppercase tracking-widest mr-2 text-[9px]">Neural Audit:</span>
          {result.explanation}
        </p>
      </div>
    </div>
  );
};

export default PasswordDisplay;
