# Dear Buddy

[친구 고르기](https://dear-buddy-two.vercel.app/) · [방 꾸미기](./components/RoomDecor.tsx) · [저장과 복원](./lib/backup.ts)

물개, 토끼, 펭귄 중 한 친구를 골라 돌보는 모바일 웹 게임입니다. 밥을 주거나 함께 놀고, 방 안의 소품을 옮길 수 있습니다. Next.js와 React, TypeScript로 만들었습니다.

## 처음 만나는 친구

1. 새 브라우저에서 [데모](https://dear-buddy-two.vercel.app/)를 열고 친구를 고르세요. 이미 고른 친구가 있으면 그 친구의 방이 열립니다.
2. **이 친구와 시작하기**를 누르고 메뉴에서 밥을 주거나 놀아 주세요. 포만감과 기운이 어떻게 달라지는지 확인해 보세요.
3. 페이지를 새로고침하면 같은 브라우저에 저장된 친구와 다시 만날 수 있습니다.

사진을 올리거나 API 키를 발급받지 않아도 이 과정을 체험할 수 있습니다.

## 키보드로도 돌봄을 이어 가는 방법

친구를 고르면 선택창과 함께 방금 누른 버튼이 사라집니다. 키보드로 다음 버튼을 찾기 쉽도록 선택창을 열 때는 현재 고른 친구에게 초점을 맞춥니다. Tab과 Shift+Tab으로 창 안을 이동하고, 선택을 마치면 다음 프레임에 돌봄 메뉴 버튼으로 초점을 옮깁니다.

[친구 선택과 메뉴 연결](./components/TamagotchiDevice.tsx) · [저장한 친구를 읽는 테스트](./tests/characters.test.mts)

## 저장과 복원

친구와 돌봄 상태는 현재 브라우저의 `localStorage`에 저장합니다. 다른 기기로 옮기려면 [도감](https://dear-buddy-two.vercel.app/dex)의 **버디 데이터**에서 **백업 저장**을 누르세요. 새 기기에서 같은 화면을 열고 **백업 복원**으로 파일을 선택하세요. 복원하면 그 기기의 기존 기록을 덮어씁니다.

이전 형식의 백업에는 선택한 친구가 없을 수 있어, 복원할 때 파일 버전과 지원하는 항목을 확인합니다.

[복원 처리](./lib/backup.ts) · [예전 백업과 현재 백업을 비교하는 테스트](./tests/progress-backup.test.mts)

## 로컬 실행과 테스트

Node.js 22.16 이상과 npm을 권장합니다.

```sh
npm ci
npm run dev
```

[로컬 화면](http://localhost:3000/)을 열어 확인하세요. 개발 서버를 종료한 뒤 아래 명령을 실행합니다.

```sh
npm test
npm run lint
npm run build
```

## 사진으로 버디 만들기

공개 데모의 [첫 화면](./app/page.tsx)은 미리 준비한 세 친구로 시작합니다. 저장소에는 사진으로 버디를 만드는 [별도 구현](./components/DearBuddyApp.tsx)도 있습니다. [사진으로 만드는 화면](https://dear-buddy-two.vercel.app/backup)에서 확인할 수 있습니다.

이 구현은 사진의 대표 색을 추출하고 서버의 [분석 경로](./app/api/analyze-buddy/route.ts)와 [이미지 생성 경로](./app/api/generate-buddy-image/route.ts)를 사용합니다. 사진 데이터가 서버로 전송되며, API 키가 있으면 서버에서 OpenAI를 호출합니다. 키가 없거나 생성에 실패하면 SVG로 대체합니다. 생성한 PNG는 IndexedDB에, 작은 상태 값은 `localStorage`에 저장합니다.

사진 생성 기능을 따로 개발할 때만 서버 환경 변수 `OPENAI_API_KEY`를 설정하세요. 외부 모델 호출에는 비용이 들 수 있습니다. `OPENAI_VISION_MODEL`과 `OPENAI_IMAGE_MODEL`을 생략하면 각각 `gpt-4.1-mini`와 `gpt-image-1`을 사용합니다.
