const http = require('http');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');

const { addUser, removeUser, getUser, getUsersInRoom, getRooms } = require('./users');
const router = require('./router');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';
const MAX_HISTORY_PER_ROOM = 50;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(router);

const roomHistory = new Map();

const createMessageId = () =>
  typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const pushRoomMessage = (room, msg) => {
  const list = roomHistory.get(room) || [];
  list.push(msg);
  if (list.length > MAX_HISTORY_PER_ROOM) {
    list.shift();
  }
  roomHistory.set(room, list);
};

const emitRoomsUpdate = () => {
  io.emit('roomsList', getRooms());
};

io.on('connection', (socket) => {
  socket.emit('roomsList', getRooms());

  socket.on('join', (payload, callback) => {
    const previousUser = getUser(socket.id);
    const { name, room, mode } = payload || {};
    const { error, user, replacedSocketId } = addUser({
      id: socket.id,
      name,
      room,
      mode: previousUser ? 'existing' : mode,
    });

    if (error) {
      if (typeof callback === 'function') callback(error);
      return;
    }

    if (replacedSocketId) {
      const oldSocket = io.sockets.sockets.get(replacedSocketId);
      if (oldSocket) {
        oldSocket.emit('sessionReplaced', 'You signed in from another tab or window.');
        oldSocket.disconnect(true);
      }
    }

    if (previousUser && previousUser.room !== user.room) {
      socket.leave(previousUser.room);
      io.to(previousUser.room).emit('message', {
        id: createMessageId(),
        user: 'admin',
        displayName: 'System',
        text: `${previousUser.displayName} moved to another room.`,
        timestamp: new Date().toISOString(),
      });
      io.to(previousUser.room).emit('roomData', {
        room: previousUser.room,
        users: getUsersInRoom(previousUser.room),
      });
      socket.broadcast.to(previousUser.room).emit('userTyping', {
        user: previousUser.name,
        displayName: previousUser.displayName,
        isTyping: false,
      });
    }

    socket.join(user.room);

    const history = roomHistory.get(user.room) || [];
    socket.emit('messageHistory', history);

    socket.emit('message', {
      id: createMessageId(),
      user: 'admin',
      displayName: 'System',
      text: `${user.displayName}, welcome to #${user.room}.`,
      timestamp: new Date().toISOString(),
    });

    socket.broadcast.to(user.room).emit('message', {
      id: createMessageId(),
      user: 'admin',
      displayName: 'System',
      text: `${user.displayName} has joined.`,
      timestamp: new Date().toISOString(),
    });

    io.to(user.room).emit('roomData', {
      room: user.room,
      users: getUsersInRoom(user.room),
    });

    emitRoomsUpdate();

    if (typeof callback === 'function') callback(null, user);
  });

  socket.on('sendMessage', (rawMessage, callback) => {
    const user = getUser(socket.id);
    if (!user) {
      if (typeof callback === 'function') callback('User session not found. Please rejoin.');
      return;
    }

    if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
      if (typeof callback === 'function') callback('Message cannot be empty.');
      return;
    }

    const text = rawMessage.trim().slice(0, 2000);
    const message = {
      id: createMessageId(),
      user: user.name,
      displayName: user.displayName,
      color: user.color,
      text,
      timestamp: new Date().toISOString(),
      reactions: {},
    };

    pushRoomMessage(user.room, message);
    io.to(user.room).emit('message', message);

    if (typeof callback === 'function') callback();
  });

  socket.on('typing', (isTyping) => {
    const user = getUser(socket.id);
    if (!user) return;

    socket.broadcast.to(user.room).emit('userTyping', {
      user: user.name,
      displayName: user.displayName,
      isTyping: Boolean(isTyping),
    });
  });

  socket.on('toggleReaction', ({ messageId, emoji } = {}) => {
    const user = getUser(socket.id);
    if (!user || !messageId || typeof emoji !== 'string') return;

    const history = roomHistory.get(user.room);
    if (!history) return;

    const target = history.find((m) => m.id === messageId);
    if (!target) return;

    if (!target.reactions) target.reactions = {};
    const current = new Set(target.reactions[emoji] || []);

    if (current.has(user.name)) {
      current.delete(user.name);
    } else {
      current.add(user.name);
    }

    if (current.size === 0) {
      delete target.reactions[emoji];
    } else {
      target.reactions[emoji] = Array.from(current);
    }

    io.to(user.room).emit('messageReaction', {
      messageId,
      reactions: target.reactions,
    });
  });

  socket.on('disconnect', () => {
    const user = removeUser(socket.id);

    if (user) {
      socket.broadcast.to(user.room).emit('userTyping', {
        user: user.name,
        displayName: user.displayName,
        isTyping: false,
      });
      io.to(user.room).emit('message', {
        id: createMessageId(),
        user: 'admin',
        displayName: 'System',
        text: `${user.displayName} has left.`,
        timestamp: new Date().toISOString(),
      });
      io.to(user.room).emit('roomData', {
        room: user.room,
        users: getUsersInRoom(user.room),
      });
      emitRoomsUpdate();
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
