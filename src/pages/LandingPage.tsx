import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  Droplets,
  Lock,
  LogOut,
  Quote,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BloodBridgeLogo } from '../components/BloodBridgeLogo';
import { ModuleShowcaseGrid } from '../components/ModuleShowcaseGrid';
import { BentoGrid } from '../components/ui/BentoGrid';
import { BlinkingDots } from '../components/ui/BlinkingDots';
import { CardSpread } from '../components/ui/CardSpread';
import { FloatingLines } from '../components/ui/FloatingLines';
import { MaskedHeading } from '../components/ui/MaskedHeading';
import {
  FadeInView,
  PulseBeacon,
  StaggerGrid,
  StaggerItem,
} from '../components/ui/MotionPrimitives';
import { RotatingCards } from '../components/ui/RotatingCards';
import { ShaderCard } from '../components/ui/ShaderCard';
import { StaggeredMenu, type StaggeredMenuItem, type StaggeredMenuSocialItem } from '../components/ui/StaggeredMenu';
import { VaporType } from '../components/ui/VaporType';
import { CAPABILITY_ROTATING_CARDS, WORKFLOW_SPREAD_CARDS } from '../data/capabilityCards';
import { useAuth } from '../hooks/useAuth';
import { BLOOD_GROUPS } from '../types/schema';

const MOTIVATIONAL_QUOTES = [
  {
    quote:
      'A single pint can save three lives; a single gesture can create a million tomorrows.',
    author: 'Blood Donor Creed',
    tag: 'Life-Saving Impact',
  },
  {
    quote:
      'Heroes do not always wear capes—sometimes they roll up a sleeve when seconds matter most.',
    author: 'Emergency Response Network',
    tag: 'Everyday Courage',
  },
  {
    quote:
      'The blood you donate gives someone another birthday, another embrace, and another chance.',
    author: 'Lifesavers Coalition',
    tag: 'Humanity First',
  },
  {
    quote:
      'Every drop tracked with precision is a promise kept to a hospital bed waiting in hope.',
    author: 'BloodBridge Mission',
    tag: 'Connecting Donors. Saving Lives.',
  },
] as const;

const MARQUEE_ITEMS = [
  'Connecting Donors. Saving Lives.',
  'Donate Blood, Save Three Lives',
  '12 Relational Clinical Modules',
  'Safe Screening & Transparent Inventory',
  'Every Second Counts in Emergency Dispatch',
] as const;

const HERO_TEXT_TEXTURE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#F5E9ED"/>
      <stop offset="45%" stop-color="#F5E9ED"/>
      <stop offset="78%" stop-color="#D94F70"/>
      <stop offset="100%" stop-color="#8B1E3F"/>
    </linearGradient>
    <radialGradient id="glow1" cx="76%" cy="68%" r="48%">
      <stop offset="0%" stop-color="#D94F70" stop-opacity="0.85"/>
      <stop offset="60%" stop-color="#8B1E3F" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#F5E9ED" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="18%" cy="22%" r="45%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#F5E9ED" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="400" fill="url(#base)"/>
  <rect width="1200" height="400" fill="url(#glow1)"/>
  <rect width="1200" height="400" fill="url(#glow2)"/>
  <path d="M0 245 Q280 185 560 250 T1200 220 L1200 400 L0 400 Z" fill="#D94F70" fill-opacity="0.35"/>
  <path d="M0 295 Q340 240 680 300 T1200 275 L1200 400 L0 400 Z" fill="#8B1E3F" fill-opacity="0.45"/>
</svg>`)}`;

const VAPOR_PHRASES = [
  'Connecting Donors. Saving Lives.',
  'Every Drop Bridges Hope.',
  'Emergency Ready. Precision Tracked.',
] as const;

const SOCIAL_ITEMS: StaggeredMenuSocialItem[] = [
  { label: 'Twitter', link: 'https://twitter.com' },
  { label: 'GitHub', link: 'https://github.com' },
  { label: 'LinkedIn', link: 'https://linkedin.com' },
];

