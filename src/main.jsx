import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppProvider } from './context/AppContext';
import { installChunkErrorReload, registerServiceWorker } from './lib/pwa';
import './styles/tokens.css';
import './styles/components.css';
import './styles.css';
import './styles/site.css';
import './styles/pages.css';
import './styles/portal.css';
import './styles/admin.css';
import './styles/touch.css';
import ErrorBoundary from './components/ErrorBoundary';

// Customer app: offline shell + updates. Production only, so the dev server never serves stale files.
if (import.meta.env.PROD) registerServiceWorker();
installChunkErrorReload();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AppProvider>
          <App />
        </AppProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
