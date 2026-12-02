import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { StyledComponentsProvider } from './styles/StyledComponentsConfig';
import { LanguageProvider } from './i18n/LanguageContext';
import './index.css';
import { installAuthTransport } from './services/authSession';
import ErrorBoundary from './components/common/ErrorBoundary';

// Must run before any API call: adds the Bearer-token fallback (needed on
// Safari/iPhone, which blocks the backend's cross-site cookies) to every
// fetch/axios request.
installAuthTransport();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Outermost net: even a crash in a provider/Navbar gets a recovery
        screen instead of a white page. */}
    <ErrorBoundary>
    <BrowserRouter>
      <LanguageProvider>
        <StyledComponentsProvider>
          <App />
        </StyledComponentsProvider>
      </LanguageProvider>
    </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
