import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, ArrowRight, Search, LayoutDashboard, Menu, X } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { Avatar } from '../common/Avatar.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { APP_CONFIG } from '../../constants/config.js';
import { ROLES, ROLE_DEFAULT_ROUTES } from '../../constants/roles.js';
import { cn } from '../../utils/cn.js';

const NAV_ITEMS = [
  { label: 'Home', type: 'anchor', target: '#home', active: true },
  { label: 'Report Issue', type: 'route', target: '/citizen/report' },
  { label: 'Track', type: 'route', target: '/citizen/reports' },
  { label: 'About', type: 'anchor', target: '#about' },
  { label: 'Contact', type: 'anchor', target: '#contact' },
];

function CivicSkylineLogo() {
  return (
    <svg viewBox="0 0 44 40" className="w-10 h-9 shrink-0" aria-hidden="true">
      <path d="M16 33 C7 31 3 23 5 16 C11 17 15 24 16 33 Z" fill="#16A34A" />
      <path d="M28 33 C37 31 41 23 39 16 C33 17 29 24 28 33 Z" fill="#22C55E" />
      <rect x="13" y="16" width="5" height="16" rx="1" fill="#1E40AF" />
      <rect x="19" y="8" width="6" height="24" rx="1.5" fill="#2563EB" />
      <rect x="26" y="13" width="5" height="19" rx="1" fill="#1D4ED8" />
      <path d="M8 33 Q22 36 36 33" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Navbar({ className }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const currentUser = auth?.user || null;

  const portalPath = currentUser
    ? ROLE_DEFAULT_ROUTES[currentUser.role] || '/citizen/overview'
    : '/login';
  const portalLabel =
    currentUser?.role === ROLES.AUTHORITY ? 'Authority Console' : 'Citizen Portal';

  const handleSearch = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    navigate('/citizen/nearby');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E9F2]',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-xl shrink-0"
        >
          <CivicSkylineLogo />
          <span className="font-[Manrope] font-extrabold text-xl tracking-tight text-[#0A1F44]">
            {APP_CONFIG.name}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {NAV_ITEMS.map((item) =>
            item.type === 'route' ? (
              <Link
                key={item.label}
                to={item.target}
                className="relative py-1 text-sm font-semibold text-[#334155] hover:text-[#2563EB] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.target}
                className={cn(
                  'relative py-1 text-sm font-semibold transition-colors whitespace-nowrap',
                  item.active
                    ? 'text-[#0A1F44] after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-[#2563EB]'
                    : 'text-[#334155] hover:text-[#2563EB]'
                )}
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <form onSubmit={handleSearch} className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search issues..."
              aria-label="Search issues"
              className="w-40 lg:w-44 h-9 pl-8 pr-3 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-xs text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            />
          </form>

          {currentUser ? (
            <Link
              to={portalPath}
              className="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full bg-[#EEF2FF] border border-[#C7D2FE] hover:bg-[#E0E7FF] transition-colors"
            >
              <Avatar name={currentUser.name || 'User'} src={currentUser.profileImage} size="sm" />
              <span className="text-xs font-bold text-[#0A1F44] whitespace-nowrap">
                {portalLabel}
              </span>
              <LayoutDashboard className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              to="/login"
              className="text-xs font-semibold text-[#334155] hover:text-[#2563EB] px-1.5 transition-colors"
            >
              Login
            </Link>
          )}

          <Link to="/citizen/report">
            <Button
              variant="teal"
              size="md"
              leftIcon={Camera}
              rightIcon={ArrowRight}
              className="rounded-full px-4 bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white shadow-sm shadow-blue-600/20"
            >
              Report a Problem
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-xl text-[#0A1F44] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E9F2] bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search issues..."
              aria-label="Search issues"
              className="w-full h-10 pl-9 pr-3 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </form>

          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) =>
              item.type === 'route' ? (
                <Link
                  key={item.label}
                  to={item.target}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-semibold text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.target}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-semibold text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="pt-3 border-t border-[#E5E9F2] flex flex-col gap-2">
            {currentUser ? (
              <Link to={portalPath} onClick={() => setMobileOpen(false)}>
                <Button variant="outline" leftIcon={LayoutDashboard} fullWidth className="rounded-full">
                  Go to {portalLabel}
                </Button>
              </Link>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" fullWidth className="rounded-full">
                  Login
                </Button>
              </Link>
            )}
            <Link to="/citizen/report" onClick={() => setMobileOpen(false)}>
              <Button
                variant="teal"
                leftIcon={Camera}
                rightIcon={ArrowRight}
                fullWidth
                className="rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white"
              >
                Report a Problem
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;