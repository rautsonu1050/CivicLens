import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import heroCityImage from '../../assets/images/public images.png';
import { Button } from '../../components/common/Button.jsx';
import { authService } from '../../services/authService.js';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setDevToken(res?.data?.devResetToken || '');
      setSent(true);
    } catch (err) {
      setError(err.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#EBF3FA]">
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

      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl border border-white/80 shadow-[0_24px_60px_rgba(11,34,75,0.14)] p-7 sm:p-8 space-y-6">
        <Link to="/" className="inline-flex items-center gap-2">
          <span className="font-[Manrope] font-extrabold text-xl tracking-tight">
            <span className="text-[#0B224B]">Civic</span>
            <span className="text-[#16A34A]">Lens</span>
          </span>
        </Link>

        {sent ? (
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-xl bg-[#D1FAE5] text-[#059669] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-[Manrope] text-xl font-bold text-[#0F172A]">
              Check your inbox
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              If an account exists for <strong className="text-[#0F172A]">{email}</strong>, a
              password reset token has been generated (valid for 15 minutes).
            </p>
            {devToken ? (
              <Link
                to={`/reset-password?token=${encodeURIComponent(devToken)}`}
                className="block"
              >
                <Button variant="primary" fullWidth rightIcon={ArrowRight}>
                  Continue to Reset Password
                </Button>
              </Link>
            ) : (
              <Link to="/reset-password" className="block">
                <Button variant="outline" fullWidth>
                  Open Reset Password Page
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h1 className="font-[Manrope] text-2xl font-extrabold text-[#0B224B]">
                Forgot password?
              </h1>
              <p className="text-sm text-[#475569] mt-1">
                Enter your email and we&apos;ll prepare a password reset link.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
              </div>
              {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth isLoading={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}

        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;