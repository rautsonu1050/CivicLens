import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Camera,
  FileText,
  MapPin,
  Sparkles,
  Bell,
  User,
  Settings,
  ClipboardList,
  Map,
  ScanEye,
  Flame,
  BarChart3,
  Building2,
  Sprout,
  LogOut,
  X,
} from 'lucide-react';
import {
  CITIZEN_NAV_ITEMS,
  AUTHORITY_NAV_ITEMS,
} from '../../constants/navigation.js';
import { ROLES, ROLE_LABELS } from '../../constants/roles.js';
import { APP_CONFIG } from '../../constants/config.js';
import { cn } from '../../utils/cn.js';

const ICON_MAP = {
  LayoutDashboard,
  Camera,
  FileText,
  MapPin,
  Sparkles,
  Bell,
  User,
  Settings,
  ClipboardList,
  Map,
  ScanEye,
  Flame,
  BarChart3,
  Building2,
};

export function Sidebar({
  role = ROLES.CITIZEN,
  unreadCount = 0,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
  className,
}) {
  const isAuthority = role === ROLES.AUTHORITY;
  const navItems = isAuthority ? AUTHORITY_NAV_ITEMS : CITIZEN_NAV_ITEMS;

  const content = (
    <div className="flex flex-col h-full w-64 bg-[#0F172A] border-r border-[#1E293B] text-white">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#6366F1] flex items-center justify-center text-white shadow-sm shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="font-[Manrope] font-extrabold text-base text-white">
              {APP_CONFIG.name}
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
              {ROLE_LABELS[role] || role}
            </p>
          </div>
        </Link>

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        aria-label={`${ROLE_LABELS[role]} sidebar navigation`}
      >
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon] || LayoutDashboard;
          const isNotifications = item.icon === 'Bell' && unreadCount > 0;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white font-semibold shadow-md shadow-indigo-950/50'
                    : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={cn(
                        'w-4 h-4 shrink-0',
                        isActive ? 'text-white' : 'text-slate-400'
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isNotifications && (
                    <span className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-[#EF4444] text-white text-[10px] font-bold leading-none">
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Eco / Panel Card + Logout */}
      <div className="p-3.5 space-y-2.5 border-t border-white/10 shrink-0">
        {isAuthority ? (
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200">
            <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
            <span>Authority Panel</span>
          </div>
        ) : (
          <div className="px-3.5 py-3 rounded-xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] border border-white/10 text-center space-y-1.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
              <Sprout className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-xs font-semibold text-slate-200 leading-snug">
              Together for a Cleaner City
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className={cn('hidden lg:flex h-screen sticky top-0 shrink-0', className)}>
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}

export default Sidebar;