/**
 * Message role types for chat messages
 */
export type MessageRole = 'user' | 'system' | 'assistant';

/**
 * Single chat message
 */
export interface Message {
  role: MessageRole;
  content: string;
  timestamp?: Date;
  id?: string;
  metadata?: {
    model?: string;
    tokens?: number;
    [key: string]: any;
  };
}

/**
 * Action button configuration
 */
export interface ActionButton {
  id: string;
  label: string;
  description?: string;
}

/**
 * Chat API request payload
 */
export interface ChatRequest {
  messages: Message[];
  action: string | null;
  conversation_id: string | null;
}

/**
 * Chat API response
 */
export interface ChatResponse {
  conversation_id: string;
  reply: string;
  metadata?: {
    model?: string;
    tokens?: number;
    [key: string]: any;
  };
}

/**
 * Chat error response
 */
export interface ChatError {
  error: string;
  message?: string;
  code?: string;
}
