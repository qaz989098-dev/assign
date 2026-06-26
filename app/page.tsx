"use client";

import React, { useState } from "react";

// ==========================================
// 1. 타입 정의 및 Mock Data
// ==========================================
type TaskStatus = "todo" | "doing" | "done";

type PersonalTask = {
  id: string;
  title: string;
  status: TaskStatus;
  important: boolean;
  memo: string;
};

const initialTasks: PersonalTask[] = [
  { id: "1", title: "Next.js 프로젝트 세팅하기", status: "done", important: true, memo: "TypeScript 기본 적용 완료" },
  { id: "2", title: "개인 작업 관리 보드 UI 개발", status: "doing", important: true, memo: "컴포넌트 구조 잡는 중" },
  { id: "3", title: "Zustand 도입 분석 표 작성", status: "todo", important: false, memo: "props drilling 현상 분석하기" },
  { id: "4", title: "리팩토링 및 코드 검토", status: "todo", important: false, memo: "상태 관리 라이브러리 적용 준비" },
];

// ==========================================
// 2. 메인 부모 컴포넌트 (상태 관리 중심)
// ==========================================
export default function PersonalTaskBoard() {
  // 필수 State
  const [tasks, setTasks] = useState<PersonalTask[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string>(initialTasks[0].id);
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");

  // 계산된 파생 State (따로 useState를 쓰지 않음)
  const filteredTasks = filter === "all" ? tasks : tasks.filter((task) => task.status === filter);
  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  // 필수 구현 기능 (Action 함수들)
  const handleCompleteTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: "done" as const } : task))
    );
  };

  const handleToggleImportant = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, important: !task.important } : task))
    );
  };

  const handleUpdateMemo = (taskId: string, newMemo: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, memo: newMemo } : task))
    );
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto", fontFamily: "sans-serif" }}>
      <h1 style={{ borderBottom: "2px solid #333", paddingBottom: "12px" }}>Personal Task Board</h1>

      {/* 필터 섹션 */}
      <TaskFilter currentFilter={filter} onFilterChange={setFilter} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginTop: "20px" }}>
        {/* 왼쪽: 작업 목록 */}
        <TaskList
          tasks={filteredTasks}
          selectedTaskId={selectedTaskId}
          onSelectTask={setSelectedTaskId}
        />

        {/* 오른쪽: 상세 및 메모 (컴포넌트 합성) */}
        <TaskDetail
          selectedTask={selectedTask}
          onComplete={handleCompleteTask}
          onToggleImportant={handleToggleImportant}
          onUpdateMemo={handleUpdateMemo}
        />
      </div>
    </div>
  );
}

// ==========================================
// 3. 서브 컴포넌트들
// ==========================================

// 3-1. TaskFilter 컴포넌트
type TaskFilterProps = {
  currentFilter: "all" | TaskStatus;
  onFilterChange: (filter: "all" | TaskStatus) => void;
};

function TaskFilter({ currentFilter, onFilterChange }: TaskFilterProps) {
  const filters: ("all" | TaskStatus)[] = ["all", "todo", "doing", "done"];

  return (
    <div style={{ display: "flex", gap: "8px", margin: "16px 0" }}>
      {filters.map((f) => (
        <button
          key={f}
          onClick={() => onFilterChange(f)}
          style={{
            padding: "8px 16px",
            backgroundColor: currentFilter === f ? "#0070f3" : "#eee",
            color: currentFilter === f ? "#fff" : "#333",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            textTransform: "uppercase",
            fontWeight: currentFilter === f ? "bold" : "normal",
          }}
        >
          {f}
        </button>
      ))}
    </div>
  );
}

// 3-2. TaskList 컴포넌트
type TaskListProps = {
  tasks: PersonalTask[];
  selectedTaskId: string;
  onSelectTask: (id: string) => void;
};

