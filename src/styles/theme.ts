import { createTheme, rem } from '@mantine/core';
import type { CSSVariablesResolver, MantineColorsTuple } from '@mantine/core';
import { BRAND_COLORS, BRAND_RADIUS_PX, CAMELLIA_SCALE } from '@camellia-letter/shared-types';

// 동백 10단계와 기본색은 @camellia-letter/shared-types 토큰을 쓴다. 대비 기준은 패키지 테스트에서 확인한다
export const camellia: MantineColorsTuple = CAMELLIA_SCALE;

export const brand = BRAND_COLORS;

export const theme = createTheme({
  colors: { camellia },
  primaryColor: 'camellia',
  defaultRadius: 'md',
  // 버튼·입력 8px(md), 카드 12px(lg)
  radius: {
    md: rem(BRAND_RADIUS_PX.md),
    lg: rem(BRAND_RADIUS_PX.lg),
  },
  // 지금까지 쓰던 24px을 유지한다(Mantine 8 기본값은 32px)
  spacing: {
    xl: rem(24),
  },
});

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    '--cl-color-ink': brand.ink,
    '--cl-color-ink-muted': brand.inkMuted,
    '--cl-color-paper': brand.paper,
    '--cl-color-line': brand.line,
    '--cl-color-leaf': brand.leaf,
  },
  // 기본 dimmed(gray.6)는 흰 배경 대비 3.3:1이라 보조 텍스트색으로 바꾼다
  light: {
    '--mantine-color-dimmed': brand.inkMuted,
  },
  dark: {},
});
