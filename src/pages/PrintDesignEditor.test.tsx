import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DEFAULT_PRINT_INVITATION_CONFIG } from '@camellia-letter/shared-types';
import type { StoredPrintInvitationConfig } from '@camellia-letter/shared-types';
import { getPrintConfig, savePrintConfig, downloadPrintPDF, generatePrintPDFBlob } from '@/api/print-invitation';
import PrintDesignEditor from './PrintDesignEditor';

vi.mock('react-pdf', () => ({
  Document: () => null,
  Page: () => null,
  pdfjs: { GlobalWorkerOptions: {}, version: 'test' },
}));

vi.mock('@/api/print-invitation', () => ({
  getPrintConfig: vi.fn(),
  savePrintConfig: vi.fn(async () => ({ message: 'ok', data: {} })),
  downloadPrintPDF: vi.fn(async () => undefined),
  generatePrintPDFBlob: vi.fn(async () => new Blob(['pdf'])),
}));

const STORED_WITH_UNKNOWN_FONT: StoredPrintInvitationConfig = {
  ...DEFAULT_PRINT_INVITATION_CONFIG,
  customFontFamily: 'CustomFont',
};

const renderEditor = async () => {
  render(
    <MantineProvider>
      <MemoryRouter initialEntries={['/invitations/inv-1/print']}>
        <Routes>
          <Route path="/invitations/:id/print" element={<PrintDesignEditor />} />
        </Routes>
      </MemoryRouter>
    </MantineProvider>,
  );
  await screen.findByRole('button', { name: '설정 저장' });
};

describe('PrintDesignEditor 저장된 커스텀 폰트', () => {
  beforeEach(() => {
    vi.mocked(getPrintConfig).mockReset();
    vi.mocked(savePrintConfig).mockClear();
    vi.mocked(downloadPrintPDF).mockClear();
    vi.mocked(generatePrintPDFBlob).mockClear();
  });

  it('목록 밖 폰트는 불러올 때 지우고 지웠다고 알린다', async () => {
    vi.mocked(getPrintConfig).mockResolvedValue(STORED_WITH_UNKNOWN_FONT);
    await renderEditor();

    expect(screen.getByText(/CustomFont/)).toHaveTextContent('지웠습니다');
  });

  it('목록 밖 폰트를 저장·PDF 생성 요청에 다시 보내지 않는다', async () => {
    vi.mocked(getPrintConfig).mockResolvedValue(STORED_WITH_UNKNOWN_FONT);
    await renderEditor();

    fireEvent.click(screen.getByRole('button', { name: '설정 저장' }));
    fireEvent.click(screen.getByRole('button', { name: 'PDF 다운로드' }));

    await waitFor(() => expect(savePrintConfig).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(downloadPrintPDF).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(generatePrintPDFBlob).toHaveBeenCalled());

    const sentConfigs = [
      vi.mocked(savePrintConfig).mock.calls[0][1],
      vi.mocked(downloadPrintPDF).mock.calls[0][1],
      ...vi.mocked(generatePrintPDFBlob).mock.calls.map((call) => call[1]),
    ];
    for (const sent of sentConfigs) {
      expect(sent.customFontFamily).toBeUndefined();
      expect(sent.template).toBe(DEFAULT_PRINT_INVITATION_CONFIG.template);
    }
  });

  it('목록 안 폰트는 그대로 보낸다', async () => {
    vi.mocked(getPrintConfig).mockResolvedValue({
      ...DEFAULT_PRINT_INVITATION_CONFIG,
      customFontFamily: 'NanumMyeongjo-Bold',
    });
    await renderEditor();

    fireEvent.click(screen.getByRole('button', { name: '설정 저장' }));

    await waitFor(() =>
      expect(savePrintConfig).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({ customFontFamily: 'NanumMyeongjo-Bold' }),
      ),
    );
    expect(screen.queryByText(/지웠습니다/)).not.toBeInTheDocument();
  });
});
