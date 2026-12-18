import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider, VisuallyHidden } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import type { Invitation } from '@camellia-letter/shared-types';
import Dashboard from './Dashboard';

const refetch = vi.fn();
const invitationsState = {
  data: undefined as Invitation[] | undefined,
  isLoading: false,
  error: null as Error | null,
  refetch,
  isRefetching: false,
};

vi.mock('@/hooks/useInvitations', () => ({
  useInvitations: () => invitationsState,
  useDeleteInvitation: () => ({ mutate: vi.fn(), isPending: false }),
  useCreateInvitation: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: () => ({ id: 'user-1', name: '사용자', email: 'user@example.com' }),
}));

vi.mock('@/hooks/useNotifications', () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

const renderDashboard = () =>
  render(
    <MantineProvider>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </MantineProvider>,
  );

describe('Dashboard', () => {
  beforeEach(() => {
    invitationsState.data = undefined;
    invitationsState.error = null;
    refetch.mockClear();
  });

  it('목록 조회 실패 시 사용자용 문구와 다시 시도 버튼을 보여준다', () => {
    invitationsState.error = new Error('network');
    renderDashboard();

    expect(screen.getByText('청첩장 목록을 불러오지 못했어요.')).toBeInTheDocument();
    expect(screen.queryByText(/API 서버/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('카드의 dt 라벨은 화면에서 숨기고 스크린리더에만 읽힌다', () => {
    invitationsState.data = [
      {
        id: 'inv-1',
        groomName: '철수',
        brideName: '영희',
        weddingDate: '2027-05-01T03:00:00.000Z',
        venue: '서울 예식장',
        slug: 'cheolsu-younghee',
        viewCount: 0,
        shareCount: 0,
      } as Invitation,
    ];
    const { container } = renderDashboard();

    const terms = container.querySelectorAll('dt');
    expect(terms).toHaveLength(2);
    terms.forEach((term) => {
      expect(term).not.toHaveAttribute('visually-hidden');
      expect(term).toHaveClass(VisuallyHidden.classes.root);
    });
  });
});
