import { useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  Activity,
  Ambulance,
  ArrowRight,
  Building2,
  Compass,
  Droplets,
  Eye,
  HeartHandshake,
  HeartPulse,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BloodBridgeLogo } from '../components/BloodBridgeLogo';
import Silk from '../components/Silk';
import { BlinkingDots } from '../components/ui/BlinkingDots';
import { HumanCirculationCard } from '../components/ui/HumanCirculationCard';
import { BounceCards } from '../components/ui/BounceCards';
import { Modal } from '../components/ui/Modal';
import {
  FadeInView,
  PulseBeacon,
  StaggerGrid,
  StaggerItem,
} from '../components/ui/MotionPrimitives';
import { ShaderCard } from '../components/ui/ShaderCard';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { VaporType } from '../components/ui/VaporType';
import { useAuth } from '../hooks/useAuth';

const VAPOR_PHRASES = [
  'Connecting Donors. Saving Lives.',
  'Every Drop Bridges Hope.',
  'Emergency Ready. Precision Tracked.',
] as const;

const CURRENT_YEAR = new Date().getFullYear();
const LANDING_CONTAINER = 'mx-auto w-full max-w-7xl px-4 sm:px-6';

const DONATION_REASONS = [
  {
    id: 'multiple-lives',
    number: '01',
    title: 'One blood donation can help save multiple lives.',
    detail:
      'A single whole-blood donation can be separated into red cells, plasma, and platelets—supporting up to three distinct hospital patients.',
    icon: Droplets,
    accent: 'Multi-Component Impact',
  },
  {
    id: 'emergencies-surgeries',
    number: '02',
    title: 'Blood is needed during emergencies and surgeries.',
    detail:
      'Trauma centers, critical operations, and emergency responders depend on pre-screened units being ready before every second counts.',
    icon: Ambulance,
    accent: 'Emergency Readiness',
  },
  {
    id: 'regular-transfusions',
    number: '03',
    title: 'Patients with certain medical conditions need regular blood transfusions.',
    detail:
      'Individuals managing thalassemia, sickle cell anemia, and oncology care rely on consistent, safe blood availability all year round.',
    icon: HeartPulse,
    accent: 'Ongoing Care',
  },
  {
    id: 'children-families',
    number: '04',
    title: 'Donated blood helps children and families during difficult times.',
    detail:
      'Safe transfusions give young patients strength to recover and return home to the smiling families cheering them on.',
    icon: HeartHandshake,
    accent: 'Family Hope',
  },
  {
    id: 'stronger-community',
    number: '05',
    title: 'Voluntary blood donation builds a healthier and stronger community.',
    detail:
      'Regular voluntary donors form a resilient, compassionate network that keeps every local hospital prepared.',
    icon: Users,
    accent: 'Community Resilience',
  },
] as const;

interface SmileStory {
  id: string;
  tag: string;
  title: string;
  caption: string;
  story: string;
  image: string;
  alt: string;
  gridClass: string;
  aspectClass: string;
}

