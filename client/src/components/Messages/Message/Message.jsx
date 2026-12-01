import React from 'react';
import { REACTION_EMOJIS, getInitials, formatTime } from '../../../config.js';
import './Message.css';

const Message = ({ message, currentUser, isGrouped, onToggleReaction }) => {
  const { id, text, user, displayName, color, timestamp, reactions = {} } = message;
  const normalizedCurrent = currentUser.trim().toLowerCase();

  if (user === 'admin') {
    return (
      <div className="slackSystemRow">
        <span className="slackSystemText">{text}</span>
        {timestamp && <time className="slackSystemTime">{formatTime(timestamp)}</time>}
      </div>
    );
  }

  const isSelf = user === normalizedCurrent;
  const senderLabel = displayName || user;
  const reactionEntries = Object.entries(reactions).filter(([, list]) => list.length > 0);
  const timeStr = formatTime(timestamp);

  return (
    <div className={`slackMsgRow ${isGrouped ? 'grouped' : ''}`}>
      <div className="slackGutter">
        {isGrouped ? (
          <time className="slackHoverTime">{timeStr}</time>
        ) : (
          <div
            className="slackAvatar"
            style={{ backgroundColor: color || '#4a154b' }}
            title={senderLabel}
          >
            {getInitials(senderLabel)}
          </div>
        )}
      </div>

      <div className="slackMsgContent">
        {!isGrouped && (
          <div className="slackMsgHeader">
            <span className="slackSenderName">
              {senderLabel}
              {isSelf && <span className="slackYouBadge">you</span>}
            </span>
            <time className="slackMsgTime">{timeStr}</time>
          </div>
        )}

        <div className="slackMsgText">{text}</div>

        {reactionEntries.length > 0 && (
          <div className="slackReactions">
            {reactionEntries.map(([emoji, usersList]) => {
              const reactedByMe = usersList.includes(normalizedCurrent);
              return (
                <button
                  key={emoji}
                  type="button"
                  className={`slackReactionPill ${reactedByMe ? 'active' : ''}`}
                  onClick={() => onToggleReaction(id, emoji)}
                  title={usersList.join(', ')}
                >
                  <span className="slackReactionEmoji">{emoji}</span>
                  <span className="slackReactionCount">{usersList.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {id && (
        <div className="slackActionToolbar" role="toolbar" aria-label="Message actions">
          {REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="slackActionBtn"
              onClick={() => onToggleReaction(id, emoji)}
              title={`React with ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Message;
