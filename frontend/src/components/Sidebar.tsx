'use client';

import { useState } from 'react';
import { UserRole } from '@/types/auth';

export type NavSection = 'dashboard' | 'books' | 'add' | 'create-admin';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  username: string;
  role: UserRole;
  onLogout: () => void;
}

const ADMIN_NAV_ITEMS: { id: NavSection; label: string; description: string }[] = [
  { id: 'dashboard', label: 'Dashboard', description: 'Overview & stats' },
  { id: 'books', label: 'View Books', description: 'Browse & manage' },
  { id: 'add', label: 'Add Book', description: 'Register new book' },
  { id: 'create-admin', label: 'Create Admin', description: 'Add admin user' },
];

const STUDENT_NAV_ITEMS: { id: NavSection; label: string; description: string }[] = [
  { id: 'dashboard', label: 'Dashboard', description: 'Library overview' },
  { id: 'books', label: 'View Books', description: 'Browse & search' },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  username,
  role,
  onLogout,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = role === 'Admin' ? ADMIN_NAV_ITEMS : STUDENT_NAV_ITEMS;

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between bg-blue-700 px-4 py-3 text-white md:hidden">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white text-sm font-bold text-blue-700">
            LM
          </span>
          <div>
            <span className="text-sm font-semibold">{username}</span>
            <span className="ml-2 rounded bg-blue-600 px-1.5 py-0.5 text-xs">
              {role}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md bg-blue-900 px-2.5 py-1 text-xs font-medium hover:bg-blue-950"
          >
            Logout
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-md border border-blue-400 px-3 py-1 text-sm font-medium hover:bg-blue-600"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Sidebar panel */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } w-full bg-blue-800 text-white md:flex md:w-64 md:shrink-0 md:flex-col`}
      >
        <div className="hidden items-center gap-3 border-b border-blue-700 px-6 py-5 md:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-base font-bold text-blue-800">
            LM
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Library System</h1>
            <p className="text-xs text-blue-200">{role} Portal</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full rounded-lg px-4 py-3 text-left transition-colors ${
                  isActive
                    ? 'bg-white text-blue-800 shadow-sm'
                    : 'text-blue-100 hover:bg-blue-700 hover:text-white'
                }`}
              >
                <div className="text-sm font-semibold">{item.label}</div>
                <div
                  className={`text-xs ${
                    isActive ? 'text-blue-600' : 'text-blue-300'
                  }`}
                >
                  {item.description}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Logged-in User & Logout */}
        <div className="border-t border-blue-700 p-4">
          <div className="mb-3 rounded-lg bg-blue-900/60 px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-white">
              {username}
            </p>
            <p className="text-xs text-blue-200">Role: {role}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-lg border border-blue-500 bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
