import { useRef, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion';
import {
  MessageSquare, Calendar, Map, CheckSquare, Globe, Shield,
  ChevronDown, ArrowRight, Star, Twitter, Github, ExternalLink, Vote
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { electionService } from '@services/api';
import useAuthStore from '@store/authStore';

// ─────────────────────────────────────────────────────────────────────────────
// Animated counter hook
// ─────────────────────────────────────────────────────────────────────────────
function useCountUp(target, duration = 2, start = false) {
  const count = useMotionValue(0);
  const [display, setDisplay] = useState('0');
  useEffect(() => {
    if (!start) return;
    const controls = animate(count, target, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.floor(v).toLocaleString()),
    });
    return controls.stop;
  }, [start, target, duration]); // eslint-disable-line
  return display;
}

// ─────────────────────────────────────────────────────────────────────────────
// Floating Particles background
// ─────────────────────────────────────────────────────────────────────────────
function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: `${Math.random() * 100}%`,
    y: `${Math.random() * 100}%`,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 5,
  }));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-gold-400/20"
          style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
          animate={{ y: [0, -40, 0], opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Feature cards data
// ─────────────────────────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: MessageSquare,
    title: 'AI Chat Assistant',
    desc:  'Ask any civic question and get accurate, non-partisan answers powered by Google Gemini.',
    color: 'text-navy-400 bg-navy-50 dark:bg-navy-900/30',
  },
  {
    icon: Calendar,
    title: 'Election Timelines',
    desc:  'Interactive visual timelines for 50+ countries — from registration deadlines to results.',
    color: 'text-gold-500 bg-gold-50 dark:bg-gold-900/20',
  },
  {
    icon: Map,
    title: 'Polling Station Finder',
    desc:  'Find your nearest polling station on an interactive map with turn-by-turn directions.',
    color: 'text-sage-500 bg-sage-50 dark:bg-sage-900/20',
  },
  {
    icon: CheckSquare,
    title: 'Voting Checklist',
    desc:  'Personalized step-by-step guide to prepare you for election day — AI-generated for your country.',
    color: 'text-ember-500 bg-ember-50 dark:bg-ember-900/20',
  },
  {
    icon: Globe,
    title: 'Multi-Country',
    desc:  '200+ elections across 50+ countries. Covering general, local, and referendum elections worldwide.',
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc:  'Non-partisan. No tracking. GDPR-aware. Your civic education stays private.',
    color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Testimonials
// ─────────────────────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    quote: "ElectaGuide explained the preferential voting system to my entire family in plain English. We all voted confidently for the first time.",
    name:  "Sarah K.",
    role:  "First-time voter, Australia",
    avatar: "S",
  },
  {
    quote: "I was confused about mail-in ballot deadlines. The AI assistant gave me step-by-step guidance in under 2 minutes. Incredible tool.",
    name:  "Marcus D.",
    role:  "Graduate student, United States",
    avatar: "M",
  },
  {
    quote: "As an immigrant, understanding Indian electoral processes was overwhelming. ElectaGuide made it accessible and clear.",
    name:  "Priya R.",
    role:  "Civic educator, India",
    avatar: "P",
  },
];

