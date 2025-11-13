const BASE_URL = 'https://notes-api.dicoding.dev/v2';

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const defaultHeaders = { 'Content-Type': 'application/json' };
  const opts = {
    headers: { ...defaultHeaders, ...(options.headers || {}) },
    ...options,
  };

  const res = await fetch(url, opts);
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HTTP ${res.status} - ${errText}`);
  }
  return res.json();
}

export async function getNotes() {
  const data = await request('/notes', { method: 'GET' });
  return data.data;
}

export async function getArchivedNotes() {
  const data = await request('/notes/archived', { method: 'GET' });
  return data.data;
}

export async function createNote({ title, body }) {
  const data = await request('/notes', {
    method: 'POST',
    body: JSON.stringify({ title, body }),
  });
  return data.data;
}

export async function deleteNote(id) {
  await request(`/notes/${id}`, { method: 'DELETE' });
  return true;
}

export async function archiveNote(id) {
  await request(`/notes/${id}/archive`, { method: 'POST' });
  return true;
}

export async function unarchiveNote(id) {
  await request(`/notes/${id}/unarchive`, { method: 'POST' });
  return true;
}