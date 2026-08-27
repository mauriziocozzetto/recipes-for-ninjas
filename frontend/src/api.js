const API = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers: options.body instanceof FormData
      ? {}
      : { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.detail) detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }

  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  return contentType.includes('application/json') ? res.json() : res.text();
}

export const api = {
  recipes: () => request('/recipes'),
  recipe: (id) => request(`/recipes/${id}`),
  createRecipe: (formData) =>
    request('/recipes', { method: 'POST', body: formData }),
  updateRecipe: (id, data) =>
    request(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRecipe: (id) => request(`/recipes/${id}`, { method: 'DELETE' }),
  register: (data) =>
    request('/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) =>
    request('/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/logout', { method: 'POST' }),
  me: () => request('/me'),
  deleteAccount: () => request('/account', { method: 'DELETE' }),
};