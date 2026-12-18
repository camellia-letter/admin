import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { DEFAULT_THEME } from '@camellia-letter/shared-types';
import type { InvitationTheme } from '@camellia-letter/shared-types';
import { ThemeEditor } from './index';
import { getThemeStyles, isFontFamily, withValidFontFamily } from '@/components/Preview/themeUtils';

vi.mock('../ui/Toast', () => ({
  useToast: () => ({
    addToast: vi.fn(),
  }),
}));

const renderEditor = (theme: InvitationTheme | undefined, onChange = vi.fn()) => {
  render(
    <MantineProvider>
      <ThemeEditor theme={theme} onChange={onChange} />
    </MantineProvider>,
  );
  return onChange;
};

// 저장된 데이터에 잘못된 값이 있을 수 있어 타입을 우회한다
const brokenTheme = (fontFamily: unknown) =>
  ({ ...DEFAULT_THEME, fontFamily }) as unknown as InvitationTheme;

describe('테마 폰트는 항상 하나가 선택돼 있다', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('폰트 선택은 "폰트" 라디오 그룹이고 정확히 하나가 선택돼 있다', () => {
    renderEditor({ ...DEFAULT_THEME, fontFamily: 'gowun-batang' });

    const group = screen.getByRole('radiogroup', { name: '폰트' });
    const radios = Array.from(group.querySelectorAll('[role="radio"]'));
    expect(radios).toHaveLength(5);
    expect(radios.filter((radio) => radio.getAttribute('aria-checked') === 'true')).toHaveLength(1);
    expect(screen.getByRole('radio', { name: /고운 바탕/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('선택된 폰트를 다시 눌러도 선택이 풀리지 않는다', () => {
    const onChange = renderEditor({ ...DEFAULT_THEME, fontFamily: 'gowun-batang' });

    fireEvent.click(screen.getByRole('radio', { name: /고운 바탕/ }));

    onChange.mock.calls.forEach(([theme]) => {
      expect(theme.fontFamily).toBe('gowun-batang');
    });
  });

  it('다른 폰트를 고르면 그 값으로 바뀐다', () => {
    const onChange = renderEditor(DEFAULT_THEME);

    fireEvent.click(screen.getByRole('radio', { name: /나눔 명조/ }));

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ fontFamily: 'nanum-myeongjo' }),
    );
  });

  it.each([
    ['빈 문자열', ''],
    ['없는 ID', 'comic-sans'],
    ['누락', undefined],
  ])('저장된 폰트가 %s이면 기본 폰트(프리텐다드)가 선택돼 보이고, 변경 시 그 값으로 채운다', (_label, fontFamily) => {
    const onChange = renderEditor(brokenTheme(fontFamily));

    expect(screen.getByRole('radio', { name: /프리텐다드/ })).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByText('커스텀 색상 직접 설정'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ fontFamily: 'pretendard' }));
  });
});

describe('폰트 정규화 유틸', () => {
  it('지원 목록만 폰트로 인정한다', () => {
    expect(isFontFamily('pretendard')).toBe(true);
    expect(isFontFamily('cafe24-surround')).toBe(true);
    expect(isFontFamily('')).toBe(false);
    expect(isFontFamily('toString')).toBe(false);
    expect(isFontFamily(undefined)).toBe(false);
  });

  it('잘못된 폰트는 기본 폰트로 바꾸고, 올바른 폰트는 그대로 둔다', () => {
    const valid = { ...DEFAULT_THEME, fontFamily: 'noto-serif' as const };

    expect(withValidFontFamily(valid)).toBe(valid);
    expect(withValidFontFamily(brokenTheme('')).fontFamily).toBe('pretendard');
    expect(getThemeStyles(brokenTheme('comic-sans')).fontFamily).toContain('Pretendard');
  });
});
