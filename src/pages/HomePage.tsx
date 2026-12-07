import { Link } from 'react-router-dom';

/** 首页：只放介绍和入口，不碰 Todo 的业务状态 */
export default function HomePage() {
  return (
    <div className="todo-app">
      <h1>待办事项 · V4.0 RC</h1>
      <p className="page-text">
        这是 V4.0 RC：待办本身还是 W12 那套（React + TypeScript + localStorage），
        这周只是在外面套了路由，把首页、待办页和 404 拆开。
      </p>
      <p className="page-text">
        数据存在浏览器的 localStorage 里，换页面不会丢；直接在地址栏敲 <code>/todos</code> 也能进。
      </p>
      <p className="page-actions">
        <Link className="todo-add" to="/todos">
          进入待办列表
        </Link>
      </p>
    </div>
  );
}
