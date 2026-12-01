import React, { useState } from 'react';
import { CheckCircle2, XCircle, Filter, GitCompare, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function ComparativeEvaluationTable({ cnnResults = [], univfdResults = [] }) {
  const [filter, setFilter] = useState('all'); // all, agree, disagree, real, ai

  // Merge the two result arrays by filename
  const merged = cnnResults.map((cnnItem) => {
    const univItem = univfdResults.find((u) => u.filename === cnnItem.filename) || {};
    const agree = cnnItem.predicted_label === univItem.predicted_label;
    return {
      filename: cnnItem.filename,
      subject: cnnItem.subject || univItem.subject || 'Sample',
      ground_truth: cnnItem.ground_truth,
      ground_truth_label: cnnItem.ground_truth_label,
      cnn_label: cnnItem.predicted_label,
      cnn_display: cnnItem.display_label,
      cnn_score: cnnItem.model_score,
      cnn_correct: cnnItem.is_correct,
      cnn_time: cnnItem.inference_ms,
      univ_label: univItem.predicted_label,
      univ_display: univItem.display_label,
      univ_score: univItem.model_score,
      univ_correct: univItem.is_correct,
      univ_time: univItem.inference_ms,
      agreement: agree,
    };
  });

  const filtered = merged.filter((item) => {
    if (filter === 'agree') return item.agreement;
    if (filter === 'disagree') return !item.agreement;
    if (filter === 'real') return item.ground_truth === 'real';
    if (filter === 'ai') return item.ground_truth === 'ai_generated';
    return true;
  });

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden shadow-xl">
      {/* Header & Filter Controls */}
      <div className="p-5 border-b border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-100">
              Comparative Benchmark Results (20 Images)
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Dual Inferences
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Side-by-side ground truth verification across both models on held-out images
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {[
            { id: 'all', label: `All (${merged.length})` },
            { id: 'disagree', label: `Disagreements (${merged.filter((m) => !m.agreement).length})` },
            { id: 'agree', label: `Consensus (${merged.filter((m) => m.agreement).length})` },
            { id: 'real', label: '10 Real' },
            { id: 'ai', label: '10 AI' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                filter === btn.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/40 text-slate-400 uppercase tracking-wider font-semibold text-[11px]">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Sample</th>
              <th className="py-3 px-4">Ground Truth</th>
              <th className="py-3 px-4 text-indigo-300">Custom CNN (Scratch)</th>
              <th className="py-3 px-4 text-violet-300">UnivFD (Pretrained)</th>
              <th className="py-3 px-4 text-center">Consensus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {filtered.map((row, idx) => {
              const isReal = row.ground_truth === 'real';

              return (
                <tr
                  key={row.filename}
                  className="hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4 text-slate-500 text-[11px] font-sans">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2.5 font-sans">
                      <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-800 border border-slate-700/60 shrink-0 flex items-center justify-center">
                        <img
                          src={`/api/dataset-images/${isReal ? 'real' : 'ai'}/${row.filename}`}
                          alt={row.filename}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                      <div>
                        <span className="font-mono text-slate-200 text-xs font-semibold block">
                          {row.filename}
                        </span>
                        <span className="text-[11px] text-slate-400 capitalize">
                          {row.subject}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Ground Truth */}
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${
                        isReal
                          ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                          : 'bg-amber-950/40 text-amber-400 border border-amber-800/40'
                      }`}
                    >
                      {row.ground_truth_label}
                    </span>
                  </td>

                  {/* Custom CNN Output */}
                  <td className="py-3 px-4 font-sans">
                    <div className="flex items-center gap-2">
                      {row.cnn_correct ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <div>
                        <span className={`text-xs font-semibold ${row.cnn_label === 'real' ? 'text-emerald-300' : 'text-amber-300'}`}>
                          {row.cnn_display}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 block">
                          Score: {(row.cnn_score).toFixed(4)} ({row.cnn_time?.toFixed(1)}ms)
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* UnivFD Output */}
                  <td className="py-3 px-4 font-sans">
                    <div className="flex items-center gap-2">
                      {row.univ_correct ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <div>
                        <span className={`text-xs font-semibold ${row.univ_label === 'real' ? 'text-emerald-300' : 'text-amber-300'}`}>
                          {row.univ_display}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 block">
                          Score: {(row.univ_score).toFixed(4)} ({row.univ_time?.toFixed(1)}ms)
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Agreement */}
                  <td className="py-3 px-4 text-center">
                    {row.agreement ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-800/40">
                        <CheckCircle2 className="w-3 h-3" /> Agree
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/40 text-amber-400 border border-amber-800/40">
                        <AlertTriangle className="w-3 h-3" /> Disagree
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
