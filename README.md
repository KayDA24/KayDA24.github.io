# Kwon Dokyun — Academic Homepage

개인 연구·프로젝트 포트폴리오를 위한 GitHub Pages 홈페이지입니다.

홈페이지 주소: <https://kayda24.github.io>

## 가장 쉬운 수정 방법

홈페이지에 표시되는 내용은 대부분 [`content.js`](./content.js)에 모여 있습니다.

1. GitHub 저장소에서 `content.js`를 엽니다.
2. 오른쪽 위 연필 아이콘 **Edit this file**을 누릅니다.
3. 원하는 문구나 목록을 수정합니다.
4. 페이지 아래의 **Commit changes**를 누릅니다.
5. 보통 1~3분 후 홈페이지에 반영됩니다.

배열이 비어 있으면 해당 섹션은 자동으로 숨겨집니다. 내용을 하나라도 추가하면 메뉴와 섹션이 함께 나타납니다.

## 연구 관심 분야 추가

`content.js`에서 다음 부분을 찾습니다.

```js
researchInterests: [],
```

다음처럼 변경합니다.

```js
researchInterests: [
  "Multimodal Learning",
  "Vision-Language Models",
  "Anomaly Detection",
],
```

## 프로젝트 추가

```js
projects: [
  {
    title: "CLIP: Core Reimplementation and Behavioral Reproduction",
    description: "A compact and reproducible implementation of CLIP's core learning mechanism.",
    tags: ["PyTorch", "Multimodal Learning"],
    url: "https://github.com/KayDA24/clip-core-reimplementation",
  },
],
```

프로젝트를 여러 개 추가할 때는 각 `{ ... }` 블록 사이에 쉼표를 넣습니다.

## 소식 추가

최신 소식을 배열의 맨 위에 추가하면 됩니다.

```js
news: [
  {
    date: "2026.08",
    title: "Started an undergraduate research project.",
    url: "",
  },
],
```

## 논문 추가

```js
publications: [
  {
    title: "Paper title",
    authors: "Author One, Kwon Dokyun",
    venue: "Conference or Journal, 2027",
    url: "https://example.com",
  },
],
```

## 학술 활동 추가

```js
activities: [
  {
    title: "Undergraduate Research Program",
    organization: "Sungkyunkwan University",
    period: "2026",
    description: "A short description of the activity.",
  },
],
```

## 프로필 사진 추가

현재는 사진 대신 `KD` 모노그램이 표시됩니다.

1. 저장소에서 **Add file → Upload files**를 선택합니다.
2. `assets/profile.jpg`라는 경로가 되도록 사진을 업로드합니다.
3. `content.js`의 값을 다음처럼 바꿉니다.

```js
profileImage: "assets/profile.jpg",
```

정사각형 사진을 권장합니다.

## CV 추가

1. PDF 파일을 `assets/CV_Kwon_Dokyun.pdf`로 업로드합니다.
2. `content.js`의 값을 다음처럼 바꿉니다.

```js
cvUrl: "assets/CV_Kwon_Dokyun.pdf",
```

## 디자인 변경

- 색상·간격·글자 크기: `styles.css`
- 페이지 구조: `index.html`
- 동작 및 섹션 생성: `script.js`
- 이름·소개·프로젝트 등 실제 내용: `content.js`

## 홈페이지가 404로 보일 때

저장소의 **Settings → Pages**로 이동한 뒤 다음과 같이 설정합니다.

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/(root)**

설정 후 **Save**를 누르고 1~3분 정도 기다립니다.
