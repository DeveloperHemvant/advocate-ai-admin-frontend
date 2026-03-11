const getToken = () => localStorage.getItem('token');

function headers(includeAuth = true) {
  const h = { 'Content-Type': 'application/json' };
  if (includeAuth && getToken()) h.Authorization = `Bearer ${getToken()}`;
  return h;
}

export async function api(method, path, body = null) {
  const opts = { method, headers: headers() };
  if (body && method !== 'GET') opts.body = JSON.stringify(body);
  const res = await fetch(`/api${path}`, opts);
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const lawsApi = {
  list: (params) => api('GET', '/laws?' + new URLSearchParams(params).toString()),
  get: (id) => api('GET', `/laws/${id}`),
  create: (body) => api('POST', '/laws', body),
  update: (id, body) => api('PUT', `/laws/${id}`, body),
  delete: (id) => api('DELETE', `/laws/${id}`),
};

export const judgmentsApi = {
  list: (params) => api('GET', '/judgments?' + new URLSearchParams(params).toString()),
  get: (id) => api('GET', `/judgments/${id}`),
  create: (body) => api('POST', '/judgments', body),
};

export const draftsApi = {
  list: (params) => api('GET', '/drafts?' + new URLSearchParams(params).toString()),
  get: (id) => api('GET', `/drafts/${id}`),
  create: (body) => api('POST', '/drafts', body),
  update: (id, body) => api('PUT', `/drafts/${id}`, body),
  delete: (id) => api('DELETE', `/drafts/${id}`),
};

export const templatesApi = {
  list: (params) => api('GET', '/templates?' + new URLSearchParams(params).toString()),
  create: (body) => api('POST', '/templates', body),
  update: (id, body) => api('PUT', `/templates/${id}`, body),
};

export const questionsApi = {
  list: (params) => api('GET', '/questions?' + new URLSearchParams(params).toString()),
  create: (body) => api('POST', '/questions', body),
};

export const datasetsApi = {
  list: () => api('GET', '/datasets'),
  create: (body) => api('POST', '/datasets', body),
  get: (id) => api('GET', `/datasets/${id}`),
  delete: (id) => api('DELETE', `/datasets/${id}`),
  examples: (datasetId, params) =>
    api('GET', `/datasets/${datasetId}/examples?` + new URLSearchParams(params || {}).toString()),
  addExample: (datasetId, body) => api('POST', `/datasets/${datasetId}/examples`, body),
  updateExample: (exampleId, body) => api('PUT', `/datasets/examples/${exampleId}`, body),
  deleteExample: (exampleId) => api('DELETE', `/datasets/examples/${exampleId}`),
  importExamples: (datasetId, items) => api('POST', `/datasets/${datasetId}/examples:import`, { items }),
};

export const trainingRunsApi = {
  list: () => api('GET', '/training-runs'),
  create: (body) => api('POST', '/training-runs', body),
  get: (id) => api('GET', `/training-runs/${id}`),
  start: (id, body) => api('POST', `/training-runs/${id}/start`, body),
  results: (id) => api('GET', `/training-runs/${id}/results`),
};

export const embeddingsApi = {
  rebuild: (body) => api('POST', '/embeddings/rebuild', body),
};

export const evalsApi = {
  run: (datasetVersionId, body) => api('POST', `/evals/${datasetVersionId}/run`, body),
};
