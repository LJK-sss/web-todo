import { useMemo, useState } from 'react';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../theme';
import { useTodos } from '../hooks/useTodos';
import { useStats } from '../hooks/useStats';
import { countCompleted, filterTodos, type Filter, type Todo } from '../todo';

const FILTERS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'done', label: '已完成' },
];

/**
 * 待办页：数据来自 /api/todos。
 * 列表和统计是两个独立 Hook，统计挂了不会影响列表。
 */
export default function TodoPage() {
  const {
    todos, state, error, reload, submitting, actionError,
    addTodo, toggleTodo, removeTodo, editTodo, clearCompleted,
  } = useTodos();
  const [filter, setFilter] = useState<Filter>('all');
  const [version, setVersion] = useState(0); // 每次写操作后让统计重新请求

  const { stats, error: statsError, loading: statsLoading, reload: reloadStats } = useStats(version);

  const { theme } = useTheme();

  const visible: Todo[] = useMemo(() => filterTodos(todos, filter), [todos, filter]);
  const done: number = countCompleted(todos);

  async function run(action: () => Promise<void>) {
    await action();
    setVersion((v) => v + 1);
  }

  return (
    <div className="todo-app">
      <div className="todo-head">
        <h1>待办事项</h1>
        <ThemeToggle />
      </div>

      <TodoForm onAdd={(text) => run(() => addTodo(text))} busy={submitting} />

      {actionError !== null && (
        <p className="todo-error" role="alert">操作失败：{actionError}</p>
      )}

      {state === 'loading' && <p className="todo-hint">正在加载任务…</p>}

      {state === 'error' && (
        <div className="todo-error" role="alert">
          <span>加载失败：{error}</span>
          <button className="todo-retry" type="button" onClick={reload}>重试</button>
        </div>
      )}

      {state === 'success' && (
        <>
          <TodoList
            todos={visible}
            onToggle={(id) => run(() => toggleTodo(id))}
            onRemove={(id) => run(() => removeTodo(id))}
            onEdit={(id, text) => run(() => editTodo(id, text))}
          />

          <p className="todo-count">
            共 {todos.length} 条，已完成 {done} 条 · 当前主题：{theme === 'dark' ? '深色' : '浅色'}
          </p>

          <p className="todo-stats" data-testid="stats">
            {statsError !== null
              ? (
                <span className="todo-error-inline">
                  统计加载失败：{statsError}
                  <button className="todo-retry" type="button" onClick={reloadStats}>重试</button>
                </span>
              )
              : statsLoading
                ? '统计加载中…'
                : stats !== null
                  ? `服务端统计：总计 ${stats.total} 条 / 未完成 ${stats.active} 条 / 已完成 ${stats.done} 条`
                  : ''}
          </p>

          <div className="todo-bar">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={f.value === filter ? 'todo-filter active' : 'todo-filter'}
                type="button"
                data-filter={f.value}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
            <button
              className="todo-clear"
              type="button"
              disabled={done === 0 || submitting}
              onClick={() => run(() => clearCompleted())}
            >
              清除已完成
            </button>
          </div>
        </>
      )}
    </div>
  );
}
