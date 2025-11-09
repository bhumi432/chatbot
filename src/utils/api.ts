import type { ChatRequest, ChatResponse, ChatError } from '../types';

/**
 * Get the base URL for API calls from environment variables
 * Supports both Vite (VITE_API_BASE) and Create React App (REACT_APP_API_BASE)
 */
const getApiBaseUrl = (): string => {
  // @ts-ignore - Vite env vars
  const viteBase = import.meta.env.VITE_API_BASE;
  // @ts-ignore - CRA env vars
  const craBase = import.meta.env.REACT_APP_API_BASE;
  
  const baseUrl = viteBase || craBase || 'http://localhost:8000';
  return baseUrl.replace(/\/$/, ''); // Remove trailing slash
};

/**
 * Call the chat API endpoint
 * @param request - Chat request payload
 * @returns Promise with chat response or error
 */
export const callChatAPI = async (
  request: ChatRequest
): Promise<ChatResponse> => {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}/chat`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...request,
        // Convert Date objects to ISO strings for serialization
        messages: request.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      }),
    });

    if (!response.ok) {
      const errorData: ChatError = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }));
      throw new Error(errorData.message || errorData.error || 'Request failed');
    }

    const data: ChatResponse = await response.json();
    return data;
  } catch (error) {
    // Handle network errors (backend not running, CORS, etc.)
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(
        `Failed to connect to backend at ${url}. ` +
        `Make sure your backend is running, or enable mock mode by setting VITE_USE_MOCK_API=true in your .env file. ` +
        `Original error: ${error.message}`
      );
    }
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Unknown error occurred');
  }
};

/**
 * Call the chat API with streaming support (SSE)
 * Falls back to regular fetch if streaming is not supported
 * @param request - Chat request payload
 * @param onChunk - Callback for each chunk received
 * @returns Promise with final chat response
 */
export const callChatAPIStreaming = async (
  request: ChatRequest,
  onChunk?: (chunk: string) => void
): Promise<ChatResponse> => {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}/chat`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({
        ...request,
        messages: request.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      }),
    });

    if (!response.ok) {
      // Fallback to regular API call on error
      return callChatAPI(request);
    }

    const contentType = response.headers.get('content-type');
    
    // If not streaming, fallback to regular response parsing
    if (!contentType?.includes('text/event-stream') && !contentType?.includes('text/plain')) {
      const data: ChatResponse = await response.json();
      return data;
    }

    // Handle streaming response (SSE)
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullReply = '';

    if (!reader) {
      throw new Error('Streaming not supported');
    }

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            continue;
          }
          try {
            const parsed = JSON.parse(data);
            if (parsed.reply) {
              fullReply += parsed.reply;
              onChunk?.(parsed.reply);
            }
          } catch {
            // If not JSON, treat as plain text chunk
            fullReply += data;
            onChunk?.(data);
          }
        } else if (line.trim() && !line.startsWith(':')) {
          // Plain text streaming
          fullReply += line;
          onChunk?.(line);
        }
      }
    }

    // Return final response
    // Note: In a real implementation, the backend should send conversation_id and metadata
    // For streaming, these might come in a separate message or header
    return {
      conversation_id: request.conversation_id || `conv_${Date.now()}`,
      reply: fullReply,
      metadata: {},
    };
  } catch (error) {
    // Fallback to non-streaming API on error
    console.warn('Streaming failed, falling back to regular API:', error);
    try {
      return await callChatAPI(request);
    } catch (fallbackError) {
      // Re-throw with better error message
      if (fallbackError instanceof TypeError && fallbackError.message.includes('fetch')) {
        throw new Error(
          `Failed to connect to backend at ${url}. ` +
          `Make sure your backend is running, or enable mock mode by setting VITE_USE_MOCK_API=true in your .env file. ` +
          `Original error: ${fallbackError.message}`
        );
      }
      throw fallbackError;
    }
  }
};
