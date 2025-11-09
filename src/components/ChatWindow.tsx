import React, { useEffect, useRef } from 'react';
import MessageItem from './MessageItem';
import type { Message } from '../types';

/**
 * Props for ChatWindow component
 */
interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  onRetry?: () => void;
}

/**
 * Chat window component that displays the message list
 * Auto-scrolls to bottom when new messages arrive
 */
const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  isLoading,
  error,
  onRetry,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  /**
   * Scroll to bottom when messages change
   */
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  return (
    <div
      ref={chatContainerRef}
      className="flex-1 overflow-y-auto p-4 bg-white dark:bg-gray-900"
      role="log"
      aria-live="polite"
      aria-label="Chat messages"
    >
      {/* Empty state */}
      {messages.length === 0 && !isLoading && (
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          <div className="text-center">
            <p className="text-lg mb-2">Welcome to the Chatbot</p>
            <p className="text-sm">Start a conversation by typing a message below.</p>
          </div>
        </div>
      )}

      {/* Messages list */}
      <div className="space-y-2">
        {messages.map((message) => (
          <MessageItem
            key={message.id || `msg-${message.role}-${message.content.substring(0, 10)}`}
            message={message}
            isLoading={isLoading && message.role === 'assistant' && !message.content}
          />
        ))}

        {/* Loading indicator */}
        {isLoading && messages.length > 0 && (
          <div className="flex justify-start mb-4">
            <div className="bg-gray-200 dark:bg-gray-700 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-400 border-t-transparent"></div>
                <span>Bot is thinking...</span>
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div
            className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg mb-4"
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-center justify-between">
              <div>
                <strong className="font-bold">Error: </strong>
                <span>{error}</span>
              </div>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="ml-4 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                  aria-label="Retry last message"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatWindow;
