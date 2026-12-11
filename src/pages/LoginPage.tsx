import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Database,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BloodBridgeLogo } from '../components/BloodBridgeLogo';
import { BlinkingDots } from '../components/ui/BlinkingDots';
import { PulseBeacon, StaggerGrid, StaggerItem } from '../components/ui/MotionPrimitives';
import { ShaderCard } from '../components/ui/ShaderCard';
import { API_CONFIG } from '../config/api';
import { DEMO_ACCOUNTS, isSeedModeEnabled } from '../config/seed';
import { useAuth } from '../hooks/useAuth';

interface LocationState {
  from?: string;
  reason?: 'expired' | 'unauthorized' | 'signed_out';
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login, sessionNotice, clearSessionNotice } = useAuth();
  const seedEnabled = isSeedModeEnabled();

  const state = (location.state as LocationState | null) ?? null;
  const redirectTo = state?.from && state.from.startsWith('/app') ? state.from : '/app/overview';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const validate = (): boolean => {
    const next: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Email address is required.';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      setShakeKey((k) => k + 1);
      return false;
    }
    return true;
  };

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setSubmitting(true);
    setSubmitError(null);
    clearSessionNotice();
    try {
      await login({ email: loginEmail, password: loginPassword });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setShakeKey((k) => k + 1);
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await performLogin(email, password);
  };

  const handleDemoSignIn = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setFieldErrors({});
    await performLogin(demoEmail, demoPassword);
  };

  const isSignedOutNotice = !sessionNotice && state?.reason === 'signed_out';
  const noticeText =
    sessionNotice ??
    (state?.reason === 'signed_out'
      ? 'You have been signed out successfully.'
      : state?.reason === 'expired'
        ? 'Your session expired. Please sign in again.'
        : state?.reason === 'unauthorized'
          ? 'Please sign in to access the administration console.'
          : null);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#071C20] text-[#F1F5F9]">
      <BlinkingDots columns={18} rows={12} className="fixed inset-0 opacity-45" />
      {/* Ambient Animated Background */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 30, -15, 0], y: [0, -24, 15, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -top-28 -right-24 h-80 w-80 rounded-full bg-[#FF4F87]/30 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -25, 18, 0], y: [0, 20, -14, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#FF4F87]/20 blur-3xl"
      />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 border-b border-[#285057]/70 bg-[#10343A]/90 backdrop-blur-xs"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="inline-flex items-center">
            <BloodBridgeLogo size="sm" tagline="Connecting Donors. Saving Lives." />
          </Link>

          <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#285057] bg-[#102B30] px-3 py-1.5 text-xs font-medium text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/45"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </motion.div>
        </div>
      </motion.header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <motion.div
            key={shakeKey}
            initial={shakeKey === 0 ? { opacity: 0, y: 24, scale: 0.96 } : { x: 0 }}
            animate={
              shakeKey === 0
                ? { opacity: 1, y: 0, scale: 1 }
                : { x: [0, -7, 7, -5, 5, -2, 0] }
            }
            transition={
              shakeKey === 0
                ? { type: 'spring', stiffness: 240, damping: 22 }
                : { duration: 0.36 }
            }
          >
            <ShaderCard innerClassName="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <motion.div
                initial={{ scale: 0.6, rotate: -14, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
                className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF4F87]/35 bg-[#FF4F87]/25 text-[#FF4F87]"
              >
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0, 0.45] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-xl border border-[#FF4F87]/50"
                />
                <Lock className="h-5 w-5" aria-hidden="true" />
              </motion.div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#285057]/70 bg-[#10343A] px-2.5 py-1 text-[11px] font-medium text-[#F1F5F9]">
                <PulseBeacon className="bg-[#FF4F87]" />
                <Database className="h-3 w-3 text-[#FF4F87]" aria-hidden="true" />
                {seedEnabled ? 'Seed Mode Enabled' : 'Live Backend Auth'}
              </span>
            </div>

            <StaggerGrid>
              <StaggerItem>
                <h1 className="mt-4 text-xl font-bold text-[#F1F5F9]">
                  Sign in to BloodBridge Console
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[#B4C8C9]">
                  {seedEnabled
                    ? 'Connecting Donors. Saving Lives. Authenticate with a demo operator account or your registered profile.'
                    : `Authenticating against ${API_CONFIG.baseUrl || 'configured backend API'}.`}
                </p>
              </StaggerItem>

              <AnimatePresence initial={false}>
                {noticeText && (
                  <motion.div
                    key="auth-notice"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.22 }}
                    role="status"
                    className={`mt-4 flex items-start gap-2 overflow-hidden rounded-lg border px-3 py-2.5 text-xs ${
                      isSignedOutNotice
                        ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
                        : 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    <AlertCircle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isSignedOutNotice ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{noticeText}</span>
                  </motion.div>
                )}

                {submitError && (
                  <motion.div
                    key="auth-error"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.22 }}
                    role="alert"
                    className="mt-4 flex items-start gap-2 overflow-hidden rounded-lg border border-[#FF4F87]/45 bg-[#FF4F87]/25 px-3 py-2.5 text-xs text-[#F1F5F9]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4F87]" aria-hidden="true" />
                    <span>{submitError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                <StaggerItem>
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-semibold text-[#F1F5F9]">
                      Work Email <span className="text-[#FF4F87]">*</span>
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="admin@bloodbridge.org"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`mt-1 w-full rounded-lg border bg-[#10343A] px-3 py-2.5 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
                        fieldErrors.email ? 'border-[#FF4F87]' : 'border-[#285057]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        role="alert"
                        className="mt-1 text-[11px] font-medium text-[#FF4F87]"
                      >
                        {fieldErrors.email}
                      </motion.p>
                    )}
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <div>
                    <label htmlFor="login-password" className="block text-xs font-semibold text-[#F1F5F9]">
                      Password <span className="text-[#FF4F87]">*</span>
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (fieldErrors.password) {
                            setFieldErrors((prev) => ({ ...prev, password: undefined }));
                          }
                        }}
                        placeholder="Enter your password"
                        aria-invalid={Boolean(fieldErrors.password)}
                        className={`w-full rounded-lg border bg-[#10343A] py-2.5 pr-10 pl-3 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
                          fieldErrors.password ? 'border-[#FF4F87]' : 'border-[#285057]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#B4C8C9] transition-colors hover:text-[#F1F5F9]"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        role="alert"
                        className="mt-1 text-[11px] font-medium text-[#FF4F87]"
                      >
                        {fieldErrors.password}
                      </motion.p>
                    )}
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] shadow-lg shadow-[#FF4F87]/30 transition-opacity hover:opacity-95 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </motion.button>
                </StaggerItem>
              </form>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#285057]/70 pt-4 text-xs text-[#B4C8C9]">
                <span>Need an operator account?</span>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#FF4F87]/35 bg-[#FF4F87]/20 px-3 py-1.5 font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87] hover:bg-[#FF4F87]/35"
                >
                  Register
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                </Link>
              </div>
            </StaggerGrid>
            </ShaderCard>
          </motion.div>

          {seedEnabled && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.2 }}
              className="rounded-xl border border-[#285057]/70 bg-[#102B30] p-4 shadow-lg shadow-black/40"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F1F5F9]">
                <ShieldCheck className="h-4 w-4 text-[#FF4F87]" aria-hidden="true" />
                Seed Mode Demo Accounts (Local Only)
              </div>
              <p className="mt-1 text-[11px] text-[#B4C8C9]">
                Shown only because{' '}
                <code className="rounded bg-[#10343A] px-1 text-[#FF4F87]">
                  VITE_ENABLE_SEED_DATA=true
                </code>
                .
              </p>
              <div className="mt-3 space-y-2">
                {DEMO_ACCOUNTS.map((acc, idx) => (
                  <motion.div
                    key={acc.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: 0.28 + idx * 0.08 }}
                    whileHover={{ x: 3, scale: 1.01 }}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#285057]/70 bg-[#10343A] px-3 py-2 text-xs transition-colors hover:border-[#FF4F87]/45"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#F1F5F9]">
                        {acc.name} <span className="font-normal text-[#B4C8C9]">({acc.role})</span>
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#B4C8C9]">
                        {acc.email} / {acc.password}
                      </p>
                    </div>
                    <motion.button
                      type="button"
                      disabled={submitting}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => void handleDemoSignIn(acc.email, acc.password)}
                      className="shrink-0 rounded-md border border-[#FF4F87]/40 bg-[#FF4F87]/25 px-2.5 py-1.5 text-[11px] font-semibold text-[#F1F5F9] transition-colors hover:bg-[#FF4F87]/45 disabled:opacity-50"
                    >
                      Quick Sign In
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
