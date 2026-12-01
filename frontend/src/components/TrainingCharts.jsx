import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Award } from 'lucide-react';

export default function TrainingCharts({ trainingHistory = [], metadata = {} }) {
  if (!trainingHistory || trainingHistory.length === 0) return null;

  const bestAcc = metadata.best_val_acc !== undefined ? `${(metadata.best_val_acc * 100).toFixed(2)}%` : '57.57%';
  const params = metadata.parameters ? metadata.parameters.toLocaleString() : '2,796,161';
  const trainSamples = metadata.train_samples ? metadata.train_samples.toLocaleString() : '6,375';
  const durationMin = metadata.training_duration_seconds
    ? `${(metadata.training_duration_seconds / 60).toFixed(1)} min`
    : '18.2 min';

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-slate-100">
              Custom CNN V2 Training Performance
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Un-smoothed empirical loss and accuracy curves recorded over {trainingHistory.length} epochs from random initialization on dataset_v2 (stopped under early stopping rule).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold shrink-0">
          <Award className="w-3.5 h-3.5" />
          <span>Best Epoch: {metadata.best_epoch || 19}</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Best Val Accuracy</span>
          <span className="text-lg font-bold font-mono text-indigo-300">
            {bestAcc}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Parameters</span>
          <span className="text-lg font-bold font-mono text-slate-200">
            {params}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Training Dataset</span>
          <span className="text-lg font-bold font-mono text-slate-200">
            {trainSamples} images
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Training Duration</span>
          <span className="text-lg font-bold font-mono text-slate-200">
            {durationMin}
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        {/* Accuracy Curve */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <h4 className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-between">
            <span>Training vs. Validation Accuracy</span>
            <span className="text-[10px] font-mono text-slate-500">1,605 val images</span>
          </h4>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingHistory} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="epoch" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} domain={[0.45, 0.65]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="linear" dataKey="train_accuracy" name="Train Acc" stroke="#34d399" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="linear" dataKey="val_accuracy" name="Val Acc" stroke="#38bdf8" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loss Curve */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <h4 className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-between">
            <span>Training vs. Validation Loss (BCE)</span>
            <span className="text-[10px] font-mono text-slate-500">Lower is better</span>
          </h4>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingHistory} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="epoch" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="linear" dataKey="train_loss" name="Train Loss" stroke="#818cf8" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="linear" dataKey="val_loss" name="Val Loss" stroke="#f43f5e" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
