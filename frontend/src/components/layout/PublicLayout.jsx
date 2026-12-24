// src/components/layout/PublicLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';

export function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FB] text-[#0F172A]">
      <Navbar />
      <main className="flex-1">{children || <Outlet />}</main>
      <Footer />
    </div>
  );
}

export default PublicLayout;