import React, { useState, useRef, useEffect } from 'react';
import { SendIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleSubmit = () => {
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 md:left-72 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent pt-6 pb-4 px-3 md:px-6 z-30">
      <div className="max-w-3xl mx-auto">
        <div className="relative bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-xl shadow-black/20 flex items-end">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about flights, routes, or schedules..."
            disabled={isLoading}
            rows={1}
            className="flex-1 bg-transparent text-white placeholder-slate-500 text-sm px-4 py-3 resize-none focus:outline-none disabled:opacity-50 max-h-32 leading-relaxed"
          />
          <button
            onClick={handleSubmit}
            disabled={!message.trim() || isLoading}
            className={`flex-shrink-0 m-2 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
              message.trim() && !isLoading
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/30 hover:scale-105'
                : 'bg-slate-700/50 text-slate-500'
            }`}
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
        <p className="text-center text-xs text-slate-500 mt-2">
          FlightAI can make mistakes. Verify flight details with airlines.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;
