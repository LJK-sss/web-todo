import { useCallback, useState } from 'react';
import {
  addTodo as addTodoPure,
  removeTodo as removeTodoPure,
  toggleTodo as toggleTodoPure,
  type Todo,
} from '../todo';

export interface UseTodosResult {
  todos: Todo[];
  /** 页面里还有编辑、清空、筛选要改这份数据，所以把它也交出去 */
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
  addTodo: (text: string) => void;
  toggleTodo: (id: number) => void;
  removeTodo: (id: number) => void;
}

/**
 * 把"增删改"三件事包成一个自定义 Hook。
 * 注意：每次调用都会 new 一份自己的 state，两个页面各调一次 = 两份数据，
 * 想要共享得把 state 放到共同的上层（这周不改这个，只把结论记下来）。
 * initial 可以传函数，这样把"从 localStorage 读初值"留给页面，Hook 自己不碰存储。
 */
export function useTodos(initial: Todo[] | (() => Todo[]) = []): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>(initial);

  // useCallback 必须放在 Hook 里面：页面拿不到 setTodos，函数引用要靠这里稳住
  const add = useCallback((text: string) => {
    setTodos((prev) => addTodoPure(prev, text));
  }, []);

  const toggle = useCallback((id: number) => {
    setTodos((prev) => toggleTodoPure(prev, id));
  }, []);

  const remove = useCallback((id: number) => {
    setTodos((prev) => removeTodoPure(prev, id));
  }, []);

  return { todos, setTodos, addTodo: add, toggleTodo: toggle, removeTodo: remove };
}
