import { useState } from 'react';
import { api } from '../../../utils/api';
import { toast } from '../../../components/Toast';
import { useAuth } from '../../../context/AuthContext';

export default function SettingsTab() {
  const { admin } = useAuth();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', ok: true });

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setMsg({ text: '', ok: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setMsg({ text: 'Please fill in all password fields.', ok: false });
      return;
    }
    if (form.newPassword.length < 6) {
      setMsg({ text: 'New password must be at least 6 characters long.', ok: false });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setMsg({ text: 'New password and confirm password do not match.', ok: false });
      return;
    }
    if (form.currentPassword === form.newPassword) {
      setMsg({ text: 'New password must be different from current password.', ok: false });
      return;
    }

    setSaving(true);
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast(res.message || 'Password updated successfully!');
      setMsg({ text: '✅ Password updated successfully! Use your new password next time you log in.', ok: true });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const errMsg = err.message || 'Failed to update password.';
      setMsg({ text: `❌ ${errMsg}`, ok: false });
      toast(errMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tab-panel active">
      <div className="toolbar">
        <div className="page-title">🔒 Change Password</div>
      </div>

      <div
        style={{
          maxWidth: 460,
          background: '#ffffff',
          borderRadius: 16,
          padding: 28,
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 18px rgba(0, 0, 0, 0.04)',
        }}
      >
        <p style={{ color: '#6b7280', fontSize: '.86rem', marginTop: 0, marginBottom: 20 }}>
          Logged in as <strong>{admin?.email || 'Admin'}</strong>. Update your admin panel password below.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Current Password *</label>
            <input
              type={showPass ? 'text' : 'password'}
              value={form.currentPassword}
              onChange={set('currentPassword')}
              placeholder="Enter current password"
              autoComplete="current-password"
            />
          </div>

          <div className="form-group">
            <label>New Password * (min 6 characters)</label>
            <input
              type={showPass ? 'text' : 'password'}
              value={form.newPassword}
              onChange={set('newPassword')}
              placeholder="Enter new password"
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label>Confirm New Password *</label>
            <input
              type={showPass ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={set('confirmPassword')}
              placeholder="Re-enter new password"
              autoComplete="new-password"
            />
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '.82rem', color: '#4b5563', marginBottom: 16, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showPass}
              onChange={(e) => setShowPass(e.target.checked)}
            />
            Show passwords
          </label>

          {msg.text && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: '.83rem',
                marginBottom: 16,
                background: msg.ok ? '#f0fdf4' : '#fef2f2',
                color: msg.ok ? '#15803d' : '#b91c1c',
                border: `1px solid ${msg.ok ? '#bbf7d0' : '#fecaca'}`,
              }}
            >
              {msg.text}
            </div>
          )}

          <button
            type="submit"
            className="add-btn"
            disabled={saving}
            style={{ width: '100%', padding: '11px 16px', fontSize: '.92rem' }}
          >
            {saving ? 'Updating…' : '💾 Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

