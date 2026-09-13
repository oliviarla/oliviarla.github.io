# Develop Footprint

VitePress로 빌드하고 GitHub Pages에 배포합니다.

## Local development

```bash
npm install
npm run docs:dev
```

## Build

```bash
npm run docs:build
npm run docs:preview
```

문서는 `docs/` 아래의 다섯 카테고리에서 직접 관리합니다. 디렉터리나 Markdown 파일을 추가하면 모든 문서에서 공유하는 전체 사이드바가 자동으로 갱신됩니다.

```text
docs/
├── computer-science/
├── language/
├── backend/
├── infra/
└── system-design/
```

하위 문서를 가진 페이지는 디렉터리와 `index.md`로 표현합니다. `index.md`가 페이지 본문이고 같은 디렉터리의 Markdown 파일과 하위 디렉터리가 서브페이지가 됩니다.

```text
docs/backend/spring/lombok/
├── index.md          # Lombok 페이지
├── builder.md        # 서브페이지
└── data.md           # 서브페이지
```

사이드바는 실제 서브페이지가 있는 행에만 오른쪽 펼침 버튼을 표시합니다.
