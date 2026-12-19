import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutGrid,
  ClipboardList,
  CheckSquare,
  Trophy,
  UserRound,
  LogOut,
  LogIn,
  Check,
  Menu,
  X,
  Sun,
  Moon,
  MessageSquare,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import BrandLogo from './BrandLogo';
import UserAvatar from './UserAvatar';

const SECTION_LABELS = {
  tasks: 'Tasks',
  'my-tasks': 'My Tasks',
  'auto-grader': 'Auto-Grader',
  progress: 'Leaderboard & Progress',
  chat: 'Community Chat',
  profile: 'Profile',
};

export default function Navbar({
  activeTab,
  onSelectTab,
  activeTaskCount,
  profile,
  isGuest,
  theme,
  onToggleTheme,
  onOpenAuth,
  onSignOut,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const menuItems = [
    {
      id: 'tasks',
      label: 'Tasks',
      desc: 'All available practice tasks',
      icon: LayoutGrid,
    },
    {
      id: 'my-tasks',
      label: 'My Tasks',
      desc: 'Active & in-progress workbooks',
      icon: ClipboardList,
      badge: activeTaskCount,
    },
    {
      id: 'auto-grader',
      label: 'Auto-Grader',
      desc: 'Upload & grade .xlsx files',
      icon: CheckSquare,
    },
    {
      id: 'progress',
      label: 'Leaderboard & Progress',
      desc: 'Friends rankings & accuracy stats',
      icon: Trophy,
    },
    {
      id: 'chat',
      label: 'Community Chat',
      desc: 'Live lounge for active learners',
      icon: MessageSquare,
    },
    {
      id: 'profile',
      label: 'Profile',
      desc: 'Account details & completed history',
      icon: UserRound,
    },
  ];

  const doneCount = profile?.tasks_completed ?? 0;

  function handleNavigate(tabId) {
    onSelectTab(tabId);
    setMenuOpen(false);
  }

  const modeBadge = isGuest ? (
    <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
      Guest
    </span>
  ) : !isSupabaseConfigured ? (
    <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
      Demo
    </span>
  ) : null;

  return (
    <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Left: Official Logo — clicking always goes to Tasks */}
          <button
            type="button"
            onClick={() => handleNavigate('tasks')}
            className="text-left group cursor-pointer shrink-0 focus:outline-none"
            title="Go to Tasks"
          >
            <BrandLogo
              size="md"
              subtitle={SECTION_LABELS[activeTab] || 'Tasks'}
              badge={modeBadge}
            />
          </button>

          {/* Right: Done Pill + Theme Toggle + Profile Avatar + Hamburger Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0" ref={menuRef}>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>
                Done: {doneCount} {doneCount === 1 ? 'Task' : 'Tasks'}
              </span>
            </div>

            {/* Sun / Moon Light & Dark Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Profile Avatar Button */}
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              title={`${profile?.display_name || 'Guest'} — Open Profile`}
              className="rounded-full transition-transform hover:scale-105 cursor-pointer focus:outline-none"
            >
              <UserAvatar
                displayName={profile?.display_name || 'Guest'}
                avatarUrl={profile?.avatar_url}
                isGuest={isGuest}
                size="sm"
                active={activeTab === 'profile'}
              />
            </button>

            {/* Hamburger Menu Button (☰) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
                className={`relative p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  menuOpen
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-900 text-slate-200 border-slate-800 hover:border-slate-700 hover:bg-slate-800'
                }`}
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                {!menuOpen && activeTaskCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                    {activeTaskCount}
                  </span>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Navigation
                    </span>
                    <span className="text-xs font-medium text-emerald-300 truncate max-w-[140px]">
                      {profile?.display_name || 'Guest'}
                    </span>
                  </div>

                  <div className="p-2 space-y-1">
                    {menuItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavigate(item.id)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'text-slate-200 hover:bg-slate-800/80 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`p-1.5 rounded-lg shrink-0 ${
                                isActive
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-slate-950 text-slate-400'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold leading-tight truncate">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </div>

                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-2 border-t border-slate-800 bg-slate-950/50">
                    {isGuest ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenAuth();
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        Sign In / Create Account
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSignOut();
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 font-medium text-sm transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
