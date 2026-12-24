import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Send,
  ArrowRight,
  Play,
  Zap,
  MapPin,
  ShieldCheck,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  TrendingUp,
  Trash2,
  Construction,
  Lightbulb,
  Droplets,
  Trees,
  Car,
  Upload,
  Camera,
} from 'lucide-react';
import heroCityImage from '../../assets/images/public images.png';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { APP_CONFIG } from '../../constants/config.js';
import api from '../../services/api.js';

const FEATURE_STRIP = [
  {
    icon: Zap,
    title: 'Smart Detection',
    subtitle: 'Identify issues',
    circleBg: 'bg-[#E0E7FF]',
    iconColor: 'text-[#4F46E5]',
    to: '/citizen/report',
  },
  {
    icon: MapPin,
    title: 'Interactive Map',
    subtitle: 'Explore nearby issues',
    circleBg: 'bg-[#FFEDD5]',
    iconColor: 'text-[#EA580C]',
    to: '/citizen/nearby',
  },
  {
    icon: ShieldCheck,
    title: 'Track Progress',
    subtitle: 'Stay informed',
    circleBg: 'bg-[#DCFCE7]',
    iconColor: 'text-[#16A34A]',
    to: '/citizen/reports',
  },
  {
    icon: Users,
    title: 'Build Better City',
    subtitle: 'Together',
    circleBg: 'bg-[#EDE9FE]',
    iconColor: 'text-[#6D28D9]',
    to: '/register',
  },
];

const ISSUE_CATEGORY_TILES = [
  {
    title: 'Garbage Overflow',
    icon: Trash2,
    cardBg: 'bg-[#ECFDF5] border-[#D1FAE5]',
    iconCircle: 'bg-[#BBF7D0] text-[#15803D]',
  },
  {
    title: 'Potholes on Road',
    icon: Construction,
    cardBg: 'bg-[#FFF7ED] border-[#FFEDD5]',
    iconCircle: 'bg-[#FED7AA] text-[#C2410C]',
  },
  {
    title: 'Broken Streetlights',
    icon: Lightbulb,
    cardBg: 'bg-[#EEF2FF] border-[#E0E7FF]',
    iconCircle: 'bg-[#DDD6FE] text-[#5B21B6]',
  },
  {
    title: 'Water Leakage',
    icon: Droplets,
    cardBg: 'bg-[#EFF6FF] border-[#DBEAFE]',
    iconCircle: 'bg-[#BFDBFE] text-[#1D4ED8]',
  },
  {
    title: 'Damaged Public Property',
    icon: Trees,
    cardBg: 'bg-[#F0FDF4] border-[#DCFCE7]',
    iconCircle: 'bg-[#BBF7D0] text-[#15803D]',
  },
  {
    title: 'Traffic Problems',
    icon: Car,
    cardBg: 'bg-[#FFF1F2] border-[#FFE4E6]',
    iconCircle: 'bg-[#FECDD3] text-[#BE123C]',
  },
];

const HOW_IT_WORKS = [
  {
    icon: Upload,
    title: '1. Upload Photo',
    description:
      'Take a clear photo of road damage, overflowing garbage, a water leak, or broken lighting.',
  },
  {
    icon: Camera,
    title: '2. Pin Location & Details',
    description:
      'Confirm your street location and add short details so city teams know where to act.',
  },
  {
    icon: MapPin,
    title: '3. Track Until Solved',
    description: 'Watch live status updates as your reported problem is reviewed and resolved.',
  },
];

function getFloatMotion(prefersReduced, delay = 0, distance = -6, duration = 3.6) {
  if (prefersReduced) return {};
  return {
    animate: { y: [0, distance, 0] },
    transition: {
      duration,
      repeat: Infinity,
      repeatType: 'loop',
      ease: 'easeInOut',
      delay,
    },
  };
}

