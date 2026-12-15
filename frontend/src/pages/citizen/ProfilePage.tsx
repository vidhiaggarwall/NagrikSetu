import { useState, type FormEvent } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { Badge, Button, Card, Input } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { authService } from '../../services/authService';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      await authService.updateProfile({ full_name: fullName, phone: phone.trim() || null });
      await refreshUser();
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err instanceof ApiError ? err.detail : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPassErr(null);
    setPassMsg(null);
    if (newPassword !== confirmPassword) {
      setPassErr('New passwords do not match.');
      return;
    }
    setSavingPass(true);
    try {
      const res = await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setPassMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassErr(err instanceof ApiError ? err.detail : 'Failed to change password.');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card variant="elevated" padding="lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Account Details</h2>
          <Badge tone="amethyst" className="uppercase">{user?.role}</Badge>
        </div>

        {profileErr && (
          <div className="mb-4 rounded-xl bg-[var(--status-danger-bg)] px-4 py-2.5 text-sm text-[var(--status-danger-text)]">
            {profileErr}
          </div>
        )}
        {profileMsg && (
          <div className="mb-4 rounded-xl bg-[var(--status-success-bg)] px-4 py-2.5 text-sm text-[var(--status-success-text)]">
            {profileMsg}
          </div>
        )}

        <form onSubmit={handleProfileSave} className="space-y-4">
          <Input label="Email Address" value={user?.email || ''} disabled />
          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
          />
          <Button type="submit" isLoading={savingProfile} leftIcon={<Save className="h-4 w-4" />}>
            Save Changes
          </Button>
        </form>
      </Card>

      <Card variant="default" padding="lg">
        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">Change Password</h2>

        {passErr && (
          <div className="mb-4 rounded-xl bg-[var(--status-danger-bg)] px-4 py-2.5 text-sm text-[var(--status-danger-text)]">
            {passErr}
          </div>
        )}
        {passMsg && (
          <div className="mb-4 rounded-xl bg-[var(--status-success-bg)] px-4 py-2.5 text-sm text-[var(--status-success-text)]">
            {passMsg}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="New Password"
            type="password"
            required
            hint="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button type="submit" variant="secondary" isLoading={savingPass} leftIcon={<KeyRound className="h-4 w-4" />}>
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
}
