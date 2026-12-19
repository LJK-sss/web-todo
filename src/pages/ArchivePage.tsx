import { useState, type FormEvent } from 'react';
import { addTodo as addTodoPure, removeTodo as removeTodoPure, toggleTodo as toggleTodoPure, type Todo } from '../todo';

/**
 * 最小演示页：纯内存，不读写 localStorage，也不连接口。
 * 这周起 useTodos 改成请求 /api/todos，所以这里退回最朴素的 useState，
 * 保留它"和待办页完全独立"的演示意义。
 */
export default function ArchivePage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const addTodo = (text: string) => setTodos((prev) => addTodoPure(prev, text));
  const toggleTodo = (id: number) => setTodos((prev) => toggleTodoPure(prev, id));
  const removeTodo = (id: number) => setTodos((prev) => removeTodoPure(prev, id));
  const [text, setText] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addTodo(text);
    setText('');
  }

  return (
    <div className="todo-app">
      <h1>归档（演示页）</h1>
      <p className="page-text">这里的任务只存在内存里，刷新就没了，也不会出现在待办页。</p>

      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          className="todo-input"
          type="text"
          value={text}
          placeholder="输入演示任务，回车添加"
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
        />
        <button className="todo-add" type="submit">添加</button>
      </form>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.completed ? 'todo-item done' : 'todo-item'}>
            <span className="todo-text" onClick={() => toggleTodo(todo.id)}>{todo.text}</span>
            <span />
            <button className="todo-remove" type="button" onClick={() => removeTodo(todo.id)}>删除</button>
          </li>
        ))}
      </ul>

      <p className="todo-count">本页共 {todos.length} 条</p>
    </div>
  );
}