const SMILE_STORIES: readonly SmileStory[] = [
  {
    id: 'child-recovery',
    tag: 'Pediatric Recovery',
    title: 'Every Drop Creates Hope.',
    caption: 'A timely donation gives children more days with family, play, and possibility.',
    story:
      'When compatible red cell and platelet units reach pediatric wards without delay, children facing severe anemia or surgical care can focus on healing surrounded by their parents.',
    image: '/images/child-family-recovery.jpg',
    alt: 'A smiling young child recovering happily in a sunlit hospital suite embraced by relieved parents',
    gridClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10] md:aspect-auto md:h-full',
  },
  {
    id: 'caring-team',
    tag: 'Compassionate Care',
    title: 'Heroes Behind Every Donation.',
    caption: 'Doctors and nurses turn carefully coordinated donations into attentive, compassionate care.',
    story:
      'Physicians, hematologists, and nurses rely on transparent blood bank availability so every bedside decision is backed by verified safety screening.',
    image: '/images/caring-doctors-nurses.jpg',
    alt: 'A compassionate doctor and nurse smiling while speaking with a grateful family and recovering child in a bright hospital lounge',
    gridClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3] md:aspect-auto md:h-full',
  },
  {
    id: 'voluntary-donor',
    tag: 'Voluntary Donors',
    title: 'Care That Changes Lives.',
    caption: 'Voluntary donors help hospitals be ready when patients and families need support.',
    story:
      'One calm hour in a welcoming donation lounge creates a bridge of hope for families and trauma teams across the city.',
    image: '/images/voluntary-adult-donor.jpg',
    alt: 'A smiling adult voluntary blood donor seated comfortably in a bright modern donation lounge talking with a friendly coordinator',
    gridClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3] md:aspect-auto md:h-full',
  },
  {
    id: 'positive-moment',
    tag: 'Homecoming Hope',
    title: 'A Smile Worth Saving.',
    caption: 'Every donation can help make room for another joyful moment together.',
    story:
      'From donor booking and lab screening to hospital handover, BloodBridge helps turn anxious hospital stays into joyful homecomings.',
    image: '/images/positive-hospital-moment.jpg',
    alt: 'A smiling mother holding her happy child’s hand in a sunlit hospital lobby while a friendly doctor waves warmly',
    gridClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10] md:aspect-auto md:h-full',
  },
];

const ABOUT_PILLARS = [
  {
    title: 'Our Mission',
    description:
      'To eliminate delays between voluntary blood donation and critical hospital care through reliable, transparent digital coordination.',
    icon: Compass,
  },
  {
    title: 'Our Vision',
    description:
      'A connected healthcare ecosystem where no patient, child, or emergency room ever waits in uncertainty for safe, compatible blood.',
    icon: Eye,
  },
  {
    title: 'What We Do',
    description:
      'We unify donor registries, cold-chain component stock, screening assays, and hospital blood requests inside one structured workspace.',
    icon: Stethoscope,
  },
  {
    title: 'Connecting Donors and Hospitals',
    description:
      'Every donation record, blood bank batch, doctor order, and recipient ward stays linked with full relational traceability.',
    icon: Building2,
  },
  {
    title: 'Emergency Blood Availability',
    description:
      'Priority triage highlights urgent High-severity hospital requests and surfaces real-time stock across blood groups A, B, AB, and O.',
    icon: Zap,
  },
] as const;