export function LandingPage() {
  const prefersReduced = useReducedMotion();
  const [stats, setStats] = useState({
    totalReported: APP_CONFIG.useMockApi ? 1248 : 0,
    totalSolved: APP_CONFIG.useMockApi ? 1092 : 0,
    inProgress: APP_CONFIG.useMockApi ? 156 : 0,
    resolutionRate: APP_CONFIG.useMockApi ? 87.5 : 0,
    isLive: false,
  });

  useEffect(() => {
    if (APP_CONFIG.useMockApi) return;
    let active = true;
    api
      .get('/analytics/public-stats')
      .then((res) => {
        const payload = res.data?.data;
        if (active && payload) {
          setStats({
            totalReported: payload.totalReported ?? 0,
            totalSolved: payload.totalSolved ?? 0,
            inProgress: payload.inProgress ?? 0,
            resolutionRate: payload.resolutionRate ?? 0,
            isLive: true,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const PUBLIC_STATS_CARDS = [
    {
      label: 'Total Reported Problems',
      value: stats.totalReported.toLocaleString(),
      subtext: 'Submitted by citizens',
      icon: FileText,
      cardStyle: 'from-[#EFF6FF] to-white border-[#DBEAFE]',
      iconStyle: 'bg-[#DBEAFE] text-[#2563EB]',
    },
    {
      label: 'Total Solved Issues',
      value: stats.totalSolved.toLocaleString(),
      subtext: 'Resolved & verified',
      icon: CheckCircle2,
      cardStyle: 'from-[#ECFDF5] to-white border-[#D1FAE5]',
      iconStyle: 'bg-[#D1FAE5] text-[#059669]',
    },
    {
      label: 'Active / In Progress',
      value: stats.inProgress.toLocaleString(),
      subtext: 'Currently being handled',
      icon: Clock,
      cardStyle: 'from-[#FFFBEB] to-white border-[#FDE68A]',
      iconStyle: 'bg-[#FEF3C7] text-[#D97706]',
    },
    {
      label: 'Resolution Rate',
      value: `${stats.resolutionRate}%`,
      subtext: 'Solved vs reported',
      icon: TrendingUp,
      cardStyle: 'from-[#F5F3FF] to-white border-[#EDE9FE]',
      iconStyle: 'bg-[#EDE9FE] text-[#6D28D9]',
    },
  ];

  const simpleInitial = prefersReduced ? false : { opacity: 0, y: 16 };
  const simpleAnimate = { opacity: 1, y: 0 };
  const smoothHover = prefersReduced
    ? undefined
    : { y: -6, scale: 1.02, transition: { type: 'spring', stiffness: 280, damping: 20 } };

  return (
    <div id="home" className="bg-[#F4F7FC]">
      {/* First Screen (Hero + 4 Auto-Animating Feature Cards) */}
      <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between pb-8">
        <section className="relative flex-1 overflow-hidden bg-[#F4F7FC] flex items-center py-12 lg:py-16">
          <img
            src={heroCityImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-right select-none pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-white/96 via-[#F4F7FC]/85 to-transparent lg:from-white/94 lg:via-[#F4F7FC]/68 lg:to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F4F7FC] via-[#F4F7FC]/45 to-transparent"
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6">
            <motion.div
              initial={simpleInitial}
              animate={simpleAnimate}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="max-w-xl space-y-4"
            >
              <h1 className="font-[Manrope] text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[#0A1F44] leading-[1.08]">
                See the Problem.
                <br />
                Report to {' '}
                <span className="bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
                  Change.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#334155] max-w-md leading-relaxed">
                 Snap a photo or video of potholes, garbage, or broken streetlights and track every repair live until it&apos;s fixed.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/citizen/report">
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={Send}
                    rightIcon={ArrowRight}
                    className="rounded-full px-6"
                  >
                    Report an Issue
                  </Button>
                </Link>
                <a href="#public-stats">
                  <Button
                    variant="outline"
                    size="lg"
                    leftIcon={Play}
                    className="rounded-full px-6 bg-white/95 border-[#CBD5E1] text-[#0A1F44] hover:bg-white shadow-xs"
                  >
                    Explore Platform
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Aligned 4-Card Strip: Layered Smooth Auto-Float + Hover Spring */}
        <section className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 -mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURE_STRIP.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={simpleInitial}
                  animate={simpleAnimate}
                  transition={{ duration: 0.45, delay: prefersReduced ? 0 : idx * 0.08, ease: 'easeOut' }}
                  whileHover={smoothHover}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                >
                  <motion.div {...getFloatMotion(prefersReduced, idx * 0.45, -6, 3.6)}>
                    <Link
                      to={item.to}
                      className="group bg-white rounded-2xl border border-[#E5E9F2] p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:border-[#C7D2FE] hover:shadow-[0_14px_32px_rgba(79,70,229,0.14)] transition-colors duration-200 flex items-center gap-4"
                    >
                      <motion.div
                        animate={prefersReduced ? undefined : { scale: [1, 1.07, 1] }}
                        transition={
                          prefersReduced
                            ? undefined
                            : {
                                duration: 2.8,
                                repeat: Infinity,
                                repeatType: 'loop',
                                ease: 'easeInOut',
                                delay: idx * 0.35,
                              }
                        }
                        className={`w-12 h-12 rounded-full ${item.circleBg} ${item.iconColor} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:rotate-6`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </motion.div>
                      <div className="min-w-0">
                        <p className="font-[Manrope] text-[15px] font-bold text-[#0A1F44] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#64748B] truncate mt-0.5">{item.subtitle}</p>
                      </div>
                    </Link>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Next Page Section: Public Reported & Solved Totals */}
      <section id="public-stats" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 scroll-mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-xs font-bold mb-2">
              {stats.isLive ? 'Live Public Transparency' : 'Public Civic Overview'}
            </span>
            <h2 className="font-[Manrope] text-2xl sm:text-3xl font-extrabold text-[#0A1F44]">
              City Issue Progress
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Total civic problems reported by citizens and issues solved across the city.
            </p>
          </div>
          <Link
            to="/citizen/report"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4F46E5] hover:underline shrink-0"
          >
            <span>Submit a New Report</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PUBLIC_STATS_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={simpleInitial}
                animate={simpleAnimate}
                transition={{ duration: 0.45, delay: prefersReduced ? 0 : idx * 0.08 }}
                whileHover={smoothHover}
              >
                <motion.div
                  {...getFloatMotion(prefersReduced, idx * 0.5, -4, 4.2)}
                  className={`rounded-2xl border bg-gradient-to-br ${card.cardStyle} p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#64748B]">{card.label}</p>
                      <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#0A1F44] tabular-nums">
                        {card.value}
                      </p>
                      <p className="mt-1.5 text-xs text-[#64748B]">{card.subtext}</p>
                    </div>
                    <div
                      className={`w-11 h-11 rounded-xl ${card.iconStyle} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Report What Matters Category Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#2563EB] text-white text-[11px] font-bold mb-2">
              Common Issues
            </span>
            <h2 className="font-[Manrope] text-2xl sm:text-3xl font-extrabold text-[#0A1F44]">
              Report What Matters
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Choose a category to report civic issues in your area.
            </p>
          </div>

          <Link
            to="/citizen/report"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A1F44] hover:text-[#4F46E5] transition-colors shrink-0"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {ISSUE_CATEGORY_TILES.map((tile, idx) => {
            const Icon = tile.icon;
            return (
              <motion.div
                key={tile.title}
                initial={simpleInitial}
                animate={simpleAnimate}
                transition={{ duration: 0.4, delay: prefersReduced ? 0 : idx * 0.05 }}
                whileHover={smoothHover}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              >
                <motion.div
                  {...getFloatMotion(prefersReduced, idx * 0.35, -4, 3.8)}
                  className="h-full"
                >
                  <Link to="/citizen/report" className="block h-full group">
                    <div
                      className={`h-full rounded-2xl border p-5 flex flex-col items-center justify-center text-center gap-3 transition-shadow duration-200 group-hover:shadow-md ${tile.cardBg}`}
                    >
                      <div
                        className={`w-11 h-11 rounded-full ${tile.iconCircle} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <p className="text-xs font-bold text-[#0A1F44] leading-snug">
                        {tile.title}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* About / How It Works */}
      <section id="about" className="bg-white border-y border-[#E5E9F2] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              How CivicLens Works
            </p>
            <h2 className="font-[Manrope] text-2xl sm:text-3xl font-extrabold text-[#0A1F44]">
              From street photo to verified resolution
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={simpleInitial}
                  animate={simpleAnimate}
                  transition={{ duration: 0.4, delay: prefersReduced ? 0 : idx * 0.07 }}
                  whileHover={smoothHover}
                >
                  <motion.div
                    {...getFloatMotion(prefersReduced, idx * 0.55, -4, 4.4)}
                    className="h-full"
                  >
                    <Card interactive className="h-full space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h3 className="font-[Manrope] text-base font-bold text-[#0A1F44]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                    </Card>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;