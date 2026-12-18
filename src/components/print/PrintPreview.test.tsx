import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import type { PrintInvitationConfig } from '@camellia-letter/shared-types';
import { PrintPreview } from './PrintPreview';

vi.mock('react-pdf', () => ({
  Document: () => null,
  Page: () => null,
  pdfjs: { GlobalWorkerOptions: {}, version: 'test' },
}));

vi.mock('@/api/print-invitation', () => ({
  generatePrintPDFBlob: vi.fn(async () => new Blob(['pdf'])),
}));

const renderPreview = (config: PrintInvitationConfig) =>
  render(
    <MantineProvider>
      <PrintPreview invitationId="inv-1" config={config} />
    </MantineProvider>,
  );

// 디바운스 타이머를 넘기고 PDF 생성 promise가 끝날 때까지 기다린다
const flushPreview = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(500);
  });
};

describe('PrintPreview', () => {
  let urlCount = 0;
  const createObjectURL = vi.fn(() => `blob:url-${++urlCount}`);
  const revokeObjectURL = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    urlCount = 0;
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('미리보기가 바뀌면 이전 URL을, 언마운트되면 마지막 URL을 한 번씩만 해제한다', async () => {
    const first = {} as PrintInvitationConfig;
    const second = {} as PrintInvitationConfig;

    const { rerender, unmount } = renderPreview(first);
    await flushPreview();
    expect(createObjectURL).toHaveBeenCalledTimes(1);

    rerender(
      <MantineProvider>
        <PrintPreview invitationId="inv-1" config={second} />
      </MantineProvider>,
    );
    await flushPreview();
    expect(createObjectURL).toHaveBeenCalledTimes(2);
    expect(revokeObjectURL.mock.calls).toEqual([['blob:url-1']]);

    unmount();
    expect(revokeObjectURL.mock.calls).toEqual([['blob:url-1'], ['blob:url-2']]);
  });
});
