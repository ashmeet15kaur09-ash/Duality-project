import React, { useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import {
  Compass,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { EASE_EDITORIAL } from '@/lib/motion';
import { cn } from '@/lib/utils';

export const Navbar: React.FC = () => {
  const { user, isDemoMode, signOut, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const { scrollY } = useScroll();
  const lastYRef = useRef(0);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = lastYRef.current;
    const delta = latest - prev;
    lastYRef.current = latest;

    const isScrolled = latest > 24;
    if (isScrolled !== scrolled) {
      setScrolled(isScrolled);
    }

    if (mobileOpen || prefersReduced) {
      if (hidden) setHidden(false);
      return;
    }

    if (latest <= 48) {
      if (hidden) setHidden(false);
      return;
    }

    // Threshold prevents jitter on tiny scroll adjustments
    if (delta > 12 && latest > 110) {
      if (!hidden) setHidden(true);
    } else if (delta < -8) {
      if (hidden) setHidden(false);
    }
  });

  const handleTryDemo = () => {
    enterDemoMode();
    setMobileOpen(false);
    navigate('/results/demo');
  };

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const publicLinks = [
    { to: '/results/demo', label: 'Discover', isAnchor: false },
    { to: '/#how-it-works', label: 'How It Works', isAnchor: true },
    { to: '/paths', label: 'My Paths', isAnchor: false },
  ];

  const authLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/paths', label: 'My Paths', icon: MapPin },
    { to: '/connect', label: 'Discover', icon: Sparkles },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <motion.header
      animate={{ y: hidden && !mobileOpen ? '-100%' : '0%' }}
      transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
      className={cn(
        'sticky top-0 z-40 transition-colors duration-300',
        scrolled || mobileOpen
          ? 'bg-[#FFF9FC]/88 backdrop-blur-md border-b border-[#C7B5D9]/70 shadow-sm'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#21172F] text-[#FFF9FC] shadow-sm transition group-hover:bg-[#30213F]">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
              <path
                d="M5 23 C11 9, 21 23, 27 9"
                stroke="#C86B7E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="5" cy="23" r="2.5" fill="#A8324A" />
              <circle cx="27" cy="9" r="2.5" fill="#E8DDF2" />
            </svg>
          </div>
          <div className="flex items-center">
            <span className="font-serif text-lg font-semibold tracking-tight text-[#21172F]">
              Paths Crossed
            </span>
            {isDemoMode && (
              <span className="ml-2.5 hidden sm:inline-flex items-center rounded-full bg-[#E8DDF2] px-2.5 py-0.5 text-[11px] font-semibold text-[#A8324A] border border-[#C7B5D9]">
                Demo Mode
              </span>
            )}
          </div>
        </Link>

        {/* Centered Editorial Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {user
            ? authLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition whitespace-nowrap',
                      isActive
                        ? 'bg-[#E8DDF2] text-[#A8324A] border border-[#C7B5D9]'
                        : 'text-[#30213F]/75 hover:bg-[#F3EAF7] hover:text-[#21172F]'
                    )
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </NavLink>
              ))
            : publicLinks.map((item) =>
                item.isAnchor ? (
                  <a
                    key={item.label}
                    href={item.to}
                    className="rounded-full px-4 py-2 text-sm font-medium text-[#30213F]/75 hover:bg-[#F3EAF7] hover:text-[#21172F] transition"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    onClick={item.to === '/results/demo' ? handleTryDemo : undefined}
                    className={({ isActive }) =>
                      cn(
                        'rounded-full px-4 py-2 text-sm font-medium transition',
                        isActive
                          ? 'bg-[#E8DDF2] text-[#A8324A]'
                          : 'text-[#30213F]/75 hover:bg-[#F3EAF7] hover:text-[#21172F]'
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )}
        </nav>

        {/* Right CTA */}
        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              {isDemoMode && (
                <Link to="/auth">
                  <Button variant="secondary" size="sm">
                    Begin Real Account
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-3.5 w-3.5" />
                {isDemoMode ? 'Exit Demo' : 'Sign Out'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={handleTryDemo}>
                <Compass className="h-3.5 w-3.5 text-[#A8324A]" />
                Try Demo
              </Button>
              <Link to="/auth">
                <Button variant="midnight" size="sm">
                  Begin Your Story
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden rounded-full p-2 text-[#21172F] hover:bg-[#E8DDF2]"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden lg:hidden border-t border-[#C7B5D9] bg-[#FFF9FC]"
          >
            <div className="px-4 py-4 space-y-2">
              {isDemoMode && (
                <div className="rounded-2xl bg-[#E8DDF2] px-3.5 py-2 text-xs font-medium text-[#A8324A]">
                  Demo Mode Active — Exploring fictional sample profiles
                </div>
              )}
              {user
                ? authLinks.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition',
                          isActive
                            ? 'bg-[#E8DDF2] text-[#A8324A]'
                            : 'text-[#21172F] hover:bg-[#F3EAF7]'
                        )
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </NavLink>
                  ))
                : publicLinks.map((item) =>
                    item.isAnchor ? (
                      <a
                        key={item.label}
                        href={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#21172F] hover:bg-[#F3EAF7]"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#21172F] hover:bg-[#F3EAF7]"
                      >
                        {item.label}
                      </Link>
                    )
                  )}

              <div className="pt-2 border-t border-[#E8DDF2] flex flex-col gap-2">
                {user ? (
                  <Button variant="outline" onClick={handleSignOut} className="w-full">
                    <LogOut className="h-4 w-4" />
                    {isDemoMode ? 'Exit Demo' : 'Sign Out'}
                  </Button>
                ) : (
                  <>
                    <Button variant="secondary" onClick={handleTryDemo} className="w-full">
                      Try Demo
                    </Button>
                    <Link to="/auth" onClick={() => setMobileOpen(false)}>
                      <Button variant="midnight" className="w-full">
                        Begin Your Story
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
