import { useEffect, useMemo, useState } from 'react';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../theme';
import {
  addTodo,
  clearCompleted,
  countCompleted,
  editTodo,
  filterTodos,
  loadTodos,
  removeTodo,
  serializeTodos,
  toggleTodo,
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
  const [todos, setTodos] = useState<Todo[]>(() =>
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

  return (
    <div className="todo-app">
      <div className="todo-head">
        <h1>待办事项</h1>
        <ThemeToggle />
      </div>

      <TodoForm onAdd={(text) => setTodos((prev) => addTodo(prev, text))} />

      <TodoList
        todos={visible}
        onToggle={(id) => setTodos((prev) => toggleTodo(prev, id))}
        onRemove={(id) => setTodos((prev) => removeTodo(prev, id))}
        onEdit={(id, text) => setTodos((prev) => editTodo(prev, id, text))}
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
