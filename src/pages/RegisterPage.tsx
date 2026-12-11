import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Database,
  Eye,
  EyeOff,
  UserPlus,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BloodBridgeLogo } from '../components/BloodBridgeLogo';
import { BlinkingDots } from '../components/ui/BlinkingDots';
import { PulseBeacon, StaggerGrid, StaggerItem } from '../components/ui/MotionPrimitives';
import { ShaderCard } from '../components/ui/ShaderCard';
import { API_CONFIG } from '../config/api';
import { isSeedModeEnabled } from '../config/seed';
import { useAuth } from '../hooks/useAuth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterErrors {
  name?: string;
  email?: string;
  facility?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, register, clearSessionNotice } = useAuth();
  const seedEnabled = isSeedModeEnabled();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Coordinator' | 'Administrator'>('Coordinator');
  const [facility, setFacility] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/app/overview', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validate = (): boolean => {
    const next: RegisterErrors = {};
    if (!name.trim()) {
      next.name = 'Full name is required.';
    } else if (name.trim().length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Work email is required.';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      next.email = 'Enter a valid email address.';
    }

    if (!facility.trim()) {
      next.facility = 'Facility or blood bank name is required.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      setShakeKey((k) => k + 1);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError(null);
    clearSessionNotice();
    try {
      await register({
        name,
        email,
        password,
        role,
        facility,
      });
      navigate('/app/overview', { replace: true });
    } catch (err) {
      setShakeKey((k) => k + 1);
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to register account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const clearFieldError = (key: keyof RegisterErrors) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#071C20] text-[#F1F5F9]">
      <BlinkingDots columns={18} rows={12} className="fixed inset-0 opacity-45" />
      {/* Ambient Glow */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 26, -14, 0], y: [0, -20, 14, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -top-28 -right-24 h-80 w-80 rounded-full bg-[#FF4F87]/25 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -20, 16, 0], y: [0, 18, -12, 0] }}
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

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-lg border border-[#285057] bg-[#102B30] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/45"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#285057] bg-[#102B30] px-3 py-1.5 text-xs font-medium text-[#B4C8C9] transition-colors hover:border-[#FF4F87]/45 hover:text-[#F1F5F9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </motion.header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg">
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
                <UserPlus className="h-5 w-5" aria-hidden="true" />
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
                  Create BloodBridge Account
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[#B4C8C9]">
                  {seedEnabled
                    ? 'Connecting Donors. Saving Lives. Register a local demo operator profile to access the console.'
                    : `Registering against ${API_CONFIG.baseUrl || 'configured backend API'}.`}
                </p>
              </StaggerItem>

              <AnimatePresence initial={false}>
                {submitError && (
                  <motion.div
                    key="register-error"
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
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="register-name" className="block text-xs font-semibold text-[#F1F5F9]">
                        Full Name <span className="text-[#FF4F87]">*</span>
                      </label>
                      <input
                        id="register-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearFieldError('name');
                        }}
                        placeholder="Dr. Ananya Rao"
                        aria-invalid={Boolean(fieldErrors.name)}
                        className={`mt-1 w-full rounded-lg border bg-[#10343A] px-3 py-2 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
                          fieldErrors.name ? 'border-[#FF4F87]' : 'border-[#285057]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#FF4F87]">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="register-role" className="block text-xs font-semibold text-[#F1F5F9]">
                        Role <span className="text-[#FF4F87]">*</span>
                      </label>
                      <select
                        id="register-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as 'Coordinator' | 'Administrator')}
                        className="mt-1 w-full rounded-lg border border-[#285057] bg-[#10343A] px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none"
                      >
                        <option value="Coordinator">Coordinator</option>
                        <option value="Administrator">Administrator</option>
                      </select>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <div>
                    <label htmlFor="register-email" className="block text-xs font-semibold text-[#F1F5F9]">
                      Work Email <span className="text-[#FF4F87]">*</span>
                    </label>
                    <input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="coordinator@hospital.org"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`mt-1 w-full rounded-lg border bg-[#10343A] px-3 py-2 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
                        fieldErrors.email ? 'border-[#FF4F87]' : 'border-[#285057]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="mt-1 text-[11px] font-medium text-[#FF4F87]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <div>
                    <label htmlFor="register-facility" className="block text-xs font-semibold text-[#F1F5F9]">
                      Facility / Blood Bank <span className="text-[#FF4F87]">*</span>
                    </label>
                    <input
                      id="register-facility"
                      type="text"
                      value={facility}
                      onChange={(e) => {
                        setFacility(e.target.value);
                        clearFieldError('facility');
                      }}
                      placeholder="Life Care Blood Bank — Mumbai"
                      aria-invalid={Boolean(fieldErrors.facility)}
                      className={`mt-1 w-full rounded-lg border bg-[#10343A] px-3 py-2 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
                        fieldErrors.facility ? 'border-[#FF4F87]' : 'border-[#285057]'
                      }`}
                    />
                    {fieldErrors.facility && (
                      <p role="alert" className="mt-1 text-[11px] font-medium text-[#FF4F87]">
                        {fieldErrors.facility}
                      </p>
                    )}
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="register-password" className="block text-xs font-semibold text-[#F1F5F9]">
                        Password <span className="text-[#FF4F87]">*</span>
                      </label>
                      <div className="relative mt-1">
                        <input
                          id="register-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            clearFieldError('password');
                          }}
                          placeholder="Min 8 characters"
                          aria-invalid={Boolean(fieldErrors.password)}
                          className={`w-full rounded-lg border bg-[#10343A] py-2 pr-9 pl-3 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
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
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#FF4F87]">
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="register-confirm" className="block text-xs font-semibold text-[#F1F5F9]">
                        Confirm Password <span className="text-[#FF4F87]">*</span>
                      </label>
                      <input
                        id="register-confirm"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearFieldError('confirmPassword');
                        }}
                        placeholder="Re-enter password"
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        className={`mt-1 w-full rounded-lg border bg-[#10343A] px-3 py-2 text-sm text-[#F1F5F9] transition-all placeholder:text-[#B4C8C9]/55 focus:border-[#FF4F87] focus:ring-2 focus:ring-[#FF4F87]/25 focus:outline-none ${
                          fieldErrors.confirmPassword ? 'border-[#FF4F87]' : 'border-[#285057]'
                        }`}
                      />
                      {fieldErrors.confirmPassword && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#FF4F87]">
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>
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
                        Creating account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </motion.button>
                </StaggerItem>
              </form>

              <p className="mt-5 border-t border-[#285057]/70 pt-4 text-center text-xs text-[#B4C8C9]">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-[#FF4F87] hover:text-[#F1F5F9]">
                  Sign In
                </Link>
              </p>
            </StaggerGrid>
            </ShaderCard>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
