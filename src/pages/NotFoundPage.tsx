import { Link } from 'react-router-dom';

/** 兜底页：任何没匹配上的路径都落在这里 */
export default function NotFoundPage() {
  return (
    <div className="todo-app">
      <h1>404</h1>
      <p className="page-text">这个地址没有对应的页面，可能是手滑打错了，或者链接已经过期。</p>
      <p className="page-actions">
        <Link className="todo-add" to="/">
          回首页
        </Link>
      </p>
    </div>
  );
}
