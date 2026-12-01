const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Handles API errors and translates them to user-friendly messages.
 */
function handleApiError(error, defaultMsg) {
  if (error.response) {
    const detail = error.response.data?.detail;
    if (detail) return detail;
    return `Server returned error (${error.response.status}).`;
  }
  if (error.request || error.message?.includes('NetworkError') || error.message?.includes('Failed to fetch')) {
    return 'Unable to connect to the detection service. Please ensure the backend is running.';
  }
  return error.message || defaultMsg;
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`Health check failed with status ${res.status}`);
    return await res.json();
  } catch (err) {
    throw new Error(handleApiError(err, 'Unable to connect to the detection service.'));
  }
}

export async function getModelsInfo() {
  try {
    const res = await fetch(`${API_BASE}/models`);
    if (!res.ok) throw new Error(`Failed to load models info: status ${res.status}`);
    return await res.json();
  } catch (err) {
    throw new Error(handleApiError(err, 'Could not retrieve models metadata.'));
  }
}

export async function getModelInfo() {
  try {
    const res = await fetch(`${API_BASE}/model-info`);
    if (!res.ok) throw new Error(`Failed to load model info: status ${res.status}`);
    return await res.json();
  } catch (err) {
    throw new Error(handleApiError(err, 'Could not retrieve model details.'));
  }
}

export async function predictImage(file) {
  // Uses /predict/compare for full comparative results
  return predictCompare(file);
}

export async function predictCustomCNN(file, includeActivations = true) {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/predict/custom-cnn?include_activations=${includeActivations}`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Custom CNN could not analyze this image.');
    }
    return data;
  } catch (err) {
    throw new Error(handleApiError(err, 'Custom CNN could not analyze this image.'));
  }
}

export async function predictUnivFD(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/predict/univfd`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'UniversalFakeDetect could not analyze this image.');
    }
    return data;
  } catch (err) {
    throw new Error(handleApiError(err, 'UniversalFakeDetect could not analyze this image.'));
  }
}

export async function predictCompare(file, includeActivations = true) {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/predict/compare?include_activations=${includeActivations}`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Dual-model analysis failed on the server.');
    }
    return data;
  } catch (err) {
    throw new Error(handleApiError(err, 'Dual-model analysis failed on the server.'));
  }
}

export async function getEvaluation() {
  try {
    const res = await fetch(`${API_BASE}/evaluate/compare`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Failed to retrieve evaluation results.');
    }
    return data;
  } catch (err) {
    throw new Error(handleApiError(err, 'Unable to load evaluation data.'));
  }
}

export async function runEvaluation() {
  try {
    const res = await fetch(`${API_BASE}/evaluate/compare`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Evaluation failed on the server.');
    }
    return data;
  } catch (err) {
    throw new Error(handleApiError(err, 'Failed to complete evaluation experiment.'));
  }
}
