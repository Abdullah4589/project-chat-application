import React, { useState, useRef, useEffect } from 'react';
import { SendHorizontal, Smile } from 'lucide-react';
import { QUICK_EMOJIS } from '../../config.js';
import './Input.css';

const Input = ({ message, setMessage, sendMessage, onTyping, room }) => {
  const [showEmojis, setShowEmojis] = useState(false);
  const pickerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowEmojis(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleEmojiClick = (emoji) => {
    setMessage((prev) => `${prev}${emoji}`);
    onTyping();
    inputRef.current?.focus();
  };

  return (
    <div className="composerWrap">
      <form className="slackComposer" onSubmit={sendMessage}>
        <input
          ref={inputRef}
          className="composerInput"
          type="text"
          placeholder={`Message #${room}`}
          value={message}
          maxLength={2000}
          onChange={(e) => {
            setMessage(e.target.value);
            onTyping();
          }}
        />

        <div className="composerToolbar">
          <div className="composerToolbarLeft">
            <div className="emojiAnchor" ref={pickerRef}>
              <button
                type="button"
                className={`composerIconBtn ${showEmojis ? 'active' : ''}`}
                onClick={() => setShowEmojis((prev) => !prev)}
                aria-label="Insert emoji"
                title="Emoji"
              >
                <Smile size={18} />
              </button>

              {showEmojis && (
                <div className="emojiPopover" role="dialog" aria-label="Emoji picker">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className="emojiCell"
                      onClick={() => handleEmojiClick(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="composerHint">Press Enter to send</span>
          </div>

          <div className="composerToolbarRight">
            {message.length > 1600 && (
              <span className="charCounter">{2000 - message.length}</span>
            )}
            <button
              type="submit"
              className="composerSendBtn"
              disabled={!message.trim()}
              aria-label="Send message"
              title="Send message"
            >
              <SendHorizontal size={16} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Input;
