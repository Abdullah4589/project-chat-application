export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const DEFAULT_ROOMS = ['general', 'tech', 'design', 'random'];

export const QUICK_EMOJIS = [
  '😀', '😂', '😍', '🥳', '😎', '🤔', '🙌', '👏',
  '👍', '❤️', '🔥', '✨', '🎉', '🚀', '💡', '👀',
  '💯', '🤝', '☕', '⚡', '🎯', '🛠️', '📌', '✅',
];

export const REACTION_EMOJIS = ['👍', '❤️', '😂', '🔥', '🎉'];

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const formatTime = (isoString) => {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export const playNotificationSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
};
