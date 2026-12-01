import React, { useEffect, useRef } from 'react';
import { MessageCircle } from 'lucide-react';
import Message from './Message/Message.jsx';
import './Messages.css';

const Messages = ({
  messages,
  currentUser,
  searchQuery,
  typingUsers,
  onToggleReaction,
}) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const query = searchQuery.trim().toLowerCase();
  const visibleMessages = query
    ? messages.filter(
        (m) =>
          (m.text && m.text.toLowerCase().includes(query)) ||
          (m.displayName && m.displayName.toLowerCase().includes(query)) ||
          (m.user && m.user.toLowerCase().includes(query))
      )
    : messages;

  return (
    <div className="messagesFeed">
      {visibleMessages.length === 0 ? (
        <div className="emptyMessages">
          <div className="emptyIcon">
            <MessageCircle size={26} />
          </div>
          <h3>{query ? 'No matching messages' : 'No messages yet'}</h3>
          <p>
            {query
              ? `Nothing matched "${searchQuery}". Try a different keyword.`
              : 'Say hello to kick off the conversation!'}
          </p>
        </div>
      ) : (
        <div className="messagesInner">
          {visibleMessages.map((msg, idx) => {
            const prev = visibleMessages[idx - 1];
            const isGrouped =
              Boolean(prev) &&
              prev.user !== 'admin' &&
              msg.user !== 'admin' &&
              prev.user === msg.user;

            return (
              <Message
                key={msg.id || `${idx}-${msg.timestamp}`}
                message={msg}
                currentUser={currentUser}
                isGrouped={isGrouped}
                onToggleReaction={onToggleReaction}
              />
            );
          })}
        </div>
      )}

      {typingUsers.length > 0 && (
        <div className="typingBar">
          <div className="typingDots">
            <span />
            <span />
            <span />
          </div>
          <span>
            {typingUsers.length === 1
              ? `${typingUsers[0]} is typing...`
              : `${typingUsers.slice(0, 2).join(', ')} are typing...`}
          </span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};

export default Messages;
