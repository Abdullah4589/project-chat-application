const activeUsers = [];
const knownUsers = new Map();

const AVATAR_COLORS = [
  '#2f5d50',
  '#8c4a32',
  '#3b5978',
  '#7a5c2e',
  '#5c4b73',
  '#4f6d4a',
  '#7f3e4b',
  '#3f6a73',
  '#6e5a49',
  '#4a5568',
];

const pickColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const addUser = ({ id, name, room, mode = 'new' } = {}) => {
  if (typeof name !== 'string' || typeof room !== 'string') {
    return { error: 'Username and room are required.' };
  }

  const displayName = name.trim();
  const normalizedName = displayName.toLowerCase();
  const normalizedRoom = room.trim().toLowerCase();
  const normalizedMode = mode === 'existing' ? 'existing' : 'new';

  if (!normalizedName || !normalizedRoom) {
    return { error: 'Username and room are required.' };
  }

  if (normalizedName.length > 30) {
    return { error: 'Username must be 30 characters or fewer.' };
  }

  if (normalizedRoom.length > 30) {
    return { error: 'Room name must be 30 characters or fewer.' };
  }

  if (normalizedName === 'admin') {
    return { error: 'Username "admin" is reserved.' };
  }

  const known = knownUsers.get(normalizedName);
  const existingActive = activeUsers.find((u) => u.name === normalizedName);

  if (normalizedMode === 'new') {
    if (known || (existingActive && existingActive.id !== id)) {
      return {
        error: 'Username already exists. Switch to "Existing User" to sign back in.',
      };
    }
  } else if (!known) {
    return {
      error: 'User not found. Switch to "New User" to create this username.',
    };
  }

  let replacedSocketId = null;

  // If this socket was already active, remove its old entry
  const prevSocketIdx = activeUsers.findIndex((u) => u.id === id);
  if (prevSocketIdx !== -1) {
    activeUsers.splice(prevSocketIdx, 1);
  }

  // If existing user is reconnecting from another tab/socket, take over the session
  const otherSocketIdx = activeUsers.findIndex(
    (u) => u.name === normalizedName && u.id !== id
  );
  if (otherSocketIdx !== -1) {
    replacedSocketId = activeUsers[otherSocketIdx].id;
    activeUsers.splice(otherSocketIdx, 1);
  }

  const finalDisplayName = known ? known.displayName : displayName;
  const finalColor = known ? known.color : pickColor(normalizedName);

  knownUsers.set(normalizedName, {
    name: normalizedName,
    displayName: finalDisplayName,
    color: finalColor,
    lastRoom: normalizedRoom,
    lastSeen: new Date().toISOString(),
  });

  const user = {
    id,
    name: normalizedName,
    displayName: finalDisplayName,
    room: normalizedRoom,
    color: finalColor,
  };

  activeUsers.push(user);

  return { user, replacedSocketId };
};

const removeUser = (id) => {
  const index = activeUsers.findIndex((user) => user.id === id);

  if (index !== -1) {
    const removed = activeUsers.splice(index, 1)[0];
    const known = knownUsers.get(removed.name);
    if (known) {
      known.lastSeen = new Date().toISOString();
    }
    return removed;
  }

  return null;
};

const getUser = (id) => activeUsers.find((user) => user.id === id) || null;

const getUsersInRoom = (room) => {
  if (typeof room !== 'string') return [];
  const normalizedRoom = room.trim().toLowerCase();
  return activeUsers.filter((user) => user.room === normalizedRoom);
};

const getRooms = () => {
  const counts = new Map();
  for (const user of activeUsers) {
    counts.set(user.room, (counts.get(user.room) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([room, count]) => ({ room, count }))
    .sort((a, b) => b.count - a.count || a.room.localeCompare(b.room));
};

const getKnownUsers = () => {
  const onlineNames = new Set(activeUsers.map((u) => u.name));
  return Array.from(knownUsers.values())
    .map((u) => ({
      name: u.name,
      displayName: u.displayName,
      color: u.color,
      lastRoom: u.lastRoom,
      online: onlineNames.has(u.name),
    }))
    .sort((a, b) => Number(b.online) - Number(a.online) || a.displayName.localeCompare(b.displayName));
};

const clearUsers = () => {
  activeUsers.length = 0;
  knownUsers.clear();
};

module.exports = {
  addUser,
  removeUser,
  getUser,
  getUsersInRoom,
  getRooms,
  getKnownUsers,
  clearUsers,
};
