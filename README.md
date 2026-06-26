# Personal Task Board 실습형 퀴즈

## 목표

새 Next.js 프로젝트를 만들고 개인 작업 관리 보드를 구현합니다. 처음에는 Zustand를 쓰지 않고 `useState`와 props만 사용합니다. 구현 후 어떤 상태와 action을 Zustand store로 옮기면 좋을지 판단합니다.

## 제한 시간

40분

## 프로젝트 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다.

프로덕션 빌드:

```bash
npm run build
npm start
```

## 구현 조건

- 새 Next.js 프로젝트에서 시작
- 백엔드와 API 미사용
- 모든 데이터는 mock data
- Zustand는 처음부터 사용하지 않음
- `useState`와 props로 구현
- 마지막에 Zustand store 후보 정리

## 구현 화면

| 화면 | 구현 여부 |
|------|-----------|
| 작업 상태 필터 (`all` / `todo` / `doing` / `done`) | ✅ |
| 작업 목록 | ✅ |
| 선택한 작업 상세 | ✅ |
| 작업 완료 처리 | ✅ |
| 중요 표시 토글 | ✅ |
| 작업 메모 입력·수정 | ✅ |

## 컴포넌트 구조

```
PersonalTaskBoard
  -> TaskFilter
  -> TaskList
  -> TaskDetail
      -> TaskMemoPanel
```

구현 파일: [`app/page.tsx`](./app/page.tsx) (한 파일에 컴포넌트 역할 분리)

## 데이터 구조

```ts
type TaskStatus = "todo" | "doing" | "done";

type PersonalTask = {
  id: string;
  title: string;
  status: TaskStatus;
  important: boolean;
  memo: string;
};
```

Mock 데이터 4개 이상 포함.

## 상태 관리 (useState + 파생 값)

`PersonalTaskBoard`에서 관리하는 state:

```ts
const [tasks, setTasks] = useState(initialTasks);
const [selectedTaskId, setSelectedTaskId] = useState(initialTasks[0].id);
const [filter, setFilter] = useState<"all" | TaskStatus>("all");
```

별도 state 없이 계산하는 파생 값:

```ts
const filteredTasks = filter === "all"
  ? tasks
  : tasks.filter((task) => task.status === filter);

const selectedTask = tasks.find((task) => task.id === selectedTaskId);
```

`TaskMemoPanel`의 메모 입력값(`inputMemo`)만 로컬 state로 관리합니다.

---

## 표 1. props 전달 표

| 컴포넌트 | 받은 props | 직접 사용하는 props | 전달만 하는 props |
|---|---|---|---|
| `TaskFilter` | `currentFilter`, `onFilterChange` | `currentFilter`, `onFilterChange` | 없음 |
| `TaskList` | `tasks`, `selectedTaskId`, `onSelectTask` | `tasks`, `selectedTaskId`, `onSelectTask` | 없음 |
| `TaskDetail` | `selectedTask`, `onComplete`, `onToggleImportant`, `onUpdateMemo` | `selectedTask`, `onComplete`, `onToggleImportant` | `onUpdateMemo` → `TaskMemoPanel` |
| `TaskMemoPanel` | `taskId`, `initialMemo`, `onUpdateMemo` | `taskId`, `initialMemo`, `onUpdateMemo` | 없음 |

---

## 표 2. Zustand store 후보 표

| 값 또는 action | store 후보인가? | 이유 |
|---|---|---|
| `tasks` | **예** | 앱의 핵심 도메인 데이터이며 목록·상세·메모에서 공유됨 |
| `selectedTaskId` | **예** | `TaskList`와 `TaskDetail`이 함께 쓰는 UI 선택 상태 |
| `filter` | **예** | 보드 전체 뷰를 바꾸는 공유 UI 상태 |
| `filteredTasks` | **아니오** | `tasks`와 `filter`로 계산 가능한 파생 값 (selector 사용) |
| `selectedTask` | **아니오** | `tasks`와 `selectedTaskId`로 계산 가능한 파생 값 (selector 사용) |
| `completeTask(taskId)` | **예** | `tasks`를 변경하는 공유 액션, props 전달 제거 가능 |
| `toggleImportant(taskId)` | **예** | `tasks`를 변경하는 공유 액션, props 전달 제거 가능 |
| `updateMemo(taskId, memo)` | **예** | `tasks`를 변경하는 공유 액션, `TaskDetail` 경유 전달 불필요 |
| 메모 input 임시값 | **아니오** | 저장 전 draft state라 로컬 `useState`가 적합 |

---

## 불편했던 점

1. **액션 핸들러 props 전달**: `handleCompleteTask`, `handleToggleImportant`, `handleUpdateMemo`를 `PersonalTaskBoard` → `TaskDetail` → (`TaskMemoPanel`)로 내려줘야 해서 부모 컴포넌트와 중간 컴포넌트가 비대해짐.
2. **중간 컴포넌트의 pass-through props**: `TaskDetail`은 `onUpdateMemo`를 직접 쓰지 않고 `TaskMemoPanel`에만 넘기므로, 역할과 무관한 props를 받는 구조가 됨.
3. **메모 입력 동기화**: 선택 작업이 바뀔 때 `TaskMemoPanel`에서 `useEffect`로 `inputMemo`를 다시 맞춰야 함. 전역 선택 상태와 로컬 입력 상태가 분리되어 있어 추가 코드가 필요함.
4. **기능 추가 시 수정 범위**: 새 작업 액션을 추가하면 props 타입과 전달 경로를 여러 컴포넌트에서 함께 수정해야 함.

---

## 마지막 질문

> Zustand가 필요한 이유는 ______________________________ 때문이다.

**답:** Zustand가 필요한 이유는 **여러 컴포넌트가 공유하는 상태와 액션을 props로 계속 전달하지 않고 한곳에서 관리할 수 있기** 때문이다.

---

## 제출물 체크리스트

- [x] 실행 가능한 프로젝트 폴더
- [ ] 작업 목록, 필터, 상세 화면 캡처 (로컬 실행 후 캡처)
- [x] 완료 처리, 중요 표시, 작업 메모 3개 모두 동작
- [x] props 전달 표
- [x] Zustand store 후보 표
- [x] 불편했던 점 2개 이상

## 기술 스택

- Next.js 16 (App Router)
- React 19
- TypeScript
- `useState` + props (Zustand 미사용)
