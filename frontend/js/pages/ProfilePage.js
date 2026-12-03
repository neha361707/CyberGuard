/**
 * CyberGuard User Profile & Account Settings Component
 */
function ProfilePage({ user, onUserUpdated, onLogout, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [profileData, setProfileData] = React.useState(null);
  
  // Name update form
  const [name, setName] = React.useState(user?.name || '');
  const [savingName, setSavingName] = React.useState(false);

  // Password change form
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmNewPassword, setConfirmNewPassword] = React.useState('');
  const [updatingPassword, setUpdatingPassword] = React.useState(false);

  const fetchProfile = React.useCallback(async () => {
    try {
      const data = await window.apiClient.getProfile();
      setProfileData(data);
      setName(data.user.name);
    } catch (err) {
      addToast(err.message || 'Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!name || name.trim().length < 2) {
      addToast('Name must be at least 2 characters long.', 'error');
      return;
    }

    setSavingName(true);
    try {
      const res = await window.apiClient.updateProfile(name.trim());
      addToast('Profile name updated successfully!', 'success');
      onUserUpdated(res.user);
    } catch (err) {
      addToast(err.message || 'Failed to update name', 'error');
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      addToast('Please fill in all password fields.', 'error');
      return;
    }

    if (newPassword.length < 8) {
      addToast('New password must be at least 8 characters long.', 'error');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      await window.apiClient.updatePassword(currentPassword, newPassword, confirmNewPassword);
      addToast('Password updated securely!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      addToast(err.message || 'Failed to update password', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Profile Information...</p>
      </div>
    );
  }

  const stats = profileData?.stats || {};
  const userData = profileData?.user || user || {};

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem', maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          User Profile & Security Settings
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Manage your account credentials and view your cumulative cybersecurity posture records.
        </p>
      </div>

      {/* Account Overview Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            fontWeight: 800,
            color: '#fff',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.3)'
          }}>
            {userData.name ? userData.name[0].toUpperCase() : 'U'}
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.4rem', color: '#f8fafc', marginBottom: '0.2rem' }}>
              {userData.name}
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.2rem' }}>
              {userData.email}
            </p>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Member since: {userData.created_at ? new Date(userData.created_at).toLocaleDateString() : 'Active Member'}
            </span>
          </div>

          <div>
            <span className="badge badge-good" style={{ fontSize: '0.85rem' }}>
              Status: {stats.status_level || 'Active'}
            </span>
          </div>
        </div>
      </div>

      {/* Aggregate Stats Metrics Grid */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="card card-highlight-cyan" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Cyber Hygiene Score</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--cyber-cyan)' }}>
            {stats.current_cyber_score !== null ? `${Math.round(stats.current_cyber_score)}/100` : '--'}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{stats.assessments_completed} assessments taken</span>
        </div>

        <div className="card card-highlight-emerald" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Security Checklist</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>
            {stats.checklist_completed} / {stats.checklist_total}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{stats.checklist_percentage}% completed</span>
        </div>

        <div className="card card-highlight-rose" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Phishing Quiz Record</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#f43f5e' }}>
            {stats.best_quiz_score} / 10
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{stats.quizzes_completed} quizzes taken</span>
        </div>
      </div>

      {/* Profile Name & Password Update Row */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Name Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Personal Information</h3>

          <form onSubmit={handleUpdateName}>
            <div className="form-group">
              <label className="form-label" htmlFor="profileName">Display Name</label>
              <input
                id="profileName"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Fixed)</label>
              <input
                type="text"
                className="form-input"
                value={userData.email}
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingName}
            >
              {savingName ? 'Saving...' : 'Save Name'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Update Password</h3>

          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label" htmlFor="currentPwd">Current Password</label>
              <input
                id="currentPwd"
                type="password"
                className="form-input"
                placeholder="••••••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="newPwd">New Password</label>
              <input
                id="newPwd"
                type="password"
                className="form-input"
                placeholder="Min. 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmNewPwd">Confirm New Password</label>
              <input
                id="confirmNewPwd"
                type="password"
                className="form-input"
                placeholder="Re-type new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              disabled={updatingPassword}
            >
              {updatingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Logout & Session */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h4 style={{ color: '#f8fafc', marginBottom: '0.2rem' }}>Session Management</h4>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>
            Sign out of CyberGuard on this browser.
          </p>
        </div>

        <button className="btn btn-danger" onClick={onLogout}>
          Sign Out of CyberGuard
        </button>
      </div>
    </div>
  );
}

window.ProfilePage = ProfilePage;
