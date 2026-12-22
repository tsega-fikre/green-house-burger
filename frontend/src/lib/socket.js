import { io } from 'socket.io-client';

let socket = null;

// In dev, Vite runs on a different port than the backend.
// Use VITE_API_URL if set, otherwise fall back to same origin (works in production).
const SOCKET_URL = import.meta.env.VITE_API_URL || window.location.origin;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket'],
    });
  }
  return socket;
}

export function connectSocket(role, userId) {
  const s = getSocket();
  if (!s.connected) s.connect();
  s.emit('join:role', { role, userId });
  return s;
}

export function trackOrder(orderId) {
  const s = getSocket();
  if (!s.connected) s.connect();
  s.emit('track:order', { orderId });
  return s;
}

export function disconnectSocket() {
  if (socket?.connected) socket.disconnect();
}
