import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import ImagePreview from '../components/ImagePreview';
import PredictionCard from '../components/PredictionCard';
import ComparePredictionCards from '../components/ComparePredictionCards';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import { predictCompare, predictCustomCNN, predictUnivFD } from '../services/api';
import { Sparkles, ArrowRight, ShieldCheck, GitCompare, Cpu, Layers } from 'lucide-react';

export default function Detector() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [mode, setMode] = useState('compare'); // 'compare', 'custom_cnn', 'univfd'
  const [error, setError] = useState(null);

  const handleImageSelected = (file) => {
    setError(null);
    setPrediction(null);
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setPrediction(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      if (mode === 'compare') {
        const result = await predictCompare(selectedFile, true);
        setPrediction({ type: 'compare', data: result });
      } else if (mode === 'custom_cnn') {
        const result = await predictCustomCNN(selectedFile, true);
        setPrediction({ type: 'single', data: result });
      } else {
        const result = await predictUnivFD(selectedFile);
        setPrediction({ type: 'single', data: result });
      }
    } catch (err) {
      setError(err.message || 'The detector could not analyze this image.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-1">
          <GitCompare className="w-3.5 h-3.5" />
          <span>Comparative Detection Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Image Authenticity Detector
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Upload an image to analyze it with our primary pretrained detector (<strong>UniversalFakeDetect</strong>, CLIP ViT-L/14), alongside an expandable experimental comparison from Custom CNN V2.
        </p>
      </div>

      {/* Model Mode Selector */}
      <div className="flex justify-center">
        <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => { setMode('compare'); setPrediction(null); }}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
              mode === 'compare'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>UniversalFakeDetect (Primary + Comparison)</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('univfd'); setPrediction(null); }}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
              mode === 'univfd'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>UnivFD Only</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('custom_cnn'); setPrediction(null); }}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
              mode === 'custom_cnn'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Custom CNN V2 (Experimental)</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && <ErrorState message={error} onRetry={selectedFile ? handleAnalyze : null} />}

      {/* Main Workflow Area */}
      <div className="space-y-6">
        {!selectedFile ? (
          <ImageUploader
            onImageSelected={handleImageSelected}
            onError={(msg) => setError(msg)}
          />
        ) : (
          <div className="space-y-6">
            {/* Image Preview Card */}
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
              disabled={isLoading}
            />

            {/* Analyze Action Bar (when not yet predicted) */}
            {!prediction && !isLoading && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/20 transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {mode === 'compare' ? 'Analyze Image' : 'Analyze Image'}
                  </span>
                </button>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <LoadingState
                title="Analyzing image..."
                subtitle={
                  mode === 'compare'
                    ? 'Validating image → Running Custom CNN V2 → Running UniversalFakeDetect → Comparing results'
                    : mode === 'custom_cnn'
                    ? 'Validating image → Passing through Custom CNN V2 (High-Pass Stem + 4 Residual Stages)'
                    : 'Validating image → Extracting CLIP ViT-L/14 features → Running UnivFD linear head'
                }
              />
            )}

            {/* Prediction Result */}
            {prediction && !isLoading && (
              prediction.type === 'compare' ? (
                <ComparePredictionCards
                  result={prediction.data}
                  onReset={handleRemoveImage}
                />
              ) : (
                <PredictionCard
                  prediction={prediction.data}
                  onReset={handleRemoveImage}
                />
              )
            )}
          </div>
        )}
      </div>

      {/* Information / Guidance */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400 space-y-1.5">
        <div className="font-semibold text-slate-300">Accepted Formats & Limitations:</div>
        <ul className="list-disc list-inside space-y-1 text-slate-400">
          <li>Supported file types: JPEG, JPG, PNG, WEBP (Maximum size: 10 MB).</li>
          <li>Server executes genuine neural inference on local device hardware (zero simulated scores).</li>
          <li>All predictions represent probabilistic model evidence, not absolute authenticity proofs.</li>
        </ul>
      </div>
    </div>
  );
}
