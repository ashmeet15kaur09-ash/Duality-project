import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Lock, Mail, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';

export const AuthPage: React.FC = () => {
  const { signIn, signUp, signInWithGoogle, enterDemoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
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
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-4 py-12 sm:px-6">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Story & Demo Panel */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 space-y-5"
        >
          <Badge variant="rose">
            {isSupabaseConfigured ? 'Supabase Auth Active' : 'Local Dev Fallback + Demo'}
          </Badge>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#191923]">
            Begin tracing your <span className="italic text-[#C91F3D]">red thread</span>.
          </h1>
          <p className="text-sm leading-relaxed text-[#777783]">
            Your life locations remain private by default. Choose whether your timeline is
            strictly private, shared only when you connect, or discoverable by username.
          </p>

          <Card className="border-[#E63950]/20 bg-gradient-to-br from-[#FCE8ED]/60 to-[#FFFDFD] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C91F3D] text-white">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#191923]">
                  Judge / Instant Demo Mode
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#777783]">
                  Want to test the interactive map, timeline, and crossing algorithm
                  without creating an account? Launch Demo Mode with sample profiles{' '}
                  <strong>Aarav &amp; Meera</strong>.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={handleDemo}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Launch Demo Mode
                </Button>
              </div>
            </div>
          </Card>

          <div className="flex items-center gap-2 text-xs text-[#777783]">
            <ShieldCheck className="h-4 w-4 text-[#C91F3D]" />
            {isSupabaseConfigured
              ? 'Connected to Supabase PostgreSQL with Row Level Security.'
              : 'Supabase env vars not set — running cleanly in local browser storage mode.'}
          </div>
        </motion.div>

        {/* Right Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7"
        >
          <Card className="p-6 sm:p-9">
            <div className="flex rounded-2xl bg-[#FCE8ED]/55 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition ${
                  mode === 'login'
                    ? 'bg-[#FFFDFD] text-[#191923] shadow-sm'
                    : 'text-[#777783] hover:text-[#191923]'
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
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition ${
                  mode === 'signup'
                    ? 'bg-[#FFFDFD] text-[#191923] shadow-sm'
                    : 'text-[#777783] hover:text-[#191923]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'signup' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191923]">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ananya Verma"
                        className="h-11 w-full rounded-xl border border-[#191923]/15 pl-9 pr-3 text-sm focus:border-[#C91F3D] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191923]">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ananya_v"
                      className="h-11 w-full rounded-xl border border-[#191923]/15 px-3 text-sm focus:border-[#C91F3D] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#191923]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#191923]/15 pl-9 pr-3 text-sm focus:border-[#C91F3D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#191923]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777783]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 w-full rounded-xl border border-[#191923]/15 pl-9 pr-3 text-sm focus:border-[#C91F3D] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" size="lg" isLoading={submitting}>
                {mode === 'login' ? 'Sign In to Paths Crossed' : 'Create My Timeline'}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[#777783]">
              <div className="h-px flex-1 bg-[#191923]/10" />
              <span>or</span>
              <div className="h-px flex-1 bg-[#191923]/10" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogle}
            >
              Continue with Google
            </Button>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
