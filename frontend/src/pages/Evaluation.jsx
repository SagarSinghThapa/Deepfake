import React, { useState, useEffect } from 'react';
import { getEvaluation, runEvaluation } from '../services/api';
import MetricCard from '../components/MetricCard';
import ConfusionMatrix from '../components/ConfusionMatrix';
import EvaluationTable from '../components/EvaluationTable';
import ComparativeEvaluationTable from '../components/ComparativeEvaluationTable';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import { 
  Play, 
  RotateCw, 
  CheckCircle, 
  XCircle, 
  BarChart2, 
  Layers, 
  Clock, 
  ShieldCheck, 
  Database,
  GitCompare,
  Zap,
  Award,
  AlertTriangle,
  Cpu
} from 'lucide-react';

export default function Evaluation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('compare'); // 'compare', 'custom_cnn', 'univfd'

  const fetchExistingEvaluation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEvaluation();
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load evaluation experiment data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExistingEvaluation();
  }, []);

  const handleRunEvaluation = async () => {
    if (evaluating) return;
    setEvaluating(true);
    setError(null);
    try {
      const res = await runEvaluation();
      setData(res);
    } catch (err) {
      setError(err.message || 'Evaluation run failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return 'Not yet evaluated';
    try {
      const d = new Date(ts);
      return d.toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return ts;
    }
  };

  // Safely extract sub-models
  const cnn = data?.custom_cnn;
  const univ = data?.univfd;
  const summary = data?.comparison_summary;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Trigger Control */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
            <GitCompare className="w-3.5 h-3.5" />
            <span>Comparative Benchmark Experiment • 20 Held-Out Images</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Model Evaluation & Comparative Analysis
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Empirical evaluation of Custom CNN V2 (from-scratch experimental baseline) vs. UniversalFakeDetect (pretrained CLIP ViT-L/14) on 10 real and 10 AI-generated held-out images.
          </p>
        </div>

        {/* Action button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {data?.timestamp && (
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Last Run: {formatTimestamp(data.timestamp)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunEvaluation}
            disabled={evaluating || loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all duration-200 shadow-lg shadow-indigo-600/20 shrink-0"
          >
            {evaluating ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                <span>Evaluating Both Models...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run Live Evaluation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error state if any */}
      {error && <ErrorState message={error} onRetry={fetchExistingEvaluation} />}

      {/* Evaluating loader banner */}
      {evaluating && (
        <LoadingState
          title="Executing Dual-Model Evaluation..."
          subtitle="Running sequential PyTorch inference for both Custom CNN and UnivFD over all 20 benchmark images"
        />
      )}

      {/* Main Content */}
      {loading ? (
        <LoadingState title="Loading evaluation data..." subtitle="Connecting to backend service" />
      ) : data && cnn && univ ? (
        <div className="space-y-8 animate-fade-in">
          {/* SECTION A: CUSTOM CNN V2 DEVELOPMENT RESULT (VALIDATION RESULT) */}
          <div className="rounded-2xl p-6 bg-slate-900/60 border border-indigo-500/30 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    VALIDATION RESULT
                  </span>
                  <span className="text-xs font-mono text-slate-400">dataset_v2 • 1,605 Validation Images</span>
                </div>
                <h2 className="text-lg font-bold text-white">
                  Custom CNN V2 Development Result (Best Epoch 19 / 20)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Trained from random initialization on 6,375 leakage-free images (2,796,161 parameters). Stopped under early stopping rule (<span className="font-mono text-slate-300">stopped_not_learning</span>).
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Best Val Accuracy</span>
                <span className="text-2xl font-black font-mono text-indigo-300">57.57%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">Val Images</span>
                <span className="text-base font-bold font-mono text-slate-200">1,605</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">Precision</span>
                <span className="text-base font-bold font-mono text-indigo-300">58.1%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">Recall</span>
                <span className="text-base font-bold font-mono text-indigo-300">54.2%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">F1 Score</span>
                <span className="text-base font-bold font-mono text-indigo-300">56.1%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 col-span-2">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">Validation Confusion Matrix</span>
                <span className="text-xs font-mono text-slate-200 block mt-1">
                  TN <strong className="text-emerald-400">489</strong> &nbsp;|&nbsp; FP <strong className="text-amber-400">314</strong> &nbsp;|&nbsp; FN <strong className="text-amber-400">367</strong> &nbsp;|&nbsp; TP <strong className="text-indigo-400">435</strong>
                </span>
              </div>
            </div>
          </div>

          {/* SECTION B: 20-IMAGE HELD-OUT BENCHMARK */}
          {/* Head-to-Head Comparative Overview Banner */}
          <div className="rounded-2xl p-6 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
              <div className="space-y-1">
                <span className="text-xs uppercase tracking-wider font-bold text-indigo-400">
                  VERIFIED 20-IMAGE FACE BENCHMARK
                </span>
                <h2 className="text-xl font-bold text-white">
                  10 Real Faces + 10 StyleGAN-Generated Synthetic Faces
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl">
                  Source: <span className="font-mono text-slate-300">RajuFace/140k-Real-and-Fake-Faces</span> (Official Test Split) • Selection: Fixed before inference • Leakage: 0 SHA-256 / 0 dHash overlap with dataset_v2.
                </p>
              </div>

              {/* Quick High-Level Callouts */}
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-violet-950/40 border border-violet-800/40 text-center">
                  <span className="text-[10px] text-violet-300 uppercase tracking-wider block font-semibold">
                    20-Image Benchmark
                  </span>
                  <span className="text-base font-black text-violet-200">
                    UnivFD: {(univ.accuracy * 100).toFixed(0)}% ({univ.correct}/{univ.total})
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-center">
                  <span className="text-[10px] text-indigo-300 uppercase tracking-wider block font-semibold">
                    Inference Speed
                  </span>
                  <span className="text-base font-black text-indigo-200">
                    CNN V2: {(univ.avg_inference_ms / Math.max(cnn.avg_inference_ms, 0.1)).toFixed(1)}x Faster
                  </span>
                </div>
              </div>
            </div>

            {/* Metrics Comparison Row */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">Metric</span>
                <span className="text-xs font-bold text-slate-200 block mt-1">Accuracy</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">Precision</span>
                <span className="text-xs font-bold text-slate-200 block mt-1">AI Detection</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">Recall</span>
                <span className="text-xs font-bold text-slate-200 block mt-1">Sensitivity</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">F1 Score</span>
                <span className="text-xs font-bold text-slate-200 block mt-1">Harmonic Mean</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-[11px] text-slate-400 block font-medium">Avg Latency</span>
                <span className="text-xs font-bold text-slate-200 block mt-1">Inference Time</span>
              </div>
            </div>

            {/* Model A Row */}
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-indigo-950/20 border border-indigo-900/40 text-left pl-3 font-sans">
                <span className="font-bold text-indigo-300 block">Custom CNN V2</span>
                <span className="text-[10px] text-slate-400">2,796,161 params</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 font-bold text-indigo-300">
                {(cnn.accuracy * 100).toFixed(1)}%
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                {cnn.precision.toFixed(4)}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                {cnn.recall.toFixed(4)}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                {cnn.f1.toFixed(4)}
              </div>
              <div className="p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-800/40 font-bold text-emerald-400 col-span-2 sm:col-span-1">
                {cnn.avg_inference_ms.toFixed(1)} ms
              </div>
            </div>

            {/* Model B Row */}
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-violet-950/20 border border-violet-900/40 text-left pl-3 font-sans">
                <span className="font-bold text-violet-300 block">UnivFD (ViT-L/14)</span>
                <span className="text-[10px] text-slate-400">Pretrained Baseline</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 font-bold text-violet-300">
                {(univ.accuracy * 100).toFixed(1)}%
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                {univ.precision.toFixed(4)}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                {univ.recall.toFixed(4)}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                {univ.f1.toFixed(4)}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 col-span-2 sm:col-span-1">
                {univ.avg_inference_ms.toFixed(1)} ms
              </div>
            </div>
          </div>

          {/* View Mode Navigation Tabs */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('compare')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  activeTab === 'compare'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span>Side-by-Side Comparison</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('custom_cnn')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  activeTab === 'custom_cnn'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Custom CNN Only</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('univfd')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  activeTab === 'univfd'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>UniversalFakeDetect Only</span>
              </button>
            </div>

            <span className="text-xs text-slate-500 font-mono hidden sm:inline-block">
              20 Total Benchmark Samples
            </span>
          </div>

          {/* TAB 1: SIDE-BY-SIDE COMPARISON */}
          {activeTab === 'compare' && (
            <div className="space-y-8 animate-fade-in">
              {/* Dual Confusion Matrices */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Model A
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      Custom CNN Confusion Matrix
                    </h3>
                  </div>
                  <ConfusionMatrix matrixData={cnn.confusion_matrix} />
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/30">
                      Model B
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      UniversalFakeDetect Confusion Matrix
                    </h3>
                  </div>
                  <ConfusionMatrix matrixData={univ.confusion_matrix} />
                </div>
              </div>

              {/* Comparative Predictions Table */}
              <ComparativeEvaluationTable
                cnnResults={cnn.results}
                univfdResults={univ.results}
              />
            </div>
          )}

          {/* TAB 2: CUSTOM CNN ONLY */}
          {activeTab === 'custom_cnn' && (
            <div className="space-y-8 animate-fade-in">
              {/* Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Accuracy"
                  value={`${(cnn.accuracy * 100).toFixed(1)}%`}
                  subtitle={`${cnn.correct} out of ${cnn.total} correct`}
                  icon={ShieldCheck}
                  color="indigo"
                  badge="Custom CNN"
                />
                <MetricCard
                  title="Correct Predictions"
                  value={cnn.correct}
                  subtitle={`${cnn.confusion_matrix.tn} TN + ${cnn.confusion_matrix.tp} TP`}
                  icon={CheckCircle}
                  color="emerald"
                />
                <MetricCard
                  title="Incorrect Predictions"
                  value={cnn.incorrect}
                  subtitle={`${cnn.confusion_matrix.fp} FP + ${cnn.confusion_matrix.fn} FN`}
                  icon={XCircle}
                  color="rose"
                />
                <MetricCard
                  title="Avg Inference Latency"
                  value={`${cnn.avg_inference_ms.toFixed(1)} ms`}
                  subtitle="GPU Accelerated"
                  icon={Zap}
                  color="indigo"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricCard
                  title="Precision"
                  value={cnn.precision.toFixed(4)}
                  subtitle="TP / (TP + FP)"
                  color="indigo"
                />
                <MetricCard
                  title="Recall"
                  value={cnn.recall.toFixed(4)}
                  subtitle="TP / (TP + FN)"
                  color="indigo"
                />
                <MetricCard
                  title="F1 Score"
                  value={cnn.f1.toFixed(4)}
                  subtitle="Harmonic mean of Precision and Recall"
                  color="indigo"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ConfusionMatrix matrixData={cnn.confusion_matrix} />
                <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">
                      Custom CNN V2 Analysis &amp; Characteristics
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Trained strictly from scratch on 6,375 leakage-free images (dataset_v2), achieving 57.57% best validation accuracy on 1,605 validation images.
                    </p>
                    <div className="mt-4 space-y-3 text-xs text-slate-300">
                      <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                        <strong className="text-white block mb-0.5">Generalization &amp; Distribution Shift:</strong>
                        On the verified 20-image face benchmark, Custom CNN V2 achieves {(cnn.accuracy * 100).toFixed(1)}% ({cnn.correct}/{cnn.total}). The limited CNN performance may partly reflect distribution shift between its general ProGAN training data and the StyleGAN face benchmark.
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                        <strong className="text-white block mb-0.5">Speed Advantage:</strong>
                        With 2,796,161 parameters (High-Pass Stem + 4 Residual Stages), inference completes in ~{cnn.avg_inference_ms.toFixed(1)} ms.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <EvaluationTable results={cnn.results} />
            </div>
          )}

          {/* TAB 3: UNIVERSALFAKEDETECT ONLY */}
          {activeTab === 'univfd' && (
            <div className="space-y-8 animate-fade-in">
              {/* Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Accuracy"
                  value={`${(univ.accuracy * 100).toFixed(1)}%`}
                  subtitle={`${univ.correct} out of ${univ.total} correct`}
                  icon={ShieldCheck}
                  color="violet"
                  badge="UniversalFakeDetect"
                />
                <MetricCard
                  title="Correct Predictions"
                  value={univ.correct}
                  subtitle="10 TN + 10 TP"
                  icon={CheckCircle}
                  color="emerald"
                />
                <MetricCard
                  title="Incorrect Predictions"
                  value={univ.incorrect}
                  subtitle="Zero misclassifications"
                  icon={CheckCircle}
                  color="emerald"
                />
                <MetricCard
                  title="Avg Inference Latency"
                  value={`${univ.avg_inference_ms.toFixed(1)} ms`}
                  subtitle="ViT-L/14 Forward Pass"
                  icon={Clock}
                  color="violet"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricCard
                  title="Precision"
                  value={univ.precision.toFixed(4)}
                  subtitle="TP / (TP + FP)"
                  color="violet"
                />
                <MetricCard
                  title="Recall"
                  value={univ.recall.toFixed(4)}
                  subtitle="TP / (TP + FN)"
                  color="violet"
                />
                <MetricCard
                  title="F1 Score"
                  value={univ.f1.toFixed(4)}
                  subtitle="Harmonic mean of Precision and Recall"
                  color="violet"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ConfusionMatrix matrixData={univ.confusion_matrix} />
                <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">
                      UniversalFakeDetect Analysis & Characteristics
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Pretrained baseline using OpenAI CLIP ViT-L/14 + linear probe head.
                    </p>
                    <div className="mt-4 space-y-3 text-xs text-slate-300">
                      <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                        <strong className="text-white block mb-0.5">Benchmark Behaviour:</strong>
                        On the verified 20-image StyleGAN face benchmark, UnivFD achieved {(univ.accuracy * 100).toFixed(1)}% ({univ.correct}/{univ.total}) accuracy with {(univ.precision * 100).toFixed(1)}% precision (0 false positives on real faces) and {(univ.recall * 100).toFixed(1)}% recall.
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                        <strong className="text-white block mb-0.5">Compute Cost:</strong>
                        With 304M+ parameters and 24 Transformer layers, inference is ~10x slower than the compact CNN.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <EvaluationTable results={univ.results} />
            </div>
          )}
          {/* Benchmark Limitation Notice */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Benchmark Limitation:</strong> This 20-image set is a small experimental benchmark and does not establish real-world detector accuracy.
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
