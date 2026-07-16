// Central fetch wrapper for talking to the Spring Boot backend.
//
// In dev, Vite proxies "/api" to http://localhost:8080 (see vite.config.js),
// so relative URLs work out of the box both in dev and once built & served
// behind the same host as the backend. If you deploy the frontend separately
// from the backend, set VITE_API_BASE_URL to the backend's full origin.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

function getStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const user = getStoredUser();
  const headers = { ...(options.headers || {}) };

  const hasBody = options.body !== undefined && options.body !== null;
  if (hasBody && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (user) {
    if (!headers['X-User-Role']) headers['X-User-Role'] = user.role;
    if (!headers['X-User-Id']) headers['X-User-Id'] = String(user.id);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (networkError) {
    throw new ApiError(
      'Could not reach the server. Is the backend running on port 8080?',
      0
    );
  }

  if (response.status === 401) {
    localStorage.removeItem('user');
    if (path.startsWith('/api/auth/login')) {
      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json().catch(() => null)
        : await response.text().catch(() => null);
      const message =
        (payload && typeof payload === 'object' && payload.message) ||
        (typeof payload === 'string' && payload) ||
        'Invalid username or password';
      throw new ApiError(message, 401);
    }
    if (!window.location.pathname.startsWith('/login')) {
      window.location.href = '/login';
    }
    throw new ApiError('Session expired. Please log in again.', 401);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      (payload && typeof payload === 'object' && payload.message) ||
      (typeof payload === 'string' && payload) ||
      `Request failed (HTTP ${response.status})`;
    throw new ApiError(message, response.status);
  }

  return payload;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: (path) => request(path, { method: 'DELETE' }),
};

export { ApiError };
