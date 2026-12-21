import type { InvitationTheme, FontFamily } from '@camellia-letter/shared-types';
import { DEFAULT_THEME } from '@camellia-letter/shared-types';

// 색상을 투명도와 함께 반환
export function withAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// 폰트 패밀리 CSS 값 매핑
export const FONT_FAMILY_MAP: Record<FontFamily, string> = {
  pretendard: "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
  'noto-serif': "'Noto Serif KR', serif",
  'gowun-batang': "'Gowun Batang', serif",
  'nanum-myeongjo': "'Nanum Myeongjo', serif",
  'cafe24-surround': "'Cafe24 Ssurround', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
};

// 폰트는 항상 하나가 선택돼 있어야 한다. 값이 없거나 모르는 ID면 기본 폰트로 본다
export const DEFAULT_FONT_FAMILY: FontFamily = DEFAULT_THEME.fontFamily;

export const isFontFamily = (value: unknown): value is FontFamily =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(FONT_FAMILY_MAP, value);

export const withValidFontFamily = (theme: InvitationTheme): InvitationTheme =>
  isFontFamily(theme.fontFamily) ? theme : { ...theme, fontFamily: DEFAULT_FONT_FAMILY };

// 모서리 둥글기 CSS 값 매핑
export const BORDER_RADIUS_MAP: Record<string, string> = {
  none: '0',
  small: '0.25rem',
  medium: '0.5rem',
  large: '1rem',
};

export function getThemeStyles(theme: InvitationTheme | undefined) {
  const currentTheme = theme || DEFAULT_THEME;
  return {
    colors: currentTheme.colors,
    fontFamily: FONT_FAMILY_MAP[withValidFontFamily(currentTheme).fontFamily],
    borderRadius: BORDER_RADIUS_MAP[currentTheme.borderRadius || 'medium'],
  };
}
