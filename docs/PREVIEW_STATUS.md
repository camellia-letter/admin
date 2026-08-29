# Admin 미리보기 — 현황

`PREVIEW_UI_FIX_PLAN.md`(2026-06-29), `PREVIEW_FIX_PLAN.md`(2026-07-09),
`PREVIEW_TASK_LIST.md`(2026-07) 세 문서를 통합했다. 원본은 `docs/archive/`에 있다.

**마지막 확인: 2026-08-29 — 계획된 작업은 모두 끝났다.**

---

## 배경

Admin 미리보기가 Tailwind CSS로 작성돼 있어 Mantine 기반 Web 청첩장과
다르게 보이는 문제였다. 해결 방향은 Preview 블록을 Mantine 컴포넌트로
재작성하는 것이었다.

> ⚠️ **admin에는 Tailwind가 설치돼 있지 않다.**
> `package.json`에 의존성이 없고, `tailwind.config.*`·`postcss.config.*`도 없으며,
> CSS에 `@tailwind` 지시자도 없다.
> **따라서 Tailwind className을 쓰면 아무 효과가 없다.** 새 코드에서도 쓰지 말 것.

---

## 결과 — 13개 블록 전부 Mantine, className 0건

원본 문서의 체크박스는 75개 중 71개가 미완으로 남아 있으나,
**체크박스가 갱신되지 않았을 뿐 코드는 대부분 이미 전환돼 있었다.**
2026-08-29에 마지막 1개 블록과 나머지 무효 className을 정리했다.

| 항목 | 상태 |
| --- | --- |
| Header, Message, Info, Map, Gallery, Account, Transport, Guestbook, Rsvp, WeddingSummary, Parents, SnapUpload | ✅ 이전에 전환 완료 |
| **Hero** | ✅ 2026-08-29 전환 (`a16cffb`) |
| 무효 className 26건 | ✅ 전부 제거 (`5a472eb`, `a16cffb`, `05ac53e`) |

`src/`에 Tailwind className은 남아 있지 않다.

---

## 정리하면서 드러난 결함

무효 className은 대부분 눈에 띄지 않았으나, 세 곳은 실제 결함이었다.

| 위치 | 증상 | 처리 |
| --- | --- | --- |
| `StatsModal.tsx` `sr-only` 5건 | 낭독기용 라벨이 화면에 그대로 보였다 | `VisuallyHidden`으로 교체 |
| `BlockEditor/index.tsx` `group-hover:opacity-100` | `opacity: 0`만 적용돼 **템플릿 삭제 버튼이 아예 보이지 않았다** | `useHover`로 복원, `TemplateListItem`으로 분리 |
| 아이콘 `w-5 h-5` 6건 | 20px 의도였으나 기본값 16px로 렌더링 | `width`/`height`로 명시 |

> `useHover` 방식은 **마우스 hover가 없는 터치 기기에서는 삭제 버튼이
> 계속 보이지 않는다.** 원래 의도한 동작을 그대로 복원한 것이라 현행 유지하되,
> 모바일에서 템플릿을 지울 일이 생기면 상시 노출로 바꿀 것.

---

## 남은 확인

- [ ] Web 청첩장과 나란히 놓고 시각 비교
      (`www.camellialetter.art` vs admin 미리보기).
      admin은 `main` 푸시 시 Vercel이 자동 배포하므로 별도 조작은 필요 없다
- [ ] Hero 블록은 **이미지 있음 / 없음** 두 경우를 모두 확인한다
      (플레이스홀더 문구 크기·정렬이 이번에 처음으로 실제 적용됐다)
- [ ] 블록 편집기의 템플릿 목록에서 카드 hover 시 삭제 버튼이 나타나는지

자동 검증(`npm run typecheck` · `lint` · `test` · `build`)은 2026-08-29에
모두 통과했다. 이 화면들에는 테스트가 없어 눈으로 보는 확인이 필요하다.
