import React, { useState, useEffect } from 'react';
import { getEvaluation, runEvaluation } from '../services/api';
import MetricCard from '../components/MetricCard';
import ConfusionMatrix from '../components/ConfusionMatrix';
import EvaluationTable from '../components/EvaluationTable';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import { Play, RotateCw, CheckCircle, XCircle, BarChart2, Layers, Clock, ShieldCheck, Database } from 'lucide-react';

export default function Evaluation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState(null);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Trigger Control */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
            <Database className="w-3.5 h-3.5" />
            <span>Benchmark Experiment • 20 Verified Images</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Model Evaluation
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Evaluation on exactly 10 real and 10 AI-generated images using the active UniversalFakeDetect model.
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
                <span>Evaluating 20 images...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run Evaluation</span>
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
          title="Evaluating 20 images..."
          subtitle="Iterating sequentially through 10 real and 10 AI images with real PyTorch inference"
        />
      )}

      {/* Main Content */}
      {loading ? (
        <LoadingState title="Loading evaluation data..." subtitle="Connecting to backend service" />
      ) : data ? (
        <div className="space-y-8 animate-fade-in">
          {/* 4 Compact Primary Metric Cards */}
          <div>
            <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-3">
              Primary Performance Metrics
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Accuracy"
                value={`${(data.accuracy * 100).toFixed(1)}%`}
                subtitle={`${data.correct} out of ${data.total} correct`}
                icon={ShieldCheck}
                color="indigo"
                badge="Primary"
              />
              <MetricCard
                title="Correct Predictions"
                value={data.correct}
                subtitle="True Negatives + True Positives"
                icon={CheckCircle}
                color="emerald"
              />
              <MetricCard
                title="Incorrect Predictions"
                value={data.incorrect}
                subtitle="False Positives + False Negatives"
                icon={XCircle}
                color={data.incorrect === 0 ? 'emerald' : 'rose'}
              />
              <MetricCard
                title="Total Test Images"
                value={data.total}
                subtitle="10 Real + 10 AI-generated"
                icon={Layers}
                color="slate"
              />
            </div>
          </div>

          {/* Secondary Metric Cards & Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              title="Precision"
              value={data.precision.toFixed(4)}
              subtitle="Positive Predictive Value (TP / (TP + FP))"
              color="indigo"
            />
            <MetricCard
              title="Recall (Sensitivity)"
              value={data.recall.toFixed(4)}
              subtitle="True Positive Rate (TP / (TP + FN))"
              color="indigo"
            />
            <MetricCard
              title="F1 Score"
              value={data.f1.toFixed(4)}
              subtitle="Harmonic mean of Precision and Recall"
              color="indigo"
            />
          </div>

          {/* Dataset Composition & Confusion Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Confusion Matrix Component */}
            <ConfusionMatrix matrixData={data.confusion_matrix} />

            {/* Dataset Composition Breakdown Card */}
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Dataset Composition & Integrity
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Balanced 20-image benchmark with strict provenance tracking
                </p>

                <div className="mt-6 space-y-4">
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-emerald-400 block">
                        Real Photographs (10 Images)
                      </span>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Authentic natural scenes from LSUN & ImageNet validation sets (birds, horses, cars, chairs, etc.)
                      </p>
                    </div>
                    <span className="text-xl font-bold font-mono text-emerald-400 px-3 py-1 rounded-lg bg-emerald-950/50 border border-emerald-800/50">
                      {data.total_real}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-indigo-400 block">
                        AI-Generated Images (10 Images)
                      </span>
                      <p className="text-xs text-slate-400 mt-0.5">
                        High-resolution synthetic outputs generated via Progressive Growing of GANs (ProGAN / PGGAN)
                      </p>
                    </div>
                    <span className="text-xl font-bold font-mono text-indigo-400 px-3 py-1 rounded-lg bg-indigo-950/50 border border-indigo-800/50">
                      {data.total_ai}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
                <span>Model Threshold:</span>
                <span className="font-mono font-semibold text-slate-200">
                  {data.model_info?.classification_threshold ?? 0.5} (Sigmoid)
                </span>
              </div>
            </div>
          </div>

          {/* Individual Predictions Table */}
          <EvaluationTable results={data.results} />
        </div>
      ) : null}
    </div>
  );
}
