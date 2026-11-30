import React from 'react';
import { Loader2, Sparkles, Cpu } from 'lucide-react';

export default function LoadingState({ title = 'Analyzing image...', subtitle = 'Extracting CLIP ViT-L/14 visual representations' }) {
  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shadow-lg shadow-indigo-500/10">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
          <Cpu className="w-3.5 h-3.5 text-indigo-300" />
        </div>
      </div>

      <div className="space-y-1">
        <h4 className="text-lg font-semibold text-slate-100">{title}</h4>
        <p className="text-xs text-slate-400 max-w-sm">{subtitle}</p>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 text-[11px] text-slate-400 border border-slate-700/50">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
        <span>Pretrained UniversalFakeDetect Head Active</span>
      </div>
    </div>
  );
}
