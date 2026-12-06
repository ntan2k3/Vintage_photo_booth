import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

/**
 * Điểm khởi tạo ứng dụng React và gắn component App vào phần tử gốc #root.
 * Created by: ntan - 06/12/2026
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