function TaskList({ tasks, selectedTaskId, onSelectTask }: TaskListProps) {
  return (
    <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "16px", backgroundColor: "#f9f9f9" }}>
      <h3>작업 목록 ({tasks.length}개)</h3>
      {tasks.length === 0 ? (
        <p style={{ color: "#666" }}>해당하는 작업이 없습니다.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {tasks.map((task) => (
            <li
              key={task.id}
              onClick={() => onSelectTask(task.id)}
              style={{
                padding: "12px",
                margin: "8px 0",
                backgroundColor: selectedTaskId === task.id ? "#e6f7ff" : "#fff",
                border: selectedTaskId === task.id ? "1px solid #1890ff" : "1px solid #eee",
                borderRadius: "6px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "between",
                alignItems: "center",
              }}
            >
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: "bold", marginRight: "8px" }}>
                  [{task.status.toUpperCase()}]
                </span>
                <span style={{ textDecoration: task.status === "done" ? "line-through" : "none" }}>
                  {task.title}
                </span>
              </div>
              <div>
                {task.important && <span style={{ color: "#ff4d4f", fontWeight: "bold" }}>⭐</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 3-3. TaskDetail 컴포넌트
type TaskDetailProps = {
  selectedTask: PersonalTask | undefined;
  onComplete: (id: string) => void;
  onToggleImportant: (id: string) => void;
  onUpdateMemo: (id: string, memo: string) => void;
};

function TaskDetail({ selectedTask, onComplete, onToggleImportant, onUpdateMemo }: TaskDetailProps) {
  if (!selectedTask) {
    return (
      <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "16px", color: "#666" }}>
        선택된 작업이 없습니다.
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>작업 상세 정보</h3>
        <div>
          <button
            onClick={() => onToggleImportant(selectedTask.id)}
            style={{ marginRight: "8px", padding: "6px 12px", cursor: "pointer" }}
          >
            {selectedTask.important ? "⭐ 중요 해제" : "☆ 중요 표시"}
          </button>
          <button
            onClick={() => onComplete(selectedTask.id)}
            disabled={selectedTask.status === "done"}
            style={{ padding: "6px 12px", cursor: "pointer" }}
          >
            {selectedTask.status === "done" ? "✓ 완료됨" : "완료 처리"}
          </button>
        </div>
      </div>

      <div style={{ margin: "16px 0", padding: "12px", backgroundColor: "#f5f5f5", borderRadius: "4px" }}>
        <p><strong>제목:</strong> {selectedTask.title}</p>
        <p><strong>상태:</strong> <span style={{ textTransform: "uppercase", fontWeight: "bold" }}>{selectedTask.status}</span></p>
      </div>

      {/* 메모 패널 컴포넌트로 데이터 및 핸들러 전달 */}
      <TaskMemoPanel
        taskId={selectedTask.id}
        initialMemo={selectedTask.memo}
        onUpdateMemo={onUpdateMemo}
      />
    </div>
  );
}

// 3-4. TaskMemoPanel 컴포넌트 (로컬 input 값 관리를 위해 내부 useState 사용)
type TaskMemoPanelProps = {
  taskId: string;
  initialMemo: string;
  onUpdateMemo: (id: string, memo: string) => void;
};

function TaskMemoPanel({ taskId, initialMemo, onUpdateMemo }: TaskMemoPanelProps) {
  const [inputMemo, setInputMemo] = useState(initialMemo);

  // 선택된 태스크가 바뀔 때 내부 input 상태 동기화
  React.useEffect(() => {
    setInputMemo(initialMemo);
  }, [taskId, initialMemo]);

  const handleSave = () => {
    onUpdateMemo(taskId, inputMemo);
    alert("메모가 수정되었습니다.");
  };

  return (
    <div style={{ marginTop: "20px", borderTop: "1px dashed #ccc", paddingTop: "16px" }}>
      <h4>작업 메모</h4>
      <textarea
        value={inputMemo}
        onChange={(e) => setInputMemo(e.target.value)}
        rows={4}
        style={{ width: "100%", padding: "8px", boxSizing: "border-box", marginBottom: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
        placeholder="메모를 입력하세요..."
      />
      <button
        onClick={handleSave}
        style={{
          padding: "8px 16px",
          backgroundColor: "#52c41a",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          float: "right"
        }}
      >
        메모 저장
      </button>
    </div>
  );
}