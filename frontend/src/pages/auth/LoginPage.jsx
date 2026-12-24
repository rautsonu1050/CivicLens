import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  User,
  UserPlus,
  ShieldCheck,
} from 'lucide-react';
import heroCityImage from '../../assets/images/public images.png';
import { Button } from '../../components/common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_DEFAULT_ROUTES } from '../../constants/roles.js';
import { cn } from '../../utils/cn.js';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

function AuthLogo() {
  return (
    <Link to="/" className="inline-flex flex-col items-center gap-1.5 group">
      <svg viewBox="0 0 44 42" className="w-12 h-11" aria-hidden="true">
        <path d="M21 36 C10 34 4 24 6 15 C14 16 19 24 21 36 Z" fill="#16A34A" />
        <path d="M23 36 C34 34 40 24 38 15 C30 16 25 24 23 36 Z" fill="#22C55E" />
        <path
          d="M22 4 C15.9 4 11 8.9 11 15 C11 23.2 22 33 22 33 C22 33 33 23.2 33 15 C33 8.9 28.1 4 22 4 Z"
          fill="#2563EB"
        />
        <circle cx="22" cy="15" r="4.5" fill="#FFFFFF" />
      </svg>
      <span className="font-[Manrope] font-extrabold text-2xl tracking-tight">
        <span className="text-[#0B224B]">Civic</span>
        <span className="text-[#16A34A]">Lens</span>
      </span>
    </Link>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const fillDemo = (email, password) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(ROLE_DEFAULT_ROUTES[user.role] || '/');
    } catch (err) {
      toast.error(err.message || 'Sign in failed.');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#EBF3FA]">
      {/* Blurred scenic city background */}
      <img
        src={heroCityImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-105 blur-[3px] opacity-65 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-white/45 via-[#EFF6FF]/55 to-[#DBEAFE]/70"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-[430px] rounded-[28px] bg-white/95 backdrop-blur-md border border-white shadow-[0_24px_60px_rgba(11,34,75,0.16)] overflow-hidden"
      >
        <div className="px-6 pt-8 pb-4 sm:px-8">
          <div className="text-center">
            <AuthLogo />
            <h1 className="mt-4 font-[Manrope] text-[26px] font-extrabold text-[#0B224B]">
              Welcome Back!
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Sign in to report issues and track progress in your city.
            </p>
          </div>

          {/* Login / Create Account Pill Toggle */}
          <div className="mt-5 grid grid-cols-2 p-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
            <span className="flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#0B224B] text-white text-xs font-bold shadow-xs">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              Login
            </span>
            <Link
              to="/register"
              className="flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold text-[#334155] hover:text-[#0B224B] transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Create Account
            </Link>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5" noValidate>
            <div>
              <label htmlFor="login-email" className="sr-only">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email Address"
                  {...register('email')}
                  className={cn(
                    'w-full h-11 pl-11 pr-4 rounded-full bg-[#F8FAFC] border text-sm text-[#0F172A] placeholder:text-[#64748B]',
                    'focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]',
                    errors.email ? 'border-[#EF4444]' : 'border-[#E2E8F0]'
                  )}
                />
              </div>
              {errors.email && (
                <p className="mt-1 pl-3 text-xs text-[#EF4444]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="sr-only">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  {...register('password')}
                  className={cn(
                    'w-full h-11 pl-11 pr-11 rounded-full bg-[#F8FAFC] border text-sm text-[#0F172A] placeholder:text-[#64748B]',
                    'focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]',
                    errors.password ? 'border-[#EF4444]' : 'border-[#E2E8F0]'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B224B] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 pl-3 text-xs text-[#EF4444]">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between px-1 text-xs">
              <label className="inline-flex items-center gap-2 text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-[#CBD5E1] text-[#0B224B] focus:ring-[#2563EB]"
                />
                <span>Remember Me</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="teal"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              rightIcon={ArrowRight}
              className="rounded-full bg-[#0B224B] hover:bg-[#071836] text-white shadow-md"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Quick Explore Accounts (Citizen & Authority) */}
          <div className="mt-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              Explore Demo Accounts (Click to Fill)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('citizen@civiclens.com', 'Citizen@123')}
                className="text-left p-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-[#0B224B]">Citizen</p>
                <p className="text-[10px] text-[#64748B] truncate">citizen@civiclens.com</p>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('authority@civiclens.com', 'Authority@123')}
                className="text-left p-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-[#0B224B]">Authority</p>
                <p className="text-[10px] text-[#64748B] truncate">authority@civiclens.com</p>
              </button>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-[#475569] leading-relaxed">
            By continuing, you agree to our
            <br />
            <button
              type="button"
              onClick={() =>
                toast.info('Terms of Service: Submit genuine civic reports for municipal review.')
              }
              className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Terms of Service
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() =>
                toast.info('Privacy Policy: Exact citizen coordinates are rounded on public maps.')
              }
              className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>

        {/* Bottom Green & Skyline Wave */}
        <svg viewBox="0 0 430 48" className="w-full h-11 block" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 24 Q120 6 240 28 T430 18 L430 48 L0 48 Z" fill="#DCFCE7" />
          <path d="M0 34 Q140 16 280 32 T430 24 L430 48 L0 48 Z" fill="#BBF7D0" opacity="0.85" />
          <g fill="#93C5FD" opacity="0.5">
            <rect x="275" y="18" width="12" height="30" rx="2" />
            <rect x="292" y="10" width="16" height="38" rx="2" />
            <rect x="313" y="16" width="14" height="32" rx="2" />
            <rect x="332" y="6" width="18" height="42" rx="2" />
            <rect x="356" y="14" width="14" height="34" rx="2" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

export default LoginPage;