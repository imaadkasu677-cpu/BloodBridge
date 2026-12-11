import { motion } from 'framer-motion';
import { ArrowLeft, Home, LayoutDashboard } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BloodBridgeLogo } from '../components/BloodBridgeLogo';
import { useAuth } from '../hooks/useAuth';

export function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#071C20] text-[#F1F5F9]">
      <header className="border-b border-[#285057]/70 bg-[#10343A]/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="inline-flex items-center">
            <BloodBridgeLogo size="sm" tagline="Connecting Donors. Saving Lives." />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-14">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-lg rounded-2xl border border-[#285057]/70 bg-[#102B30] p-8 text-center shadow-2xl shadow-black/50"
        >
          <motion.span
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.25, delay: 0.08 }}
            className="inline-flex items-center rounded-full border border-[#FF4F87]/40 bg-[#FF4F87]/25 px-3 py-1 font-mono text-xs font-bold tracking-wider text-[#F1F5F9]"
          >
            404 • NOT FOUND
          </motion.span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
            Page not found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#B4C8C9]">
            The route{' '}
            <code className="rounded border border-[#285057]/70 bg-[#10343A] px-1.5 py-0.5 font-mono text-xs text-[#FF4F87]">
              {location.pathname}
            </code>{' '}
            does not exist or may have been moved. Check the URL or return to a valid section.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] shadow-md shadow-[#FF4F87]/30 transition-opacity hover:opacity-90"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Return to Homepage
              </Link>
            </motion.div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleBack}
              className="inline-flex items-center gap-2 rounded-lg border border-[#285057] bg-[#10343A] px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/45"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Go Back
            </motion.button>

            {isAuthenticated && (
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/app/overview"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#FF4F87]/35 bg-[#FF4F87]/20 px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] transition-colors hover:bg-[#FF4F87]/35"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#FF4F87]" aria-hidden="true" />
                  Console Overview
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
