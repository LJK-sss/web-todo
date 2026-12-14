import { useCallback, useEffect, useMemo, useState } from 'react';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../theme';
import { useTodos } from '../hooks/useTodos';
import {
  clearCompleted,
  countCompleted,
  editTodo,
  filterTodos,
  loadTodos,
  serializeTodos,
  STORAGE_KEY,
  type Filter,
  type Todo,
} from '../todo';

const FILTERS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'done', label: '已完成' },
];

/**
 * 待办页：W12 的 TodoApp 原样接过来，状态逻辑一行没动，
 * 只是从"整站就这一个组件"变成"路由里的一页"。
 */
export default function TodoPage() {
  // 增删改走自定义 Hook；初值从 localStorage 读，交给 Hook 惰性初始化
  const { todos, setTodos, addTodo, toggleTodo, removeTodo } = useTodos(() =>
    loadTodos(localStorage.getItem(STORAGE_KEY)),
  );
  const [filter, setFilter] = useState<Filter>('all');

  const { theme } = useTheme();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, serializeTodos(todos));
  }, [todos]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      (window as Window & { __todos?: Todo[] }).__todos = todos;
    }
  }, [todos]);

  const visible: Todo[] = useMemo(() => filterTodos(todos, filter), [todos, filter]);
  const done: number = countCompleted(todos);

  // 编辑这条路径 Hook 没封装，但传给 TodoItem 的回调同样要稳定，否则 memo 会失效
  const handleEdit = useCallback(
    (id: number, text: string) => setTodos((prev) => editTodo(prev, id, text)),
    [setTodos],
  );

  return (
    <div className="todo-app">
      <div className="todo-head">
        <h1>待办事项</h1>
        <ThemeToggle />
      </div>

      <TodoForm onAdd={addTodo} />

      <TodoList
        todos={visible}
        onToggle={toggleTodo}
        onRemove={removeTodo}
        onEdit={handleEdit}
      />

      <p className="todo-count">共 {todos.length} 条，已完成 {done} 条 · 当前主题：{theme === 'dark' ? '深色' : '浅色'}</p>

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
          disabled={done === 0}
          onClick={() => setTodos((prev) => clearCompleted(prev))}
        >
          清除已完成
        </button>
      </div>
    </div>
  );
}
