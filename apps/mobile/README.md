# Mobile 앱

API 상태를 보여주는 화면 1개짜리 Expo 58 앱이다.

| 하려는 일 | 방법 |
| --------- | ---- |
| 평소 개발 | `npm run dev:mobile` (내부에서 `expo start`를 실행한다) |
| 릴리스 빌드 확인 | 로컬 빌드 (5절) |
| 스토어 제출 | 이때만 EAS를 쓴다 (6절) |

## 1. 준비

- Node.js 22.13 이상
- iOS 시뮬레이터: Mac과 Xcode
- Android 에뮬레이터: Android Studio(Device Manager에서 가상 기기를 하나 만들어 둔다)

시뮬레이터, 에뮬레이터, Android 실제 기기는 현재(2026-12-27) Expo 계정과 EAS 없이 쓸 수 있다.

## 2. 개발 시작

명령은 프로젝트 루트에서 실행한다.

```bash
npm install
cp apps/mobile/.env.example apps/mobile/.env
```

Android 에뮬레이터를 쓴다면 `apps/mobile/.env`의 주소를 `http://10.0.2.2:4000`으로 바꾼다. 다른 기기의 주소는 3절에 있다.

API를 함께 설치했다면 먼저 별도 터미널에서 띄운다. Docker를 실행해 두어야 하고, 루트에 `.env`가 없으면(저장소를 clone한 경우) `cp .env.example .env`를 먼저 실행한다.

```bash
npm run dev:api
```

그다음 앱을 띄운다.

```bash
npm run dev:mobile
```

터미널에서 `i`를 누르면 iOS 시뮬레이터가, `a`를 누르면 Android 에뮬레이터가 열린다. API가 실행 중이 아니면 연결 실패 화면이 보이며 정상이다.

`npm run dev`로 여러 앱을 함께 띄우면 Expo 단축키가 전달되지 않으므로 mobile은 `npm run dev:mobile`로 따로 실행한다.

## 3. 기기별 API 주소

`apps/mobile/.env`의 `EXPO_PUBLIC_API_URL`을 기기에 맞게 바꾼다. 값이 없으면 `http://localhost:4000`을 쓴다.

| 실행하는 곳 | 값 |
| ----------- | -- |
| iOS 시뮬레이터 | `http://localhost:4000` |
| Android 에뮬레이터 | `http://10.0.2.2:4000` |
| 실제 기기 | `http://<PC의 LAN 주소>:4000` (PC와 같은 Wi-Fi) |

값을 바꾼 뒤에는 터미널에서 `r`을 눌러 앱을 새로고침한다. 이 값은 앱에 그대로 담기므로 비밀 값을 넣지 않는다.

PC의 LAN 주소는 다음과 같이 확인한다.

- macOS: `ipconfig getifaddr en0`
- Windows: `ipconfig`의 IPv4 주소
- Linux: `hostname -I`

연결되지 않으면 API가 실행 중인지, 같은 Wi-Fi인지, PC 방화벽이 4000 포트를 막지 않는지 확인한다.

## 4. 실제 기기

Expo Go 앱을 설치하고 터미널의 QR 코드를 읽는다.

- Android: Google Play에서 Expo Go를 설치한다.
- iPhone: App Store에서 Expo Go를 설치한다. `apps/mobile`에서 `npx expo login`을 실행하고, Expo Go에도 같은 무료 Expo 계정으로 로그인해야 한다. 로컬 네트워크 권한 창이 뜨면 허용한다.

iPhone에서 앱이 열리지 않으면 iOS 시뮬레이터(Mac) 또는 Android 에뮬레이터를 쓴다. [Expo 공식 설정 문서](https://docs.expo.dev/get-started/set-up-your-environment/)는 iPhone의 Expo Go를 `eas go`와 TestFlight로 설치하라고 안내하며, 이 방법에는 유료 Apple Developer Program이 필요하다.

## 5. 로컬 릴리스 확인

> Android 릴리스 빌드는 `10.0.2.2`와 LAN 주소를 포함한 모든 http를 차단하므로 https 주소가 필요하다. iOS 시뮬레이터는 `http://localhost:4000`을 쓸 수 있다.

필요한 도구는 iOS가 Mac과 Xcode이고, Android가 Android Studio, JDK 17, `ANDROID_HOME` 환경 변수다.

```bash
cd apps/mobile
npx expo run:ios --configuration Release
npx expo run:android --variant release
```

- API 주소를 바꾸면 다시 빌드한다.
- `app.json`을 바꿨으면 `npx expo prebuild --clean`을 먼저 실행한다.
- 생성된 `ios/`, `android/` 폴더는 고치거나 커밋하지 않는다.
- 이 빌드는 확인용이라 스토어에 제출할 수 없다.

## 6. 스토어 제출 (EAS)

먼저 `app.json`의 `ios.bundleIdentifier`와 `android.package`를 `com.example.mobile`에서 자신의 값으로 바꾼다. 그다음 `apps/mobile`에서 순서대로 실행한다.

```bash
npm install --global eas-cli
eas login
eas init   # Expo 프로젝트와 연결하고 app.json에 projectId와 owner를 적는다
eas env:set --name EXPO_PUBLIC_API_URL --value https://api.example.com --environment production --visibility plaintext
eas build --platform android --profile production   # iOS는 --platform ios
```

`eas.json`의 `production` 프로필은 EAS에 등록한 환경 변수를 읽는다. `apps/mobile/.env`는 EAS 빌드에 전달되지 않으므로, 주소를 등록하지 않으면 앱이 `http://localhost:4000`으로 빌드된다.

빌드한 앱을 제출하는 방법은 [Expo 공식 제출 문서](https://docs.expo.dev/submit/introduction/)를 따른다.

## 7. 무료 한도와 iOS 제약

무료 한도는 플랫폼별 월 15회(Android 15회, iOS 15회)이고 매월 1일에 초기화된다(2026-12-27 확인, [가격 안내](https://expo.dev/pricing)).

Mac이 없으면 iOS 시뮬레이터와 `npx expo run:ios`를 쓸 수 없다. iPhone으로 개발하려면 4절을 따르고, iOS 앱 파일은 EAS로 만든다. EAS로 만드는 실제 기기용과 스토어용 iOS 빌드에는 Apple Developer Program(연 99달러)이 필요하다.
