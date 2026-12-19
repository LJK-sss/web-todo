import { useCallback, useEffect, useRef, useState } from 'react';
import type { Todo } from '../todo';
import {
  createTodo,
  deleteTodo,
  describeError,
  fetchTodos,
  isAbortError,
  toApiError,
  updateTodo,
} from '../api/todos';

export type LoadState = 'loading' | 'success' | 'error';

export interface UseTodosResult {
  todos: Todo[];
  state: LoadState;
  error: string | null;
  reload: () => void;
  submitting: boolean;
  actionError: string | null;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  removeTodo: (id: number) => Promise<void>;
  editTodo: (id: number, text: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
}

/**
 * 待办数据全部走 /api/todos。
 * 三态：loading / success / error；加载带 AbortController，卸载或重试时把上一次请求取消掉。
 */
export function useTodos(): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // 同步锁：state 更新是异步的，连点两次时 submitting 还是旧值
  const busyRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    setError(null);

    fetchTodos(controller.signal)
      .then((list) => {
        setTodos(list);
        setState('success');
      })
      .catch((e: unknown) => {
        if (isAbortError(e)) return; // 被取消不算失败，也不许改状态
        setError(describeError(toApiError(e)));
        setState('error');
      });

    return () => controller.abort(); // 组件卸载或重新加载时取消上一次
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  /** 所有写操作共用一把锁：POST / PUT / DELETE 期间不允许再点 */
  const withLock = useCallback(async (work: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setSubmitting(true);
    setActionError(null);
    try {
      await work();
    } catch (e: unknown) {
      setActionError(describeError(toApiError(e)));
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  }, []);

  const addTodo = useCallback(
    (text: string) => withLock(async () => {
      const created = await createTodo(text);
      setTodos((prev) => [...prev, created]);
    }),
    [withLock],
  );

  const toggleTodo = useCallback(
    (id: number) => withLock(async () => {
      const target = todos.find((t) => t.id === id);
      if (!target) return;
      const next = await updateTodo(id, { completed: !target.completed });
      setTodos((prev) => prev.map((t) => (t.id === id ? next : t)));
    }),
    [todos, withLock],
  );

  const editTodo = useCallback(
    (id: number, text: string) => withLock(async () => {
      const next = await updateTodo(id, { text });
      setTodos((prev) => prev.map((t) => (t.id === id ? next : t)));
    }),
    [withLock],
  );

  const removeTodo = useCallback(
    (id: number) => withLock(async () => {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }),
    [withLock],
  );

  const clearCompleted = useCallback(
    () => withLock(async () => {
      const done = todos.filter((t) => t.completed);
      for (const t of done) {
        await deleteTodo(t.id);
      }
      setTodos((prev) => prev.filter((t) => !t.completed));
    }),
    [todos, withLock],
  );

  return {
    todos,
    state,
    error,
    reload,
    submitting,
    actionError,
    addTodo,
    toggleTodo,
    removeTodo,
    editTodo,
    clearCompleted,
  };
}
