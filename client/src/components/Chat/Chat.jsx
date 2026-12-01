import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { API_URL, playNotificationSound } from '../../config.js';
import Sidebar from '../Sidebar/Sidebar.jsx';
import InfoBar from '../InfoBar/InfoBar.jsx';
import Messages from '../Messages/Messages.jsx';
import Input from '../Input/Input.jsx';
import './Chat.css';

const Chat = ({ theme, toggleTheme }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const nameParam = (searchParams.get('name') || '').trim();
  const roomParam = (searchParams.get('room') || '').trim().toLowerCase();
  const modeParam = searchParams.get('mode') === 'existing' ? 'existing' : 'new';

  const [users, setUsers] = useState([]);
  const [roomsList, setRoomsList] = useState([]);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [typingMap, setTypingMap] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [joinError, setJoinError] = useState('');

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('pulsechat_sound') !== 'false';
  });

  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const soundEnabledRef = useRef(soundEnabled);
  const modeRef = useRef(modeParam);

  useEffect(() => {
    modeRef.current = modeParam;
  }, [modeParam]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    localStorage.setItem('pulsechat_sound', String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    if (!nameParam || !roomParam) {
      navigate('/', { replace: true });
      return undefined;
    }

    const socket = io(API_URL, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit('join', { name: nameParam, room: roomParam, mode: modeRef.current }, (error) => {
        if (error) {
          setJoinError(error);
        } else {
          setJoinError('');
          if (modeRef.current === 'new') {
            modeRef.current = 'existing';
            setSearchParams(
              { name: nameParam, room: roomParam, mode: 'existing' },
              { replace: true }
            );
          }
        }
      });
    };

    const handleSessionReplaced = (reason) => {
      setJoinError(reason || 'Your session was opened in another tab.');
      setIsConnected(false);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleHistory = (history) => {
      setMessages(Array.isArray(history) ? history : []);
    };

    const handleMessage = (incoming) => {
      setMessages((prev) => [...prev, incoming]);
      const normalizedMe = nameParam.toLowerCase();
      if (
        soundEnabledRef.current &&
        incoming.user !== 'admin' &&
        incoming.user !== normalizedMe
      ) {
        playNotificationSound();
      }
    };

    const handleRoomData = ({ users: roomUsers }) => {
      setUsers(Array.isArray(roomUsers) ? roomUsers : []);
    };

    const handleRoomsList = (list) => {
      setRoomsList(Array.isArray(list) ? list : []);
    };

    const handleUserTyping = ({ user, displayName, isTyping }) => {
      setTypingMap((prev) => {
        const next = { ...prev };
        if (isTyping) {
          next[user] = displayName || user;
        } else {
          delete next[user];
        }
        return next;
      });
    };

    const handleReaction = ({ messageId, reactions }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
      );
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('sessionReplaced', handleSessionReplaced);
    socket.on('messageHistory', handleHistory);
    socket.on('message', handleMessage);
    socket.on('roomData', handleRoomData);
    socket.on('roomsList', handleRoomsList);
    socket.on('userTyping', handleUserTyping);
    socket.on('messageReaction', handleReaction);

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('sessionReplaced', handleSessionReplaced);
      socket.off('messageHistory', handleHistory);
      socket.off('message', handleMessage);
      socket.off('roomData', handleRoomData);
      socket.off('roomsList', handleRoomsList);
      socket.off('userTyping', handleUserTyping);
      socket.off('messageReaction', handleReaction);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [nameParam, roomParam, navigate]);

  const handleTyping = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.emit('typing', true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing', false);
    }, 1500);
  }, []);

  const sendMessage = (event) => {
    event.preventDefault();
    const socket = socketRef.current;
    if (!socket || !message.trim()) return;

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socket.emit('typing', false);

    socket.emit('sendMessage', message, (error) => {
      if (error) {
        setJoinError(error);
      } else {
        setMessage('');
      }
    });
  };

  const handleSwitchRoom = (targetRoom) => {
    setMessages([]);
    setTypingMap({});
    setSearchQuery('');
    setSearchParams({ name: nameParam, room: targetRoom, mode: 'existing' });
  };

  const handleToggleReaction = (messageId, emoji) => {
    socketRef.current?.emit('toggleReaction', { messageId, emoji });
  };

  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}/?room=${encodeURIComponent(roomParam)}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // Fallback for non-HTTPS contexts
      window.prompt('Copy room invite link:', inviteUrl);
    }
  };

  const handleLeave = () => {
    navigate('/');
  };

  const typingUsers = Object.values(typingMap);

  return (
    <div className="chatShell">
      <Sidebar
        currentRoom={roomParam}
        currentUser={nameParam}
        users={users}
        roomsList={roomsList}
        onSwitchRoom={handleSwitchRoom}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="chatMain">
        <InfoBar
          room={roomParam}
          userCount={users.length}
          isConnected={isConnected}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          copiedInvite={copiedInvite}
          onCopyInvite={handleCopyInvite}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          theme={theme}
          toggleTheme={toggleTheme}
          onLeave={handleLeave}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {joinError && (
          <div className="chatBannerError" role="alert">
            <span>{joinError}</span>
            <button type="button" onClick={() => navigate('/')}>
              Back to Join
            </button>
          </div>
        )}

        <Messages
          messages={messages}
          currentUser={nameParam}
          searchQuery={searchQuery}
          typingUsers={typingUsers}
          onToggleReaction={handleToggleReaction}
        />

        <Input
          message={message}
          setMessage={setMessage}
          sendMessage={sendMessage}
          onTyping={handleTyping}
          room={roomParam}
        />
      </main>
    </div>
  );
};

export default Chat;
