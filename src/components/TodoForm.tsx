import { useState, type FormEvent } from 'react';

export interface TodoFormProps {
  /** 提交时把输入的文字交给父组件，清空输入框是表单自己的事 */
  onAdd: (text: string) => void;
  /** 有请求在飞的时候把按钮禁掉，避免连点发出多次 POST */
  busy?: boolean;
}

export default function TodoForm({ onAdd, busy = false }: TodoFormProps) {
  const [text, setText] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (busy) return;
    onAdd(text); // 校验交给后端，这里只负责收和清
    setText('');
  }

  return (
    <form className="todo-form" id="todoForm" onSubmit={handleSubmit}>
      <input
        className="todo-input"
        id="todoInput"
        type="text"
        value={text}
        placeholder="输入待办事项，回车添加"
        autoComplete="off"
        disabled={busy}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="todo-add" type="submit" disabled={busy}>
        {busy ? '提交中…' : '添加'}
      </button>
    </form>
  );
}