export function LandingPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const [selectedStory, setSelectedStory] = useState<SmileStory | null>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-[#071C20] text-[#F1F5F9]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <Silk
          speed={0.7}
          scale={1.15}
          color="#10343A"
          sheenColor="#FF4F87"
          noiseIntensity={0.08}
          rotation={-12}
          sheen={0.52}
          depth={0.72}
          glow={0.16}
          ripple={0.55}
          wave={0.75}
          mouseInteraction
          interactionStrength={0.45}
          clickRipple
          intro
          dpr={1}
          className="opacity-75"
          style={{ width: '100%', height: '100%' }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_10%,rgba(0,191,166,0.15),transparent_52%),radial-gradient(ellipse_at_84%_44%,rgba(255,79,135,0.12),transparent_56%)]" />
      </div>
      {/* 1. Header — BloodBridge Logo & Branding Only (No Menu Button / Bar before Login) */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 z-30 border-b border-[#285057]/70 bg-[#071C20]/80 backdrop-blur-xl"
      >
        <div className={`${LANDING_CONTAINER} flex flex-wrap items-center justify-between gap-3 py-3.5`}>
          <Link to="/" className="group inline-flex items-center">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <BloodBridgeLogo size="md" tagline="Connecting Donors. Saving Lives." />
            </motion.div>
          </Link>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/app/overview"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] shadow-md shadow-[#FF4F87]/30 transition-opacity hover:opacity-90"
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#285057] bg-[#102B30] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/45"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#285057] bg-[#102B30] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/50 hover:text-[#FF82A9]"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Register
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2 text-xs font-semibold text-[#F1F5F9] shadow-md shadow-[#FF4F87]/30 transition-opacity hover:opacity-90"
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
          className="h-0.5 origin-left bg-gradient-to-r from-[#FF4F87] via-[#FF4F87] to-[#FF82A9]"
        />
      </motion.header>

      <main className="relative z-10 flex-1">
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden border-b border-[#285057]/70 bg-gradient-to-b from-[#10343A]/85 via-[#071C20]/55 to-[#071C20]/82">
          <BlinkingDots columns={22} rows={10} className="absolute inset-0 opacity-55" />

          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 22, -12, 0], y: [0, -16, 12, 0], scale: [1, 1.06, 0.96, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#FF4F87]/30 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -20, 14, 0], y: [0, 16, -12, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#FF4F87]/20 blur-3xl"
          />

          <div className={`relative ${LANDING_CONTAINER} grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20`}>
            <StaggerGrid className="lg:col-span-7">
              <StaggerItem>
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#FF4F87]/35 bg-[#102B30]/90 px-3.5 py-1.5 text-xs font-semibold text-[#F1F5F9] shadow-md shadow-[#FF4F87]/20 backdrop-blur-md">
                  <PulseBeacon className="bg-[#FF4F87]" />
                  <span>BloodBridge</span>
                  <span className="text-[#FF4F87]">•</span>
                  <VaporType phrases={VAPOR_PHRASES} className="text-[#B4C8C9]" />
                </div>
              </StaggerItem>

              <StaggerItem>
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-balance text-white sm:text-5xl sm:leading-[1.1] lg:text-[3.35rem] lg:leading-[1.08]">
                  Coordinated blood bank operations,{' '}
                  <span className="bg-gradient-to-r from-[#FF82A9] via-[#FF4F87] to-[#FF4F87] bg-clip-text text-transparent">
                    ready for emergency dispatch.
                  </span>
                </h1>
              </StaggerItem>

              <StaggerItem>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B4C8C9] sm:text-lg">
                  BloodBridge unifies donor registries, partner hospitals, stock batches, blood
                  requests, screening records, and transaction logs in a single schema-aligned
                  healthcare platform.
                </p>
              </StaggerItem>

              <StaggerItem>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      to={isAuthenticated ? '/app/overview' : '/login'}
                      className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF4F87] via-[#FF4F87] to-[#FF4F87] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#FF4F87]/40 transition-opacity hover:opacity-95"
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
                        className="inline-flex items-center gap-2 rounded-xl border border-[#FF4F87]/45 bg-[#102B30]/90 px-5 py-3.5 text-sm font-semibold text-[#F1F5F9] backdrop-blur-md transition-colors hover:border-[#FF82A9] hover:bg-[#FF4F87]/30"
                      >
                        <UserPlus className="h-4 w-4 text-[#FF82A9]" aria-hidden="true" />
                        Register
                      </Link>
                    </motion.div>
                  )}

                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      to="/app/overview"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#00BFA6]/45 bg-[#10343A]/75 px-5 py-3.5 text-sm font-semibold text-[#F1F5F9] transition-colors hover:border-[#00BFA6] hover:bg-[#00BFA6]/10"
                    >
                      Explore 12 Modules
                    </Link>
                  </motion.div>
                </div>
              </StaggerItem>
            </StaggerGrid>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.14 }}
              className="lg:col-span-5"
            >
              <HumanCirculationCard />
            </motion.div>
          </div>
        </section>

        {/* 3. Why Blood Donation Matters */}
        <section
          id="why-donate"
          aria-labelledby="why-donate-heading"
          className="relative overflow-hidden border-b border-[#285057]/70 bg-[#071C20]/72 py-14 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-[#FF4F87]/15 blur-3xl"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
            <FadeInView className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FF4F87]/35 bg-[#FF4F87]/20 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#FF82A9] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Why Blood Donation Matters
              </span>
              <h2
                id="why-donate-heading"
                className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                Every Drop Has The Power To{' '}
                <span className="bg-gradient-to-r from-[#FF82A9] to-[#FF4F87] bg-clip-text text-transparent">
                  Save A Life.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#B4C8C9] sm:text-base">
                Behind every unit of blood is a family praying for a second chance, a surgeon
                preparing for a delicate operation, or a child waiting to regain their strength.
                Voluntary donation turns ordinary generosity into extraordinary survival.
              </p>
            </FadeInView>

            {/* Hopeful Visual Feature Strip */}
            <FadeInView className="mt-10">
              <ShaderCard innerClassName="overflow-hidden p-4 sm:p-6">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="flex min-w-0 flex-col items-center lg:col-span-6">
                    <BounceCards
                      images={SMILE_STORIES.map(({ image, alt }) => ({ src: image, alt }))}
                      containerWidth={500}
                      containerHeight={250}
                      cardSize={148}
                      spread={82}
                      rotation={10}
                      arc={8}
                      pushDistance={125}
                      hoverScale={1.06}
                      bounciness={0.55}
                      animationDelay={0.2}
                      animationStagger={0.08}
                      borderWidth={5}
                      borderColor="#F1F5F9"
                      radius={22}
                      className="max-w-full"
                      style={{ width: '100%', marginInline: 'auto' }}
                      onCardClick={(index) => setSelectedStory(SMILE_STORIES[index] ?? null)}
                    />
                    <p className="mt-1 text-center text-[11px] font-medium tracking-wide text-[#B4C8C9]">
                      Families · Care teams · Voluntary donors
                      <span className="sr-only"> Select a photo to read its story.</span>
                    </p>
                  </div>

                  <div className="space-y-4 lg:col-span-6 lg:pl-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4F87]/35 bg-[#10343A] px-3 py-1 text-[11px] font-semibold text-[#FF82A9]">
                      <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
                      Hopeful Outcomes Driven By Donors
                    </div>
                    <h3 className="text-xl font-bold text-white sm:text-2xl">
                      From a single generous hour to a lifetime of tomorrows.
                    </h3>
                    <p className="text-sm leading-relaxed text-[#B4C8C9]">
                      Blood cannot be manufactured in a lab—it can only come from compassionate
                      volunteers. Every screened unit bridges the distance between healthy donors
                      and patients fighting for recovery.
                    </p>
                    <div className="grid grid-cols-3 gap-3 pt-1">
                      <div className="rounded-xl border border-[#285057]/70 bg-[#10343A]/90 p-3">
                        <p className="text-lg font-bold text-[#FF82A9] sm:text-xl">Up to 3</p>
                        <p className="text-[11px] text-[#B4C8C9]">Lives per donation</p>
                      </div>
                      <div className="rounded-xl border border-[#285057]/70 bg-[#10343A]/90 p-3">
                        <p className="text-lg font-bold text-[#FF82A9] sm:text-xl">24/7</p>
                        <p className="text-[11px] text-[#B4C8C9]">Surgical readiness</p>
                      </div>
                      <div className="rounded-xl border border-[#285057]/70 bg-[#10343A]/90 p-3">
                        <p className="text-lg font-bold text-[#FF82A9] sm:text-xl">100%</p>
                        <p className="text-[11px] text-[#B4C8C9]">Voluntary impact</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ShaderCard>
            </FadeInView>

            {/* 5 Required Donation Points */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {DONATION_REASONS.map((reason, idx) => {
                const Icon = reason.icon;
                const spanClass = idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
                return (
                  <motion.div
                    key={reason.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.36, delay: idx * 0.06 }}
                    whileHover={{ y: -4 }}
                    className={spanClass}
                  >
                    <SpotlightCard className="h-full p-5 sm:p-6">
                      <div className="flex h-full flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4F87]/35 bg-[#FF4F87]/25 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#FF82A9] uppercase">
                              {reason.number} • {reason.accent}
                            </span>
                            <motion.div
                              animate={{ y: [0, -3, 0] }}
                              transition={{
                                duration: 3.6 + idx * 0.4,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FF4F87]/35 bg-[#10343A] text-[#FF82A9]"
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </motion.div>
                          </div>

                          <h3 className="mt-4 text-base font-bold leading-snug text-white">
                            {reason.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#B4C8C9] sm:text-sm">
                            {reason.detail}
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Interactive Visual Section — Be Someone's Reason To Smile */}
        <section
          id="smile-showcase"
          aria-labelledby="smile-heading"
          className="relative border-b border-[#285057]/70 bg-[#10343A]/72 py-14 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <FadeInView className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF4F87]/35 bg-[#FF4F87]/25 px-3 py-1 text-xs font-semibold tracking-wide text-[#FF82A9] uppercase">
                  <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                  Stories of Hope
                </span>
                <h2
                  id="smile-heading"
                  className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl"
                >
                  Be Someone&apos;s{' '}
                  <span className="bg-gradient-to-r from-[#FF82A9] to-[#FF4F87] bg-clip-text text-transparent">
                    Reason To Smile.
                  </span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#B4C8C9] sm:text-base">
                  Every donation creates a story of hope, recovery, and happiness.
                </p>
              </div>

              <Link
                to={isAuthenticated ? '/app/overview' : '/register'}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#FF82A9] transition-colors hover:text-white"
              >
                {isAuthenticated ? 'Open Console' : 'Become an Operator'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </FadeInView>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12 md:auto-rows-[270px]">
              {SMILE_STORIES.map((story, idx) => (
                <motion.button
                  key={story.id}
                  type="button"
                  onClick={() => setSelectedStory(story)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  onMouseMove={(event) => {
                    const bounds = event.currentTarget.getBoundingClientRect();
                    event.currentTarget.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
                    event.currentTarget.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
                  }}
                  className={`group relative isolate min-h-64 overflow-hidden rounded-2xl border border-[#285057]/70 bg-[#102B30] text-left shadow-xl shadow-black/40 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-[#FF4F87]/75 hover:shadow-[0_20px_50px_-15px_rgba(255,79,135,0.45)] focus-visible:border-[#FF82A9] md:min-h-0 ${story.gridClass} ${story.aspectClass}`}
                >
                  <img
                    src={story.image}
                    alt={story.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071C20]/95 via-[#071C20]/45 to-[#071C20]/5" />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(260px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%), rgba(255,79,135,0.25), transparent 78%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] border border-[#FF82A9]/0 transition-colors duration-300 group-hover:border-[#FF82A9]/40"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <span className="inline-flex items-center rounded-full border border-[#FF4F87]/50 bg-[#FF4F87]/55 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-xs">
                      {story.tag}
                    </span>
                    <h3 className="mt-2.5 text-lg font-bold text-white sm:text-xl">
                      {story.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F1F5F9]/85 sm:text-sm">
                      {story.caption}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* 5. About Us */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="relative overflow-hidden border-b border-[#285057]/70 bg-gradient-to-b from-[#071C20]/82 via-[#10343A]/68 to-[#071C20]/86 py-14 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#FF4F87]/15 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left Column */}
            <FadeInView className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FF4F87]/35 bg-[#FF4F87]/20 px-3 py-1 text-xs font-semibold tracking-wide text-[#FF82A9] uppercase">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                About Us
              </span>
              <h2
                id="about-heading"
                className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                About{' '}
                <span className="bg-gradient-to-r from-[#FF82A9] to-[#FF4F87] bg-clip-text text-transparent">
                  BloodBridge
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#B4C8C9] sm:text-base">
                BloodBridge is a healthcare-focused platform designed to connect blood donors,
                hospitals, and people in need. Our mission is to make blood availability faster,
                more transparent, and more accessible through technology.
              </p>

              <div className="mt-6 rounded-2xl border border-[#285057]/70 bg-[#102B30]/80 p-5 backdrop-blur-md">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <Activity className="h-4 w-4 text-[#FF82A9]" aria-hidden="true" />
                  12 Relational Healthcare Modules
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B4C8C9]">
                  Sign in to access donors, recipients, hospitals, blood banks, stock batches,
                  donations, emergency requests, lab tests, doctors, staff, and appointments.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    to={isAuthenticated ? '/app/overview' : '/login'}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#FF4F87]/30 transition-opacity hover:opacity-90"
                  >
                    {isAuthenticated ? 'Open Console Modules' : 'Sign In to Explore Modules'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  {!isAuthenticated && (
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#285057] bg-[#10343A] px-4 py-2 text-xs font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/50"
                    >
                      Create Account
                    </Link>
                  )}
                </div>
              </div>
            </FadeInView>

            {/* Right Column — Mission, Vision, What We Do, Connecting Donors & Hospitals, Emergency Availability */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {ABOUT_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                const isWide = idx === ABOUT_PILLARS.length - 1;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    className={isWide ? 'sm:col-span-2' : ''}
                  >
                    <SpotlightCard className="h-full p-5">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF4F87]/35 bg-[#FF4F87]/25 text-[#FF82A9]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white sm:text-base">
                            {pillar.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#B4C8C9] sm:text-sm">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 6. Footer — Contact Information, Useful Links, and Social Links */}
      <footer className="relative z-10 border-t border-[#285057]/70 bg-[#071C20]/88 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <BloodBridgeLogo size="md" tagline="Connecting Donors. Saving Lives." />
              <p className="max-w-sm text-xs leading-relaxed text-[#B4C8C9]">
                A modern healthcare coordination platform connecting voluntary donors, blood banks,
                and hospitals with transparent clinical workflows.
              </p>
              <p className="text-[11px] text-[#B4C8C9]/75">
                Clinical records shown do not replace accredited laboratory medical clearance.
              </p>
            </div>

            <div className="space-y-3 md:col-span-4">
              <h3 className="text-xs font-semibold tracking-wider text-[#FF82A9] uppercase">
                Contact Information
              </h3>
              <ul className="space-y-2 text-xs text-[#B4C8C9]">
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                  <a
                    href="mailto:support@bloodbridge.org"
                    className="transition-colors hover:text-white"
                  >
                    support@bloodbridge.org
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                  <span>+91 (22) 4890-2100</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                  <span>Mumbai Emergency Dispatch Hub</span>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-6 md:col-span-3">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold tracking-wider text-[#FF82A9] uppercase">
                  Useful Links
                </h3>
                <ul className="space-y-2 text-xs text-[#B4C8C9]">
                  <li>
                    <a href="#why-donate" className="transition-colors hover:text-white">
                      Why Donate
                    </a>
                  </li>
                  <li>
                    <a href="#smile-showcase" className="transition-colors hover:text-white">
                      Stories of Hope
                    </a>
                  </li>
                  <li>
                    <a href="#about" className="transition-colors hover:text-white">
                      About BloodBridge
                    </a>
                  </li>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Register
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold tracking-wider text-[#FF82A9] uppercase">
                  Social
                </h3>
                <ul className="space-y-2 text-xs text-[#B4C8C9]">
                  <li>
                    <a
                      href="https://twitter.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                    >
                      <HeartHandshake className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                      Twitter
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                    >
                      <Activity className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                    >
                      <Building2 className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                      LinkedIn
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#285057]/70 pt-6 text-[11px] text-[#B4C8C9]/80">
            <span>© {CURRENT_YEAR} BloodBridge Healthcare Platform.</span>
            <Link to="/app/overview" className="font-medium text-[#FF82A9] hover:text-white">
              Console Overview
            </Link>
          </div>
        </div>
      </footer>

      {/* Interactive Story Preview Modal for "Be Someone's Reason To Smile" */}
      <Modal
        open={Boolean(selectedStory)}
        onClose={() => setSelectedStory(null)}
        title={selectedStory?.title ?? ''}
        subtitle={selectedStory?.tag}
        maxWidthClass="max-w-xl"
      >
        {selectedStory && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#285057]/70">
              <img
                src={selectedStory.image}
                alt={selectedStory.alt}
                className="h-64 w-full object-cover sm:h-72"
              />
            </div>
            <p className="text-sm font-medium text-[#F1F5F9]">{selectedStory.caption}</p>
            <p className="text-xs leading-relaxed text-[#B4C8C9] sm:text-sm">
              {selectedStory.story}
            </p>
            <div className="flex justify-end gap-2.5 border-t border-[#285057]/70 pt-3">
              <button
                type="button"
                onClick={() => setSelectedStory(null)}
                className="rounded-lg border border-[#285057] bg-[#10343A] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#FF4F87]/50"
              >
                Close
              </button>
              <Link
                to={isAuthenticated ? '/app/overview' : '/register'}
                onClick={() => setSelectedStory(null)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2 text-xs font-semibold text-white"
              >
                {isAuthenticated ? 'Open Console' : 'Register as Operator'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
