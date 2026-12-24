import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../constants/config.js';

export function AuthLayout({ headline, subtitle, footerNote, children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F4F7F5]">
      <div className="hidden lg:flex flex-col justify-between bg-[#153B35] text-white p-12">
        <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
          <div className="w-10 h-10 rounded-xl bg-[#B8E0D2] text-[#153B35] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-[Manrope] font-bold text-xl">{APP_CONFIG.name}</span>
        </Link>

        <div className="max-w-md space-y-4">
          {headline && <h2 className="font-[Manrope] text-3xl font-bold leading-tight">{headline}</h2>}
          {subtitle && <p className="text-sm text-[#B8E0D2]/90 leading-relaxed">{subtitle}</p>}
        </div>

        <p className="text-xs text-[#B8E0D2]/70">{footerNote || APP_CONFIG.tagline}</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">{children}</div>
    </div>
  );
}

export default AuthLayout;