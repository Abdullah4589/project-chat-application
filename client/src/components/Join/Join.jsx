import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Hash, Sun, Moon, UserPlus, UserCheck } from 'lucide-react';
import { API_URL, DEFAULT_ROOMS, getInitials } from '../../config.js';
import './Join.css';

const Join = ({ theme, toggleTheme }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [mode, setMode] = useState(() =>
    searchParams.get('mode') === 'existing' ? 'existing' : 'new'
  );
  const [name, setName] = useState('');
  const [room, setRoom] = useState(() => searchParams.get('room') || 'general');
  const [activeRooms, setActiveRooms] = useState([]);
  const [knownUsers, setKnownUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/rooms`)
      .then((res) => (res.ok ? res.json() : { rooms: [] }))
      .then((data) => {
        if (active && Array.isArray(data.rooms)) {
          setActiveRooms(data.rooms);
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/users`)
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data) => {
        if (active && Array.isArray(data.users)) {
          setKnownUsers(data.users);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const roomMap = new Map();
  DEFAULT_ROOMS.forEach((r) => roomMap.set(r, 0));
  activeRooms.forEach(({ room: r, count }) => roomMap.set(r, count));
  const mergedRooms = Array.from(roomMap.entries()).map(([r, count]) => ({ room: r, count }));

  const handleSelectExistingUser = (user) => {
    setName(user.displayName);
    if (user.lastRoom) {
      setRoom(user.lastRoom);
    }
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedRoom = room.trim().toLowerCase();

    if (!trimmedName || !trimmedRoom) {
      setError('Please enter both your display name and a channel.');
      return;
    }

    if (trimmedName.toLowerCase() === 'admin') {
      setError('The name "admin" is reserved.');
      return;
    }

    setError('');
    navigate(
      `/chat?name=${encodeURIComponent(trimmedName)}&room=${encodeURIComponent(
        trimmedRoom
      )}&mode=${mode}`
    );
  };

  return (
    <div className="slackJoinPage">
      <header className="slackJoinHeader">
        <div className="slackLogoMark">
          <span className="slackHashTile">#</span>
          <span>roomchat</span>
        </div>

        <button
          type="button"
          className="slackThemeToggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>
      </header>

      <main className="slackJoinMain">
        <div className="slackJoinHeading">
          <h1>Sign in to Roomchat</h1>
          <p>
            {mode === 'new'
              ? 'Create a new display name and pick a channel to get started.'
              : 'Welcome back — enter your existing username to rejoin without a password.'}
          </p>
        </div>

        <div className="modeTabs" role="tablist" aria-label="Sign in mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'new'}
            className={`modeTab ${mode === 'new' ? 'active' : ''}`}
            onClick={() => {
              setMode('new');
              setError('');
            }}
          >
            <UserPlus size={15} />
            <span>New User</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'existing'}
            className={`modeTab ${mode === 'existing' ? 'active' : ''}`}
            onClick={() => {
              setMode('existing');
              setError('');
            }}
          >
            <UserCheck size={15} />
            <span>Existing User</span>
            {knownUsers.length > 0 && (
              <span className="modeTabCount">{knownUsers.length}</span>
            )}
          </button>
        </div>

        <form className="slackJoinForm" onSubmit={handleSubmit}>
          {mode === 'existing' && knownUsers.length > 0 && (
            <div className="knownUsersBlock">
              <span className="slackPickerLabel">Select your profile</span>
              <div className="knownUsersList">
                {knownUsers.map((u) => {
                  const selected = name.trim().toLowerCase() === u.name;
                  return (
                    <button
                      key={u.name}
                      type="button"
                      className={`knownUserChip ${selected ? 'selected' : ''}`}
                      onClick={() => handleSelectExistingUser(u)}
                    >
                      <span
                        className="knownUserAvatar"
                        style={{ backgroundColor: u.color }}
                      >
                        {getInitials(u.displayName)}
                      </span>
                      <span className="knownUserName">{u.displayName}</span>
                      {u.online && <span className="knownUserDot" title="Currently active" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="slackField">
            <label htmlFor="join-name">
              {mode === 'new' ? 'New display name' : 'Existing username'}
            </label>
            <input
              id="join-name"
              type="text"
              placeholder={mode === 'new' ? 'e.g. Alex Chen' : 'Enter your existing username'}
              value={name}
              maxLength={30}
              autoFocus
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          <div className="slackField">
            <label htmlFor="join-room">Channel</label>
            <div className="slackInputWrap">
              <Hash size={15} className="slackInputHash" />
              <input
                id="join-room"
                type="text"
                placeholder="general"
                value={room}
                maxLength={30}
                onChange={(e) => {
                  setRoom(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>
          </div>

          <div className="slackChannelsPicker">
            <span className="slackPickerLabel">Available channels</span>
            <div className="slackChannelChips">
              {mergedRooms.map(({ room: r, count }) => {
                const selected = room.trim().toLowerCase() === r;
                return (
                  <button
                    key={r}
                    type="button"
                    className={`slackChannelChip ${selected ? 'selected' : ''}`}
                    onClick={() => setRoom(r)}
                  >
                    <Hash size={13} />
                    <span>{r}</span>
                    {count > 0 && <span className="slackChipCount">{count}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="slackJoinError" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="slackSubmitBtn">
            {mode === 'new'
              ? `Create & Join #${room.trim().toLowerCase() || 'channel'}`
              : `Sign Back In to #${room.trim().toLowerCase() || 'channel'}`}
          </button>
        </form>
      </main>
    </div>
  );
};

export default Join;
