import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import '@sheikh566/gallium/fonts.css';
import '@sheikh566/gallium/tokens.css';
import '@sheikh566/gallium/gallium.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
