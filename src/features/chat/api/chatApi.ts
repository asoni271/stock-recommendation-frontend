import { API_ENDPOINTS } from '@/core/api/endpoints';
import { httpClient, unwrapResponse } from '@/core/api/httpClient';
import type { ApiResponse } from '@/core/api/types';
import type {
  ChatHistoryResponse,
  ChatSendRequest,
  ChatSendResponse,
} from '@/features/chat/types/chat.types';

const CHAT_REQUEST_TIMEOUT_MS = 45_000;

export const chatApi = {
  sendMessage(payload: ChatSendRequest): Promise<ChatSendResponse> {
    return unwrapResponse(
      httpClient.post<ApiResponse<ChatSendResponse>>(
        API_ENDPOINTS.CHAT.SEND,
        payload,
        { timeout: CHAT_REQUEST_TIMEOUT_MS },
      ),
    );
  },

  getHistory(conversationId: string): Promise<ChatHistoryResponse> {
    return unwrapResponse(
      httpClient.get<ApiResponse<ChatHistoryResponse>>(
        API_ENDPOINTS.CHAT.CONVERSATION(conversationId),
      ),
    );
  },

  clearConversation(conversationId: string): Promise<void> {
    return unwrapResponse(
      httpClient.delete<ApiResponse<void>>(
        API_ENDPOINTS.CHAT.CONVERSATION(conversationId),
      ),
    );
  },
};
