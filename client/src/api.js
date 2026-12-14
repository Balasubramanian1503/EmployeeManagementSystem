async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    // An expired session anywhere in the app sends the user back to sign-in.
    if (res.status === 401 && !path.startsWith('/auth/')) {
      window.dispatchEvent(new Event('session-expired'));
    }
    const error = new Error(data?.error ?? `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  session: () =>
    request('/auth/me').then(
      (data) => data.user,
      (err) => {
        if (err.status === 401) return null;
        throw err;
      },
    ),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  list: (query) => request(`/employees?${new URLSearchParams(query)}`),
  create: (body) => request('/employees', { method: 'POST', body }),
  update: (id, body) => request(`/employees/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
};
