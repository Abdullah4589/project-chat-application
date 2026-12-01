import React, { useState } from 'react';
import { Hash, Plus, X, ChevronDown } from 'lucide-react';
import { DEFAULT_ROOMS } from '../../config.js';
import './Sidebar.css';

const Sidebar = ({
  currentRoom,
  currentUser,
  users,
  roomsList,
  onSwitchRoom,
  isOpen,
  onClose,
}) => {
  const [newRoom, setNewRoom] = useState('');
  const [addingChannel, setAddingChannel] = useState(false);

  const roomMap = new Map();
  DEFAULT_ROOMS.forEach((r) => roomMap.set(r, 0));
  roomsList.forEach(({ room, count }) => roomMap.set(room, count));
  if (currentRoom && !roomMap.has(currentRoom)) {
    roomMap.set(currentRoom, users.length);
  }

  const allRooms = Array.from(roomMap.entries()).map(([room, count]) => ({
    room,
    count,
  }));

  const handleCreateRoom = (e) => {
    e.preventDefault();
    const cleaned = newRoom.trim().toLowerCase();
    if (!cleaned) return;
    onSwitchRoom(cleaned);
    setNewRoom('');
    setAddingChannel(false);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebarBackdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebarBrand">
          <div className="sidebarBrandLeft">
            <div className="workspaceTitleRow">
              <h1>Roomchat</h1>
              <ChevronDown size={15} className="workspaceChevron" />
            </div>
            <div className="workspaceUserRow">
              <span className="presenceDot" />
              <span>{currentUser}</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebarCloseBtn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebarScroll">
          <div className="sidebarSection">
            <div className="sidebarSectionTitle">
              <span>Channels</span>
              <button
                type="button"
                className="sidebarPlusBtn"
                onClick={() => setAddingChannel((prev) => !prev)}
                title="Add channel"
                aria-label="Add channel"
              >
                <Plus size={14} />
              </button>
            </div>

            {addingChannel && (
              <form className="newRoomForm" onSubmit={handleCreateRoom}>
                <input
                  type="text"
                  placeholder="channel-name"
                  value={newRoom}
                  maxLength={30}
                  autoFocus
                  onChange={(e) => setNewRoom(e.target.value)}
                />
                <button type="submit">Add</button>
              </form>
            )}

            <ul className="roomList">
              {allRooms.map(({ room, count }) => {
                const isActive = room === currentRoom;
                return (
                  <li key={room}>
                    <button
                      type="button"
                      className={`roomItem ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (!isActive) onSwitchRoom(room);
                        onClose();
                      }}
                    >
                      <span className="roomItemLeft">
                        <Hash size={14} className="roomHashIcon" />
                        <span className="roomItemName">{room}</span>
                      </span>
                      {count > 0 && <span className="roomItemCount">{count}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="sidebarSection">
            <div className="sidebarSectionTitle">
              <span>People in #{currentRoom}</span>
              <span className="countChip">{users.length}</span>
            </div>

            <ul className="memberList">
              {users.map((u) => {
                const display = u.displayName || u.name;
                const isMe = u.name === currentUser.trim().toLowerCase();
                return (
                  <li key={u.id || u.name} className="memberItem">
                    <span className="presenceDot" />
                    <span className="memberName">
                      {display}
                      {isMe && <span className="youTag">(you)</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
