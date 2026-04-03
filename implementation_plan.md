# Local Folder Similarity Finder

A modern web application with a Python backend to scan a local directory, compute file contents, and identify duplicate or highly similar folders.

## User Review Required

> [!IMPORTANT]
> 계획을 재검토한 결과, 구체화가 필요한 **"성능 저하 및 무한 루프 방지", "대용량 파일 처리", "실시간 통신"** 문제를 발견하여 아키텍처를 더욱 견고하게 보강했습니다.

## Proposed Architecture & Maintenance Strategy

1. **관심사의 분리 (Separation of Concerns)**: 핵심 알고리즘(Backend)과 UI(Frontend) 분리. 
2. **정적 타입 검사 체계**: React + TypeScript 시너지로 개발 과정의 타입 충돌 버그 예방.
3. **독립적 테스팅 기초 (Testing Foundation)**: 비즈니스 로직에 대한 단위 테스트 뼈대 구축.

## 🚀 추가 구체화된 핵심 로직 (Deep-dive Refinements)

계획을 면밀히 검토하여 실무에서 발생할 수 있는 다음 3가지 엣지 케이스(Edge Cases) 구체화 방안을 추가했습니다.

- **1. 스캔 제외 대상 명시 (Performance & Noise)**: 
  개발자의 컴퓨터에는 수십만 개의 파일이 든 폴더가 흔합니다. 속도 저하를 막기 위해 기동 시 기본적으로 시스템 숨김 파일과 개발용 의존성 폴더(예: `.git`, `node_modules`, `.venv`, `.idea` 등)는 스캔 대상에서 **자동으로 제외(Ignore)** 하도록 구체화했습니다. 심볼릭 링크(Symlink) 역시 무한 루프 방지를 위해 따라가지 않습니다.
- **2. 대용량 파일 램(RAM) 초과 방지 (Chunked Hashing)**: 
  기가바이트(GB) 단위의 영상 파일 등을 한 번에 읽으면 메모리가 터질 수 있습니다. 전체 해시(Full hash) 검사 시 파일을 한 번에 메모리에 올리지 않고 64KB 단위로 잘게 쪼개어 읽도록(Chunking) 스트림 처리를 명시했습니다.
- **3. 양방향 실시간 진행률 통신 (Real-time SSE)**:
  파일이 수만 개일 경우 일반적인 HTTP 호출로는 진행률 멈춤(Timeout) 현상이 발생합니다. 백엔드에서 **SSE(Server-Sent Events)** 프로토콜을 사용해 프론트엔드로 끊김 없는 실시간 '초당 검사 진행률'을 쏴주도록 통신 방식을 한 단계 업그레이드했습니다.

## Proposed Features & Logic

- **OS 네이티브 폴더 선택 (GUI Browser)**: Windows 기본 폴더 찾아보기 화면 연동 (웹 단추 클릭 시 백그라운드 호출).
- **최소 파일 개수 제외 로직**: 파일이 5개 이하인 폴더 그룹화 무시.
- **Sub-directory 스캔 로직**: 하위 디렉터리별 독립 Entity 계산. 교집합(Intersection) 공식을 적용하여 "A 폴더의 파일 중 90%가 B 폴더에도 존재하는가" 판별.
- **화면 분리 (Screen Layout)**: 
  - **Screen 1**: 파일 단위 스캔 대시보드 및 실시간 SSE 프로그레스바 구현.
  - **Screen 2**: 폴더 단위 유사도 매칭 전용 결과 화면.

## Proposed Changes

코드들은 `C:\Users\USER\.gemini\antigravity\scratch\directory-similarity` 하위에 작성됩니다.

### Backend (Python/FastAPI)
#### [NEW] `backend/main.py`
API 서버 및 **스트리밍 엔드포인트(SSE)** 추가 구현. UI의 폴더 탐색기(`Tkinter`) 지원.
#### [NEW] `backend/scanner.py`
메모리 안전(Chunking) 처리가 포함된 3단계 해시 알고리즘 로직 및 `.git`, `node_modules` 무시 로직 포함.
#### [NEW] `backend/models.py`, `backend/tests/test_scanner.py`
타입 모델 및 테스트용 뼈대 파일.

---
### Frontend (React/Vite with TypeScript)
#### [NEW] `frontend/src/App.tsx`, `frontend/src/types/index.ts`
컴포넌트 라우팅 및 통신 타입 선언.
#### [NEW] `frontend/src/components/DirectoryPicker.tsx`, `SimilarityScreen.tsx`
독립적인 UI 컴포넌트화.
#### [NEW] `frontend/src/services/api.ts`
백엔드의 실시간 SSE 이벤트를 수신하여 React 상태(State)에 반영해 주는 통신 전용 유틸리티.
#### [NEW] `frontend/src/index.css`
현대적이고 깔끔한 프리미엄 디자인 시스템.

## Open Questions

> [!QUESTION]
> 개발 과정에서 발생할 수 있는 램 부족 현상이나 불필요한 파일 스캔 문제까지 안전하게 대비가 되었습니다. 새롭게 보강된 **'대용량 파일 처리'와 '실시간 진행률 기술' 적용**이 마음에 드신다면, 지체 없이 1단계(프로젝트 폴더 구성) 명령어 묶음을 실행하겠습니다! 준비가 되셨습니까?
