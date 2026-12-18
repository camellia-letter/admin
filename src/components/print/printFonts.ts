/**
 * 인쇄 PDF에 커스텀 폰트로 쓸 수 있는 값(서버 폰트 파일 이름에서 .ttf를 뺀 것).
 * api `src/invitations/print-invitation.service.ts`의 PRINT_FONT_FILES 중 .ttf 파일과 맞춰야 한다.
 */
export const PRINT_CUSTOM_FONTS = ['NanumMyeongjo-Bold'] as const;

export const isPrintCustomFont = (value: string | undefined): value is (typeof PRINT_CUSTOM_FONTS)[number] =>
  PRINT_CUSTOM_FONTS.some((font) => font === value);
