import React, { useState } from 'react';
import { Check, Copy, Lock, Shield, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PrivacyLevel } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';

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
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Badge variant={isDemoMode ? 'forest' : 'sage'}>
            {isDemoMode ? 'Demo Profile' : 'Account Settings'}
          </Badge>
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#263D32]">
          Profile &amp; Location Privacy
        </h1>
        <p className="mt-1 text-sm text-[#6E6A60]">
          Control who can discover crossings with your timeline and manage your unique
          connection link.
        </p>
      </div>

      {/* Invite & Connection Link Card */}
      <Card className="border-[#D9CBB7] bg-[#DCE4D8]/45 p-6">
        <h2 className="font-serif text-lg font-semibold text-[#263D32]">
          Your Red Thread Invite Code
        </h2>
        <p className="mt-1 text-xs text-[#6E6A60]">
          Share your invite code or direct connection link with someone special.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center justify-between rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] px-4 py-2.5">
            <span className="font-mono text-sm font-semibold text-[#263D32]">
              {user.invite_code}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(user.invite_code, 'Invite code')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#30302D] hover:text-[#263D32]"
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#263D32]">
            Identity
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#30302D]">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] px-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#30302D]">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] px-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#30302D]">
              Short Story / Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A brief note about your journey..."
              className="w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] p-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
            />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#263D32]">
              Location Privacy Control
            </h2>
            <p className="mt-1 text-xs text-[#6E6A60]">
              Location history is sensitive. Your places are never public unless you
              explicitly choose so.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {PRIVACY_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = privacy === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPrivacy(opt.value)}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-[#263D32] bg-[#DCE4D8]/55'
                      : 'border-[#D9CBB7] bg-[#F5F0E6] hover:border-[#263D32]/40'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-[#263D32] text-[#F5F0E6]'
                        : 'bg-[#EDE4D5] text-[#6E6A60]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#263D32]">{opt.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6E6A60]">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={saving}>
            Save Profile &amp; Privacy
          </Button>
        </div>
      </form>
    </div>
  );
};
