import React, { useState } from 'react';
import { Check, Copy, Lock, Shield, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PrivacyLevel } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import {
  ScrollReveal,
  SplitHeading,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion';
import { STAGGER } from '@/lib/motion';

const PRIVACY_OPTIONS: Array<{
  value: PrivacyLevel;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: 'private',
    title: 'Private',
    description:
      'Your life locations are never visible to other users. Only you can compare them in manual/guest connections.',
    icon: Lock,
  },
  {
    value: 'connections_only',
    title: 'Shared only during a connection',
    description:
      'Recommended. Another user can discover crossings with you only when you connect via username or invite code.',
    icon: Users,
  },
  {
    value: 'public',
    title: 'Public profile locations',
    description:
      'Discoverable by registered users searching by username to compare timelines.',
    icon: Shield,
  },
];

export const ProfilePage: React.FC = () => {
  const { user, isDemoMode, updateProfile } = useAuth();
  const { toast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [privacy, setPrivacy] = useState<PrivacyLevel>(
    user?.privacy_level || 'connections_only'
  );
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const shareLink = `${window.location.origin}/connect?invite=${encodeURIComponent(
    user.invite_code
  )}`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
    toast({
      title: `${label} copied`,
      variant: 'success',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile({
      full_name: fullName.trim() || user.full_name,
      username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_') || user.username,
      bio: bio.trim(),
      privacy_level: privacy,
    });
    setSaving(false);

    if (res.error) {
      toast({ title: 'Update failed', description: res.error, variant: 'error' });
    } else {
      toast({
        title: 'Profile & privacy updated',
        description: 'Your settings have been saved.',
        variant: 'success',
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <ScrollReveal variant="fadeIn">
          <div className="flex items-center gap-2">
            <Badge variant={isDemoMode ? 'cherry' : 'lavender'}>
              {isDemoMode ? 'Demo Profile' : 'Account Settings'}
            </Badge>
          </div>
        </ScrollReveal>
        <SplitHeading
          as="h1"
          text="Profile & Location Privacy"
          immediate
          className="mt-2 text-4xl font-semibold text-[#21172F]"
        />
        <ScrollReveal variant="fadeUp" delay={0.1}>
          <p className="mt-1.5 text-sm text-[#30213F]/75">
            Control who can discover crossings with your timeline and manage your unique
            connection link.
          </p>
        </ScrollReveal>
      </div>

      {/* Invite & Connection Link Card */}
      <ScrollReveal variant="fadeUp" delay={0.08}>
        <Card className="border-[#C7B5D9] bg-gradient-to-r from-[#F3EAF7] via-[#E8DDF2]/75 to-[#E8BFCB]/30 p-6">
          <h2 className="font-serif text-xl font-semibold text-[#21172F]">
            Your Red Thread Invite Code
          </h2>
          <p className="mt-1 text-xs text-[#30213F]/70">
            Share your invite code or direct connection link with someone special.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center justify-between rounded-full border border-[#C7B5D9] bg-[#FFF9FC] px-5 py-2.5">
              <span className="font-mono text-sm font-semibold text-[#A8324A]">
                {user.invite_code}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(user.invite_code, 'Invite code')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#30213F] hover:text-[#A8324A]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                Copy Code
              </button>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleCopy(shareLink, 'Connection link')}
            >
              <Copy className="h-4 w-4" />
              Copy Connection Link
            </Button>
          </div>
        </Card>
      </ScrollReveal>

      <form onSubmit={handleSubmit} className="space-y-6">
        <ScrollReveal variant="fadeUp" delay={0.14}>
          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#21172F]">
              Identity
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#21172F]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 px-4 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#21172F]">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 px-4 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#21172F]">
                Short Story / Bio
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A brief note about your journey..."
                className="w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 p-3.5 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
              />
            </div>
          </Card>
        </ScrollReveal>

        <ScrollReveal variant="fadeUp" delay={0.2}>
          <Card className="p-6 space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#21172F]">
                Location Privacy Control
              </h2>
              <p className="mt-1 text-xs text-[#30213F]/70">
                Location history is sensitive. Your places are never public unless you
                explicitly choose so.
              </p>
            </div>

            <StaggerGroup stagger={STAGGER.list} className="grid grid-cols-1 gap-3">
              {PRIVACY_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = privacy === opt.value;
                return (
                  <StaggerItem key={opt.value}>
                    <button
                      type="button"
                      onClick={() => setPrivacy(opt.value)}
                      className={`w-full flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-[#A8324A] bg-[#F3EAF7]'
                          : 'border-[#C7B5D9] bg-[#FFF9FC] hover:border-[#A8324A]/45'
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          active
                            ? 'bg-[#A8324A] text-[#FFF9FC]'
                            : 'bg-[#E8DDF2] text-[#30213F]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#21172F]">
                          {opt.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#30213F]/75">
                          {opt.description}
                        </p>
                      </div>
                    </button>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </Card>
        </ScrollReveal>

        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={saving}>
            Save Profile &amp; Privacy
          </Button>
        </div>
      </form>
    </div>
  );
};
