import { useState, useCallback, useRef } from 'react';
import type { Message, ChatRequest, ChatResponse } from '../types';
import { callChatAPI, callChatAPIStreaming } from '../utils/api';
import { mockCallChatAPI, isMockMode } from '../mocks/api';

/**
 * State interface for the chat hook
 */
interface UseChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  conversationId: string | null;
  activeAction: string | null;
}

/**
 * Custom hook to manage chat state and interactions
 * Handles sending messages, action buttons, loading states, and errors
 */
export const useChat = () => {
  const [state, setState] = useState<UseChatState>({
    messages: [],
    isLoading: false,
    error: null,
    conversationId: null,
    activeAction: null,
  });

  // Ref to track if we should abort current request
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Add a message to the chat
   */
  const addMessage = useCallback((message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: `msg_${Date.now()}_${Math.random()}`,
      timestamp: new Date(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newMessage],
      error: null, // Clear error on new message
    }));

    return newMessage;
  }, []);

  /**
   * Send a message to the backend
   */
  const sendMessage = useCallback(async (
    content: string,
    action: string | null = null
  ) => {
    if (!content.trim() || state.isLoading) {
      return;
    }

    // Abort any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    // Add user message optimistically
    const userMessage = addMessage({
      role: 'user',
      content: content.trim(),
    });

    // Show active action if provided
    if (action) {
      setState(prev => ({ ...prev, activeAction: action }));
    }

    // Add loading message for bot response
    const loadingMessageId = `loading_${Date.now()}`;
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      messages: [
        ...prev.messages,
        {
          id: loadingMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
        },
      ],
    }));

    try {
      // Prepare request
      const request: ChatRequest = {
        messages: [...state.messages, userMessage].map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        action,
        conversation_id: state.conversationId,
      };

      // Call API (mock or real)
      let response: ChatResponse;
      let streamedContent = '';
      
      if (isMockMode()) {
        response = await mockCallChatAPI(request);
      } else {
        // Try streaming first, fallback to regular API
        try {
          response = await callChatAPIStreaming(request, (chunk) => {
            streamedContent += chunk;
            // Update loading message with streamed content in real-time
            setState(prev => ({
              ...prev,
              messages: prev.messages.map(msg =>
                msg.id === loadingMessageId
                  ? { ...msg, content: streamedContent }
                  : msg
              ),
            }));
          });
          
          // If we received streamed content, use it instead of response.reply
          // (response.reply might be empty or incomplete for streaming)
          if (streamedContent) {
            response = {
              ...response,
              reply: streamedContent,
            };
          }
        } catch (streamError) {
          // Fallback to regular API
          console.warn('Streaming failed, using regular API:', streamError);
          response = await callChatAPI(request);
        }
      }

      // Update state with bot response
      setState(prev => ({
        ...prev,
        messages: prev.messages.map(msg =>
          msg.id === loadingMessageId
            ? {
                ...msg,
                content: response.reply,
                // Store metadata if available
                ...(response.metadata && { metadata: response.metadata }),
              }
            : msg
        ),
        isLoading: false,
        conversationId: response.conversation_id,
        activeAction: null,
        error: null,
      }));
    } catch (error) {
      // Handle error
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to send message. Please try again.';

      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        activeAction: null,
        // Remove loading message and add error message
        messages: prev.messages.filter(msg => msg.id !== loadingMessageId),
      }));

      // Optionally add error message to chat
      addMessage({
        role: 'assistant',
        content: `Error: ${errorMessage}`,
      });
    }
  }, [state.messages, state.isLoading, state.conversationId, addMessage]);

  /**
   * Handle action button click
   */
  const handleAction = useCallback(async (actionId: string) => {
    if (state.isLoading) {
      return;
    }

    // Get the last user message or use a default
    const lastUserMessage = state.messages
      .filter(msg => msg.role === 'user')
      .pop();

    if (!lastUserMessage) {
      // No messages yet, send a default message with the action
      await sendMessage('Hello', actionId);
    } else {
      // Resend last message with the action
      await sendMessage(lastUserMessage.content, actionId);
    }
  }, [state.messages, state.isLoading, sendMessage]);

  /**
   * Reset the conversation
   */
  const resetConversation = useCallback(async () => {
    if (state.isLoading) {
      return;
    }

    // Abort any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Clear state
    setState({
      messages: [],
      isLoading: false,
      error: null,
      conversationId: null,
      activeAction: null,
    });

    // Optionally send a reset action to backend
    try {
      const request: ChatRequest = {
        messages: [],
        action: 'reset',
        conversation_id: state.conversationId,
      };

      if (isMockMode()) {
        await mockCallChatAPI(request);
      } else {
        await callChatAPI(request);
      }
    } catch (error) {
      // Ignore errors on reset
      console.warn('Reset action failed:', error);
    }
  }, [state.conversationId, state.isLoading]);

  /**
   * Retry last failed request
   */
  const retry = useCallback(() => {
    const lastUserMessage = state.messages
      .filter(msg => msg.role === 'user')
      .pop();

    if (lastUserMessage) {
      sendMessage(lastUserMessage.content, null);
    }
  }, [state.messages, sendMessage]);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    conversationId: state.conversationId,
    activeAction: state.activeAction,
    sendMessage,
    handleAction,
    resetConversation,
    retry,
    addMessage,
  };
};
