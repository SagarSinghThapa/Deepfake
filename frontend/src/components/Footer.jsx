import React from 'react';
import { ShieldCheck, ExternalLink, Info } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#0B0F19] text-slate-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">
                DeepVision Platform
              </p>
              <p className="text-xs text-slate-500">
                Pretrained UniversalFakeDetect (UnivFD) with CLIP ViT-L/14
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Educational & Research Purpose Only
            </span>
            <span className="text-slate-600">•</span>
            <span>Does not generate synthetic media</span>
            <span className="text-slate-600">•</span>
            <span>No fabricated metrics</span>
          </div>

          <div className="text-xs text-slate-500 text-center md:text-right">
            <p>University Research Viva Prototype</p>
            <p className="mt-0.5 text-slate-600">CVPR 2023 Architecture Baseline</p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-900 text-center text-xs text-slate-600">
          <p>
            Detection predictions provide empirical model-based evidence and do not constitute legal or forensic proof of authenticity.
          </p>
        </div>
      </div>
    </footer>
  );
}
