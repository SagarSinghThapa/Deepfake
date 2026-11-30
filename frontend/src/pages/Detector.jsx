import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import ImagePreview from '../components/ImagePreview';
import PredictionCard from '../components/PredictionCard';
import LoadingState from '../components/LoadingState';
import ErrorState from '../components/ErrorState';
import { predictImage } from '../services/api';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Detector() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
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
      const result = await predictImage(selectedFile);
      setPrediction(result);
    } catch (err) {
      setError(err.message || 'The detector could not analyze this image.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Image Authenticity Detector
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Upload an image to evaluate visual feature artifacts using the UniversalFakeDetect ViT-L/14 architecture.
        </p>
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
                  <span>Analyze Image</span>
                </button>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <LoadingState
                title="Analyzing image..."
                subtitle="Extracting CLIP visual features and passing through UniversalFakeDetect classification head"
              />
            )}

            {/* Prediction Result */}
            {prediction && !isLoading && (
              <PredictionCard
                prediction={prediction}
                onReset={handleRemoveImage}
              />
            )}
          </div>
        )}
      </div>

      {/* Information / Guidance */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400 space-y-1.5">
        <div className="font-semibold text-slate-300">Accepted Formats & Limitations:</div>
        <ul className="list-disc list-inside space-y-1 text-slate-400">
          <li>Supported file types: JPEG, JPG, PNG, WEBP (Maximum size: 10 MB).</li>
          <li>Server executes genuine neural inference on local device hardware.</li>
          <li>All predictions represent probabilistic model evidence, not absolute authenticity proofs.</li>
        </ul>
      </div>
    </div>
  );
}
