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
    <div className="flex min-h-screen flex-col bg-[#101014] text-[#F5E9ED]">
      <header className="border-b border-white/10 bg-[#18181D]/90 backdrop-blur-xs">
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
          className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#242027] p-8 text-center shadow-2xl shadow-black/50"
        >
          <motion.span
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.25, delay: 0.08 }}
            className="inline-flex items-center rounded-full border border-[#D94F70]/40 bg-[#8B1E3F]/25 px-3 py-1 font-mono text-xs font-bold tracking-wider text-[#F5E9ED]"
          >
            404 • NOT FOUND
          </motion.span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#F5E9ED] sm:text-3xl">
            Page not found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#B8AAB0]">
            The route{' '}
            <code className="rounded border border-white/10 bg-[#18181D] px-1.5 py-0.5 font-mono text-xs text-[#D94F70]">
              {location.pathname}
            </code>{' '}
            does not exist or may have been moved. Check the URL or return to a valid section.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-4 py-2.5 text-sm font-semibold text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/30 transition-opacity hover:opacity-90"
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
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#18181D] px-4 py-2.5 text-sm font-semibold text-[#F5E9ED] transition-colors hover:border-[#D94F70]/45"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Go Back
            </motion.button>

            {isAuthenticated && (
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/app/overview"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D94F70]/35 bg-[#8B1E3F]/20 px-4 py-2.5 text-sm font-semibold text-[#F5E9ED] transition-colors hover:bg-[#8B1E3F]/35"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#D94F70]" aria-hidden="true" />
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
