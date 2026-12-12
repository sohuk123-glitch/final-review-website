# 기말고사 통합 학습실
이 사이트는 빌드나 패키지 설치 없이 작동하는 정적 HTML입니다.

## 복습노트 업데이트
- 기존 과목을 수정할 때는 아래 표의 HTML 파일만 수정하거나 교체합니다. 파일명을 유지하면 기존 주소와 홈 링크가 그대로 작동합니다.
- 새 과목은 영문 소문자 파일명(예: `new-course.html`)으로 저장소 루트에 추가하고, `index.html`에 기존 카드 형식의 상대 링크를 한 개 추가합니다. 새 노트에도 `index.html`로 돌아가는 링크를 넣습니다.
- 내용 수정 후 홈 → 해당 과목 → 홈, 주차·모드 전환, 답 확인, 진도/메모 새로고침을 확인하세요. 공개 저장소에는 개인 정보나 비공개 강의자료의 링크·파일을 올리지 마세요.
- 기능이 작동하는 이전 버전으로 되돌릴 때는 변경 커밋을 Revert 합니다. 페이지 또는 기록 키를 바꿀 필요가 없다면 기존 키를 유지하세요.

| 파일 | 역할 |
| --- | --- |
| `index.html` | 5과목 홈 및 이동 카드 |
| `sea.html` | 동남아정치론 |
| `inter-korean.html` | 남북한관계론 |
| `party.html` | 정당론 |
| `parliament.html` | 의회정치론 |
| `us.html` | 미국정치론 |
| `.nojekyll` | GitHub Pages에서 정적 파일을 그대로 배포 |

## 로컬 확인
압축을 풀고 해당 폴더에서 `python -m http.server 8000`을 실행한 뒤 `http://localhost:8000/`을 엽니다. 단순 읽기는 `index.html`을 직접 열어도 됩니다. 진도·메모는 주소와 브라우저마다 분리되는 localStorage에만 저장되고, 새 배포 주소로 자동 이전되지 않습니다.

## GitHub Pages
공개 승인 후 저장소의 Settings → Pages에서 Deploy from a branch, `main` 및 `/(root)`를 선택합니다. 이후 `main` 변경은 공개 페이지에 반영되므로 변경을 검토한 후 병합합니다. 게시 범위에 PDF 원본은 없고, 제한된 강의 원본 링크는 공개본에서 텍스트 안내로 표시합니다.

## 공통 서체와 간격
- 다섯 과목은 기존 스타일 뒤에 `<link rel="stylesheet" href="common.css">`를 불러옵니다. 새 노트나 교체할 파일에도 같은 태그를 넣으세요.
- 본문 크기와 줄 간격은 common.css의 --reading-size, --reading-leading에서 바꿉니다. 기존 주차별 데이터 속성과 브라우저 저장 키를 유지하세요.
- 오프라인에서 읽으려면 HTML, common.css와 fonts/를 함께 보관하세요. Pretendard Variable v1.3.9는 SIL OFL 1.1에 따라 배포합니다. [라이선스](fonts/LICENSE.txt) · [원본](https://github.com/orioncactus/pretendard/tree/v1.3.9)
