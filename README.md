# 카멜리아레터 admin

비상업 청첩장 플랫폼 카멜리아레터의 청첩장 편집기와 관리자 화면입니다.

## 프로젝트 소개

카멜리아레터는 비상업 청첩장 플랫폼입니다. 실제 결혼식에서 하객 약 500명이 사용한 개인 청첩장 [your-wedding](https://github.com/rebi13/your-wedding)(Next.js, Supabase)을 바탕으로, 한 사람만을 위한 청첩장을 여러 사람이 각자 만들 수 있는 플랫폼으로 넓혔습니다. 웹, 관리자, API를 레포로 나누고 공유 타입 패키지를 버전으로 관리해서, 여러 앱이 같은 타입을 쓰게 했습니다.

## 레포 구성

모노레포가 아닌 멀티레포입니다. 네 레포는 각각 따로 빌드하고 배포합니다.

| 레포 | 역할 | 스택 | 배포 |
| --- | --- | --- | --- |
| [web](https://github.com/camellia-letter/web) | 하객이 보는 청첩장 페이지, 소셜 로그인, 내 청첩장 목록 | Next.js 15, NextAuth | Vercel |
| **[admin](https://github.com/camellia-letter/admin)** | 청첩장 블록 편집기와 관리자 화면(사용자 승인 등) | React, Vite, React Query | Vercel |
| api (비공개) | 청첩장, 방명록, RSVP, 사진 업로드, 사용자 승인 API | NestJS, Prisma, PostgreSQL | Cloudtype |
| [shared-types](https://github.com/camellia-letter/shared-types) | 세 앱이 함께 쓰는 타입과 Zod 스키마 패키지 | TypeScript, Zod | GitHub Packages |

업로드한 이미지는 Cloudflare R2에 저장합니다.

## 타입 공유 흐름

```mermaid
flowchart LR
    T["shared-types<br/>@camellia-letter/shared-types"] -->|"npm version, npm publish"| R[("GitHub Packages")]
    R -->|"npm install"| W["web"]
    R -->|"npm install"| A["admin"]
    R -->|"npm install"| P["api"]
```

타입을 바꿀 때는 shared-types에서 버전을 올려 배포하고, web, admin, api가 각자 `package.json`의 버전을 올려서 받습니다. 지금은 세 레포 모두 1.3.1을 씁니다.

---

## 이 레포가 하는 일

- **블록 편집기** (`/editor/:id`): 블록을 켜고 끄고, 드래그로 순서를 바꾸고(dnd-kit), 블록마다 내용을 편집합니다. 실행 취소와 다시 실행을 지원하고, 옆에서 실제 청첩장 모양으로 미리 봅니다.
- **테마 편집**: 색상 프리셋, 글꼴, 그라데이션
- **방명록, RSVP 관리와 통계**: 청첩장별 방명록과 참석 응답을 관리하고 조회수, 공유수를 봅니다.
- **실물 청첩장 PDF** (`/invitations/:id/print`): 인쇄용 청첩장을 디자인하고 PDF로 미리 봅니다.
- **관리자 화면** (`/admin/users`, `/admin/print-invitations`): 가입한 사용자를 승인하거나 거부하고, 실물 청첩장 목록을 관리합니다. API에서 ADMIN 역할만 호출할 수 있습니다.

로그인은 web에서 합니다. web 대시보드가 `?jwt=` 쿼리로 넘겨준 토큰을 `AuthProvider`가 받아 저장하고, 이후 API 호출에 씁니다.

## 사용자 승인 흐름

```mermaid
flowchart LR
    S["web에서 가입"] --> P["PENDING"]
    P -->|"admin /admin/users에서 승인"| A["ACTIVE"]
    P -->|"거부 사유와 함께 거부"| R["REJECTED"]
```

상태 값(`UserStatus`)과 승인 관련 필드(`approvedBy`, `rejectionReason` 등)는 shared-types 1.3.0에서 추가해 web, admin, api가 같은 정의를 씁니다.

## 폴더 구조

```
src/
├── pages/                 # Dashboard, Editor, Users, PrintDesignEditor, PrintInvitationsList
├── components/
│   ├── BlockEditor/       # 블록 목록, 드래그, 블록별 편집기(editors/)
│   ├── Preview/           # 편집 중 미리보기
│   ├── ThemeEditor/
│   └── print/             # 실물 청첩장 PDF
├── api/                   # axios 클라이언트와 도메인별 API 함수
├── hooks/                 # React Query 훅, useBlockHistory(실행 취소)
└── store/authStore.ts     # zustand 로그인 상태
```

블록 타입은 shared-types의 `BlockType`, `BlockDataByType`을 그대로 씁니다. 편집기가 저장한 블록을 web이 같은 타입으로 읽어서 그립니다.

## 실행 방법

shared-types가 GitHub Packages에 있어서, 설치할 때 `read:packages` 권한이 있는 GitHub 토큰이 필요합니다.

```bash
export NPM_TOKEN=<GitHub 토큰>   # .npmrc가 이 값을 읽습니다
npm install
cp .env.example .env              # 값 채우기
npm run dev                       # http://localhost:4001
```

| 환경 변수 | 용도 |
| --- | --- |
| `NPM_TOKEN` | shared-types 설치 |
| `VITE_API_URL` | API 서버 주소 |
| `VITE_WEB_URL` | web 주소 (미리보기 링크) |

검사 명령: `npm run typecheck`, `npm run lint`, `npm run test`

## 배포

Vercel에 배포합니다. `main`에 푸시하면 자동으로 배포됩니다. `vercel.json`에서 `setup-npmrc.sh`로 `.npmrc`를 만든 뒤 설치하고, SPA 라우팅을 위해 모든 경로를 `index.html`로 돌립니다.

## 관련 레포

- [web](https://github.com/camellia-letter/web): 청첩장 페이지와 로그인
- api (비공개): API 서버
- [shared-types](https://github.com/camellia-letter/shared-types): 공유 타입 패키지
