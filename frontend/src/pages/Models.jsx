import React, { useState, useEffect } from 'react';
import {
  Layers,
  Cpu,
  Play,
  RotateCw,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  GitCompare,
  Info
} from 'lucide-react';
import { getModelsInfo, predictCustomCNN, predictUnivFD, predictCompare } from '../services/api';
import ImageUploader from '../components/ImageUploader';
import ImagePreview from '../components/ImagePreview';
import CNNVisualization from '../components/CNNVisualization';
import UnivFDVisualization from '../components/UnivFDVisualization';
import CompareVisualization from '../components/CompareVisualization';
import TrainingCharts from '../components/TrainingCharts';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';

export default function Models() {
  const [modelsData, setModelsData] = useState(null);
  const [activeTab, setActiveTab] = useState('compare'); // 'cnn', 'univfd', 'compare'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [activeStage, setActiveStage] = useState(0);

  // Predictions
  const [cnnPrediction, setCnnPrediction] = useState(null);
  const [univfdPrediction, setUnivfdPrediction] = useState(null);
  const [compareResult, setCompareResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getModelsInfo()
      .then(setModelsData)
      .catch((err) => setError(err.message));
  }, []);

  const handleImageSelected = (file) => {
    setError(null);
    setCnnPrediction(null);
    setUnivfdPrediction(null);
    setCompareResult(null);
    setActiveStage(0);
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setCnnPrediction(null);
    setUnivfdPrediction(null);
    setCompareResult(null);
    setActiveStage(0);
    setIsVisualizing(false);
  };

  const handleRunVisualization = async () => {
    if (!selectedFile || isVisualizing) return;
    setIsVisualizing(true);
    setError(null);
    setActiveStage(1);

    // Step through architecture stages progressively (approx 500ms per stage)
    const stageTimer = setInterval(() => {
      setActiveStage((prev) => {
        if (prev < 7) return prev + 1;
        return prev;
      });
    }, 500);

    try {
      if (activeTab === 'cnn') {
        const res = await predictCustomCNN(selectedFile, true);
        // Wait at least 3.5s for the educational visual signal
        await new Promise((r) => setTimeout(r, 3200));
        clearInterval(stageTimer);
        setActiveStage(7);
        setCnnPrediction(res);
      } else if (activeTab === 'univfd') {
        const res = await predictUnivFD(selectedFile);
        await new Promise((r) => setTimeout(r, 3200));
        clearInterval(stageTimer);
        setActiveStage(7);
        setUnivfdPrediction(res);
      } else {
        // Compare Mode
        const res = await predictCompare(selectedFile, true);
        await new Promise((r) => setTimeout(r, 3200));
        clearInterval(stageTimer);
        setActiveStage(7);
        setCompareResult(res);
        setCnnPrediction(res.custom_cnn);
        setUnivfdPrediction(res.univfd);
      }
    } catch (err) {
      clearInterval(stageTimer);
      setError(err.message || 'Inference visualization failed.');
    } finally {
      clearInterval(stageTimer);
      setIsVisualizing(false);
    }
  };

  const cnnMeta = modelsData?.custom_cnn;
  const univfdMeta = modelsData?.univfd;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Top Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <GitCompare className="w-4 h-4" />
          <span>Dual Architecture Laboratory</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Explore the Models
        </h1>
        <p className="text-sm sm:text-base text-slate-300">
          See how two fundamentally different architectures analyze the same image: a custom 4-block CNN trained from scratch vs. the pretrained UniversalFakeDetect baseline.
        </p>
      </div>

      {/* Selectable Model Cards (Phase 8) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model Card A: Custom CNN */}
        <div
          onClick={() => {
            setActiveTab('cnn');
            setError(null);
          }}
          className={`cursor-pointer rounded-2xl p-6 sm:p-7 border transition-all duration-300 flex flex-col justify-between ${
            activeTab === 'cnn'
              ? 'bg-slate-900/90 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-1 ring-indigo-500'
              : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                  OUR MODEL
                </span>
                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase tracking-wider">
                  TRAINED FROM SCRATCH
                </span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">Custom CNN</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                A compact 4-block convolutional neural network designed and trained from scratch specifically for real-vs-synthetic binary classification. Zero transfer learning or pretrained backbones.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-2 border-t border-slate-800">
              <div>
                <span className="text-slate-500 block text-[10px]">Architecture</span>
                <span className="text-slate-200 font-semibold">4 Conv Blocks + GAP</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Parameters</span>
                <span className="text-indigo-400 font-semibold">389,153</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Training Set</span>
                <span className="text-slate-200 font-semibold">1,600 Images</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Best Val Acc</span>
                <span className="text-emerald-400 font-semibold">
                  {cnnMeta?.best_val_acc ? `${(cnnMeta.best_val_acc * 100).toFixed(1)}%` : '55.0%'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'cnn'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Explore Architecture</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Model Card B: UniversalFakeDetect */}
        <div
          onClick={() => {
            setActiveTab('univfd');
            setError(null);
          }}
          className={`cursor-pointer rounded-2xl p-6 sm:p-7 border transition-all duration-300 flex flex-col justify-between ${
            activeTab === 'univfd'
              ? 'bg-slate-900/90 border-violet-500 shadow-xl shadow-violet-500/10 ring-1 ring-violet-500'
              : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider">
                  PRETRAINED BASELINE
                </span>
                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase tracking-wider">
                  CLIP ViT-L/14
                </span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-violet-600/20 text-violet-400 flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">UniversalFakeDetect</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Published universal synthetic image detector leveraging the 304M+ parameter frozen representation of OpenAI's Vision-Language foundation model with a linear classification probe.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-2 border-t border-slate-800">
              <div>
                <span className="text-slate-500 block text-[10px]">Architecture</span>
                <span className="text-slate-200 font-semibold">CLIP ViT-L/14 + Head</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Parameters</span>
                <span className="text-violet-400 font-semibold">304M (Vision)</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Backbone Source</span>
                <span className="text-slate-200 font-semibold">OpenAI Foundation</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Published In</span>
                <span className="text-violet-300 font-semibold">CVPR 2023</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'univfd'
                ? 'bg-violet-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Explore Architecture</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Navigation Pill Bar for Architecture Visualization Mode */}
      <div className="flex items-center justify-center">
        <div className="inline-flex p-1.5 rounded-2xl bg-slate-900 border border-slate-800 gap-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={`px-5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'compare'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <GitCompare className="w-4 h-4" />
            <span>Compare Both Models</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cnn')}
            className={`px-5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'cnn'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Custom CNN Architecture</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('univfd')}
            className={`px-5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'univfd'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>UniversalFakeDetect Pipeline</span>
          </button>
        </div>
      </div>

      {/* Interactive Try & Visualize Sandbox */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              {activeTab === 'compare'
                ? 'Try Both Models (One Image)'
                : activeTab === 'cnn'
                ? 'Try Custom CNN'
                : 'Try UniversalFakeDetect'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select or drop an image to trace feature propagation and obtain real model scores.
            </p>
          </div>

          {selectedFile && !isVisualizing && (
            <button
              type="button"
              onClick={handleRunVisualization}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/20 transition-all duration-200 transform hover:-translate-y-0.5 shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Run Visualization</span>
            </button>
          )}
        </div>

        {error && <ErrorState message={error} onRetry={selectedFile ? handleRunVisualization : null} />}

        {!selectedFile ? (
          <ImageUploader
            onImageSelected={handleImageSelected}
            onError={(msg) => setError(msg)}
          />
        ) : (
          <div className="space-y-6">
            <ImagePreview
              imageFile={selectedFile}
              previewUrl={previewUrl}
              onReplace={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.jpg,.jpeg,.png,.webp';
                input.onchange = (e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleImageSelected(e.target.files[0]);
                  }
                };
                input.click();
              }}
              onRemove={handleRemoveImage}
              disabled={isVisualizing}
            />

            {/* Run Button Banner if not started */}
            {!cnnPrediction && !univfdPrediction && !compareResult && !isVisualizing && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleRunVisualization}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5 text-sm"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Run Architecture Visualization</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Dynamic Architecture Display */}
        {(isVisualizing || cnnPrediction || univfdPrediction || compareResult) && (
          <div className="pt-4">
            {activeTab === 'compare' ? (
              <CompareVisualization
                comparisonResult={compareResult}
                isAnimating={isVisualizing}
                activeStage={activeStage}
                previewUrl={previewUrl}
              />
            ) : activeTab === 'cnn' ? (
              <CNNVisualization
                isAnimating={isVisualizing}
                activeStage={activeStage}
                prediction={cnnPrediction}
                previewUrl={previewUrl}
              />
            ) : (
              <UnivFDVisualization
                isAnimating={isVisualizing}
                activeStage={activeStage}
                prediction={univfdPrediction}
                previewUrl={previewUrl}
              />
            )}
          </div>
        )}
      </section>

      {/* Real CNN Training History & Performance Charts (Phase 16) */}
      <section className="pt-6">
        <TrainingCharts
          trainingHistory={cnnMeta?.training_history || []}
          metadata={{
            best_epoch: cnnMeta?.best_epoch,
            best_val_acc: cnnMeta?.best_val_acc,
            parameters: cnnMeta?.parameters,
            train_samples: cnnMeta?.training_images,
            training_duration_seconds: 664.0
          }}
        />
      </section>

      {/* Detailed Technical Comparison Table */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-slate-100">
            Technical Architecture Specifications
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 uppercase font-mono font-bold text-[11px]">
                <th className="py-3 px-4">Dimension</th>
                <th className="py-3 px-4 text-indigo-300">Model A: Custom CNN</th>
                <th className="py-3 px-4 text-violet-300">Model B: UniversalFakeDetect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-300">Origin & Training</td>
                <td className="py-3 px-4 text-slate-200">Trained from scratch for this project</td>
                <td className="py-3 px-4 text-slate-200">Pretrained open-source baseline (Ojha et al., 2023)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-300">Foundational Backbone</td>
                <td className="py-3 px-4 text-slate-200">None (Pure ConvNet)</td>
                <td className="py-3 px-4 text-slate-200">OpenAI CLIP ViT-L/14 (Frozen)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-300">Parameter Count</td>
                <td className="py-3 px-4 font-mono text-indigo-400">389,153 parameters</td>
                <td className="py-3 px-4 font-mono text-violet-400">304,000,000+ parameters</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-300">Inductive Bias</td>
                <td className="py-3 px-4 text-slate-300">Local translation invariance, hierarchical spatial kernels</td>
                <td className="py-3 px-4 text-slate-300">Global self-attention over 16×16 patch tokens</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-300">Inference Speed</td>
                <td className="py-3 px-4 font-mono text-emerald-400">~10 ms (Ultra lightweight)</td>
                <td className="py-3 px-4 font-mono text-slate-300">~60–100 ms (Large Transformer)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-300">Generalization Ability</td>
                <td className="py-3 px-4 text-slate-300">Susceptible to distribution shift without vast pretraining</td>
                <td className="py-3 px-4 text-slate-300">Superior cross-generator generalization via CLIP embeddings</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
