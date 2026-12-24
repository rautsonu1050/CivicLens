const AI_BASE_URL = (process.env.AI_ENGINE_URL || 'http://127.0.0.1:8001').replace(
  '://localhost:',
  '://127.0.0.1:'
);
const AI_TIMEOUT_MS = 30000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.headers || {}),
        ...(process.env.AI_INTERNAL_KEY && {
          'x-internal-key': process.env.AI_INTERNAL_KEY,
        }),
      },
    });

    if (!response.ok) {
      throw new Error(`AI engine responded with status ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    console.error('[AI Engine Error]', url, err.message);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkAIHealth() {
  try {
    return await fetchWithTimeout(`${AI_BASE_URL}/health`);
  } catch (err) {
    return { success: false, status: 'unavailable', error: err.message };
  }
}

export async function detectImageBuffer(
  buffer,
  mimeType = 'image/jpeg',
  filename = 'upload.jpg',
  categoryHint = ''
) {
  const form = new FormData();
  const blob = new Blob([buffer], { type: mimeType });
  form.append('file', blob, filename);
  if (categoryHint) {
    form.append('category_hint', categoryHint);
  }

  return fetchWithTimeout(`${AI_BASE_URL}/api/v1/detect`, {
    method: 'POST',
    body: form,
  });
}

export async function embedImageBuffer(buffer, mimeType = 'image/jpeg', filename = 'upload.jpg') {
  const form = new FormData();
  const blob = new Blob([buffer], { type: mimeType });
  form.append('file', blob, filename);

  return fetchWithTimeout(`${AI_BASE_URL}/api/v1/similarity/embed`, {
    method: 'POST',
    body: form,
  });
}

export async function scorePriorityRemote(factors) {
  return fetchWithTimeout(`${AI_BASE_URL}/api/v1/similarity/priority`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(factors),
  });
}