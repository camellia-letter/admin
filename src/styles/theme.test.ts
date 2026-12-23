import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME as MANTINE_DEFAULT_THEME, mergeMantineTheme, rem } from '@mantine/core';
import { BRAND_COLORS, BRAND_RADIUS_PX, CAMELLIA_SCALE } from '@camellia-letter/shared-types';
import { FONT_FAMILY_MAP } from '@/components/Preview/themeUtils';
import { brand, camellia, cssVariablesResolver, serviceFontFamily, theme } from './theme';

// 색 대비(WCAG 4.5:1)는 @camellia-letter/shared-types 패키지 테스트에서 확인한다
describe('brand theme', () => {
  it('동백 토큰을 공유 패키지에서 가져와 primary로 쓴다', () => {
    expect(camellia).toBe(CAMELLIA_SCALE);
    expect(camellia[6]).toBe('#A8323A');
    expect(theme.colors?.camellia).toBe(CAMELLIA_SCALE);
    expect(theme.primaryColor).toBe('camellia');
  });

  it('radius와 기본색 CSS 변수가 공유 토큰 값을 쓴다', () => {
    expect(brand).toBe(BRAND_COLORS);
    expect(theme.radius).toEqual({ md: rem(BRAND_RADIUS_PX.md), lg: rem(BRAND_RADIUS_PX.lg) });
    const { variables, light } = cssVariablesResolver(mergeMantineTheme(MANTINE_DEFAULT_THEME, theme));
    expect(variables['--cl-color-ink']).toBe(BRAND_COLORS.ink);
    expect(light['--mantine-color-dimmed']).toBe(BRAND_COLORS.inkMuted);
  });

  it('서비스 화면 본문과 제목을 청첩장 기본 폰트와 같은 Pretendard 스택으로 쓴다', () => {
    expect(serviceFontFamily).toBe(FONT_FAMILY_MAP.pretendard);
    expect(serviceFontFamily.startsWith('Pretendard,')).toBe(true);
    const merged = mergeMantineTheme(MANTINE_DEFAULT_THEME, theme);
    expect(merged.fontFamily).toBe(serviceFontFamily);
    expect(merged.headings.fontFamily).toBe(serviceFontFamily);
  });
});
