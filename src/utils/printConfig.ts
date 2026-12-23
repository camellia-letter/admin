import { isPrintCustomFont } from '@camellia-letter/shared-types';
import type { PrintInvitationConfig, StoredPrintInvitationConfig } from '@camellia-letter/shared-types';

export interface EditablePrintConfig {
  config: PrintInvitationConfig;
  // 목록 밖이라 지운 저장값. 지운 것이 없으면 null
  removedCustomFontFamily: string | null;
}

/**
 * 저장된 실물 청첩장 설정을 편집용으로 바꾼다.
 * 서버가 허용하지 않는 customFontFamily는 지워 저장·PDF 생성 요청에 다시 나가지 않게 한다.
 */
export const toEditablePrintConfig = (stored: StoredPrintInvitationConfig): EditablePrintConfig => {
  const { customFontFamily, ...rest } = stored;

  if (isPrintCustomFont(customFontFamily)) {
    return { config: { ...rest, customFontFamily }, removedCustomFontFamily: null };
  }

  return { config: rest, removedCustomFontFamily: customFontFamily || null };
};
