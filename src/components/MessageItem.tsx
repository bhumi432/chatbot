import React, { memo } from 'react';
import type { Message } from '../types';

/**
 * Props for MessageItem component
 */
interface MessageItemProps {
  message: Message;
  isLoading?: boolean;
}

/**
 * Format timestamp for display
 */
const formatTimestamp = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};

/**
 * Single message bubble component
 * Displays user messages on the right, assistant messages on the left
 */
const MessageItem: React.FC<MessageItemProps> = memo(({ message, isLoading = false }) => {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const isSystem = message.role === 'system';

  // System messages are displayed differently (centered, muted)
  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-sm px-4 py-2 rounded-full">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
      role="article"
      aria-label={`${message.role} message`}
    >
      <div
        className={`max-w-[70%] md:max-w-[60%] rounded-lg px-4 py-2 ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
        }`}
      >
        {/* Message content */}
        <div className="break-words whitespace-pre-wrap">
          {isLoading && !message.content ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
              <span>Thinking...</span>
            </div>
          ) : message.content ? (
            message.content
          ) : (
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
              <span>Typing...</span>
            </div>
          )}
        </div>

        {/* Timestamp */}
        {message.timestamp && (
          <div
            className={`text-xs mt-1 ${
              isUser
                ? 'text-blue-100'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            {formatTimestamp(message.timestamp)}
          </div>
        )}

        {/* Metadata (model, tokens) */}
        {message.metadata && (
          <div
            className={`text-xs mt-1 ${
              isUser
                ? 'text-blue-100'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            {message.metadata.model && (
              <span>Model: {message.metadata.model}</span>
            )}
            {message.metadata.tokens && (
              <span className="ml-2">Tokens: {message.metadata.tokens}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

MessageItem.displayName = 'MessageItem';

export default MessageItem;
