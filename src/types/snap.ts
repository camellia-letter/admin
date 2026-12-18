/**
 * 하객이 SNAP_UPLOAD 블록으로 올린 사진 (GET /api/snaps/admin 응답 항목)
 * shared-types에 아직 없어서 admin 로컬 타입으로 둔다.
 */
export interface SnapImage {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploaderName: string | null;
  createdAt: string;
}
