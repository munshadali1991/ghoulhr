import { apiFetch } from '@/shared/api/httpClient';

function queryString(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export function getJdFormOptions() {
  return apiFetch('/jd/form-options');
}

export function listJdRequests({ status, page, limit } = {}) {
  return apiFetch(`/jd/requests${queryString({ status, page, limit })}`);
}

export function getJdRequest(id) {
  return apiFetch(`/jd/requests/${encodeURIComponent(id)}`);
}

export function createJdRequest(payload) {
  return apiFetch('/jd/requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateJdRequest(id, payload) {
  return apiFetch(`/jd/requests/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function submitJdRequest(id) {
  return apiFetch(`/jd/requests/${encodeURIComponent(id)}/submit`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function cancelJdRequest(id) {
  return apiFetch(`/jd/requests/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function fillJdRequest(id) {
  return apiFetch(`/jd/requests/${encodeURIComponent(id)}/fill`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function uploadJdCandidate(id, { name, email, file }) {
  const body = new FormData();
  body.append('name', name);
  body.append('email', email);
  body.append('file', file);
  return apiFetch(`/jd/requests/${encodeURIComponent(id)}/candidates`, {
    method: 'POST',
    body,
  });
}

export function getJdResume(requestId, candidateId) {
  return apiFetch(
    `/jd/requests/${encodeURIComponent(requestId)}/candidates/${encodeURIComponent(candidateId)}/resume`,
  );
}

export function getJdResumePreview(requestId, candidateId) {
  return apiFetch(
    `/jd/requests/${encodeURIComponent(requestId)}/candidates/${encodeURIComponent(candidateId)}/resume/preview`,
  );
}

export function shortlistJdCandidate(requestId, candidateId, note) {
  return apiFetch(
    `/jd/requests/${encodeURIComponent(requestId)}/candidates/${encodeURIComponent(candidateId)}/shortlist`,
    { method: 'POST', body: JSON.stringify({ note: note || undefined }) },
  );
}

export function rejectJdCandidate(requestId, candidateId, note) {
  return apiFetch(
    `/jd/requests/${encodeURIComponent(requestId)}/candidates/${encodeURIComponent(candidateId)}/reject`,
    { method: 'POST', body: JSON.stringify({ note: note || undefined }) },
  );
}

export function scheduleJdMeeting(requestId, candidateId, payload) {
  return apiFetch(
    `/jd/requests/${encodeURIComponent(requestId)}/candidates/${encodeURIComponent(candidateId)}/meeting`,
    { method: 'POST', body: JSON.stringify(payload) },
  );
}
