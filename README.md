# DoKyun Kwon · Personal CV

공개 홈페이지: **https://kayda24.github.io/**

기존 CV 사이트의 디자인, 프로필 사진, 자기소개, 프로젝트, 수상, 학력, 논문 읽기 기록을 옮긴 GitHub Pages 사이트입니다. 방문자는 ChatGPT나 GitHub 계정 없이 볼 수 있습니다.

## 내용 수정

GitHub에서 `content.js`를 열고 연필 버튼을 누른 뒤 수정하고 **Commit changes**를 누르면 됩니다.

- `profile`: 이름, 자기소개, 연구 관심 분야, 연락처, 사진 경로
- `projects`: 진행 중 / 완료된 프로젝트
- `awards`: Honors & Awards
- `education`: Education
- `papers`: 읽은 논문 제목 목록. **새로 읽은 제목을 배열 맨 위에 추가**하면 최신순으로 표시됩니다.
- `readingTitle`, `readingIntro`: Reading log 제목과 소개

```js
"papers": [
  "A newly read paper title",
  "An earlier paper title"
]
```

프로필 사진은 `assets/profile.jpg`를 교체하면 됩니다. 다른 파일명을 쓰려면 `profile.photo`도 함께 수정합니다.

## 디자인 및 유지보수

- `styles.css`: 기존 CV의 스타일
- `script.js`: 페이지 표시 및 메뉴 동작
- `icons.js`, `favicon.svg`: 기존 아이콘
- `index.html`: JavaScript 없이도 읽을 수 있는 사전 생성 페이지

내용 수정은 별도 설치나 빌드 없이 브라우저에 반영됩니다. 검색 엔진과 JavaScript를 사용하지 않는 방문자를 위한 HTML도 갱신하려면 로컬에서 `node build.js`를 실행한 뒤 `index.html`을 함께 커밋합니다. 패키지 설치는 필요하지 않습니다.

GitHub Pages는 `main` 브랜치의 루트 폴더를 사용합니다. `.nojekyll`은 파일을 그대로 게시하도록 설정합니다.

이 공개 사본은 원래 ChatGPT 사이트와 자동 동기화되지 않습니다. ChatGPT 사이트에 있던 로그인 기반 편집 및 서버 저장 기능은 GitHub의 파일 편집으로 대체됩니다. 공개 페이지에는 로그인 화면이나 ChatGPT에 대한 실행 의존성이 없습니다.
