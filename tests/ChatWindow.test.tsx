import React from 'react';
import { render, screen } from '@testing-library/react';
import ChatWindow from '../src/components/ChatWindow';
import type { Message } from '../src/types';

/**
 * Test suite for ChatWindow component
 * Demonstrates testing rendering of messages and interaction
 */
describe('ChatWindow', () => {
  const mockMessages: Message[] = [
    {
      id: '1',
      role: 'user',
      content: 'Hello, how are you?',
      timestamp: new Date('2024-01-01T10:00:00'),
    },
    {
      id: '2',
      role: 'assistant',
      content: 'I am doing well, thank you!',
      timestamp: new Date('2024-01-01T10:00:05'),
    },
  ];

  it('renders empty state when no messages', () => {
    render(
      <ChatWindow
        messages={[]}
        isLoading={false}
        error={null}
      />
    );

    expect(screen.getByText(/Welcome to the Chatbot/i)).toBeInTheDocument();
  });

  it('renders user and assistant messages', () => {
    render(
      <ChatWindow
        messages={mockMessages}
        isLoading={false}
        error={null}
      />
    );

    expect(screen.getByText('Hello, how are you?')).toBeInTheDocument();
    expect(screen.getByText('I am doing well, thank you!')).toBeInTheDocument();
  });

  it('displays loading indicator when isLoading is true', () => {
    render(
      <ChatWindow
        messages={mockMessages}
        isLoading={true}
        error={null}
      />
    );

    expect(screen.getByText(/Bot is thinking/i)).toBeInTheDocument();
  });

  it('displays error message with retry button', () => {
    const mockRetry = jest.fn();

    render(
      <ChatWindow
        messages={mockMessages}
        isLoading={false}
        error="Failed to send message"
        onRetry={mockRetry}
      />
    );

    expect(screen.getByText(/Error:/i)).toBeInTheDocument();
    expect(screen.getByText('Failed to send message')).toBeInTheDocument();

    const retryButton = screen.getByRole('button', { name: /retry/i });
    expect(retryButton).toBeInTheDocument();

    // Test retry button click
    retryButton.click();
    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('does not show retry button when onRetry is not provided', () => {
    render(
      <ChatWindow
        messages={mockMessages}
        isLoading={false}
        error="Failed to send message"
      />
    );

    expect(screen.getByText(/Error:/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
  });

  it('has proper ARIA attributes for accessibility', () => {
    render(
      <ChatWindow
        messages={mockMessages}
        isLoading={false}
        error={null}
      />
    );

    const chatWindow = screen.getByRole('log');
    expect(chatWindow).toHaveAttribute('aria-live', 'polite');
    expect(chatWindow).toHaveAttribute('aria-label', 'Chat messages');
  });
});
