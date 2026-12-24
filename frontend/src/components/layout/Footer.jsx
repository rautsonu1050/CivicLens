import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../constants/config.js';
import { PUBLIC_NAV_LINKS } from '../../constants/navigation.js';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-[#E5E9F2] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6D28D9] flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-[Manrope] font-extrabold text-lg text-[#0F172A]">
                {APP_CONFIG.name}
              </span>
            </Link>
            <p className="text-sm text-[#64748B] max-w-sm leading-relaxed">
              AI-powered Civic Intelligence Platform helping citizens report infrastructure
              problems and helping authorities prioritize and resolve incidents faster.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3">
              Platform
            </h3>
            <ul className="space-y-2">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-[#64748B] hover:text-[#4F46E5] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3">
              Access
            </h3>
            <ul className="space-y-2">
              <li>
                <Link to="/login" className="text-sm text-[#64748B] hover:text-[#4F46E5] transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-sm text-[#64748B] hover:text-[#4F46E5] transition-colors">
                  Citizen Registration
                </Link>
              </li>
              <li>
                <Link to="/citizen/overview" className="text-sm text-[#64748B] hover:text-[#4F46E5] transition-colors">
                  Citizen Portal
                </Link>
              </li>
              <li>
                <Link to="/authority/overview" className="text-sm text-[#64748B] hover:text-[#4F46E5] transition-colors">
                  Authority Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E9F2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <p>© {year} {APP_CONFIG.name}. All rights reserved.</p>
          <p>Built for responsible civic intelligence &amp; transparency.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;