import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Invitation } from '@camellia-letter/shared-types';
import { StatsModal } from './StatsModal';

vi.mock('@/hooks/useInvitations', () => ({
  useInvitationStats: () => ({
    isLoading: false,
    data: {
      viewCount: 1234,
      shareCount: 56,
      guestbookCount: 7,
      rsvpStats: { total: 20, attending: 12, notAttending: 5, undecided: 3, totalGuests: 31 },
    },
  }),
}));

vi.mock('@/api/invitations', () => ({
  getShareLogs: vi.fn(),
}));

const invitation = { id: 'inv-1', groomName: '민준', brideName: '서연' } as Invitation;

const renderModal = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MantineProvider>
        <StatsModal isOpen onClose={vi.fn()} invitation={invitation} />
      </MantineProvider>
    </QueryClientProvider>,
  );

// dt 라벨 바로 뒤의 dd 값을 읽는다
const valueOf = (label: string) =>
  screen.getByText(label).closest('dt')?.nextElementSibling?.textContent;

describe('StatsModal', () => {
  it('각 수치를 라벨과 짝지은 dt·dd로 보여준다', () => {
    renderModal();

    expect(valueOf('조회')).toBe('1,234');
    expect(valueOf('공유')).toBe('56');
    expect(valueOf('방명록')).toBe('7');
    expect(valueOf('참석 여부 응답')).toBe('20');
    expect(valueOf('참석')).toBe('12');
    expect(valueOf('불참')).toBe('5');
    expect(valueOf('미정')).toBe('3');
    expect(valueOf('예상 참석 인원')).toBe('31명');
  });

  it('이모지를 아이콘으로 쓰지 않는다', () => {
    renderModal();

    expect(document.body.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
