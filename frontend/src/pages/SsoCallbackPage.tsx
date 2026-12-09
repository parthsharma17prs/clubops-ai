import React, { useEffect } from 'react';
import { AuthenticateWithRedirectCallback, useAuth as useClerkAuth } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { IS_CLERK_ENABLED } from '../lib/clerk.js';
import { useAuth } from '../context/AuthContext.js';
import { useEvent } from '../context/EventContext.js';

const ClerkCallbackHandler: React.FC = () => {
  const { isSignedIn, getToken } = useClerkAuth();
  const { syncClerkToken } = useAuth();
  const { refreshClubsAndEvents } = useEvent();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    async function finalize() {
      if (!isSignedIn) return;
      try {
        const token = await getToken();
        if (token && !cancelled) {
          await syncClerkToken(token);
          await refreshClubsAndEvents();
          navigate('/mission-control', { replace: true });
        }
      } catch (err) {
        console.error('[SSO Callback] Failed to sync Clerk session:', err);
        if (!cancelled) navigate('/auth?mode=login', { replace: true });
      }
    }
    finalize();
    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-white space-y-3">
      <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
      <p className="text-sm text-slate-300">Completing Clerk Google authentication...</p>
      <AuthenticateWithRedirectCallback
        signInForceRedirectUrl="/mission-control"
        signUpForceRedirectUrl="/auth"
      />
    </div>
  );
};

export const SsoCallbackPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!IS_CLERK_ENABLED) {
      navigate('/auth?mode=login', { replace: true });
    }
  }, [navigate]);

  if (!IS_CLERK_ENABLED) return null;
  return <ClerkCallbackHandler />;
};
