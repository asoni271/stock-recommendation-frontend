import { API_ENDPOINTS } from '@/core/api/endpoints';
import { httpClient } from '@/core/api/httpClient';
import type { ApiResponse } from '@/core/api/types';
import type {
  RecordedActivityEntry,
  UserActivityRequest,
  UserActivityResponse,
} from '@/features/activity/types/activity.types';

export const activityApi = {
  async recordActivity(payload: UserActivityRequest): Promise<RecordedActivityEntry> {
    const response = await httpClient.post<ApiResponse<UserActivityResponse>>(
      API_ENDPOINTS.ACTIVITIES.RECORD,
      payload,
    );
    return {
      activity: response.data.data,
      idempotentReplay: response.status === 200,
      httpStatus: response.status,
      recordedAtClient: new Date().toISOString(),
    };
  },
};
