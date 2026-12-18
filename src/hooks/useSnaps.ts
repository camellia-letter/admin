import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getSnapsForOwner } from '@/api/snaps';

export const SNAP_PAGE_SIZE = 40;

export const useSnaps = (invitationId: string, page: number) => {
  return useQuery({
    queryKey: ['snaps', invitationId, page],
    queryFn: () => getSnapsForOwner(invitationId, page, SNAP_PAGE_SIZE),
    enabled: !!invitationId,
    // 페이지를 넘길 때 그리드가 비었다가 다시 채워지지 않게 이전 페이지를 유지한다
    placeholderData: keepPreviousData,
    // 하객 업로드는 수시로 늘어나므로 전역 5분보다 짧게 둔다
    staleTime: 30 * 1000,
  });
};