export function LandingPage() {
  const { isAuthenticated, user, logout } = useAuth();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const coverageCursor = useRef<{ x: number; y: number } | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const currentQuote = MOTIVATIONAL_QUOTES[quoteIdx];
  const landingMenuItems: StaggeredMenuItem[] = [
    { id: 'home', label: 'Home', ariaLabel: 'Go to BloodBridge home page', link: '/' },
    { id: 'mission', label: 'Mission', ariaLabel: 'Read our mission & quotes', link: '#motivation' },
    { id: 'capabilities', label: 'Capabilities', ariaLabel: 'Explore BloodBridge capabilities', link: '#capabilities' },
    { id: 'lifecycle', label: 'Workflow Deck', ariaLabel: 'Explore clinical workflow deck', link: '#lifecycle' },
    { id: 'bento', label: 'Platform Grid', ariaLabel: 'Explore interactive Bento overview', link: '#bento' },
    { id: 'modules', label: 'Modules', ariaLabel: 'Browse 12 clinical modules', link: '#modules' },
    {
      id: 'console',
      label: isAuthenticated ? 'Open Console' : 'Sign In',
      ariaLabel: isAuthenticated ? 'Open BloodBridge console' : 'Sign in to BloodBridge console',
      link: isAuthenticated ? '/app/overview' : '/login',
    },
    ...(!isAuthenticated
      ? [{ id: 'register', label: 'Register', ariaLabel: 'Create operator account', link: '/register' }]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#101014] text-[#F5E9ED]">
      {/* Top Navigation + Scroll Progress */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 z-30 border-b border-white/10 bg-[#18181D]/90 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <StaggeredMenu
              position="left"
              items={landingMenuItems}
              socialItems={SOCIAL_ITEMS}
              displaySocials={false}
              displayItemNumbering={true}
              menuButtonColor="#ed0c0c"
              openMenuButtonColor="#fff"
              changeMenuColorOnOpen={true}
              colors={['#B497CF', '#5227FF']}
              logoUrl="/favicon.svg"
              panelSubtitle="Connecting Donors. Saving Lives."
              accentColor="#ed0c0c"
              activeId="home"
            />
            <Link to="/" className="group inline-flex items-center">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <BloodBridgeLogo size="md" tagline="Connecting Donors. Saving Lives." />
              </motion.div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/app/overview"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-3.5 py-2 text-xs font-semibold text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/30 transition-opacity hover:opacity-90"
                  >
                    Open Console
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </motion.div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#242027] px-3.5 py-2 text-xs font-semibold text-[#F5E9ED] transition-colors hover:border-[#D94F70]/45"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign Out
                </motion.button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#242027] px-3.5 py-2 text-xs font-semibold text-[#F5E9ED] transition-colors hover:border-[#D94F70]/50 hover:text-[#D94F70]"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Register
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-4 py-2 text-xs font-semibold text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/30 transition-opacity hover:opacity-90"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign In
                  </Link>
                </motion.div>
              </div>
            )}
          </div>
        </div>
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="h-0.5 origin-left bg-gradient-to-r from-[#8B1E3F] to-[#D94F70]"
        />
      </motion.header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#18181D] via-[#101014] to-[#101014]">
          <BlinkingDots
            columns={22}
            rows={10}
            className="absolute inset-0 opacity-65"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 24, -12, 0], y: [0, -18, 12, 0], scale: [1, 1.08, 0.96, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#8B1E3F]/30 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -20, 14, 0], y: [0, 16, -12, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#D94F70]/20 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:items-center lg:py-14">
            <StaggerGrid className="lg:col-span-7">
              <StaggerItem>
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D94F70]/35 bg-[#242027] px-3.5 py-1 text-xs font-semibold text-[#F5E9ED] shadow-sm shadow-[#8B1E3F]/20">
                  <PulseBeacon className="bg-[#D94F70]" />
                  <span>BloodBridge</span>
                  <span className="text-[#D94F70]">•</span>
                  <VaporType phrases={VAPOR_PHRASES} className="text-[#B8AAB0]" />
                </div>
              </StaggerItem>

              <StaggerItem>
                <MaskedHeading
                  tag="h1"
                  text="Coordinated blood bank operations, ready for emergency dispatch."
                  src={HERO_TEXT_TEXTURE}
                  align="left"
                  weight={700}
                  tracking={-0.025}
                  lineHeight={1.12}
                  preserveFontSize
                  reveal="rise"
                  trigger="mount"
                  duration={1.05}
                  stagger={0.08}
                  fillScale={1.25}
                  parallax={24}
                  drift={16}
                  hoverZoom={0.08}
                  className="mt-4 text-3xl font-bold tracking-tight text-[#F5E9ED] sm:text-4xl lg:text-5xl"
                />
              </StaggerItem>

              <StaggerItem>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B8AAB0]">
                  BloodBridge unifies donor registries, partner hospitals, stock batches,
                  blood requests, screening records, and transaction logs in a single schema-aligned
                  healthcare platform.
                </p>
              </StaggerItem>

              <StaggerItem>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      to={isAuthenticated ? '/app/overview' : '/login'}
                      className="group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-5 py-3 text-sm font-semibold text-[#F5E9ED] shadow-lg shadow-[#8B1E3F]/35 transition-opacity hover:opacity-95"
                    >
                      {isAuthenticated ? `Continue as ${user?.name ?? 'Admin'}` : 'Sign In to Console'}
                      <motion.span
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                        className="inline-flex"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </motion.span>
                    </Link>
                  </motion.div>
                  {!isAuthenticated && (
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D94F70]/40 bg-[#242027] px-5 py-3 text-sm font-semibold text-[#F5E9ED] transition-colors hover:border-[#D94F70] hover:bg-[#8B1E3F]/25"
                      >
                        <UserPlus className="h-4 w-4 text-[#D94F70]" aria-hidden="true" />
                        Register
                      </Link>
                    </motion.div>
                  )}
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                    <a
                      href="#modules"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#18181D] px-5 py-3 text-sm font-semibold text-[#B8AAB0] transition-colors hover:border-[#D94F70]/45 hover:text-[#F5E9ED]"
                    >
                      Explore 12 Modules
                    </a>
                  </motion.div>
                </div>
              </StaggerItem>
            </StaggerGrid>

            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                onPointerMove={(event) => {
                  const bounds = event.currentTarget.getBoundingClientRect();
                  coverageCursor.current = {
                    x: (event.clientX - bounds.left) / Math.max(bounds.width, 1),
                    y: (event.clientY - bounds.top) / Math.max(bounds.height, 1),
                  };
                }}
                onPointerLeave={() => {
                  coverageCursor.current = null;
                }}
                className="relative isolate overflow-hidden rounded-2xl border border-[#D94F70]/40 bg-[#101014] p-1.5 shadow-[0_24px_55px_-16px_rgba(139,30,63,0.5)]"
              >
                <FloatingLines cursorRef={coverageCursor} />
                <div className="relative z-10 rounded-[14px] border border-white/10 bg-[#242027]/75 p-5 shadow-inner backdrop-blur-md sm:p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#D94F70] uppercase">
                      System Coverage
                    </p>
                    <h2 className="text-sm font-bold text-[#F5E9ED]">
                      8 Blood Groups • 12 Relational Entities
                    </h2>
                  </div>
                  <motion.div
                    animate={{ scale: [1, 1.18, 1], y: [0, -2, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D94F70]/35 bg-[#8B1E3F]/30 text-[#D94F70]"
                  >
                    <Droplets className="h-5 w-5" aria-hidden="true" />
                  </motion.div>
                </div>

                {/* Live Animated Heartbeat / ECG Trace */}
                <div className="mt-3 overflow-hidden rounded-lg border border-white/10 bg-[#101014] px-3 py-2">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold tracking-wider text-[#B8AAB0] uppercase">
                    <span>BloodBridge Dispatch Pulse</span>
                    <span className="flex items-center gap-1 text-[#D94F70]">
                      <PulseBeacon className="bg-[#D94F70]" />
                      Active
                    </span>
                  </div>
                  <svg viewBox="0 0 320 44" className="h-9 w-full" aria-hidden="true">
                    <path
                      d="M0 24 L65 24 L78 24 L86 12 L94 34 L104 6 L114 38 L122 24 L185 24 L198 24 L206 14 L214 32 L223 8 L233 36 L241 24 L320 24"
                      fill="none"
                      stroke="#3A2230"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <motion.path
                      d="M0 24 L65 24 L78 24 L86 12 L94 34 L104 6 L114 38 L122 24 L185 24 L198 24 L206 14 L214 32 L223 8 L233 36 L241 24 L320 24"
                      fill="none"
                      stroke="#D94F70"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, pathOffset: 0 }}
                      animate={{ pathLength: [0.15, 0.45, 0.15], pathOffset: [0, 0.85, 0] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </svg>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2.5">
                  {BLOOD_GROUPS.map((group, idx) => (
                    <motion.div
                      key={group}
                      initial={{ opacity: 0, scale: 0.75, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 20,
                        delay: 0.25 + idx * 0.055,
                      }}
                      whileHover={{ y: -4, scale: 1.07 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex cursor-default items-center justify-center rounded-lg border border-[#D94F70]/30 bg-[#18181D]/80 py-2.5 text-sm font-bold text-[#F5E9ED] shadow-xs transition-[background-color,border-color,box-shadow] duration-300 hover:border-[#D94F70] hover:bg-[#8B1E3F]/35 hover:shadow-[0_0_16px_rgba(217,79,112,0.24)]"
                    >
                      {group}
                    </motion.div>
                  ))}
                </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Continuous Kinetic Marquee Ribbon */}
        <div className="overflow-hidden border-b border-white/10 bg-gradient-to-r from-[#8B1E3F] via-[#6F1632] to-[#8B1E3F] py-2.5 text-[#F5E9ED]">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="flex w-max items-center gap-8 whitespace-nowrap"
          >
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
              <span
                key={`${text}-${idx}`}
                className="inline-flex items-center gap-3 text-xs font-semibold tracking-wide text-[#F5E9ED] uppercase"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D94F70]" aria-hidden="true" />
                {text}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Motivational Quotes Section with ShaderCard + 3D Flip + Expanding Ripple Emblem */}
        <section id="motivation" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
          <FadeInView>
            <ShaderCard innerClassName="relative overflow-hidden p-5 sm:p-7">
              {/* Concentric Expanding Ripple Rings */}
              <div
                className="pointer-events-none absolute -top-10 -right-10 flex h-44 w-44 items-center justify-center opacity-55"
                aria-hidden="true"
              >
                {[0, 1, 2].map((ring) => (
                  <motion.span
                    key={ring}
                    animate={{ scale: [0.4, 1.5], opacity: [0.55, 0] }}
                    transition={{
                      duration: 3.6,
                      delay: ring * 1.2,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                    className="absolute h-36 w-36 rounded-full border border-[#D94F70]/45"
                  />
                ))}
              </div>

              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4 sm:gap-5">
                  <motion.div
                    animate={{ rotate: [0, -6, 6, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B1E3F] to-[#D94F70] text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/40"
                  >
                    <Quote className="h-5 w-5" aria-hidden="true" />
                  </motion.div>

                  <div className="min-w-0 flex-1" style={{ perspective: '900px' }}>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={quoteIdx}
                        initial={{ opacity: 0, rotateX: 28, y: 16, scale: 0.98 }}
                        animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                        exit={{ opacity: 0, rotateX: -28, y: -16, scale: 0.98 }}
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D94F70]/35 bg-[#8B1E3F]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5E9ED]">
                          {currentQuote.tag}
                        </span>
                        <blockquote className="mt-3 text-lg font-semibold leading-snug text-[#F5E9ED] sm:text-xl">
                          “{currentQuote.quote}”
                        </blockquote>
                        <p className="mt-2 text-xs font-medium text-[#B8AAB0]">
                          — {currentQuote.author}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    {/* Auto-rotation progress bar */}
                    <div
                      className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-[#101014]"
                      aria-hidden="true"
                    >
                      <motion.div
                        key={`progress-${quoteIdx}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 5.5, ease: 'linear' }}
                        className="h-full origin-left bg-gradient-to-r from-[#8B1E3F] to-[#D94F70]"
                      />
                    </div>
                  </div>
                </div>

                {/* Quote Indicator Dots */}
                <div className="flex shrink-0 items-center gap-1.5 self-end lg:self-center">
                  {MOTIVATIONAL_QUOTES.map((q, idx) => (
                    <button
                      key={q.tag}
                      type="button"
                      onClick={() => setQuoteIdx(idx)}
                      aria-label={`Show quote ${idx + 1}: ${q.tag}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === quoteIdx
                          ? 'w-6 bg-[#D94F70]'
                          : 'w-2 bg-white/20 hover:bg-[#D94F70]/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </ShaderCard>
          </FadeInView>
        </section>

        {/* Clinical Workflow Card Spread */}
        <section id="lifecycle" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
          <FadeInView className="max-w-2xl">
            <h2 className="text-xl font-bold text-[#F5E9ED] sm:text-2xl">
              End-to-End Clinical Dispatch Lifecycle
            </h2>
            <p className="mt-1.5 text-sm text-[#B8AAB0]">
              Hover or tap the fanned deck to fan out every stage from donor intake to verified
              hospital transfusion.
            </p>
          </FadeInView>

          <div className="mt-5">
            <CardSpread cards={WORKFLOW_SPREAD_CARDS} />
          </div>
        </section>

        {/* Capabilities — Interactive 3D Draggable Rotating Cards Ring */}
        <section id="capabilities" className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-11">
          <FadeInView className="max-w-2xl">
            <h2 className="text-xl font-bold text-[#F5E9ED] sm:text-2xl">
              Built for operational clarity
            </h2>
            <p className="mt-1.5 text-sm text-[#B8AAB0]">
              Every workflow preserves referential relationships across donors, blood banks,
              hospitals, and clinical screening logs. Drag, scroll, or click cards in 3D.
            </p>
          </FadeInView>

          <div className="relative mt-5 h-[400px] w-full sm:h-[430px]">
            <RotatingCards
              cards={CAPABILITY_ROTATING_CARDS}
              radius={360}
              duration={24}
              cardWidth={246}
              cardHeight={252}
              draggable
              autoPlay
              pauseOnHover
              mouseWheel
              ariaLabel="Operational capabilities carousel"
            />
          </div>
        </section>

        {/* Interactive Bento Grid */}
        <section id="bento" className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-12">
          <FadeInView className="max-w-2xl">
            <h2 className="text-xl font-bold text-[#F5E9ED] sm:text-2xl">
              Unified Healthcare Operations Grid
            </h2>
            <p className="mt-1.5 text-sm text-[#B8AAB0]">
              Interactive spotlight cards linking directly into BloodBridge&apos;s cold-chain inventory,
              triage queue, donor network, and lab safety modules.
            </p>
          </FadeInView>

          <BentoGrid />
        </section>

        {/* 12 Modules */}
        <section id="modules" className="border-y border-white/10 bg-[#18181D]">
          <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-11">
            <FadeInView className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#F5E9ED] sm:text-2xl">
                  12 Integrated Console Modules
                </h2>
                <p className="mt-1 text-sm text-[#B8AAB0]">
                  Direct deep-link routes for every table with search, filtering, detail drawers, and CRUD forms.
                </p>
              </div>
              <Link
                to={isAuthenticated ? '/app/overview' : '/login'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D94F70] transition-colors hover:text-[#F5E9ED]"
              >
                Access Console
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </FadeInView>

            <ModuleShowcaseGrid />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#101014]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[#B8AAB0] sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-col gap-2">
            <BloodBridgeLogo size="sm" tagline="Connecting Donors. Saving Lives." />
            <p className="text-[11px] text-[#B8AAB0]/85">
              Clinical records shown do not replace accredited laboratory medical clearance.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/register" className="font-medium text-[#B8AAB0] hover:text-[#D94F70]">
              Register
            </Link>
            <Link to="/login" className="font-medium text-[#B8AAB0] hover:text-[#D94F70]">
              Sign In
            </Link>
            <Link to="/app/overview" className="font-medium text-[#F5E9ED] hover:text-[#D94F70]">
              Console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
