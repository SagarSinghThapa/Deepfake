import React, { useState, useEffect } from 'react';
import { Layers, ArrowDown, Cpu, AlertTriangle, ShieldCheck, Scale, Info, CheckCircle2 } from 'lucide-react';
import { getModelInfo } from '../services/api';

export default function HowItWorks() {
  const [modelInfo, setModelInfo] = useState(null);

  useEffect(() => {
    getModelInfo().then(setModelInfo).catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-16">
      {/* Title */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          How DeepVision Works
        </h1>
        <p className="text-base text-slate-300 max-w-xl mx-auto">
          Understanding synthetic media generation, foundational CLIP feature representations, and universal detection mechanics.
        </p>
      </div>

      {/* Section 1: What are synthetic / deepfake images? */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Layers className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            What are synthetic images?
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
            <h3 className="text-sm font-semibold text-slate-200">Image-to-Image Generation</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Translates existing images across stylistic domains, transforming sketches, daytime scenes, or semantic layouts into realistic outputs.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200">Facial & Object Synthesis</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Specialized neural models capable of synthesizing synthetic faces or blending attributes into target frames.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: How does our detector work? */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Cpu className="w-5 h-5" />
          <h2 className="text-xl font-bold text-slate-100">
            How does our detector work?
          </h2>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          Traditional deepfake detectors trained on raw pixels often overfit to a single generator and fail on unseen models. UniversalFakeDetect (UnivFD, CVPR 2023) solves this by leveraging the frozen feature space of OpenAI's Vision-Language foundational model (CLIP):
        </p>

        {/* Visual Architecture Flow */}
        <div className="p-6 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-3 font-mono text-xs">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <span className="w-6 h-6 rounded bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[11px]">1</span>
            <div>
              <strong className="text-slate-100 font-sans">Uploaded Image:</strong> Decoded, EXIF-oriented, validated up to 10 MB.
            </div>
          </div>
          <div className="flex justify-center text-slate-600">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <span className="w-6 h-6 rounded bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[11px]">2</span>
            <div>
              <strong className="text-slate-100 font-sans">Preprocessing:</strong> Bicubic resize (224px), Center crop (224×224), CLIP RGB normalization.
            </div>
          </div>
          <div className="flex justify-center text-slate-600">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <span className="w-6 h-6 rounded bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[11px]">3</span>
            <div>
              <strong className="text-slate-100 font-sans">CLIP ViT-L/14 Vision Encoder:</strong> 24 Transformer layers extract high-level semantic and spatial representations.
            </div>
          </div>
          <div className="flex justify-center text-slate-600">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <span className="w-6 h-6 rounded bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[11px]">4</span>
            <div>
              <strong className="text-slate-100 font-sans">768-dimensional Feature Vector:</strong> Dense visual representation embedding both semantic content and microscopic structural patterns.
            </div>
          </div>
          <div className="flex justify-center text-slate-600">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
            <span className="w-6 h-6 rounded bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[11px]">5</span>
            <div>
              <strong className="text-slate-100 font-sans">UniversalFakeDetect Linear Head:</strong> Single pretrained linear layer (`fc_weights.pth`) maps 768 features to a scalar logit.
            </div>
          </div>
          <div className="flex justify-center text-slate-600">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-950/30 border border-indigo-800/40 text-indigo-200">
            <span className="w-6 h-6 rounded bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px]">6</span>
            <div>
              <strong className="text-white font-sans">Model Score & Label:</strong> Sigmoid activation produces a score in [0.0, 1.0]. Threshold = 0.5:
              <span className="block mt-1 font-mono text-[11px] text-indigo-300">
                Score &lt; 0.50 → Likely real | Score &ge; 0.50 → Likely AI-generated
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Limitations */}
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
            <strong className="text-slate-200 block mb-0.5">Composite Collages:</strong> Mixed media with real backgrounds and synthetic foreground elements produce ambiguous global features.
          </li>
          <li className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <strong className="text-slate-200 block mb-0.5">Adversarial Manipulation:</strong> Deliberate perturbations specifically designed to bypass linear boundary classifications.
          </li>
        </ul>

        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
          <strong>Important Notice:</strong> The detector should be treated as a screening and research tool rather than definitive proof of authenticity.
        </div>
      </section>

      {/* Section 4: Ethics & Responsible Use */}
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
