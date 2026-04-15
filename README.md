# aim test game

브라우저에서 바로 실행할 수 있는 간단한 에임 테스트 게임입니다. 데스크톱에서는 마우스로 표적을 클릭하고, 모바일에서는 화면을 터치해 점수를 올립니다.

## 실행

```bash
cmd /c npm install
cmd /c npm start
```

브라우저에서 `http://localhost:3000` 으로 접속하면 됩니다.

## 플레이 방법

1. 표적 크기를 선택합니다.
2. `게임 시작` 버튼을 누르면 `3, 2, 1` 카운트다운 후 시작됩니다.
3. 화면에 나타나는 표적을 빠르게 클릭하거나 터치합니다.
4. 빈 공간을 누르면 빗나감으로 집계됩니다.
5. 종료 후 점수, 명중률, 평균 반응속도 결과를 확인할 수 있습니다.

## 주요 기능

- 10초 제한 시간
- 표적 크기 선택: `작게 / 보통 / 크게`
- 표적이 같은 위치에 연속으로 뜨지 않도록 이동 거리 완화
- 명중률, 평균 반응속도, 빗나감 집계
- 크기별 최고 점수, 최고 명중률, 최고 반응속도 저장
- 시작 전 `3, 2, 1` 카운트다운
- 모바일과 데스크톱 공통 `pointer` 입력 처리

## 기록 저장

- 최고 기록은 브라우저의 `localStorage`에 저장됩니다.
- 표적 크기마다 최고 점수, 최고 명중률, 최고 반응속도가 따로 관리됩니다.
- 브라우저 데이터를 지우면 기록도 함께 초기화됩니다.

## 외부 공개

ngrok 계정 인증이 먼저 필요합니다. 설치된 CLI 경로 기준으로 아래 순서로 실행하면 됩니다.

```bash
& "C:\Users\dlrhd\AppData\Local\Microsoft\WinGet\Packages\Ngrok.Ngrok_Microsoft.Winget.Source_8wekyb3d8bbwe\ngrok.exe" config add-authtoken <YOUR_NGROK_AUTHTOKEN>
.\start-ngrok.ps1
```

발급된 `https://...ngrok...` 주소로 외부 접속이 가능합니다.
