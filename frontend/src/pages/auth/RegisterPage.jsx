import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  User,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';
import heroCityImage from '../../assets/images/public images.png';
import { Button } from '../../components/common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { cn } from '../../utils/cn.js';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Please enter your full name.'),
    email: z.string().email('Please enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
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

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerAccount } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    try {
      await registerAccount({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
      toast.success('Citizen account created! Welcome to CivicLens.');
      navigate('/citizen/overview');
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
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
        <div className="px-6 pt-8 pb-6 sm:px-8">
          <div className="text-center">
            <AuthLogo />
            <h1 className="mt-4 font-[Manrope] text-[26px] font-extrabold text-[#0B224B]">
              Create Account
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Join CivicLens and help build a cleaner, safer and smarter city.
            </p>
          </div>

          {/* Login / Create Account Pill Toggle */}
          <div className="mt-5 grid grid-cols-2 p-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
            <Link
              to="/login"
              className="flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold text-[#334155] hover:text-[#0B224B] transition-colors"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              Login
            </Link>
            <span className="flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#0B224B] text-white text-xs font-bold shadow-xs">
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Create Account
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5" noValidate>
            <div>
              <label htmlFor="reg-name" className="sr-only">
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-name"
                  type="text"
                  placeholder="Full Name"
                  {...register('fullName')}
                  className={cn(
                    'w-full h-11 pl-11 pr-4 rounded-full bg-[#F8FAFC] border text-sm text-[#0F172A] placeholder:text-[#64748B]',
                    'focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]',
                    errors.fullName ? 'border-[#EF4444]' : 'border-[#E2E8F0]'
                  )}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1 pl-3 text-xs text-[#EF4444]">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="sr-only">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-email"
                  type="email"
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
              <label htmlFor="reg-password" className="sr-only">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password (min 8 characters)"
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

            <div>
              <label htmlFor="reg-confirm" className="sr-only">
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  {...register('confirmPassword')}
                  className={cn(
                    'w-full h-11 pl-11 pr-4 rounded-full bg-[#F8FAFC] border text-sm text-[#0F172A] placeholder:text-[#64748B]',
                    'focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]',
                    errors.confirmPassword ? 'border-[#EF4444]' : 'border-[#E2E8F0]'
                  )}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 pl-3 text-xs text-[#EF4444]">
                  {errors.confirmPassword.message}
                </p>
              )}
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
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-[#475569]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#2563EB] hover:underline">
              Login
            </Link>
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

export default RegisterPage;