import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Camera, KeyRound, Save, UserRound } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';
import Message from '../components/Message';

export default function Profile() {
  const { updateSession } = useAuth();
  const location = useLocation();
  const fileInput = useRef(null);
  const [profile, setProfile] = useState({
    name: '',
    username: '',
    email: '',
    profile_image: null,
    created_at: '',
    updated_at: ''
  });
  const [profileForm, setProfileForm] = useState({ name: '', username: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [photoMessage, setPhotoMessage] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => applyProfile(data.user))
      .catch((err) => setProfileError(err.response?.data?.message || 'Unable to load profile'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (location.hash === '#change-password') {
      window.setTimeout(() => document.getElementById('change-password')?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [location.hash]);

  function applyProfile(user) {
    setProfile(user);
    setProfileForm({ name: user.name || '', username: user.username || '', email: user.email || '' });
  }

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const serverBase = apiBase.replace(/\/api\/?$/, '');
  const photoUrl = photoPreview || (profile.profile_image ? `${serverBase}${profile.profile_image}` : '');

  async function saveProfile(event) {
    event.preventDefault();
    setProfileMessage('');
    setProfileError('');
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      applyProfile(data.user);
      updateSession(data.user, data.token);
      setProfileMessage(data.message);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Unable to update profile');
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordMessage('');
    setPasswordError('');
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordError('New passwords do not match');
      return;
    }
    try {
      const { data } = await api.put('/auth/password', passwordForm);
      setPasswordMessage(data.message);
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Unable to change password');
    }
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0];
    setPhotoMessage('');
    setPhotoError('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Only JPG, JPEG, PNG, and WebP images are allowed');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Profile photo must be 2 MB or smaller');
      event.target.value = '';
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function uploadPhoto() {
    if (!photoFile) {
      setPhotoError('Choose a profile photo first');
      return;
    }
    setPhotoMessage('');
    setPhotoError('');
    const formData = new FormData();
    formData.append('photo', photoFile);
    try {
      const { data } = await api.post('/auth/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      applyProfile(data.user);
      updateSession(data.user, data.token);
      setPhotoFile(null);
      setPhotoPreview('');
      setPhotoMessage(data.message);
      if (fileInput.current) fileInput.current.value = '';
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Unable to upload profile photo');
    }
  }

  function formatDate(value) {
    return value ? new Date(value).toLocaleString() : '-';
  }

  if (loading) return <div className="loading profile-loading">Loading profile...</div>;

  return (
    <div className="profile-page">
      <div className="profile-page-heading">
        <div>
          <span className="profile-kicker">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
        </div>
      </div>

      <div className="profile-layout">
        <section className="profile-card">
          <div className="profile-photo-wrap">
            {photoUrl ? (
              <img src={photoUrl} alt={`${profile.name} profile`} className="profile-photo" />
            ) : (
              <span className="profile-photo default-profile-photo">
                {profile.name?.charAt(0)?.toUpperCase() || 'A'}
              </span>
            )}
            <button className="photo-upload-button" type="button" onClick={() => fileInput.current?.click()} aria-label="Choose profile photo">
              <Camera size={17} />
            </button>
            <input ref={fileInput} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={selectPhoto} hidden />
          </div>
          <h2>{profile.name || 'Administrator'}</h2>
          <p className="profile-username">@{profile.username || 'administrator'}</p>
          <span className="profile-role">Administrator</span>
          <div className="profile-meta">
            <div><span>Email Address</span><strong>{profile.email || '-'}</strong></div>
            <div><span>Account Created</span><strong>{formatDate(profile.created_at)}</strong></div>
          </div>
          <Message text={photoMessage} />
          <Message type="error" text={photoError} />
          {photoFile && (
            <button className="button primary photo-save" type="button" onClick={uploadPhoto}>Save Photo</button>
          )}
        </section>

        <div className="profile-settings">
          <section className="panel profile-settings-panel">
            <div className="profile-section-title">
              <span><UserRound size={18} /></span>
              <div><h2>Edit Profile</h2><p>Update your personal account details.</p></div>
            </div>
            <Message text={profileMessage} />
            <Message type="error" text={profileError} />
            <form className="profile-form" onSubmit={saveProfile}>
              <label>Full Name<input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} minLength="2" maxLength="100" required /></label>
              <label>Username<input value={profileForm.username} onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })} pattern="[a-Za-z0-9._-]+" minLength="3" maxLength="100" required /></label>
              <label>Email Address<input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} maxLength="255" required /></label>
              <div className="profile-form-action"><button className="button primary" type="submit"><Save size={16} />Save Changes</button></div>
            </form>
          </section>

          <section className="panel profile-settings-panel" id="change-password">
            <div className="profile-section-title">
              <span><KeyRound size={18} /></span>
              <div><h2>Change Password</h2><p>Use a strong password to secure your account.</p></div>
            </div>
            <Message text={passwordMessage} />
            <Message type="error" text={passwordError} />
            <form className="password-form" onSubmit={changePassword}>
              <label>Current Password<input type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} minLength="6" autoComplete="current-password" required /></label>
              <label>New Password<input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} minLength="8" autoComplete="new-password" required /></label>
              <label>Confirm New Password<input type="password" value={passwordForm.confirm_password} onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })} minLength="8" autoComplete="new-password" required /></label>
              <div className="profile-form-action"><button className="button primary" type="submit"><KeyRound size={16} />Update Password</button></div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
