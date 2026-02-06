const API_URL = import.meta.env.VITE_API_URL;

export async function apiGet(action, params = {}, token) {
  const url = new URL(API_URL);
  url.searchParams.set('action', action);
  url.searchParams.set('token', token);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url);
  const data = await res.json();
  if (data.status === 'error') throw new Error(data.error);
  return data.data;
}

export async function apiPost(action, body, token) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, token, ...body }),
  });
  const data = await res.json();
  if (data.status === 'error') throw new Error(data.error);
  return data.data;
}
