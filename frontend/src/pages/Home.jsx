import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  ShieldCheck, 
  Cpu, 
  UploadCloud, 
  BarChart3, 
  Lock, 
  CheckCircle2, 
  GitCompare, 
  Zap, 
  Layers, 
  Activity, 
  Sliders 
} from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-16 py-8 sm:py-16">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <GitCompare className="w-4 h-4" />
          <span>DeepVision V2 • Comparative AI Image Detection Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Two Detection Models.<br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300 bg-clip-text text-transparent">
            One Definitive Comparison.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
          Explore how a <strong>Custom CNN trained from scratch</strong> compares against the 304M+ parameter <strong>UniversalFakeDetect (CLIP ViT-L/14)</strong> foundation baseline in detecting synthetic imagery.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/detector"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <span>Analyze Image (Dual Mode)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/models"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-slate-200 bg-slate-900/80 hover:bg-slate-800 hover:text-white border border-slate-700/80 transition-all duration-200"
          >
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>Architecture & Training</span>
          </Link>

          <Link
            to="/evaluation"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-slate-200 bg-slate-900/80 hover:bg-slate-800 hover:text-white border border-slate-700/80 transition-all duration-200"
          >
            <BarChart3 className="w-4 h-4 text-violet-400" />
            <span>View Benchmark</span>
          </Link>
        </div>

        {/* Trust / Transparency Row */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 border-t border-slate-800/60 max-w-2xl mx-auto">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> Custom CNN From Scratch
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" /> UnivFD Pretrained Baseline
          </span>
          <span className="text-slate-700">•</span>
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Zero Fabricated Scores
          </span>
        </div>
      </section>

      {/* Two Models. One Image. Feature Comparison Cards */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/60 text-slate-300 text-xs font-semibold mb-2">
            <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
            <span>Architectural Head-to-Head</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Two Radically Different Approaches
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-xl mx-auto">
            Comparing end-to-end task-specific training against foundation-scale transfer learning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Model A: Custom CNN */}
          <div className="rounded-2xl p-6 bg-slate-900/70 border border-indigo-500/30 shadow-xl flex flex-col justify-between hover:border-indigo-500/50 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Model A • Built For This Project
                </span>
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> 10.2 ms Latency
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">Custom CNN</h3>
                <p className="text-xs text-indigo-300 font-mono mt-0.5">
                  Trained From Scratch • No Pretrained Weights
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                A custom 4-block convolutional network designed specifically for 224×224 images. Trained end-to-end with AdamW on 1,600 balanced images without transfer learning.
              </p>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Parameter Count:</span>
                  <span className="font-mono text-white font-semibold">389,153 params</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Feature Extraction:</span>
                  <span className="font-mono text-slate-300">4 Conv Blocks (32→256)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Benchmark Accuracy:</span>
                  <span className="font-mono text-indigo-300 font-bold">50.0% (10/20)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Key Strength:</span>
                  <span className="text-emerald-400 font-semibold">Ultra-fast edge inference</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Interactive Visualizer:</span>
              <Link
                to="/models"
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
              >
                <span>View Signal Flow</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Model B: UniversalFakeDetect */}
          <div className="rounded-2xl p-6 bg-slate-900/70 border border-violet-500/30 shadow-xl flex flex-col justify-between hover:border-violet-500/50 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  Model B • Pretrained Baseline
                </span>
                <span className="text-xs font-mono text-violet-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> 100.8 ms Latency
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">UniversalFakeDetect</h3>
                <p className="text-xs text-violet-300 font-mono mt-0.5">
                  CLIP ViT-L/14 Backbone • CVPR 2023
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                State-of-the-art universal detector by Ojha et al. Operates on frozen OpenAI CLIP vision representations, extracting subtle generative frequency artifacts across architectures.
              </p>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Parameter Count:</span>
                  <span className="font-mono text-white font-semibold">304,000,000+ params</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Feature Extraction:</span>
                  <span className="font-mono text-slate-300">24 Vision Transformer Layers</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Benchmark Accuracy:</span>
                  <span className="font-mono text-violet-300 font-bold">100.0% (20/20)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Key Strength:</span>
                  <span className="text-violet-300 font-semibold">Universal generalization</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Interactive Visualizer:</span>
              <Link
                to="/models"
                className="text-xs font-bold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1"
              >
                <span>View ViT Patches</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Overview */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-xs uppercase tracking-wider font-bold text-indigo-400">
            Workflow Overview
          </h2>
          <p className="text-xl sm:text-2xl font-bold text-slate-100 mt-1">
            Three steps from image to comparative evidence
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-start space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-slate-100">Upload Image</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload any JPG, PNG, or WEBP image. The image is preprocessed in parallel for both architectures.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-start space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-slate-100">Simultaneous Inference</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Custom CNN and UniversalFakeDetect process the image on GPU/CPU to extract features independently.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-start space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-slate-100">Compare & Inspect</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Compare model scores, agreement status, latency differences, and inspect intermediate feature activations.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
