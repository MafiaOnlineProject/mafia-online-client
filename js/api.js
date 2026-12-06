import { API_BASE_URL } from './config.js';
import { state } from './state.js';

const REQUEST_TIMEOUT_MS = 10 * 1000;

async function request(endpoint, option = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  let res;
  let data;
  try {
    res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...option,
      headers: { ...headers, ...(option.headers || {}) },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
    data = await res.json().catch((e) => {
      if (e.name === 'SyntaxError') return {};
      throw e;
    });
  } catch (e) {
    const isTimeout = e.name === 'TimeoutError' || e.name === 'AbortError';
    throw new Error(isTimeout
      ? 'Сервер не отвечает, проверьте соединение'
      : 'Нет связи с сервером');
  }

  if (!res.ok) {
    const err = new Error(data.error || 'Ошибка запроса');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  if (data.serverTime) {
    state.clockOffset = data.serverTime - Date.now();
  }

  return data;
}

export const api = {
  getMessages: (roomId, after, scope) =>
    request(`/rooms/${roomId}/messages?after=${after}&scope=${encodeURIComponent(scope)}`),
  sendMessage: (roomId, text) =>
    request(`/rooms/${roomId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text })
    }),
  register: (username) =>
    request('/auth/register', { 
      method: 'POST', 
      body: JSON.stringify({ username }) 
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/me'),
  getRooms: () => request('/rooms'),
  createRoom: (name, settings) =>
    request('/rooms', {
      method: 'POST',
      body: JSON.stringify({ name, settings })
    }),
  joinRoom: (roomId) => request(`/rooms/${roomId}/join`, { method: 'POST' }),
  joinByCode: (code) =>
    request('/rooms/join-by-code', {
      method: 'POST',
      body: JSON.stringify({ code })
    }),
  leaveRoom: (roomId) => request(`/rooms/${roomId}/leave`, { method: 'POST' }),
  getRoom: (roomId) => request(`/rooms/${roomId}`),
  addBot: (roomId) => request(`/rooms/${roomId}/add-bot`, { method: 'POST' }),
  kickPlayer: (roomId, targetId) =>
    request(`/rooms/${roomId}/kick`, {
      method: 'POST',
      body: JSON.stringify({ targetId })
    }),
  updateRoomSettings: (roomId, name, settings) =>
    request(`/rooms/${roomId}/settings`, {
      method: 'PATCH',
      body: JSON.stringify({ name, settings })
    }),
  startGame: (roomId) => request(`/rooms/${roomId}/start`, { method: 'POST' }),
  restartGame: (roomId) => request(`/rooms/${roomId}/restart`, { method: 'POST' }),
  sendAction: (roomId, targetId) =>
    request(`/rooms/${roomId}/action`, {
      method: 'POST',
      body: JSON.stringify({ targetId })
    })
};