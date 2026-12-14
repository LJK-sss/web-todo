import { NavLink } from 'react-router-dom';

/** 站内导航：NavLink 会自动给当前路由加 active 类 */
export default function SiteNav() {
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <nav className="site-nav">
      <NavLink to="/" end className={cls}>
        首页
      </NavLink>
      <NavLink to="/todos" className={cls}>
        待办
      </NavLink>
      <NavLink to="/archive" className={cls}>
        归档
      </NavLink>
    </nav>
  );
}
