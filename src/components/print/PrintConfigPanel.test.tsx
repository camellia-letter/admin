import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { DEFAULT_PRINT_INVITATION_CONFIG } from '@camellia-letter/shared-types';
import type { PrintInvitationConfig } from '@camellia-letter/shared-types';
import { PrintConfigPanel } from './PrintConfigPanel';

const FONT_LABEL = '커스텀 폰트 (선택사항)';

const renderPanel = (config: PrintInvitationConfig, removedCustomFontFamily?: string) => {
  const onChange = vi.fn();
  render(
    <MantineProvider>
      <PrintConfigPanel
        config={config}
        onChange={onChange}
        removedCustomFontFamily={removedCustomFontFamily}
      />
    </MantineProvider>,
  );
  return { onChange };
};

// Select는 드롭다운 목록에도 같은 라벨을 붙이므로 입력칸을 역할로 찾는다
const getFontInput = () => screen.getByRole('textbox', { name: FONT_LABEL });

// 패널의 Select가 여러 개라 입력칸이 가리키는 목록을 찾는다. 테스트 환경에서는 드롭다운이 숨김 상태로 남아 hidden 요소까지 본다
const getFontOptions = () => {
  fireEvent.click(getFontInput());
  const listbox = document.getElementById(getFontInput().getAttribute('aria-controls') ?? '');
  if (!listbox) {
    throw new Error('커스텀 폰트 목록을 찾지 못했다');
  }
  return within(listbox).getAllByRole('option', { hidden: true });
};

const pickFont = (label: string) => {
  const option = getFontOptions().find((item) => item.textContent === label);
  if (!option) {
    throw new Error(`${label} 선택지가 없다`);
  }
  fireEvent.click(option);
};

describe('PrintConfigPanel 커스텀 폰트', () => {
  it('자유 입력 없이 없음(테마 폰트)과 서버가 허용하는 폰트만 고를 수 있다', () => {
    renderPanel(DEFAULT_PRINT_INVITATION_CONFIG);

    const input = getFontInput();
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveValue('없음(테마 폰트)');

    expect(getFontOptions().map((option) => option.textContent)).toEqual([
      '없음(테마 폰트)',
      'NanumMyeongjo-Bold',
    ]);
  });

  it('허용 폰트를 고르면 확장자 없는 파일 이름을 저장한다', () => {
    const { onChange } = renderPanel(DEFAULT_PRINT_INVITATION_CONFIG);

    pickFont('NanumMyeongjo-Bold');

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ customFontFamily: 'NanumMyeongjo-Bold' }),
    );
  });

  it('없음을 고르면 커스텀 폰트를 비운다', () => {
    const { onChange } = renderPanel({
      ...DEFAULT_PRINT_INVITATION_CONFIG,
      customFontFamily: 'NanumMyeongjo-Bold',
    });

    expect(getFontInput()).toHaveValue('NanumMyeongjo-Bold');
    pickFont('없음(테마 폰트)');

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ customFontFamily: undefined }),
    );
  });

  it('불러올 때 지운 목록 밖 값이 있으면 없음으로 보이고 지웠다고 알린다', () => {
    const { onChange } = renderPanel(DEFAULT_PRINT_INVITATION_CONFIG, 'CustomFont');

    expect(getFontInput()).toHaveValue('없음(테마 폰트)');
    expect(screen.getByText(/CustomFont/)).toHaveTextContent('지웠습니다. 테마 폰트로 인쇄');
    // 화면을 여는 것만으로 저장된 값을 바꾸지 않는다
    expect(onChange).not.toHaveBeenCalled();
  });
});
