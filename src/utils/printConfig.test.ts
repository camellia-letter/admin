import { describe, it, expect } from 'vitest';
import { DEFAULT_PRINT_INVITATION_CONFIG } from '@camellia-letter/shared-types';
import { toEditablePrintConfig } from './printConfig';

describe('toEditablePrintConfig', () => {
  it('목록 밖 customFontFamily는 지우고 지운 값을 돌려준다', () => {
    const { config, removedCustomFontFamily } = toEditablePrintConfig({
      ...DEFAULT_PRINT_INVITATION_CONFIG,
      customFontFamily: 'CustomFont',
    });

    expect(config).not.toHaveProperty('customFontFamily');
    expect(config).toEqual(DEFAULT_PRINT_INVITATION_CONFIG);
    expect(removedCustomFontFamily).toBe('CustomFont');
  });

  it('빈 문자열은 알리지 않고 지운다', () => {
    const { config, removedCustomFontFamily } = toEditablePrintConfig({
      ...DEFAULT_PRINT_INVITATION_CONFIG,
      customFontFamily: '',
    });

    expect(config).not.toHaveProperty('customFontFamily');
    expect(removedCustomFontFamily).toBeNull();
  });

  it('목록 안 값과 미설정은 그대로 둔다', () => {
    expect(
      toEditablePrintConfig({ ...DEFAULT_PRINT_INVITATION_CONFIG, customFontFamily: 'NanumMyeongjo-Bold' }),
    ).toEqual({
      config: { ...DEFAULT_PRINT_INVITATION_CONFIG, customFontFamily: 'NanumMyeongjo-Bold' },
      removedCustomFontFamily: null,
    });
    expect(toEditablePrintConfig(DEFAULT_PRINT_INVITATION_CONFIG)).toEqual({
      config: DEFAULT_PRINT_INVITATION_CONFIG,
      removedCustomFontFamily: null,
    });
  });
});
