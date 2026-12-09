import React, { useState } from 'react';
import { useSignIn, useSignUp, useAuth as useClerkAuth } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, ShieldCheck, KeyRound } from 'lucide-react';
import { IS_CLERK_ENABLED } from '../../lib/clerk.js';
import { useAuth } from '../../context/AuthContext.js';
import { useEvent } from '../../context/EventContext.js';

interface ClerkAuthBoxProps {
  mode: 'LOGIN' | 'SIGNUP';
  onSuccess?: () => void;
}

const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.61l3.67 2.85C5.82 6.89 8.67 5 12 5z"
    />
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.72-4.94 3.72-8.69z"
    />
    <path
      fill="#FBBC05"
      d="M4.96 14.54A7.19 7.19 0 0 1 4.58 12c0-.88.15-1.74.38-2.54L1.29 6.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.67-2.85z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.33 0-6.18-1.89-7.04-4.54l-3.67 2.85C3.26 21.31 7.31 24 12 24z"
    />
  </svg>
);

const ClerkLiveBox: React.FC<ClerkAuthBoxProps> = ({ mode, onSuccess }) => {
  const { signIn, isLoaded: signInLoaded, setActive: setSignInActive } = useSignIn();
  const { signUp, isLoaded: signUpLoaded, setActive: setSignUpActive } = useSignUp();
  const { getToken } = useClerkAuth();
  const { syncClerkToken } = useAuth();
  const { refreshClubsAndEvents } = useEvent();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [adminInviteKey, setAdminInviteKey] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalizeSession = async () => {
    const clerkToken = await getToken();
    if (!clerkToken) throw new Error('Failed to retrieve Clerk session token.');
    await syncClerkToken(clerkToken, adminInviteKey || undefined);
    await refreshClubsAndEvents();
    if (onSuccess) onSuccess();
    else navigate('/mission-control');
  };

  const handleGoogleOAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      if (mode === 'SIGNUP' && signUpLoaded && signUp) {
        await signUp.authenticateWithRedirect({
          strategy: 'oauth_google',
          redirectUrl: '/sso-callback',
          redirectUrlComplete: '/mission-control',
        });
      } else if (signInLoaded && signIn) {
        await signIn.authenticateWithRedirect({
          strategy: 'oauth_google',
          redirectUrl: '/sso-callback',
          redirectUrlComplete: '/mission-control',
        });
      }
    } catch (err: any) {
      setError(err?.errors?.[0]?.longMessage || err?.message || 'Google OAuth failed');
      setLoading(false);
    }
  };

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'LOGIN') {
        if (!signInLoaded || !signIn) throw new Error('Clerk Sign-In is still loading.');
        const res = await signIn.create({
          identifier: email,
          password,
        });
        if (res.status === 'complete' && res.createdSessionId) {
          await setSignInActive({ session: res.createdSessionId });
          await finalizeSession();
        } else {
          setError(`Additional verification required (${res.status}).`);
        }
      } else {
        if (!signUpLoaded || !signUp) throw new Error('Clerk Sign-Up is still loading.');
        const parts = fullName.trim().split(/\s+/);
        const firstName = parts[0] || undefined;
        const lastName = parts.slice(1).join(' ') || undefined;

        const res = await signUp.create({
          emailAddress: email,
          password,
          firstName,
          lastName,
        });

        if (res.status === 'complete' && res.createdSessionId) {
          await setSignUpActive({ session: res.createdSessionId });
          await finalizeSession();
        } else {
          await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
          setPendingVerification(true);
        }
      }
    } catch (err: any) {
      setError(err?.errors?.[0]?.longMessage || err?.message || 'Clerk authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpLoaded || !signUp) return;
    setError(null);
    setLoading(true);
    try {
      const res = await signUp.attemptEmailAddressVerification({ code: verifyCode });
      if (res.status === 'complete' && res.createdSessionId) {
        await setSignUpActive({ session: res.createdSessionId });
        await finalizeSession();
      } else {
        setError(`Verification status: ${res.status}`);
      }
    } catch (err: any) {
      setError(err?.errors?.[0]?.longMessage || err?.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleOAuth}
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs transition-all flex items-center justify-center space-x-2.5 shadow-sm disabled:opacity-60"
      >
        <GoogleIcon />
        <span>Continue with Google (Clerk OAuth)</span>
      </button>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-border/70" />
        <span className="flex-shrink mx-3 text-[10px] uppercase tracking-wider text-slate-500">
          or email & password via Clerk
        </span>
        <div className="flex-grow border-t border-border/70" />
      </div>

      {pendingVerification ? (
        <form onSubmit={handleVerifyEmailCode} className="space-y-3">
          <div className="text-xs text-slate-300">
            Enter the verification code sent to <strong>{email}</strong>
          </div>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              placeholder="6-digit Clerk verification code"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Verify & Continue</span>}
          </button>
        </form>
      ) : (
        <form onSubmit={handleEmailPasswordSubmit} className="space-y-3">
          {mode === 'SIGNUP' && (
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          )}
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
          <div className="relative">
            <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Admin Invite Key (optional)"
              value={adminInviteKey}
              onChange={(e) => setAdminInviteKey(e.target.value)}
              className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>{mode === 'LOGIN' ? 'Sign In with Clerk' : 'Sign Up with Clerk'}</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
};

const ClerkDemoBox: React.FC<ClerkAuthBoxProps> = ({ mode, onSuccess }) => {
  const { clerkDemoLogin } = useAuth();
  const { refreshClubsAndEvents } = useEvent();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [adminInviteKey, setAdminInviteKey] = useState('');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completeAuth = async () => {
    await refreshClubsAndEvents();
    if (onSuccess) onSuccess();
    else navigate('/mission-control');
  };

  const handleGoogleOAuthConfirm = async (selectedEmail: string, selectedName?: string) => {
    const cleanEmail = selectedEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid Google email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await clerkDemoLogin({
        provider: 'GOOGLE',
        mode,
        email: cleanEmail,
        name: selectedName?.trim() || undefined,
        adminInviteKey: adminInviteKey || undefined,
      });
      setGoogleModalOpen(false);
      await completeAuth();
    } catch (err: any) {
      setError(err?.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await clerkDemoLogin({
        provider: 'CLERK',
        mode,
        email,
        password,
        name: fullName || undefined,
        adminInviteKey: adminInviteKey || undefined,
      });
      await completeAuth();
    } catch (err: any) {
      setError(err?.message || 'Clerk authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Google OAuth Trigger (opens Clerk Google OAuth Auth Layer modal) */}
      <button
        type="button"
        onClick={() => {
          setError(null);
          setGoogleModalOpen(true);
        }}
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs transition-all flex items-center justify-center space-x-2.5 shadow-sm disabled:opacity-60"
      >
        <GoogleIcon />
        <span>Continue with Google (Clerk OAuth)</span>
      </button>

      {/* Google OAuth Auth Layer Modal */}
      {googleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-background-card border border-border shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div className="flex items-center space-x-2.5">
                <GoogleIcon />
                <div>
                  <h3 className="text-sm font-bold text-white">Sign in with Google</h3>
                  <p className="text-[11px] text-slate-400">Clerk OAuth 2.0 • Choose or enter your Google account</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGoogleModalOpen(false)}
                className="text-xs text-slate-400 hover:text-white px-2 py-1"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                {error}
              </div>
            )}

            {/* Quick existing seeded Google-linkable account */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Choose an account
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleGoogleOAuthConfirm('alex.rivera@techclub.org', 'Alex Rivera')}
                className="w-full p-3 rounded-xl bg-background-subtle hover:bg-background-hover border border-border flex items-center justify-between transition-colors text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-primary-600/30 border border-primary-500/40 flex items-center justify-center text-xs font-bold text-primary-300">
                    A
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">Alex Rivera</div>
                    <div className="text-[11px] text-slate-400">alex.rivera@techclub.org</div>
                  </div>
                </div>
                <span className="text-[11px] text-primary-400 font-semibold">Select →</span>
              </button>
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-border/70" />
              <span className="flex-shrink mx-3 text-[10px] uppercase tracking-wider text-slate-500">
                or sign in with another Google account
              </span>
              <div className="flex-grow border-t border-border/70" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGoogleOAuthConfirm(googleEmail, googleName);
              }}
              className="space-y-3"
            >
              <input
                type="text"
                placeholder="Full Name (e.g. Priya Sharma)"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder="Google Email (e.g. your.name@gmail.com)"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <div className="flex items-center space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setGoogleModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border text-xs text-slate-300 hover:bg-background-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold shadow-glow flex items-center justify-center space-x-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Authorize & Sign In</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-border/70" />
        <span className="flex-shrink mx-3 text-[10px] uppercase tracking-wider text-slate-500">
          or email & password via Clerk
        </span>
        <div className="flex-grow border-t border-border/70" />
      </div>

      <form onSubmit={handleEmailPasswordSubmit} className="space-y-3">
        {mode === 'SIGNUP' && (
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        )}
        <div className="relative">
          <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="email"
            required
            placeholder="Email address (e.g. alex.rivera@techclub.org)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </div>
        <div className="relative">
          <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Admin Invite Key (optional)"
            value={adminInviteKey}
            onChange={(e) => setAdminInviteKey(e.target.value)}
            className="w-full bg-background-subtle border border-border focus:border-primary-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-glow transition-all flex items-center justify-center space-x-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <span>{mode === 'LOGIN' ? 'Sign In with Clerk' : 'Sign Up with Clerk'}</span>
          )}
        </button>
      </form>
    </div>
  );
};

export const ClerkAuthBox: React.FC<ClerkAuthBoxProps> = (props) => {
  if (IS_CLERK_ENABLED) {
    return <ClerkLiveBox {...props} />;
  }
  return <ClerkDemoBox {...props} />;
};
