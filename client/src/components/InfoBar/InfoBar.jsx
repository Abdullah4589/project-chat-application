import React from 'react';
import {
  Hash,
  Users,
  Search,
  X,
  Link2,
  Check,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  LogOut,
  Menu,
} from 'lucide-react';
import './InfoBar.css';

const InfoBar = ({
  room,
  userCount,
  isConnected,
  searchOpen,
  setSearchOpen,
  searchQuery,
  setSearchQuery,
  copiedInvite,
  onCopyInvite,
  soundEnabled,
  onToggleSound,
  theme,
  toggleTheme,
  onLeave,
  onOpenSidebar,
}) => (
  <header className="infoBar">
    <div className="infoBarLeft">
      <button
        type="button"
        className="iconBtn mobileMenuBtn"
        onClick={onOpenSidebar}
        aria-label="Open sidebar"
      >
        <Menu size={18} />
      </button>

      <div className="roomTitleGroup">
        <div className="roomTitleRow">
          <Hash size={18} className="roomHash" />
          <h2>{room}</h2>
          <span
            className={`statusBadge ${isConnected ? 'online' : 'offline'}`}
            title={isConnected ? 'Connected' : 'Reconnecting...'}
          >
            <span className="statusDot" />
            {isConnected ? 'Live' : 'Offline'}
          </span>
        </div>
        <span className="roomSubtitle">
          <Users size={12} />
          {userCount} {userCount === 1 ? 'member' : 'members'} online
        </span>
      </div>
    </div>

    <div className="infoBarRight">
      {searchOpen ? (
        <div className="searchBox">
          <Search size={15} className="searchBoxIcon" />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            autoFocus
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            type="button"
            className="searchClearBtn"
            onClick={() => {
              setSearchQuery('');
              setSearchOpen(false);
            }}
            aria-label="Close search"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="iconBtn"
          onClick={() => setSearchOpen(true)}
          title="Search messages"
          aria-label="Search messages"
        >
          <Search size={17} />
        </button>
      )}

      <button
        type="button"
        className={`iconBtn ${copiedInvite ? 'active' : ''}`}
        onClick={onCopyInvite}
        title={copiedInvite ? 'Invite link copied!' : 'Copy room invite link'}
        aria-label="Copy invite link"
      >
        {copiedInvite ? <Check size={17} /> : <Link2 size={17} />}
      </button>

      <button
        type="button"
        className={`iconBtn ${soundEnabled ? 'active' : ''}`}
        onClick={onToggleSound}
        title={soundEnabled ? 'Mute notification sounds' : 'Enable notification sounds'}
        aria-label="Toggle notification sounds"
      >
        {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
      </button>

      <button
        type="button"
        className="iconBtn"
        onClick={toggleTheme}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      <button
        type="button"
        className="iconBtn leaveBtn"
        onClick={onLeave}
        title="Leave chat"
        aria-label="Leave chat"
      >
        <LogOut size={17} />
      </button>
    </div>
  </header>
);

export default InfoBar;
