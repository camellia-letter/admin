import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider, VisuallyHidden } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import type { Invitation } from '@camellia-letter/shared-types';
import Dashboard from './Dashboard';

const refetch = vi.fn();
const createInvitation = vi.fn();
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
  useCreateInvitation: () => ({ mutate: createInvitation, isPending: false }),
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
    createInvitation.mockClear();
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

  it('새 청첩장은 이름과 예식 일시를 입력하기 전에는 만들지 않는다', async () => {
    const user = userEvent.setup();
    invitationsState.data = [];
    renderDashboard();

    await user.click(screen.getByRole('button', { name: '새 청첩장 만들기' }));
    expect(createInvitation).not.toHaveBeenCalled();

    const dialog = await screen.findByRole('dialog', { name: '새 청첩장 만들기' });
    await user.click(within(dialog).getByRole('button', { name: '만들기' }));

    expect(createInvitation).not.toHaveBeenCalled();
    expect(within(dialog).getByText('신랑 이름을 입력해주세요.')).toBeInTheDocument();
    expect(within(dialog).getByText('신부 이름을 입력해주세요.')).toBeInTheDocument();
    expect(within(dialog).getByText('예식 일시를 선택해주세요.')).toBeInTheDocument();
  });

  it('입력한 이름과 예식 일시로 새 청첩장을 만든다', async () => {
    const user = userEvent.setup();
    invitationsState.data = [];
    renderDashboard();

    await user.click(screen.getByRole('button', { name: '새 청첩장 만들기' }));
    const dialog = await screen.findByRole('dialog', { name: '새 청첩장 만들기' });

    await user.type(within(dialog).getByRole('textbox', { name: /신랑 이름/ }), '  철수 ');
    await user.type(within(dialog).getByRole('textbox', { name: /신부 이름/ }), '영희');

    // 예식 일시: 달력에서 이번 달 15일을 고르고 선택 완료를 누른다
    await user.click(within(dialog).getByRole('button', { name: /예식 일시/ }));
    // 테스트 환경에서는 달력 드롭다운이 전환 중 display:none으로 남아 역할 조회에서 빠지므로 aria-label로 찾는다
    const day15 = (await screen.findAllByLabelText(/^15 /)).find(
      (day) => !day.hasAttribute('data-outside'),
    );
    expect(day15).toBeDefined();
    await user.click(day15 as HTMLElement);
    await user.click(screen.getByLabelText('예식 일시 선택 완료'));

    await user.click(within(dialog).getByRole('button', { name: '만들기' }));

    expect(createInvitation).toHaveBeenCalledTimes(1);
    const [dto] = createInvitation.mock.calls[0];
    expect(dto).toMatchObject({ groomName: '철수', brideName: '영희' });
    const weddingDate = new Date(dto.weddingDate);
    const now = new Date();
    expect(weddingDate.getFullYear()).toBe(now.getFullYear());
    expect(weddingDate.getMonth()).toBe(now.getMonth());
    expect(weddingDate.getDate()).toBe(15);
    expect(dto.groomName).not.toBe('신랑');
    expect(dto.brideName).not.toBe('신부');
  });
});