const STATS = [
  { value: 50,   suffix: '+', label: 'Countries' },
  { value: 200,  suffix: '+', label: 'Elections' },
  { value: 10000,suffix: '+', label: 'Civic Questions' },
  { value: 15,   suffix: '+', label: 'Voting Systems' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Section-level animation wrapper
// ─────────────────────────────────────────────────────────────────────────────
function RevealSection({ children, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Election Card
// ─────────────────────────────────────────────────────────────────────────────
function ElectionCard({ election }) {
  const days   = Math.ceil((new Date(election.date) - new Date()) / (1000 * 60 * 60 * 24));
  const isPast = days < 0;
  return (
    <Link to={`/elections/${election._id}`} className="flex-shrink-0 w-72">
      <div className="card-hover h-full p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <span className="badge-navy text-xs">{election.electionType}</span>
          <span className={`badge text-xs ${isPast ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300' : 'badge-gold'}`}>
            {isPast ? 'Completed' : `${days}d away`}
          </span>
        </div>
        <div>
          <h3 className="font-display font-semibold text-navy-500 dark:text-white text-sm leading-snug line-clamp-2">
            {election.title}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
            <Globe size={11} /> {election.country}
          </p>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 flex-1">
          {election.description}
        </p>
        <div className="text-xs font-medium text-gold-600 dark:text-gold-400 flex items-center gap-1">
          {new Date(election.date).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Landing Page
// ─────────────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate           = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const statsRef  = useRef(null);
  const statsInView = useInView(statsRef, { once: true });

  const { data: featuredData } = useQuery({
    queryKey: ['featured-elections'],
    queryFn:  () => electionService.getFeatured(),
    select:   (r) => r.data.data.elections,
  });

  // Auto-rotate testimonials
  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const wordVariant = {
    hidden:  { opacity: 0, y: 20 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
  };

  const headingWords = 'Your Guide to Every Election'.split(' ');

  return (
    <div className="min-h-screen font-body bg-parchment-100 dark:bg-midnight-500">

      {/* ══════════════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-gradient">
        <div className="mesh-grid absolute inset-0 opacity-40" aria-hidden />
        <Particles />

        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-navy-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 container-app text-center px-4">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-sm font-medium mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
            Hack2Skill International Hackathon 2024
          </motion.div>

          {/* Animated heading */}
          <h1 className="heading-xl text-white mb-6">
            {headingWords.map((word, i) => (
              <motion.span
                key={i}
                custom={i}
                variants={wordVariant}
                initial="hidden"
                animate="visible"
                className={`inline-block mr-3 ${word === 'Every' ? 'text-gradient' : ''}`}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI-powered civic education. <span className="text-gold-300">Non-partisan.</span> Free. Trusted.
            <br />
            <span className="text-base text-gray-400">Know your election. Know your rights. Vote with confidence.</span>
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              to={isAuthenticated ? '/dashboard' : '/elections'}
              className="btn-primary btn-lg gap-2 shadow-gold animate-pulse-gold"
            >
              Start Learning <ArrowRight size={18} />
            </Link>
            {!isAuthenticated && (
              <Link to="/login" className="btn btn-lg border-2 border-white/20 text-white hover:bg-white/10 active:scale-[0.98]">
                Sign In with Google
              </Link>
            )}
          </motion.div>

          {/* Social proof */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-8 text-sm text-gray-500"
          >
            🔒 No ads. No partisan content. No data sold. Ever.
          </motion.p>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-400"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <ChevronDown size={20} />
          </motion.div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════════ */}
      <section className="section bg-white dark:bg-midnight-500/50">
        <div className="container-app">
          <RevealSection className="text-center mb-14">
            <span className="badge-gold mb-3">Features</span>
            <h2 className="heading-lg text-navy-500 dark:text-white mt-3">
              Everything you need to vote{' '}
              <span className="text-gradient">with confidence</span>
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Six powerful tools — all free, all non-partisan, all powered by Google's latest AI.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="card-hover p-6 group"
              >
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon size={24} />
                </div>
                <h3 className="heading-sm text-navy-500 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════ */}
      <section className="section bg-parchment-100 dark:bg-midnight-500">
        <div className="container-app">
          <RevealSection className="text-center mb-14">
            <span className="badge-navy mb-3 dark:badge-gold">How It Works</span>
            <h2 className="heading-lg text-navy-500 dark:text-white mt-3">
              Three steps to civic <span className="text-gradient">confidence</span>
            </h2>
          </RevealSection>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-10 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-transparent via-gold-300 to-transparent" />

            {[
              { step: '01', icon: MessageSquare, title: 'Ask',   desc: 'Type any election question in plain language. No jargon. No login required to start.' },
              { step: '02', icon: Vote,          title: 'Learn', desc: 'Get accurate, non-partisan answers with sources. Explore timelines, systems, and deadlines.' },
              { step: '03', icon: CheckSquare,   title: 'Act',   desc: 'Use your personalized checklist to register, find your polling station, and vote.' },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                className="flex flex-col items-center text-center"
              >
                <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center shadow-navy mb-5 group">
                  <s.icon size={32} className="text-gold-400" />
                  <span className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-gold-500 text-midnight-500 text-xs font-bold flex items-center justify-center">
                    {s.step}
                  </span>
                </div>
                <h3 className="heading-sm text-navy-500 dark:text-white mb-3">{s.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          STATS COUNTER
      ══════════════════════════════════════════════════ */}
      <section ref={statsRef} className="section bg-gradient-to-br from-navy-500 to-navy-700">
        <div className="container-app">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((s, i) => {
              const count = useCountUp(s.value, 2, statsInView);
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={statsInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="text-center"
                >
                  <p className="font-display text-5xl md:text-6xl font-bold text-white mb-2">
                    {count}<span className="text-gold-400">{s.suffix}</span>
                  </p>
                  <p className="text-gold-200/80 text-sm font-medium uppercase tracking-widest">{s.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          FEATURED ELECTIONS
      ══════════════════════════════════════════════════ */}
      {featuredData?.length > 0 && (
        <section className="section bg-white dark:bg-midnight-500/50 overflow-hidden">
          <div className="container-app">
            <RevealSection className="flex items-end justify-between mb-10">
              <div>
                <span className="badge-gold mb-2">Live Now</span>
                <h2 className="heading-lg text-navy-500 dark:text-white mt-2">Featured Elections</h2>
              </div>
              <Link to="/elections" className="btn-outline text-sm hidden sm:flex">
                View All <ArrowRight size={14} />
              </Link>
            </RevealSection>

            <div className="flex gap-5 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory">
              {featuredData.map((election) => (
                <div key={election._id} className="snap-start">
                  <ElectionCard election={election} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════ */}
      <section className="section bg-parchment-100 dark:bg-midnight-500">
        <div className="container-app max-w-3xl">
          <RevealSection className="text-center mb-12">
            <span className="badge-sage mb-3">Testimonials</span>
            <h2 className="heading-lg text-navy-500 dark:text-white mt-3">Trusted by voters worldwide</h2>
          </RevealSection>

          <div className="relative min-h-[200px]">
            {TESTIMONIALS.map((t, i) => (
              <AnimatePresence key={t.name} mode="wait">
                {i === activeTestimonial && (
                  <motion.div
                    key={t.name}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.4 }}
                    className="glass-card p-8 text-center"
                  >
                    <div className="flex justify-center mb-4 gap-1">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} size={16} className="fill-gold-400 text-gold-400" />
                      ))}
                    </div>
                    <blockquote className="text-lg text-gray-700 dark:text-gray-200 italic leading-relaxed mb-6">
                      "{t.quote}"
                    </blockquote>
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-navy-400 to-navy-600 flex items-center justify-center text-white font-bold">
                        {t.avatar}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-navy-500 dark:text-white text-sm">{t.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            ))}
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === activeTestimonial ? 'bg-gold-500 w-6' : 'bg-gray-300 dark:bg-gray-600'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════════ */}
      <section className="py-20 bg-gradient-to-br from-gold-400 to-gold-600 relative overflow-hidden">
        <div className="absolute inset-0 mesh-grid opacity-20" />
        <div className="relative container-app text-center">
          <RevealSection>
            <h2 className="heading-lg text-midnight-500 mb-4">Ready to be an informed voter?</h2>
            <p className="text-midnight-500/70 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of citizens who use ElectaGuide to understand their elections and exercise their rights.
            </p>
            <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn-lg bg-midnight-500 text-white hover:bg-midnight-600 active:scale-[0.98] shadow-xl gap-2">
              {isAuthenticated ? 'Go to Dashboard' : 'Get Started — Free'} <ArrowRight size={18} />
            </Link>
          </RevealSection>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════ */}
      <footer className="bg-navy-500 text-gray-300">
        <div className="container-app py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                  <Vote size={18} className="text-midnight-500" />
                </div>
                <span className="font-display text-white font-bold text-lg">
                  Electa<span className="text-gold-400">Guide</span>
                </span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                AI-powered civic education for voters worldwide. Non-partisan. Free. Always.
              </p>
            </div>

            {/* Links */}
            {[
              { heading: 'Product',  links: [{ label: 'Elections', to: '/elections' }, { label: 'AI Assistant', to: '/chat' }, { label: 'Voting Guide', to: '/guide' }, { label: 'Polling Map', to: '/map' }] },
              { heading: 'Company',  links: [{ label: 'About', to: '/' }, { label: 'Privacy', to: '/' }, { label: 'Terms', to: '/' }] },
              { heading: 'Resources',links: [{ label: 'API Docs', to: '/' }, { label: 'GitHub', to: '/', external: true }] },
            ].map((col) => (
              <div key={col.heading}>
                <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-widest">{col.heading}</h4>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="text-sm text-gray-400 hover:text-gold-400 transition-colors flex items-center gap-1">
                        {l.label} {l.external && <ExternalLink size={11} />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-navy-400/50 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500 text-center md:text-left">
              © 2024 ElectaGuide. MIT License. Built for the Hack2Skill International Hackathon.
            </p>
            <p className="text-xs text-gray-500 text-center">
              🗳️ Non-partisan · Built for civic education · Powered by Google Gemini
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
