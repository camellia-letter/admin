import apiClient from './client';
import type { PaginatedResponse } from '@camellia-letter/shared-types';
import type { SnapImage } from '@/types/snap';

export const getSnapsForOwner = async (
  invitationId: string,
  page: number,
  limit: number,
): Promise<PaginatedResponse<SnapImage>> => {
  const { data } = await apiClient.get<PaginatedResponse<SnapImage>>('/api/snaps/admin', {
    params: { invitationId, page, limit },
  });
  return data;
};
