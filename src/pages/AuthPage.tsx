import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Lock, Mail, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import { Parallax } from '@/components/motion';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';

export const AuthPage: React.FC = () => {
  const { signIn, signUp, signInWithGoogle, enterDemoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    if (mode === 'signup') {
      if (!fullName.trim() || !username.trim()) {
        setError('Please fill in your full name and username.');
        setSubmitting(false);
        return;
      }
      const res = await signUp({ email, password, fullName, username });
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      toast({
        title: 'Welcome to Paths Crossed',
        description: 'Your profile has been created.',
        variant: 'success',
      });
      navigate(redirectTo);
    } else {
      const res = await signIn(email, password);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      toast({
        title: 'Signed in',
        description: 'Ready to explore your life paths.',
        variant: 'success',
      });
      navigate(redirectTo);
    }
  };

  const handleGoogle = async () => {
    const res = await signInWithGoogle();
    if (res.error) {
      toast({ title: 'Google Sign-In', description: res.error, variant: 'info' });
    }
  };

  const handleDemo = () => {
    enterDemoMode();
    toast({
      title: 'Entered Demo Mode',
      description: 'Exploring fictional sample profiles Aarav & Meera.',
      variant: 'info',
    });
    navigate('/results/demo');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-12 sm:px-6">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[2.25rem] border border-[#C7B5D9] bg-[#FFF9FC] shadow-editorial lg:grid-cols-12">
        {/* LEFT: Form fades up gently on mount */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.2 : DURATION.base, ease: EASE_EDITORIAL }}
          className="lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-6"
        >
          <div className="space-y-2">
            <Badge variant="lavender">
              {isSupabaseConfigured ? 'Supabase Auth Active' : 'Local Dev + Demo Mode'}
            </Badge>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#21172F]">
              {mode === 'login' ? 'Welcome back.' : 'Begin your story.'}
            </h1>
            <p className="text-sm text-[#30213F]/70">
              Your life locations remain private by default — shared only when you choose
              to connect.
            </p>
          </div>

          <div className="flex rounded-full border border-[#C7B5D9] bg-[#F3EAF7] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded-full py-2 text-sm font-medium transition ${
                mode === 'login'
                  ? 'bg-[#21172F] text-[#FFF9FC] shadow-sm'
                  : 'text-[#30213F]/75 hover:text-[#21172F]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`flex-1 rounded-full py-2 text-sm font-medium transition ${
                mode === 'signup'
                  ? 'bg-[#21172F] text-[#FFF9FC] shadow-sm'
                  : 'text-[#30213F]/75 hover:text-[#21172F]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#21172F]">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#30213F]/55" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ananya Verma"
                      className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 pl-10 pr-3 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#21172F]">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ananya_v"
                    className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 px-3.5 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[#21172F]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#30213F]/55" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 pl-10 pr-3 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#21172F]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#30213F]/55" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 pl-10 pr-3 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-[#C86B7E] bg-[#E8BFCB]/40 px-3.5 py-2.5 text-xs font-medium text-[#A8324A]">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" isLoading={submitting}>
              {mode === 'login' ? 'Sign In to Paths Crossed' : 'Create My Timeline'}
            </Button>
          </form>

          <div className="flex items-center gap-3 text-xs text-[#30213F]/60">
            <div className="h-px flex-1 bg-[#E8DDF2]" />
            <span>or</span>
            <div className="h-px flex-1 bg-[#E8DDF2]" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Button type="button" variant="secondary" onClick={handleGoogle}>
              Continue with Google
            </Button>
            <Button type="button" variant="outline" onClick={handleDemo}>
              <Compass className="h-4 w-4 text-[#A8324A]" />
              Try Demo Mode
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#30213F]/65">
            <ShieldCheck className="h-4 w-4 text-[#A8324A]" />
            {isSupabaseConfigured
              ? 'Protected by Supabase PostgreSQL Row Level Security.'
              : 'Running in local browser storage mode until Supabase keys are added.'}
          </div>
        </motion.div>

        {/* RIGHT: Cinematic Midnight Purple Panel with slow desktop-only parallax */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: prefersReduced ? 0.2 : DURATION.slow, ease: EASE_EDITORIAL }}
          className="relative lg:col-span-6 flex flex-col justify-between bg-twilight p-8 sm:p-12 text-[#FFF9FC]"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#A8324A]/25 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-[#C7B5D9]">
            <span>Paths Crossed</span>
            <Sparkles className="h-4 w-4 text-[#E8BFCB]" />
          </div>

          <Parallax speed={16} className="relative z-10 my-10">
            <svg viewBox="0 0 420 180" className="w-full overflow-visible">
              <circle cx="30" cy="130" r="6" fill="#E8DDF2" />
              <circle cx="390" cy="48" r="6" fill="#E8BFCB" />
              <motion.path
                d="M 30 130 C 120 175, 165 40, 215 90 C 265 140, 315 10, 390 48"
                fill="none"
                stroke="#C86B7E"
                strokeWidth="3"
                pathLength={1}
                strokeDasharray="1"
                initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: prefersReduced ? 0 : 2, ease: 'easeInOut' }}
                style={{ filter: 'drop-shadow(0 0 12px rgba(200,107,126,0.75))' }}
              />
              <circle
                cx="215"
                cy="90"
                r="8"
                fill="#A8324A"
                stroke="#FFF9FC"
                strokeWidth="2.5"
              />
            </svg>
          </Parallax>

          <div className="relative z-10 space-y-3">
            <blockquote className="font-serif text-2xl sm:text-3xl font-normal leading-snug text-[#FFF9FC]">
              &ldquo;Somewhere in this world, your paths are already connected.&rdquo;
            </blockquote>
            <Card className="border-[#C7B5D9]/25 bg-[#30213F]/65 p-4 text-xs text-[#E8DDF2]">
              Judges &amp; guests can click <strong>Try Demo Mode</strong> on the left to
              explore Aarav &amp; Meera&apos;s crossings immediately with zero setup.
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
