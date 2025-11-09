import type { ChatRequest, ChatResponse } from '../types';

/**
 * Mock API responses for development when backend is not available
 * Set VITE_USE_MOCK_API=true to enable mock mode
 */
const isMockMode = (): boolean => {
  // @ts-ignore
  return import.meta.env.VITE_USE_MOCK_API === 'true' || 
         // @ts-ignore
         import.meta.env.REACT_APP_USE_MOCK_API === 'true';
};

/**
 * Generate a mock response based on the request
 */
const generateMockResponse = (request: ChatRequest): ChatResponse => {
  const lastMessage = request.messages[request.messages.length - 1];
  const userMessage = lastMessage?.content || 'Hello';

  // Handle different actions
  let reply = '';
  
  if (request.action === 'summarize') {
    reply = `Summary: "${userMessage}" is a request that can be summarized as a user query seeking information or assistance.`;
  } else if (request.action === 'translate') {
    reply = `Translation to Spanish: "${userMessage}" → "${userMessage} (en español)"`;
  } else if (request.action === 'code') {
    reply = `Here's a code example related to "${userMessage}":\n\n\`\`\`javascript\nfunction example() {\n  // Your code here\n  return "Hello, World!";\n}\n\`\`\``;
  } else if (request.action === 'reset') {
    reply = 'Conversation has been reset. How can I help you today?';
  } else {
    // Default response - more natural conversational responses
    const responses = [
      `I understand you're asking about "${userMessage}". How can I help you with that?`,
      `That's an interesting question about "${userMessage}". Let me think about that...`,
      `Thanks for your message: "${userMessage}". I'm here to help!`,
      `I see you mentioned "${userMessage}". Could you tell me more about what you need?`,
    ];
    reply = responses[Math.floor(Math.random() * responses.length)];
  }

  return {
    conversation_id: request.conversation_id || `mock_conv_${Date.now()}`,
    reply,
    metadata: {
      model: 'mock-model',
      tokens: Math.floor(reply.length / 4), // Rough estimate
    },
  };
};

/**
 * Simulate network delay
 */
const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Mock chat API call with simulated delay
 */
export const mockCallChatAPI = async (
  request: ChatRequest
): Promise<ChatResponse> => {
  // Simulate network delay (500ms - 1500ms)
  await delay(500 + Math.random() * 1000);
  
  // Simulate occasional errors (5% chance)
  if (Math.random() < 0.05) {
    throw new Error('Mock API error: Simulated network failure');
  }

  return generateMockResponse(request);
};

/**
 * Check if mock mode is enabled
 */
export { isMockMode };
