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
          Synthetic imagery refers to pictures generated or manipulated by artificial intelligence algorithms rather than captured through an optical camera sensor. Modern generative architectures produce photorealistic scenes by learning statistical visual distributions from vast image datasets:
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
          {/* Custom CNN Detail */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300">
                Model A • Custom CNN
              </span>
              <span className="text-[11px] font-mono text-slate-400">389,153 params</span>
            </div>
            <h3 className="text-base font-bold text-white">Trained Strictly From Scratch</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Designed specifically for this university project. Employs 4 convolutional blocks (Conv3x3 &rarr; BatchNorm &rarr; ReLU &rarr; MaxPool2d) expanding from 3 to 256 channels, followed by Global Average Pooling, Dropout (0.4), and a Linear output projection.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div><strong>Training Split:</strong> 1,600 images (800 Real, 800 AI)</div>
              <div><strong>Optimizer:</strong> AdamW (lr=1e-4, weight_decay=1e-2)</div>
              <div><strong>Inference Speed:</strong> ~10.2 ms on CUDA</div>
              <div><strong>Pretrained Weights:</strong> NONE (Zero transfer learning)</div>
            </div>
          </div>

          {/* UniversalFakeDetect Detail */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-violet-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-violet-500/20 text-violet-300">
                Model B • UnivFD Baseline
              </span>
              <span className="text-[11px] font-mono text-slate-400">304M+ params</span>
            </div>
            <h3 className="text-base font-bold text-white">CLIP ViT-L/14 Foundation Backbone</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Based on the seminal CVPR 2023 work by Ojha et al. Operates on frozen representations extracted by OpenAI's CLIP Vision Transformer (24 layers, 16×16 patch tokens), projecting 768-dim multimodal embeddings through a single calibrated linear probe head.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div><strong>Pretrained Corpus:</strong> 400M internet image-text pairs</div>
              <div><strong>Inference Speed:</strong> ~100.8 ms on CUDA</div>
              <div><strong>Benchmark Accuracy:</strong> 100.0% (20/20)</div>
              <div><strong>Role:</strong> Golden Pretrained Comparative Standard</div>
            </div>
          </div>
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
            <span className="text-indigo-400 font-bold block text-sm">Training Set</span>
            <span className="text-slate-200 mt-1 block">1,600 Images</span>
            <span className="text-slate-400 text-[11px] block mt-0.5 font-sans">
              800 Real + 800 AI across 10 distinct categories.
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-indigo-400 font-bold block text-sm">Validation Set</span>
            <span className="text-slate-200 mt-1 block">400 Images</span>
            <span className="text-slate-400 text-[11px] block mt-0.5 font-sans">
              200 Real + 200 AI used for epoch checkpointing.
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
            <span className="text-emerald-400 font-bold block text-sm">Held-Out Benchmark</span>
            <span className="text-slate-200 mt-1 block">20 Images</span>
            <span className="text-slate-400 text-[11px] block mt-0.5 font-sans">
              10 Real + 10 AI completely unseen during training.
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            <strong>Data Leakage Audit:</strong> SHA-256 hash checks confirmed zero file overlap between training, validation, and the 20 benchmark test samples.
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
            <strong className="text-slate-200 block mb-0.5">Unseen Generative Models:</strong> Novel diffusion architectures or custom checkpoints not represented in training distributions.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Lossy Compression:</strong> Heavy JPEG recompression (e.g. social media uploads) strips high-frequency generative artifacts.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Screenshots & Rescaling:</strong> Bilinear or nearest-neighbor screen resampling alters pixel-level gradients.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Post-Processing & Filters:</strong> Color grading, blur, noise injection, and sharpening can mimic natural photographic defects.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Small Sample Bias:</strong> Training a CNN from scratch on 1,600 samples produces higher false-positive rates on unseen out-of-domain categories.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Adversarial Manipulation:</strong> Deliberate perturbations specifically designed to bypass linear boundary classifications.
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
