const API_BASE = 'http://localhost:3000/api';

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || '请求失败');
  }
  return data;
}

const api = {
  getPositions: () => fetch(`${API_BASE}/positions`).then(handleResponse),
  
  getPositionById: (id) => fetch(`${API_BASE}/positions/${id}`).then(handleResponse),
  
  getCandidates: () => fetch(`${API_BASE}/candidates`).then(handleResponse),
  
  getCandidateById: (id) => fetch(`${API_BASE}/candidates/${id}`).then(handleResponse),
  
  getApplications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/applications?${query}`).then(handleResponse);
  },
  
  getApplicationById: (id) => fetch(`${API_BASE}/applications/${id}`).then(handleResponse),
  
  updateApplication: (id, data) => fetch(`${API_BASE}/applications/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  
  getMessages: (applicationId) => fetch(`${API_BASE}/messages/${applicationId}`).then(handleResponse),
  
  sendMessage: (data) => fetch(`${API_BASE}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  
  getStatistics: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/statistics?${query}`).then(handleResponse);
  },
  
  getSkills: () => fetch(`${API_BASE}/skills`).then(handleResponse)
};

window.api = api;