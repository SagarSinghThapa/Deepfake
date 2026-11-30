import React, { useState } from 'react';
import { CheckCircle2, XCircle, Filter, ImageIcon } from 'lucide-react';

export default function EvaluationTable({ results = [] }) {
  const [filter, setFilter] = useState('all'); // all, real, ai, correct, incorrect

  const filteredResults = results.filter((item) => {
    if (filter === 'real') return item.ground_truth === 'real';
    if (filter === 'ai') return item.ground_truth === 'ai_generated';
    if (filter === 'correct') return item.is_correct;
    if (filter === 'incorrect') return !item.is_correct;
    return true;
  });

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden shadow-xl">
      {/* Header & Filter Controls */}
      <div className="p-5 border-b border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            Individual Predictions ({results.length} Images)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Detailed ground truth comparison and raw outputs for each test image
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {[
            { id: 'all', label: `All (${results.length})` },
            { id: 'real', label: '10 Real' },
            { id: 'ai', label: '10 AI' },
            { id: 'correct', label: 'Correct' },
            { id: 'incorrect', label: 'Incorrect' },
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
              <th className="py-3 px-4">Image</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Ground Truth</th>
              <th className="py-3 px-4">Prediction</th>
              <th className="py-3 px-4">Model Score</th>
              <th className="py-3 px-4">Result</th>
              <th className="py-3 px-4">Generator / Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {filteredResults.map((row, idx) => {
              const isReal = row.ground_truth === 'real';
              const predIsReal = row.predicted_label === 'real';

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
                      <span className="font-mono text-slate-200 text-xs font-semibold">
                        {row.filename}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300 font-sans capitalize">
                    {row.subject}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase font-sans ${
                        isReal
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                          : 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/50'
                      }`}
                    >
                      {row.ground_truth_label}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase font-sans ${
                        predIsReal
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                          : 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/50'
                      }`}
                    >
                      {row.display_prediction}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-200 font-bold">
                    {row.model_score.toFixed(4)}
                  </td>
                  <td className="py-3 px-4">
                    {row.is_correct ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 font-sans">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-950/40 text-rose-400 border border-rose-800/40 font-sans">
                        <XCircle className="w-3.5 h-3.5" />
                        Incorrect
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-xs font-sans max-w-xs truncate" title={row.source}>
                    {row.generator}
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
