import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Check, Loader2, Mail, ShieldCheck, X } from 'lucide-react';
import { appleProvider, auth, googleProvider } from '../lib/firebase';
import { FluteLeafLogo } from './BrandMark';

export const EMAIL_LINK_STORAGE_KEY = 'tbf_email_for_signin';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (message: string) => void;
}

type EmailMode = 'password' | 'link';

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider needs to be enabled in your Firebase Console (Authentication > Sign-in method).';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials or use an instant Email Link.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Switch to Sign In to continue.';
    case 'auth/weak-password':
      return 'Please choose a password with at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method (such as Google or Email).';
    default:
      return err instanceof Error ? err.message : 'Unable to complete sign-in. Please try again.';
  }
}

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [emailMode, setEmailMode] = useState<EmailMode>('password');
  const [isRegistering, setIsRegistering] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoadingProvider('google');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onAuthenticated(`Signed in as ${result.user.displayName || result.user.email}`);
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleAppleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoadingProvider('apple');
    try {
      const result = await signInWithPopup(auth, appleProvider);
      onAuthenticated(`Signed in with Apple (${result.user.displayName || result.user.email || 'Account'})`);
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email ID.');
      return;
    }

    if (emailMode === 'link') {
      setLoadingProvider('emailLink');
      try {
        const actionCodeSettings = {
          url: window.location.origin + window.location.pathname,
          handleCodeInApp: true,
        };
        await sendSignInLinkToEmail(auth, trimmedEmail, actionCodeSettings);
        window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, trimmedEmail);
        setInfoMsg(
          `Sign-in link sent to ${trimmedEmail}. Open the link in your inbox to sign in automatically.`
        );
      } catch (err) {
        setErrorMsg(formatAuthError(err));
      } finally {
        setLoadingProvider(null);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoadingProvider('password');
    try {
      if (isRegistering) {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(cred.user);
        onAuthenticated(
          `Account created for ${trimmedEmail}. Check your inbox to verify your email.`
        );
        onClose();
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onAuthenticated(`Welcome back, ${cred.user.displayName || cred.user.email}`);
        onClose();
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Enter your email ID above first to receive a password reset link.');
      return;
    }
    setLoadingProvider('reset');
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMsg(`Password reset email sent to ${trimmedEmail}.`);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18232E]/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to The Blue Flute"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F9F7F2] rounded-2xl border border-[#E4DFD3] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#FFFFFF] border-b border-[#E4DFD3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FluteLeafLogo className="w-9 h-9" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1E3A5F] leading-tight">
                {isRegistering && emailMode === 'password' ? 'Create Account' : 'Sign In'}
              </h2>
              <p className="text-xs text-[#5E5B55]">
                Access saved hampers, orders &amp; quick checkout
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Express Social Sign-In Buttons: Google (Gmail) & Apple */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loadingProvider !== null}
              className="w-full h-11 px-4 rounded-xl bg-[#FFFFFF] hover:bg-[#EFECE3]/70 border border-[#E4DFD3] text-sm font-medium text-[#2B2B2B] flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loadingProvider === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#1E3A5F]" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
              )}
              <span>Continue with Google (Gmail)</span>
            </button>

            <button
              type="button"
              onClick={handleAppleSignIn}
              disabled={loadingProvider !== null}
              className="w-full h-11 px-4 rounded-xl bg-[#1C1C1E] hover:bg-[#000000] text-[#FFFFFF] text-sm font-medium flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loadingProvider === 'apple' ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#FFFFFF]" />
              ) : (
                <svg
                  className="w-4 h-4 shrink-0 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
                </svg>
              )}
              <span>Continue with Apple</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[#E4DFD3] w-full" />
            <span className="bg-[#F9F7F2] px-3 text-[11px] uppercase tracking-wider text-[#5E5B55] whitespace-nowrap">
              Or login with email ID
            </span>
            <div className="border-t border-[#E4DFD3] w-full" />
          </div>

          {/* Email Mode Toggle: Password vs Instant Email Link */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFECE3] border border-[#E4DFD3]">
            <button
              type="button"
              onClick={() => {
                setEmailMode('password');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                emailMode === 'password'
                  ? 'bg-[#FFFFFF] text-[#1E3A5F] shadow-xs'
                  : 'text-[#5E5B55] hover:text-[#1E3A5F]'
              }`}
            >
              Email &amp; Password
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailMode('link');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                emailMode === 'link'
                  ? 'bg-[#FFFFFF] text-[#1E3A5F] shadow-xs'
                  : 'text-[#5E5B55] hover:text-[#1E3A5F]'
              }`}
            >
              One-Click Email Link
            </button>
          </div>

          {/* Email Form */}
          <form onSubmit={handleEmailSubmit} noValidate className="space-y-3.5">
            {emailMode === 'password' && isRegistering && (
              <div>
                <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#5E5B55] mb-1">
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#5E5B55] mb-1">
                Email ID
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm focus:outline-none focus:border-[#1E3A5F]"
              />
            </div>

            {emailMode === 'password' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-[#5E5B55]">
                    Password
                  </label>
                  {!isRegistering && (
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      className="text-[11px] font-medium text-[#1E3A5F] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-lg bg-[#C86D51]/10 border border-[#C86D51]/35 text-xs text-[#9C472E] leading-relaxed">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-lg bg-[#5F7A61]/10 border border-[#5F7A61]/35 text-xs text-[#3C543E] flex items-start gap-2 leading-relaxed">
                <Check className="w-4 h-4 text-[#5F7A61] shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loadingProvider !== null}
              className="w-full py-3 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loadingProvider === 'password' || loadingProvider === 'emailLink' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              <span>
                {emailMode === 'link'
                  ? 'Send Instant Sign-In Link'
                  : isRegistering
                  ? 'Create Account with Email'
                  : 'Sign In with Email'}
              </span>
            </button>
          </form>

          {emailMode === 'password' && (
            <p className="text-center text-xs text-[#5E5B55]">
              {isRegistering ? 'Already have a Blue Flute account?' : 'New to The Blue Flute?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegistering((prev) => !prev);
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
              >
                {isRegistering ? 'Sign In' : 'Create an Account'}
              </button>
            </p>
          )}

          <p className="text-[11px] text-[#5E5B55] flex items-center justify-center gap-1.5 pt-1 border-t border-[#E4DFD3]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#5F7A61] shrink-0" />
            Secured with Firebase Authentication · Private order &amp; profile sync
          </p>
        </div>
      </div>
    </div>
  );
}
