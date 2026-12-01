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
          <Badge variant="sage">
            {isSupabaseConfigured ? 'Supabase Auth Active' : 'Local Dev Fallback + Demo'}
          </Badge>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263D32]">
            Begin tracing your <span className="italic text-[#C66B58]">hidden thread</span>.
          </h1>
          <p className="text-sm leading-relaxed text-[#6E6A60]">
            Your life locations remain private by default. Choose whether your timeline is
            strictly private, shared only when you connect, or discoverable by username.
          </p>

          <Card className="border-[#D9CBB7] bg-[#DCE4D8]/45 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#263D32] text-[#F5F0E6]">
                <Compass className="h-5 w-5 text-[#B68B53]" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#263D32]">
                  Judge / Instant Demo Mode
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6E6A60]">
                  Want to test the interactive map, timeline, and crossing algorithm
                  without creating an account? Launch Demo Mode with sample profiles{' '}
                  <strong className="text-[#30302D]">Aarav &amp; Meera</strong>.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={handleDemo}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C66B58]" />
                  Launch Demo Mode
                </Button>
              </div>
            </div>
          </Card>

          <div className="flex items-center gap-2 text-xs text-[#6E6A60]">
            <ShieldCheck className="h-4 w-4 text-[#B68B53]" />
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
          <Card className="bg-[#EDE4D5]/75 p-6 sm:p-9">
            <div className="flex rounded-2xl border border-[#D9CBB7] bg-[#F5F0E6] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition ${
                  mode === 'login'
                    ? 'bg-[#263D32] text-[#F5F0E6] shadow-sm'
                    : 'text-[#6E6A60] hover:text-[#263D32]'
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
                    ? 'bg-[#263D32] text-[#F5F0E6] shadow-sm'
                    : 'text-[#6E6A60] hover:text-[#263D32]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'signup' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#30302D]">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A60]" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ananya Verma"
                        className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] pl-9 pr-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#30302D]">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ananya_v"
                      className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] px-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#30302D]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A60]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] pl-9 pr-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#30302D]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A60]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] pl-9 pr-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-[#C66B58]/40 bg-[#C66B58]/15 px-3.5 py-2.5 text-xs font-medium text-[#8C3D2E]">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" size="lg" isLoading={submitting}>
                {mode === 'login' ? 'Sign In to Paths Crossed' : 'Create My Timeline'}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[#6E6A60]">
              <div className="h-px flex-1 bg-[#D9CBB7]" />
              <span>or</span>
              <div className="h-px flex-1 bg-[#D9CBB7]" />
            </div>

            <Button
              type="button"
              variant="secondary"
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
