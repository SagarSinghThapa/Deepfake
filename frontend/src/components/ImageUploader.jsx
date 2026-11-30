import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, AlertCircle } from 'lucide-react';

const MAX_SIZE_MB = 10;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUploader({ onImageSelected, onError }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const validateAndPassFile = (file) => {
    if (!file) return;

    // Check MIME type
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onError('Please upload a valid JPG, PNG, or WEBP image.');
      return;
    }

    // Check file size (10 MB)
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      onError(`Image exceeds the maximum allowed size of ${MAX_SIZE_MB} MB.`);
      return;
    }

    onImageSelected(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPassFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPassFile(e.target.files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-10 transition-all duration-200 text-center flex flex-col items-center justify-center min-h-[300px] ${
        isDragging
          ? 'border-indigo-500 bg-indigo-500/10'
          : 'border-slate-700/80 hover:border-indigo-500/60 bg-slate-900/40 hover:bg-slate-900/70'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleChange}
        className="hidden"
      />

      <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-indigo-600/20 transition-all duration-200 shadow-lg shadow-indigo-500/5">
        <UploadCloud className="w-8 h-8 text-indigo-400" />
      </div>

      <h3 className="text-lg font-semibold text-slate-200 mb-1">
        Choose an image or drag & drop here
      </h3>
      <p className="text-sm text-slate-400 mb-4 max-w-sm">
        Supports JPG, PNG, and WEBP formats up to 10 MB.
      </p>

      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
        <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
        <span>Click to browse files</span>
      </div>
    </div>
  );
}
