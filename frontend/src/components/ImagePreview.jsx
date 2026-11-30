import React from 'react';
import { Trash2, RefreshCw, FileText } from 'lucide-react';

export default function ImagePreview({ imageFile, previewUrl, onReplace, onRemove, disabled }) {
  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  return (
    <div className="relative rounded-2xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col items-center">
      {/* Preview Container */}
      <div className="relative w-full max-h-[380px] rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-800/80 shadow-inner">
        <img
          src={previewUrl}
          alt="Uploaded preview"
          className="max-h-[360px] w-auto max-w-full object-contain rounded-lg transition-transform duration-300"
        />
      </div>

      {/* Image Details Bar */}
      <div className="w-full mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 px-2">
        <div className="flex items-center space-x-2 text-xs text-slate-400 truncate max-w-xs sm:max-w-md">
          <FileText className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="font-medium text-slate-200 truncate">{imageFile.name}</span>
          <span>•</span>
          <span>{formatSize(imageFile.size)}</span>
          <span>•</span>
          <span className="uppercase text-slate-500 font-mono text-[10px]">
            {imageFile.type.split('/')[1]}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={onReplace}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700/60 transition-colors disabled:opacity-50"
            title="Choose a different image"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Replace</span>
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 bg-rose-950/30 hover:bg-rose-900/40 border border-rose-800/40 transition-colors disabled:opacity-50"
            title="Remove image"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
