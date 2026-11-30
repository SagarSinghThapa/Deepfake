import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Cpu, UploadCloud, BarChart3, Lock, CheckCircle2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-16 py-8 sm:py-16">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Pretrained Open-Source Baseline • CVPR 2023</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Detect AI-Generated Images
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
          Analyze images using a pretrained synthetic-image detection model and inspect its experimental performance across authentic and generated test sets.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/detector"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <span>Analyze an Image</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/evaluation"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-slate-200 bg-slate-900/80 hover:bg-slate-800 hover:text-white border border-slate-700/80 transition-all duration-200"
          >
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            <span>View Evaluation</span>
          </Link>
        </div>

        {/* Trust / Transparency Row */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 border-t border-slate-800/60 max-w-xl mx-auto">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Pretrained Model
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Local Analysis
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-violet-400" /> Research & Education
          </span>
        </div>
      </section>

      {/* How It Works - 3-step overview */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-xs uppercase tracking-wider font-bold text-indigo-400">
            Workflow Overview
          </h2>
          <p className="text-xl sm:text-2xl font-bold text-slate-100 mt-1">
            Three steps from image to evidence
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-start space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-slate-100">Upload Image</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload any JPG, PNG, or WEBP photograph. Server validates format and dimensions up to 10 MB.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-start space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-slate-100">CLIP Feature Extraction</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Vision-Language ViT-L/14 backbone generates high-dimensional representations processed by the linear head.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-start space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-slate-100">Review Model Score</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inspect the empirical score, label (Likely Real / Likely AI-generated), and technical metadata.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
