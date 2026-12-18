import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { DEFAULT_THEME } from '@camellia-letter/shared-types';
import { FONT_FAMILY_MAP, getThemeStyles } from './themeUtils';
import { PreviewHeaderBlock } from './PreviewBlocks';

// vitest는 저장소 루트에서 실행된다
const root = path.resolve();
const indexHtml = readFileSync(path.join(root, 'index.html'), 'utf-8');
const fontsCss = readFileSync(path.join(root, 'public/fonts/fonts.css'), 'utf-8');

// font-family 문자열의 첫 번째(의도한) 폰트 이름
const primaryFamily = (fontFamily: string) => fontFamily.split(',')[0].trim().replace(/['"]/g, '');

const isLoaded = (family: string) =>
  fontsCss.includes(`font-family: '${family}'`) ||
  indexHtml.includes(`family=${family.replace(/ /g, '+')}:`);

describe('미리보기 폰트', () => {
  it('모든 폰트 옵션의 첫 폰트를 실제로 불러오고, 옵션마다 다른 폰트다', () => {
    const families = Object.values(FONT_FAMILY_MAP).map(primaryFamily);

    families.forEach((family) => {
      expect(isLoaded(family), `${family}을(를) 불러오지 않는다`).toBe(true);
    });
    expect(new Set(families).size).toBe(families.length);
  });

  it('폰트 파일이 public/fonts에 있다', () => {
    const urls = [...fontsCss.matchAll(/url\('\/fonts\/([^']+)'\)/g)].map((match) => match[1]);

    expect(urls.length).toBeGreaterThan(0);
    urls.forEach((file) => {
      expect(() => readFileSync(path.join(root, 'public/fonts', file))).not.toThrow();
    });
  });

  it('헤더 블록 제목은 고정 폰트가 아니라 테마 폰트를 쓴다', () => {
    const theme = getThemeStyles({ ...DEFAULT_THEME, fontFamily: 'gowun-batang' });
    render(
      <MantineProvider>
        <PreviewHeaderBlock data={{}} groomName="홍길동" brideName="김영희" theme={theme} />
      </MantineProvider>,
    );

    const title = screen.getByRole('heading', { name: '홍길동 & 김영희' });
    expect(title.style.fontFamily).toContain('Gowun Batang');
  });
});
