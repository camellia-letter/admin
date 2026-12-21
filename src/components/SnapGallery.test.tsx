import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SnapGallery } from './SnapGallery';
import * as snapsApi from '@/api/snaps';
import type { SnapImage } from '@/types/snap';

vi.mock('@/api/snaps');

const createSnap = (overrides: Partial<SnapImage> = {}): SnapImage => ({
  id: 'snap-1',
  url: 'https://cdn.example.com/snaps/a.jpg',
  fileName: 'a.jpg',
  mimeType: 'image/jpeg',
  size: 1024,
  uploaderName: '김하객',
  createdAt: '2026-05-02T03:04:00.000Z',
  ...overrides,
});

const renderGallery = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <SnapGallery invitationId="inv-1" />
      </QueryClientProvider>
    </MantineProvider>,
  );
};

describe('SnapGallery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('올라온 사진이 없으면 빈 상태를 보여준다', async () => {
    vi.mocked(snapsApi.getSnapsForOwner).mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 40,
    });

    renderGallery();

    expect(await screen.findByText('아직 올라온 사진이 없습니다')).toBeInTheDocument();
    expect(screen.getByText('전체 0장')).toBeInTheDocument();
  });

  it('조회에 실패하면 오류와 다시 시도 버튼을 보여준다', async () => {
    vi.mocked(snapsApi.getSnapsForOwner).mockRejectedValueOnce(new Error('403'));

    renderGallery();

    expect(await screen.findByText('스냅 사진을 불러오지 못했습니다')).toBeInTheDocument();

    vi.mocked(snapsApi.getSnapsForOwner).mockResolvedValueOnce({
      items: [createSnap()],
      total: 1,
      page: 1,
      limit: 40,
    });
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByText('김하객')).toBeInTheDocument();
  });

  it('업로더 이름과 시각을 보여주고 누르면 원본 링크가 있는 모달을 연다', async () => {
    vi.mocked(snapsApi.getSnapsForOwner).mockResolvedValue({
      items: [createSnap(), createSnap({ id: 'snap-2', uploaderName: null, fileName: 'b.heic', mimeType: 'image/heic' })],
      total: 2,
      page: 1,
      limit: 40,
    });

    renderGallery();

    expect(await screen.findByText('김하객')).toBeInTheDocument();
    expect(screen.getByText('이름 없음')).toBeInTheDocument();
    // HEIC는 브라우저가 못 그리므로 파일명 자리표시로 대신한다
    expect(screen.getByText('b.heic')).toBeInTheDocument();
    expect(snapsApi.getSnapsForOwner).toHaveBeenCalledWith('inv-1', 1, 40);

    fireEvent.click(screen.getByRole('button', { name: '김하객님이 올린 사진 크게 보기' }));

    const link = await screen.findByRole('link', { name: /원본 새 탭에서 열기/ });
    expect(link).toHaveAttribute('href', 'https://cdn.example.com/snaps/a.jpg');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('한 페이지를 넘으면 페이지네이션으로 다음 페이지를 조회한다', async () => {
    vi.mocked(snapsApi.getSnapsForOwner).mockResolvedValue({
      items: [createSnap()],
      total: 81,
      page: 1,
      limit: 40,
    });

    renderGallery();

    await screen.findByText('전체 81장');
    fireEvent.click(screen.getByRole('button', { name: '2' }));

    await waitFor(() => expect(snapsApi.getSnapsForOwner).toHaveBeenCalledWith('inv-1', 2, 40));
  });
});
