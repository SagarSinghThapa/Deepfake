import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  ArrowDown, 
  Cpu, 
  AlertTriangle, 
  ShieldCheck, 
  Scale, 
  Info, 
  CheckCircle2, 
  GitCompare, 
  Zap, 
  Activity, 
  Database,
  Sliders
} from 'lucide-react';
import { getModelsInfo } from '../services/api';
import { Link } from 'react-router-dom';

export default function HowItWorks() {
  const [modelsData, setModelsData] = useState(null);

  useEffect(() => {
    getModelsInfo().then(setModelsData).catch(() => {});
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-16">
      {/* Title */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <GitCompare className="w-3.5 h-3.5" />
          <span>Scientific & Architectural Documentation</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          How DeepVision Works
        </h1>
        <p className="text-base text-slate-300 max-w-2xl mx-auto">
          Exploring synthetic image generation, task-specific CNN training from scratch, and universal foundational feature extraction.
        </p>
      </div>

      {/* Section 1: The Core Research Question */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/30 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <GitCompare className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            The Central Research Question
          </h2>
        </div>
        <blockquote className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-200 text-sm italic font-serif">
          "How does a compact convolutional neural network (CNN) trained strictly from scratch compare with a massive pretrained foundation model (CLIP ViT-L/14 + UniversalFakeDetect) when identifying AI-generated images across unseen categories?"
        </blockquote>
        <p className="text-xs text-slate-300 leading-relaxed">
          DeepVision V2 was engineered to provide an empirical, repeatable answer to this question. Rather than relying solely on black-box pretrained weights or purely training a tiny model in isolation, we deployed <strong>both architectures side-by-side</strong> on identical hardware and evaluated them on the exact same held-out benchmark.
        </p>
      </section>

      {/* Section 2: What are synthetic / deepfake images? */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Layers className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            What are Synthetic Images?
          </h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Deepfakes are synthetic or manipulated media generated using AI techniques such as GANs and diffusion-based methods. This project does not create deepfakes or impersonate real people. It focuses only on detection and evaluation of synthetic imagery.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200">Generative Adversarial Networks (GANs)</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Two neural networks (a Generator and Discriminator) compete during training, producing crisp images with characteristic spatial frequency artifacts (e.g. ProGAN, StyleGAN).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200">Denoising Diffusion Models</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Iteratively remove Gaussian noise conditioned on text prompts (e.g. Stable Diffusion, Midjourney, DALL-E) to synthesize novel visual compositions.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200">Autoencoders & Flow-Based Models</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Compress images into dense latent representations and reconstruct them with learned regularizers, often leaving micro-checkerboard or chromatic aberrations.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200">Image-to-Image Generation</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Translates existing images across stylistic domains, transforming sketches, daytime scenes, or semantic layouts into realistic outputs.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Two Architectures Compared */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Cpu className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            Two Detection Architectures in DeepVision V2
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Custom CNN V2 Detail */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300">
                EXPERIMENTAL MODEL • CUSTOM CNN V2
              </span>
              <span className="text-[11px] font-mono text-slate-400">2,796,161 params</span>
            </div>
            <h3 className="text-base font-bold text-white">Trained Strictly From Scratch</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Retained to demonstrate from-scratch model development and provide an experimental comparison. Custom CNN V2 was trained from scratch on a limited dataset (6,375 images) and showed limited generalization. Performance on the StyleGAN face benchmark may also be affected by distribution shift between training and final evaluation data.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div><strong>Training / Val Split:</strong> 6,375 train / 1,605 val (dataset_v2)</div>
              <div><strong>Optimizer &amp; Schedule:</strong> AdamW (lr=1e-3), Cosine schedule, bf16 autocast</div>
              <div><strong>Best Val Accuracy:</strong> 57.57% (Epoch 19, stopped under early-stop rule)</div>
              <div><strong>Pretrained Weights:</strong> NONE (Zero transfer learning)</div>
            </div>
          </div>

          {/* UniversalFakeDetect Detail */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-violet-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-violet-500/20 text-violet-300">
                PRIMARY DETECTOR • UNIVERSALFAKEDETECT
              </span>
              <span className="text-[11px] font-mono text-slate-400">CLIP ViT-L/14</span>
            </div>
            <h3 className="text-base font-bold text-white">Pretrained Transformer Visual Features</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Published pretrained detector by Ojha et al. (CVPR 2023). Extracts raw un-normalized 768-D visual representations from OpenAI&apos;s frozen CLIP ViT-L/14 Vision Transformer (24 layers, 224×224 CenterCrop + CLIP normalization) and classifies via a pretrained linear detection head.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div><strong>Feature Space:</strong> 768-D Transformer visual representation</div>
              <div><strong>Verified Face Benchmark:</strong> 60.0% (12/20) • 100% Precision (0 FP)</div>
              <div><strong>Role:</strong> Primary Pretrained Detector</div>
            </div>
          </div>
        </div>

        {/* Clean Model Comparison Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/70 text-slate-400 uppercase text-[11px]">
                <th className="py-3 px-4">Attribute</th>
                <th className="py-3 px-4 text-indigo-300">Custom CNN V2</th>
                <th className="py-3 px-4 text-violet-300">UniversalFakeDetect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              <tr>
                <td className="py-2.5 px-4 font-semibold text-slate-200">Architecture</td>
                <td className="py-2.5 px-4">High-Pass Stem + Residual CNN (2.8M params)</td>
                <td className="py-2.5 px-4">CLIP ViT-L/14 + Linear Head</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold text-slate-200">Training</td>
                <td className="py-2.5 px-4">From Scratch (6,375 train / 1,605 val)</td>
                <td className="py-2.5 px-4">Pretrained</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold text-slate-200">Feature Type</td>
                <td className="py-2.5 px-4">Local convolutional / high-frequency features</td>
                <td className="py-2.5 px-4">Transformer visual representation (768-D)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold text-slate-200">Role</td>
                <td className="py-2.5 px-4">Experimental Baseline</td>
                <td className="py-2.5 px-4">Primary Pretrained Detector</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-semibold text-slate-200">Validation / Benchmark</td>
                <td className="py-2.5 px-4 font-mono">57.57% val | 55.0% (11/20) face benchmark</td>
                <td className="py-2.5 px-4 font-mono">60.0% (12/20) | 100% Precision on face benchmark</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <p>
            <strong>Interactive Visualizer:</strong> You can see live animated step-by-step visualizations of both network architectures on the{' '}
            <Link to="/models" className="text-indigo-400 hover:underline font-semibold">
              Models & Architecture Page
            </Link>.
          </p>
        </div>
      </section>

      {/* Section 4: Dataset Integrity & Leakage Prevention */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Database className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            Dataset Provenance & Zero-Leakage Guarantee
          </h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          For scientific validity, our training, validation, and evaluation datasets were strictly separated with zero overlap:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-indigo-400 font-bold block text-sm">Training Set (dataset_v2)</span>
            <span className="text-slate-200 mt-1 block">6,375 Images</span>
            <span className="text-slate-400 text-[11px] block mt-0.5 font-sans">
              3,187 Real + 3,188 AI across 20 ProGAN categories.
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-indigo-400 font-bold block text-sm">Validation Set (dataset_v2)</span>
            <span className="text-slate-200 mt-1 block">1,605 Images</span>
            <span className="text-slate-400 text-[11px] block mt-0.5 font-sans">
              803 Real + 802 AI used for early stopping and checkpointing.
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
            <span className="text-emerald-400 font-bold block text-sm">Verified Face Benchmark</span>
            <span className="text-slate-200 mt-1 block">20 Images</span>
            <span className="text-slate-400 text-[11px] block mt-0.5 font-sans">
              10 labeled real faces + 10 labeled StyleGAN-generated synthetic faces from the official test split of RajuFace/140k-Real-and-Fake-Faces. StyleGAN-generated faces represent synthetic facial media and are not necessarily face-swap deepfakes.
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            <strong>Data Leakage Audit:</strong> Exact SHA-256 and perceptual dHash verification confirmed 0 overlapping images across training, validation, and the 20-image benchmark.
          </span>
        </div>
      </section>

      {/* Section 5: Limitations */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-amber-400">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            Known Limitations
          </h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Synthetic image detection is an evolving cat-and-mouse research problem. Detection accuracy can be significantly affected by:
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-400">
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">No Universal Detector:</strong> No detector works reliably on every generator; new or unseen generators can cause false negatives.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Compression &amp; Editing:</strong> Lossy JPEG recompression, filters, and editing can affect predictions.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Screenshots &amp; Resizing:</strong> Screenshots and rescaling alter pixel-level gradients and detector signals.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Model Score ≠ Proof:</strong> Model Score is statistical evidence, not definitive proof of authenticity.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">From-Scratch CNN Limits:</strong> Custom CNN V2 achieved limited validation performance (57.57%) on 6,375 images.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Small Benchmark Size:</strong> The 20-image benchmark is small and does not establish real-world detector accuracy.
          </li>
        </ul>

        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
          <strong>Important Notice:</strong> DeepVision predictions are probabilistic evidence generated by statistical models. They do not constitute absolute legal or forensic proof of image authenticity.
        </div>
      </section>

      {/* Section 6: Ethics & Responsible Use */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Scale className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            Ethics & Responsible Use
          </h2>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          This project is intended strictly for educational and research purposes. It does not generate deepfakes, implement face-swapping algorithms, or impersonate real individuals.
        </p>

        <div className="space-y-2 text-xs text-slate-400">
          <p>
            • <strong>No Defamatory Generation:</strong> DeepVision is an open defensive inspection tool designed to examine media provenance, not a synthesis suite.
          </p>
          <p>
            • <strong>No Unsubstantiated Accusations:</strong> Always corroborate model outputs with secondary metadata, source verification, and cryptographic watermarks before drawing public conclusions.
          </p>
          <p>
            • <strong>Dataset Governance:</strong> All benchmark evaluation images depict non-sensitive subjects (animals, transport, architecture, interior furniture) to uphold strict privacy standards.
          </p>
        </div>
      </section>
    </div>
  );
}
