import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SiteNav from './components/SiteNav';
import HomePage from './pages/HomePage';
import TodoPage from './pages/TodoPage';
import ArchivePage from './pages/ArchivePage';
import NotFoundPage from './pages/NotFoundPage';

/** 路由都收在这里：四个页面，未知路径走兜底 */
export default function App() {
  return (
    <BrowserRouter>
      <SiteNav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/todos" element={<TodoPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
