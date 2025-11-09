import React from 'react';
import ChatWindow from './components/ChatWindow';
import Composer from './components/Composer';
import ButtonPanel from './components/ButtonPanel';
import { useChat } from './hooks/useChat';
import type { ActionButton } from './types';
import './styles/tailwind.css';

/**
 * Configure action buttons here
 * Each button sends an action ID to the backend
 */
const ACTION_BUTTONS: ActionButton[] = [
  {
    id: 'summarize',
    label: 'Summarize',
    description: 'Summarize the conversation or last message',
  },
  {
    id: 'translate',
    label: 'Translate to Spanish',
    description: 'Translate the last message to Spanish',
  },
  {
    id: 'code',
    label: 'Ask for Code',
    description: 'Request code examples or explanations',
  },
  {
    id: 'reset',
    label: 'Reset Conversation',
    description: 'Clear the conversation and start fresh',
  },
];

/**
 * Main App component
 * Wires together all chat components and manages the chat state
 */
const App: React.FC = () => {
  const {
    messages,
    isLoading,
    error,
    conversationId,
    activeAction,
    sendMessage,
    handleAction,
    resetConversation,
    retry,
  } = useChat();

  /**
   * Handle action button clicks
   */
  const handleActionClick = (actionId: string) => {
    if (actionId === 'reset') {
      resetConversation();
    } else {
      handleAction(actionId);
    }
  };

  /**
   * Handle message send
   */
  const handleSend = (content: string) => {
    sendMessage(content, null);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Chatbot UI
          </h1>
          {conversationId && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Conversation: {conversationId.substring(0, 8)}...
            </div>
          )}
        </div>
      </header>

      {/* Action buttons panel */}
      <ButtonPanel
        buttons={ACTION_BUTTONS}
        onActionClick={handleActionClick}
        isLoading={isLoading}
        activeAction={activeAction}
        disabled={false}
      />

      {/* Chat window */}
      <ChatWindow
        messages={messages}
        isLoading={isLoading}
        error={error}
        onRetry={retry}
      />

      {/* Message composer */}
      <Composer
        onSend={handleSend}
        isLoading={isLoading}
        disabled={false}
        placeholder="Type your message..."
      />
    </div>
  );
};

export default App;
