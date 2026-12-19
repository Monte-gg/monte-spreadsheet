import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  CheckCircle2,
  Trophy,
  Target,
  Pencil,
  Check,
  X,
  LogIn,
  ArrowRight,
  Calendar,
  Camera,
  Trash2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import UserAvatar from './UserAvatar';
import BackButton from './BackButton';

const TIER_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

/**
 * Client-side center-crop & resize to a lightweight 256x256 JPEG data URL.
 */
function resizeImageToAvatarDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfileTab({
  profile,
  isGuest,
  tasks,
  userTasks,
  submissions,
  leaderboard,
  onUpdateProfile,
  onDeleteAccount,
  onOpenAuth,
  onBrowseTasks,
  onBack,
  backLabel,
}) {
  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile?.display_name || '');
  const [draftBio, setDraftBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    setDraftName(profile?.display_name || '');
    setDraftBio(profile?.bio || '');
  }, [profile?.display_name, profile?.bio]);

  const taskById = Object.fromEntries(tasks.map((t) => [t.id, t]));
  const completedTasks = userTasks
    .filter((ut) => ut.status === 'done')
    .map((ut) => ({ ...ut, task: taskById[ut.task_id] }))
    .filter((item) => Boolean(item.task))
    .sort((a, b) => new Date(b.completed_at || 0) - new Date(a.completed_at || 0));

  const avgAccuracy =
    submissions.length > 0
      ? Math.round(
          submissions.reduce((sum, s) => sum + (Number(s.score) || 0), 0) /
            submissions.length
        )
      : 0;

  const rankIdx = leaderboard.findIndex((row) => row.id === profile?.id);
  const rankLabel =
    rankIdx >= 0 ? `#${rankIdx + 1} of ${leaderboard.length}` : 'Unranked';
  const doneCount = profile?.tasks_completed ?? completedTasks.length;

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!draftName.trim()) return;
    setSaving(true);
    try {
      await onUpdateProfile(
        { display_name: draftName.trim(), bio: draftBio.trim() },
        'Profile updated'
      );
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');

    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setPhotoError('Please choose a PNG, JPEG, or WebP image.');
      return;
    }

    setUploadingPhoto(true);
    try {
      const dataUrl = await resizeImageToAvatarDataUrl(file, 256);
      await onUpdateProfile({ avatar_url: dataUrl }, 'Profile photo updated');
    } catch (err) {
      setPhotoError(err?.message || 'Could not process this photo.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleRemovePhoto() {
    setPhotoError('');
    setUploadingPhoto(true);
    try {
      await onUpdateProfile({ avatar_url: null }, 'Profile photo removed');
    } finally {
      setUploadingPhoto(false);
    }
  }

  return (
    <div className="space-y-6">
      <BackButton onBack={onBack} label={backLabel} />

      {/* Guest Sync Callout */}
      {isGuest && (
        <div className="rounded-2xl bg-slate-900 border border-emerald-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Guest Profile (Saved Locally)
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                You can customize your name, Excel goal, and avatar right here. Sign in or create an account anytime to sync your profile and Done ✓ tasks across devices.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In / Create Account
          </button>
        </div>
      )}

      {/* Profile Identity & Photo Card */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar + Photo Controls */}
            <div className="flex items-center gap-4">
              <UserAvatar
                displayName={profile?.display_name || 'Guest'}
                avatarUrl={profile?.avatar_url}
                isGuest={isGuest}
                size="lg"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoSelected}
                className="hidden"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-white">
                  {profile?.display_name || 'Guest'}
                </h1>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3 text-emerald-400" />
                    Edit Profile
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-300 max-w-xl">
                {profile?.bio ? (
                  profile.bio
                ) : (
                  <span className="text-slate-500 italic">
                    Add a short Excel goal (e.g., &ldquo;Mastering VLOOKUP, SUMIFS &amp; Cash Flow Models&rdquo;)
                  </span>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  {profile?.email || (isGuest ? 'Guest Session' : 'Local Demo Account')}
                </span>
              </div>

              {/* Photo Upload / Remove Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-3.5 h-3.5 text-emerald-400" />
                  {uploadingPhoto
                    ? 'Updating...'
                    : profile?.avatar_url
                    ? 'Change Photo'
                    : 'Upload Photo'}
                </button>

                {profile?.avatar_url && (
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Photo
                  </button>
                )}
              </div>

              {photoError && (
                <p className="text-xs text-rose-300">{photoError}</p>
              )}
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold self-start md:self-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            Done: {doneCount} {doneCount === 1 ? 'Task' : 'Tasks'}
          </div>
        </div>

        {/* Inline Edit Profile Form */}
        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="pt-5 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Short Bio / Excel Goal <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                maxLength={120}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                placeholder="e.g. Mastering VLOOKUP, SUMPRODUCT & Pivot Tables"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={saving || !draftName.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftName(profile?.display_name || '');
                  setDraftBio(profile?.bio || '');
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 3 Profile Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Tasks Done
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {doneCount} ✓
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Completed at 80%+ &amp; 0 errors
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Avg Auto-Grader Accuracy
            </span>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {avgAccuracy}%
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Across {submissions.length}{' '}
            {submissions.length === 1 ? 'graded file' : 'graded files'}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Friends Leaderboard Rank
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">{rankLabel}</p>
          <p className="text-xs text-slate-400 mt-1">
            Ranked by Tasks Done &amp; Pass Rate
          </p>
        </div>
      </div>

      {/* Completed Tasks History */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-base font-semibold text-white">
            Completed Tasks History
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Every Excel workbook you&apos;ve passed with 80%+ accuracy
          </p>
        </div>

        {completedTasks.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-400">
              No completed tasks yet. Start a workbook and upload it in Auto-Grader to earn your first Done ✓ tick!
            </p>
            <button
              type="button"
              onClick={onBrowseTasks}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              Browse Tasks
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {completedTasks.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        TIER_STYLES[item.task.tier] || TIER_STYLES.Beginner
                      }`}
                    >
                      {item.task.tier}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {item.task.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Completed {formatDate(item.completed_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-bold text-emerald-300">
                    {item.best_score}%
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Done ✓
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Danger Zone (Signed-In Users Only) */}
      {!isGuest && (
        <div className="rounded-2xl bg-rose-950/15 border border-rose-500/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Danger Zone
            </h2>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Permanently delete your Excel Tasks account, profile, saved Done ✓ progress, submission history, and community chat messages. This action cannot be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText('');
              setDeleteError('');
              setShowDeleteModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/50 text-rose-300 hover:bg-rose-500/15 font-semibold text-xs transition-colors cursor-pointer shrink-0 self-start sm:self-center"
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </button>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && !isGuest && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !deletingAccount && setShowDeleteModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm permanent account deletion"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-500/40 p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Delete Your Account?
                  </h3>
                  <p className="text-xs text-rose-300">
                    This action is permanent and cannot be reversed.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Deleting your account permanently removes your profile, all saved task progress and Auto-Grader history, and your Community Chat messages.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Type <span className="font-mono font-bold text-rose-300">DELETE</span> to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-rose-500"
              />
            </div>

            {deleteError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {deleteError}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={deleteConfirmText !== 'DELETE' || deletingAccount}
                onClick={async () => {
                  setDeleteError('');
                  setDeletingAccount(true);
                  try {
                    await onDeleteAccount();
                    setShowDeleteModal(false);
                  } catch (err) {
                    setDeleteError(
                      err?.message ||
                        'Could not delete account. Ensure supabase_migration.sql has been run.'
                    );
                  } finally {
                    setDeletingAccount(false);
                  }
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                {deletingAccount
                  ? 'Deleting Account...'
                  : 'Permanently Delete My Account'}
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteModal(false)}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
