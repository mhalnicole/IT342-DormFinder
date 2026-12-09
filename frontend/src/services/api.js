const BASE_URL = '/api';

export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('dormfinder_token');
  const headers = {
    ...(options.headers || {}),
  };

  const isFileUpload = options.body instanceof FormData;
  if (!isFileUpload) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(BASE_URL + endpoint, {
      ...options,
      headers,
    });
  } catch (networkError) {
    const error = new Error('No internet connection. Please check your connection and try again.');
    error.status = 0;
    throw error;
  }

  const data = await response.json().catch(() => null);

  if (response.status === 401 && token) {
    localStorage.removeItem('dormfinder_token');
    window.location.href = '/login?expired=true';
  }

  if (!response.ok) {
    let message = 'Something went wrong. Please try again.';
    if (data && data.message) {
      message = data.message;
    } else if (response.status >= 500) {
      message = 'The server is not reachable right now. Please try again in a minute.';
    }
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
  upload: (endpoint, formData) => request(endpoint, { method: 'POST', body: formData }),
};
