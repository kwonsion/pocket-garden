import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { GardenProvider } from "./context/GardenContext";
import { LangProvider } from "./lib/i18n";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <GardenProvider>
        <App />
      </GardenProvider>
    </LangProvider>
  </StrictMode>,
)

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration);
      })
      .catch(error => {
        console.log('SW registration failed:', error);
      });
  });
}
