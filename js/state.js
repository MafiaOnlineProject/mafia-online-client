const STORAGE_KEY = 'mafia_session';

export const state = {
  token: null,
  user: null,
  currentRoom: null,
  selectedTargetId: null,
  clockOffset: 0,
  chat: null
};

export function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state.token = parsed.token || null;
    state.user = parsed.user || null;
  } catch {
    clearSession();
  }
}

export function saveSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
}

export function clearSession() {
  state.token = null;
  state.user = null;
  state.currentRoom = null;
  state.selectedTargetId = null;
  state.chat = null;
  localStorage.removeItem(STORAGE_KEY);
}