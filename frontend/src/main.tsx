import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App.js';
import './index.css';
import { CLERK_PUBLISHABLE_KEY, IS_CLERK_ENABLED } from './lib/clerk.js';

// Apply saved theme immediately to avoid flash
const savedTheme = localStorage.getItem('clubops_theme') || 'dark';
document.documentElement.classList.add(savedTheme);

const rootEl = document.getElementById('root')!;

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    {IS_CLERK_ENABLED ? (
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        signInUrl="/auth?mode=login"
        signUpUrl="/auth"
        afterSignOutUrl="/auth?mode=login"
      >
        <App />
      </ClerkProvider>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
