import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Bell, Search } from 'lucide-react';
import { Avatar } from '../common/Avatar.jsx';
import { ROLES, ROLE_LABELS } from '../../constants/roles.js';

export function Topbar({
  role = ROLES.CITIZEN,
  user = { name: 'Citizen User' },
  unreadCount = 0,
  onOpenMobileMenu,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const notificationsPath =
    role === ROLES.AUTHORITY ? '/authority/notifications' : '/citizen/notifications';
  const profilePath =
    role === ROLES.AUTHORITY ? '/authority/profile' : '/citizen/profile';

  const handleSearch = (e) => {
    e.preventDefault();
    const basePath = role === ROLES.AUTHORITY ? '/authority/incidents' : '/citizen/reports';
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `${basePath}?search=${encodeURIComponent(trimmed)}` : basePath);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E5E9F2] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <form onSubmit={handleSearch} className="relative flex-1 hidden sm:block">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={role === ROLES.AUTHORITY ? 'Search incidents...' : 'Search reports...'}
            aria-label={role === ROLES.AUTHORITY ? 'Search incidents' : 'Search reports'}
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-[#F4F6FB] border border-[#E5E9F2] text-xs text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <Link
          to={notificationsPath}
          aria-label={`Notifications (${unreadCount} unread)`}
          className="relative p-2 rounded-xl text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#EF4444] text-white text-[10px] font-bold ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <Link
          to={profilePath}
          className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-xl hover:bg-[#F4F6FB] transition-colors"
        >
          <Avatar name={user?.name || 'User'} src={user?.profileImage} size="sm" status="online" />
          <div className="hidden md:block leading-tight text-left">
            <p className="text-xs font-semibold text-[#0F172A]">{user?.name || 'User'}</p>
            <p className="text-[11px] text-[#64748B]">{ROLE_LABELS[role]}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}

export default Topbar;