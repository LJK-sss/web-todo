import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { ThemeProvider } from './theme';
import App from './App';

const container = document.getElementById('root');
if (!container) throw new Error('页面里找不到 #root');

createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
