import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { Button } from '../../components/common/Button.jsx';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-16">
      <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-5">
        <SearchX className="w-7 h-7" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">Error 404</p>
      <h1 className="font-[Manrope] text-3xl font-extrabold text-[#0F172A] mt-2">
        Page not found
      </h1>
      <p className="text-sm text-[#64748B] mt-2 max-w-md leading-relaxed">
        The link you opened doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6">
        <Link to="/">
          <Button variant="primary" leftIcon={ArrowLeft}>
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;