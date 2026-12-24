import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const LABEL_MAP = {
  citizen: 'Citizen',
  authority: 'Authority',
  overview: 'Overview',
  report: 'Report an Issue',
  reports: 'My Reports',
  nearby: 'Nearby Issues',
  incidents: 'Incident Management',
  map: 'Map Intelligence',
  'ai-detection': 'AI Detection',
  'priority-queue': 'Priority Queue',
  analytics: 'Analytics',
  departments: 'Departments',
  assistant: 'CivicLens AI',
  notifications: 'Notifications',
  profile: 'Profile',
  settings: 'Settings',
};

function formatSegment(segment) {
  if (LABEL_MAP[segment]) return LABEL_MAP[segment];
  return segment
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Breadcrumbs({ className }) {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center gap-1.5 text-xs text-[#64748B] mb-4', className)}
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 hover:text-[#4F46E5] transition-colors"
      >
        <Home className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="sr-only">Home</span>
      </Link>

      {segments.map((segment, index) => {
        const path = `/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === segments.length - 1;
        const label = formatSegment(segment);

        return (
          <React.Fragment key={path}>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
            {isLast ? (
              <span className="font-semibold text-[#0F172A] truncate">{label}</span>
            ) : (
              <Link
                to={index === 0 ? `${path}/overview` : path}
                className="hover:text-[#4F46E5] transition-colors truncate"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;