import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
import { cn } from '@/lib/utils';

export const Navbar: React.FC = () => {
  const { user, isDemoMode, signOut, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const navLinks = user
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/paths', label: 'My Life Paths', icon: MapPin },
        { to: '/connect', label: 'Create Connection', icon: Sparkles },
        { to: '/profile', label: 'Profile', icon: User },
      ]
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9CBB7] glass-ivory">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#263D32] text-[#F5F0E6] shadow-sm transition group-hover:bg-[#1D3027]">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
              <path
                d="M5 23 C11 9, 21 23, 27 9"
                stroke="#C66B58"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="5" cy="23" r="2.5" fill="#B68B53" />
              <circle cx="27" cy="9" r="2.5" fill="#F5F0E6" />
            </svg>
          </div>
          <div className="flex items-center">
            <span className="font-serif text-lg font-semibold tracking-tight text-[#263D32]">
              Paths Crossed
            </span>
            {isDemoMode && (
              <span className="ml-2.5 hidden sm:inline-flex items-center rounded-full bg-[#DCE4D8] px-2.5 py-0.5 text-[11px] font-semibold text-[#263D32] border border-[#263D32]/15">
                Demo Mode · Sample Data
              </span>
            )}
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition whitespace-nowrap',
                  isActive
                    ? 'bg-[#DCE4D8]/85 text-[#263D32] border border-[#263D32]/15'
                    : 'text-[#6E6A60] hover:bg-[#EDE4D5] hover:text-[#263D32]'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              {isDemoMode && (
                <Link to="/auth">
                  <Button variant="secondary" size="sm">
                    Create Real Account
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                {isDemoMode ? 'Exit Demo' : 'Sign Out'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={handleTryDemo}>
                <Compass className="h-4 w-4 text-[#B68B53]" />
                Try Demo
              </Button>
              <Link to="/auth">
                <Button size="sm">Sign In</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile/Tablet menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden rounded-xl p-2 text-[#263D32] hover:bg-[#EDE4D5]"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D9CBB7] bg-[#F5F0E6] px-4 py-4 space-y-2">
          {isDemoMode && (
            <div className="rounded-xl bg-[#DCE4D8] px-3 py-2 text-xs font-medium text-[#263D32]">
              Demo Mode Active — Exploring fictional sample profiles
            </div>
          )}
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-[#DCE4D8] text-[#263D32]'
                    : 'text-[#30302D] hover:bg-[#EDE4D5]'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#D9CBB7] flex flex-col gap-2">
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
                  <Button className="w-full">Sign In / Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
