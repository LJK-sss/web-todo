import { NavLink } from 'react-router-dom';

/** 站内导航：NavLink 会自动给当前路由加 active 类 */
export default function SiteNav() {
  return (
    <nav className="site-nav">
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
        首页
      </NavLink>
      <NavLink to="/todos" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
        待办
      </NavLink>
    </nav>
  );
}
