import { useState, useEffect, useCallback } from 'react';
import { Plus, Check, Trash2, ClipboardList, Circle, Sparkles, Edit2, Save, X } from 'lucide-react';

type Priority = 'high' | 'medium' | 'low';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  createdAt: number;
}

const STORAGE_KEY = 'todo-app-data';

function loadTodos(): Todo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveTodos(todos: Todo[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos);
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  const addTodo = useCallback(() => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        priority: 'medium',
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInput('');
  }, [input]);

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const startEditing = useCallback((id: string, text: string) => {
    setEditingId(id);
    setEditingText(text);
  }, []);

  const saveEdit = useCallback(() => {
    if (!editingId || !editingText.trim()) return;
    setTodos((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, text: editingText.trim() } : t)),
    );
    setEditingId(null);
    setEditingText('');
  }, [editingId, editingText]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditingText('');
  }, []);

  const changePriority = useCallback((id: string, priority: Priority) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, priority } : t)),
    );
  }, []);

  const clearAll = useCallback(() => {
    setTodos([]);
    setShowClearAllConfirm(false);
  }, []);

  const pendingCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  const getPriorityInfo = (priority: Priority) => {
    const map = {
      high: { label: '高', color: 'bg-red-100', textColor: 'text-red-700', borderColor: 'border-red-200' },
      medium: { label: '中', color: 'bg-yellow-100', textColor: 'text-yellow-700', borderColor: 'border-yellow-200' },
      low: { label: '低', color: 'bg-green-100', textColor: 'text-green-700', borderColor: 'border-green-200' },
    };
    return map[priority];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-8 sm:py-16">
      <div className="mx-auto w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center justify-center rounded-2xl bg-primary-500 p-3 shadow-lg shadow-primary-200">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">我的待办清单</h1>
          <p className="mt-1 text-sm text-slate-500">保持专注，高效完成每一件事</p>
        </div>

        {/* Add Todo */}
        <div className="mb-6 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTodo()}
            placeholder="今天要做什么？"
            className="todo-input"
            maxLength={200}
          />
          <button onClick={addTodo} className="btn-primary shrink-0 flex items-center gap-1.5" aria-label="Add todo">
            <Plus className="h-4 w-4" />
            <span>添加任务</span>
          </button>
        </div>

        {/* Stats */}
        {todos.length > 0 && (
          <div className="mb-4 flex items-center justify-between rounded-xl bg-white/60 px-4 py-2 text-sm backdrop-blur-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Circle className="h-3.5 w-3.5 text-primary-500" />
              {pendingCount} 未完成
            </span>
            <span className="flex items-center gap-1.5 text-slate-500">
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              {completedCount} 已完成
            </span>
          </div>
        )}

        {/* Todo List */}
        <div className="space-y-2">
          {todos.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 py-16 text-center">
              <ClipboardList className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <p className="text-slate-400">还没有待办事项，快来添加吧！</p>
            </div>
          )}
          {todos.map((todo) => {
            const priorityInfo = getPriorityInfo(todo.priority);
            const isEditing = editingId === todo.id;
            return (
              <div
                key={todo.id}
                className={`todo-item animate-slide-in flex-col gap-3 ${todo.completed ? 'bg-slate-50/80' : ''}`}
              >
                <div className="flex w-full items-center gap-3">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`checkbox-custom ${todo.completed ? 'checkbox-checked' : ''}`}
                    aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
                  >
                    {todo.completed && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                  </button>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      className="flex-1 rounded-lg border-2 border-primary-300 bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                      autoFocus
                      maxLength={200}
                    />
                  ) : (
                    <span
                      className={`flex-1 text-sm leading-relaxed transition-all duration-200 ${
                        todo.completed
                          ? 'text-slate-400 line-through decoration-slate-300'
                          : 'text-slate-700'
                      }`}
                    >
                      {todo.text}
                    </span>
                  )}
                  <div className="flex items-center gap-1">
                    {isEditing ? (
                      <>
                        <button
                          onClick={saveEdit}
                          className="text-emerald-500 hover:bg-emerald-50 p-2 rounded-lg transition-colors"
                          aria-label="Save"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-slate-400 hover:bg-slate-100 p-2 rounded-lg transition-colors"
                          aria-label="Cancel"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEditing(todo.id, todo.text)}
                          className="btn-danger"
                          aria-label="Edit todo"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteTodo(todo.id)}
                          className="btn-danger"
                          aria-label="Delete todo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {!isEditing && (
                  <div className="flex w-full items-center gap-2">
                    <span className="text-xs font-medium text-slate-500">优先级：</span>
                    <div className="flex gap-1">
                      {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                        <button
                          key={p}
                          onClick={() => changePriority(todo.id, p)}
                          className={`text-xs px-2 py-1 rounded transition-all ${
                            todo.priority === p
                              ? `${getPriorityInfo(p).color} ${getPriorityInfo(p).textColor} border ${getPriorityInfo(p).borderColor} font-medium`
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {getPriorityInfo(p).label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Clear buttons */}
        <div className="mt-6 flex flex-col gap-2">
          {completedCount > 0 && (
            <button
              onClick={() => setTodos((prev) => prev.filter((t) => !t.completed))}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-red-500"
            >
              清空已完成
            </button>
          )}
          {todos.length > 0 && (
            <button
              onClick={() => setShowClearAllConfirm(true)}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-red-600"
            >
              全部清空
            </button>
          )}
        </div>

        {/* Clear all confirmation modal */}
        {showClearAllConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
            <div className="rounded-2xl bg-white p-6 shadow-xl max-w-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-2">确认全部清空？</h2>
              <p className="text-sm text-slate-600 mb-6">这个操作无法撤销，所有待办事项将被永久删除。</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearAllConfirm(false)}
                  className="flex-1 rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-300"
                >
                  取消
                </button>
                <button
                  onClick={clearAll}
                  className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
                >
                  确认清空
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
