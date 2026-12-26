# Mobile 앱 가이드

Expo 58 + React Native 앱(Metro 8081)이다. 개발과 배포 절차는 [README.md](./README.md)에 있다.

## 디렉터리 구조

| 경로 | 역할 |
| ---- | ---- |
| `index.ts` | 진입점 |
| `src/App.tsx` | API 상태 화면 |
| `src/checkApi.ts` | API 상태 확인 요청과 응답 검증 |
| `src/theme.ts` | 디자인 토큰 |
| `tests/unit/` | 단위 테스트 |
| `app.json` | 네이티브 설정 |
| `eas.json` | 스토어 빌드 프로필 |

## 규칙

- `@repo/ui`와 Tailwind를 쓰지 않는다. DOM 컴포넌트는 React Native에서 동작하지 않으므로 `StyleSheet`를 쓴다.
- 색, 글자, 모서리는 `src/theme.ts`의 값만 쓰고 간격은 4의 배수로 쓴다. 토큰의 원천은 [DESIGN.md](../../DESIGN.md)이며, DESIGN.md와 `theme.ts` 순서로 고친 뒤 일치 테스트를 돌린다.
- `@repo/shared-types`는 `import type`으로만 가져오고, API 응답은 Zod로 검증한다.
- `process.env.EXPO_PUBLIC_API_URL`은 점 표기로 읽는다. 대괄호 표기와 구조 분해는 값이 치환되지 않는다. 비밀 값을 넣지 않는다.
- `ios/`, `android/`는 고치거나 커밋하지 않는다. 네이티브 설정은 `app.json`에서 바꾼다.
- `eas.json`에 계정 값(projectId, owner, ascAppId)을 적지 않는다. `eas init`이 `app.json`에 적는 projectId와 owner는 예외이며 비밀 값이 아니다.

## 명령어 (프로젝트 루트)

```bash
npm run dev:mobile
turbo run build --filter=mobile       # expo export이며 네이티브 빌드가 아니다
turbo run lint --filter=mobile
turbo run typecheck --filter=mobile
turbo run test --filter=mobile
```

## 테스트

`tests/unit/**/*.test.{ts,tsx}`(Vitest + Testing Library, jsdom)에 둔다. E2E는 없다.
