import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, Sparkles, LogIn } from 'lucide-react';
import AuthGate from './components/AuthGate';
import Navbar from './components/Navbar';
import BrandLogo from './components/BrandLogo';
import TasksTab from './components/TasksTab';
import MyTasksTab from './components/MyTasksTab';
import AutoGraderTab from './components/AutoGraderTab';
import ProgressTab from './components/ProgressTab';
import ProfileTab from './components/ProfileTab';
import CommunityChatTab from './components/CommunityChatTab';
import GuideModal from './components/GuideModal';
import {
  getActiveSessionProfile,
  signOutUser,
  fetchAllTasks,
  saveNewTask,
  fetchUserTasks,
  startUserTask,
  cancelUserTask,
  updateUserProfile,
  deleteOwnAccount,
  fetchUserSubmissions,
  recordGradedSubmission,
  fetchLeaderboard,
  sortLeaderboard,
  subscribeToRealtimeUpdates,
} from './lib/dataService';
import {
  TEMPLATES,
  generateTaskByTemplate,
  generateTaskByTier,
  generateInitialTaskSet,
} from './lib/taskGenerator';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';

const THEME_STORAGE_KEY = 'exceltasks_theme_v1';
const GUEST_PROFILE_KEY = 'exceltasks_guest_profile_v1';

const TAB_NAMES = {
  tasks: 'Tasks',
  'my-tasks': 'My Tasks',
  'auto-grader': 'Auto-Grader',
  progress: 'Leaderboard',
  chat: 'Community Chat',
  profile: 'Profile',
};

const GUEST_PREVIEW_FRIENDS = [
  {
    id: 'guest-sample-1',
    display_name: 'Wanjiku N.',
    tasks_completed: 8,
    total_submissions: 9,
    passed_submissions: 8,
  },
  {
    id: 'guest-sample-2',
    display_name: 'Kamau M.',
    tasks_completed: 5,
    total_submissions: 6,
    passed_submissions: 5,
  },
  {
    id: 'guest-sample-3',
    display_name: 'Achieng P.',
    tasks_completed: 3,
    total_submissions: 4,
    passed_submissions: 3,
  },
];

function createGuestProfile() {
  let saved = {};
  try {
    const raw = localStorage.getItem(GUEST_PROFILE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    id: 'guest-visitor',
    display_name: saved.display_name || 'Guest',
    bio: saved.bio || '',
    avatar_url: saved.avatar_url || null,
    isGuest: true,
    tasks_completed: 0,
    total_submissions: 0,
    passed_submissions: 0,
  };
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [theme, setTheme] = useState(getInitialTheme);
  const [profile, setProfile] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signin');

  // Navigation & in-app Back history stack
  const [activeTab, setActiveTab] = useState('tasks');
  const [navHistory, setNavHistory] = useState([]);
  const [requestedTierFilter, setRequestedTierFilter] = useState(null);

  const [tasks, setTasks] = useState([]);
  const [userTasks, setUserTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [selectedGraderTaskId, setSelectedGraderTaskId] = useState('');
  const [guideTask, setGuideTask] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  const isGuest = Boolean(!profile || profile.isGuest);

  // Sync theme attribute on <html> and persist to localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigateTo = useCallback(
    (nextTab) => {
      if (nextTab === activeTab) return;
      if (nextTab === 'tasks') {
        setNavHistory([]);
      } else {
        setNavHistory((prev) => [...prev.slice(-10), activeTab]);
      }
      setActiveTab(nextTab);
    },
    [activeTab]
  );

  const handleGoBack = useCallback(() => {
    setNavHistory((prev) => {
      if (prev.length === 0) {
        setActiveTab('tasks');
        return [];
      }
      const previousTab = prev[prev.length - 1];
      setActiveTab(previousTab);
      return prev.slice(0, -1);
    });
  }, []);

  const previousTabName =
    navHistory.length > 0
      ? TAB_NAMES[navHistory[navHistory.length - 1]] || 'Tasks'
      : 'Tasks';
  const backLabel = `Back to ${previousTabName}`;

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const initGuestDashboard = useCallback(() => {
    const guestProfile = createGuestProfile();
    const initialTasks = generateInitialTaskSet().map((t) => ({
      ...t,
      created_at: new Date().toISOString(),
    }));
    setProfile(guestProfile);
    setTasks(initialTasks);
    setUserTasks([]);
    setSubmissions([]);
    setLeaderboard(sortLeaderboard([guestProfile, ...GUEST_PREVIEW_FRIENDS]));
    setSelectedGraderTaskId(initialTasks[0]?.id || '');
  }, []);

  const loadWorkspaceData = useCallback(
    async (activeProfile) => {
      if (!activeProfile || activeProfile.isGuest) return;
      setRefreshing(true);
      try {
        const [allTasks, myTasks, mySubs, board, freshProfile] =
          await Promise.all([
            fetchAllTasks(),
            fetchUserTasks(activeProfile.id),
            fetchUserSubmissions(activeProfile.id),
            fetchLeaderboard(),
            getActiveSessionProfile(),
          ]);

        setTasks(allTasks);
        setUserTasks(myTasks);
        setSubmissions(mySubs);
        setLeaderboard(board);
        if (freshProfile) setProfile(freshProfile);

        setSelectedGraderTaskId((prev) => {
          if (prev && allTasks.some((t) => t.id === prev)) return prev;
          const firstActive = myTasks.find((ut) => ut.status !== 'done');
          return firstActive?.task_id || allTasks[0]?.id || '';
        });
      } catch (err) {
        showToast(err?.message || 'Failed to sync workspace data.', 'error');
      } finally {
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const p = await getActiveSessionProfile();
        if (mounted && p) {
          setProfile(p);
          await loadWorkspaceData(p);
        } else if (mounted) {
          initGuestDashboard();
        }
      } catch {
        if (mounted) initGuestDashboard();
      } finally {
        if (mounted) setBooting(false);
      }
    })();

    if (!isSupabaseConfigured)
      return () => {
        mounted = false;
      };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthModalMode('recovery');
        setShowAuthModal(true);
      } else if (event === 'SIGNED_OUT') {
        initGuestDashboard();
      } else if (event === 'SIGNED_IN') {
        const p = await getActiveSessionProfile();
        if (p) {
          setProfile(p);
          loadWorkspaceData(p);
        }
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [loadWorkspaceData, initGuestDashboard]);

  useEffect(() => {
    if (!profile || profile.isGuest) return;
    const unsubscribe = subscribeToRealtimeUpdates(
      async () => {
        const board = await fetchLeaderboard();
        setLeaderboard(board);
        const fresh = await getActiveSessionProfile();
        if (fresh) setProfile(fresh);
      },
      async () => {
        const allTasks = await fetchAllTasks();
        setTasks(allTasks);
      }
    );
    return unsubscribe;
  }, [profile]);

  const userTaskMap = useMemo(() => {
    const map = {};
    for (const ut of userTasks) {
      map[ut.task_id] = ut;
    }
    return map;
  }, [userTasks]);

  const activeTaskCount = useMemo(
    () => userTasks.filter((ut) => ut.status !== 'done').length,
    [userTasks]
  );

  async function handleAuthenticated(newProfile) {
    setShowAuthModal(false);
    setProfile(newProfile);
    await loadWorkspaceData(newProfile);
    showToast(`Welcome, ${newProfile.display_name}! Synced with live leaderboard.`);
  }

  async function handleSignOut() {
    await signOutUser();
    initGuestDashboard();
    setNavHistory([]);
    setActiveTab('tasks');
    showToast('Signed out — browsing in Guest Mode.');
  }

  async function handleDeleteAccount() {
    if (isGuest || !profile) return;
    await deleteOwnAccount(profile.id);
    initGuestDashboard();
    setNavHistory([]);
    setActiveTab('tasks');
    showToast('Your account has been permanently deleted.');
  }

  async function handleStartTask(task) {
    if (isGuest) {
      if (!userTasks.some((ut) => ut.task_id === task.id)) {
        const entry = {
          id: `guest-ut-${Date.now()}`,
          user_id: profile.id,
          task_id: task.id,
          status: 'in_progress',
          best_score: 0,
          started_at: new Date().toISOString(),
          completed_at: null,
        };
        setUserTasks((prev) => [entry, ...prev]);
      }
      setSelectedGraderTaskId(task.id);
      showToast(`Added "${task.title}" to My Tasks.`);
      return;
    }

    try {
      const entry = await startUserTask(profile.id, task.id);
      setUserTasks((prev) => {
        if (prev.some((ut) => ut.task_id === task.id)) return prev;
        return [entry, ...prev];
      });
      setSelectedGraderTaskId(task.id);
      showToast(`Added "${task.title}" to My Tasks.`);
    } catch (err) {
      showToast(err?.message || 'Could not start task.', 'error');
    }
  }

  async function handleCancelTask(task) {
    if (isGuest) {
      setUserTasks((prev) => prev.filter((ut) => ut.task_id !== task.id));
      showToast(`Cancelled "${task.title}". Completed count stays safe.`);
      return;
    }

    try {
      await cancelUserTask(profile.id, task.id);
      setUserTasks((prev) => prev.filter((ut) => ut.task_id !== task.id));
      showToast(`Cancelled "${task.title}". Completed count stays safe.`);
    } catch (err) {
      showToast(err?.message || 'Could not cancel task.', 'error');
    }
  }

  async function handleUpdateProfile(updates, toastMsg = 'Profile updated') {
    if (!profile) return;

    if (isGuest) {
      const updatedGuest = {
        ...profile,
        display_name:
          updates.display_name !== undefined
            ? updates.display_name
            : profile.display_name,
        bio: updates.bio !== undefined ? updates.bio : profile.bio,
        avatar_url:
          updates.avatar_url !== undefined
            ? updates.avatar_url
            : profile.avatar_url,
      };
      try {
        localStorage.setItem(
          GUEST_PROFILE_KEY,
          JSON.stringify({
            display_name: updatedGuest.display_name,
            bio: updatedGuest.bio,
            avatar_url: updatedGuest.avatar_url,
          })
        );
      } catch {
        // ignore
      }
      setProfile(updatedGuest);
      setLeaderboard(sortLeaderboard([updatedGuest, ...GUEST_PREVIEW_FRIENDS]));
      showToast(toastMsg);
      return;
    }

    try {
      const updated = await updateUserProfile(profile.id, updates);
      if (updated) {
        setProfile((prev) => ({ ...prev, ...updated }));
        const board = await fetchLeaderboard();
        setLeaderboard(board);
      }
      showToast(toastMsg);
    } catch (err) {
      showToast(err?.message || 'Could not update profile.', 'error');
    }
  }

  async function handleGenerateNewTask(templateChoice) {
    setGenerating(true);
    try {
      const templateId =
        templateChoice === 'random'
          ? TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)].id
          : templateChoice;
      const freshTask = generateTaskByTemplate(templateId);

      if (isGuest) {
        const guestTask = { ...freshTask, created_at: new Date().toISOString() };
        setTasks((prev) => [guestTask, ...prev]);
        showToast(`Generated "${guestTask.title}"!`);
        return guestTask;
      }

      const saved = await saveNewTask(freshTask, profile.id);
      setTasks((prev) => [saved, ...prev]);
      showToast(`Generated "${saved.title}"!`);
      return saved;
    } catch (err) {
      showToast(err?.message || 'Failed to generate task.', 'error');
      return null;
    } finally {
      setGenerating(false);
    }
  }

  async function handleSubmissionGraded(task, gradeResult) {
    if (isGuest) {
      const now = new Date().toISOString();
      const newSub = {
        id: `guest-sub-${Date.now()}`,
        user_id: profile.id,
        task_id: task.id,
        task_title: task.title,
        file_name: gradeResult.fileName,
        score: gradeResult.score,
        formula_error_count: gradeResult.formulaErrors.length,
        passed: gradeResult.passed,
        diagnostics: gradeResult.diagnostics,
        created_at: now,
      };

      const nextSubs = [newSub, ...submissions];
      setSubmissions(nextSubs);

      const existingIdx = userTasks.findIndex((ut) => ut.task_id === task.id);
      let nextUserTasks;
      if (existingIdx === -1) {
        nextUserTasks = [
          {
            id: `guest-ut-${Date.now()}`,
            user_id: profile.id,
            task_id: task.id,
            status: gradeResult.passed ? 'done' : 'in_progress',
            best_score: gradeResult.score,
            started_at: now,
            completed_at: gradeResult.passed ? now : null,
          },
          ...userTasks,
        ];
      } else {
        nextUserTasks = userTasks.map((ut, idx) =>
          idx === existingIdx
            ? {
                ...ut,
                best_score: Math.max(ut.best_score || 0, gradeResult.score),
                status:
                  ut.status === 'done' || gradeResult.passed
                    ? 'done'
                    : 'in_progress',
                completed_at: ut.completed_at || (gradeResult.passed ? now : null),
              }
            : ut
        );
      }
      setUserTasks(nextUserTasks);

      const doneCount = nextUserTasks.filter((ut) => ut.status === 'done').length;
      const passedCount = nextSubs.filter((s) => s.passed).length;
      const updatedGuest = {
        ...profile,
        tasks_completed: doneCount,
        total_submissions: nextSubs.length,
        passed_submissions: passedCount,
      };
      setProfile(updatedGuest);
      setLeaderboard(sortLeaderboard([updatedGuest, ...GUEST_PREVIEW_FRIENDS]));

      let generatedNextTask = null;
      if (gradeResult.passed) {
        generatedNextTask = {
          ...generateTaskByTier(task.tier),
          created_at: now,
        };
        setTasks((prev) => [generatedNextTask, ...prev]);
        showToast(
          `Passed (${gradeResult.score}%)! Sign in to save Done ✓ to the live leaderboard.`
        );
      } else {
        showToast(
          `Graded at ${gradeResult.score}%. Review the Fix rows and try again.`,
          'error'
        );
      }
      return { generatedNextTask };
    }

    await recordGradedSubmission(profile.id, task, gradeResult);

    let generatedNextTask = null;
    if (gradeResult.passed) {
      const nextTask = generateTaskByTier(task.tier);
      generatedNextTask = await saveNewTask(nextTask, profile.id);
      showToast(`Passed (${gradeResult.score}%)! Task marked Done ✓.`);
    } else {
      showToast(
        `Graded at ${gradeResult.score}%. Review the Fix rows and try again.`,
        'error'
      );
    }

    await loadWorkspaceData(profile);
    return { generatedNextTask };
  }

  async function handleStartNextTask(nextTask) {
    await handleStartTask(nextTask);
    navigateTo('my-tasks');
  }

  function handleOpenGraderForTask(taskId) {
    setSelectedGraderTaskId(taskId);
    navigateTo('auto-grader');
  }

  function handlePickEasierTask() {
    setRequestedTierFilter('Beginner');
    navigateTo('tasks');
  }

  async function handleGenerateAnotherFromCancel() {
    const created = await handleGenerateNewTask('random');
    if (created) {
      await handleStartTask(created);
    }
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Loading Excel Tasks...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={navigateTo}
        activeTaskCount={activeTaskCount}
        profile={profile}
        isGuest={isGuest}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenAuth={() => {
          setAuthModalMode('signin');
          setShowAuthModal(true);
        }}
        onSignOut={handleSignOut}
      />

      {/* Guest Dashboard Banner */}
      {isGuest && (
        <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900 border-b border-emerald-500/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="text-emerald-300">Excel Tasks Guest Mode:</strong>{' '}
                Explore all templates, download styled .xlsx workbooks &amp; 2-page PDF guides, and test the Auto-Grader. Sign in to save Done ✓ progress on the Friends Leaderboard.
              </span>
            </div>
            <button
              onClick={() => {
                setAuthModalMode('signin');
                setShowAuthModal(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In to Save Progress
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-slate-900 border-rose-500/40 text-rose-200'
                : 'bg-slate-900 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {activeTab === 'tasks' && (
          <TasksTab
            tasks={tasks}
            userTaskMap={userTaskMap}
            initialTierFilter={requestedTierFilter}
            onClearTierFilter={() => setRequestedTierFilter(null)}
            onStartTask={handleStartTask}
            onCancelTask={handleCancelTask}
            onGenerateNewTask={handleGenerateNewTask}
            onOpenMyTasks={() => navigateTo('my-tasks')}
            onViewGuide={setGuideTask}
            generating={generating}
          />
        )}

        {activeTab === 'my-tasks' && (
          <MyTasksTab
            tasks={tasks}
            userTasks={userTasks}
            onGradeTask={handleOpenGraderForTask}
            onCancelTask={handleCancelTask}
            onPickEasierTask={handlePickEasierTask}
            onGenerateAnotherTask={handleGenerateAnotherFromCancel}
            onBrowseTasks={() => navigateTo('tasks')}
            onViewGuide={setGuideTask}
            onBack={handleGoBack}
            backLabel={backLabel}
          />
        )}

        {activeTab === 'auto-grader' && (
          <AutoGraderTab
            tasks={tasks}
            userTaskMap={userTaskMap}
            selectedTaskId={selectedGraderTaskId}
            onSelectTaskId={setSelectedGraderTaskId}
            onSubmissionGraded={handleSubmissionGraded}
            onStartNextTask={handleStartNextTask}
            onChooseAnother={() => navigateTo('tasks')}
            onViewGuide={setGuideTask}
            onBack={handleGoBack}
            backLabel={backLabel}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressTab
            profile={profile}
            leaderboard={leaderboard}
            submissions={submissions}
            onRefresh={() =>
              isGuest
                ? showToast('Sign in to sync live scores from friends.')
                : loadWorkspaceData(profile)
            }
            refreshing={refreshing}
            onBack={handleGoBack}
            backLabel={backLabel}
          />
        )}

        {activeTab === 'chat' && (
          <CommunityChatTab
            profile={profile}
            isGuest={isGuest}
            onOpenAuth={() => {
              setAuthModalMode('signin');
              setShowAuthModal(true);
            }}
            onNotify={showToast}
            onBack={handleGoBack}
            backLabel={backLabel}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileTab
            profile={profile}
            isGuest={isGuest}
            tasks={tasks}
            userTasks={userTasks}
            submissions={submissions}
            leaderboard={leaderboard}
            onUpdateProfile={handleUpdateProfile}
            onDeleteAccount={handleDeleteAccount}
            onOpenAuth={() => {
              setAuthModalMode('signin');
              setShowAuthModal(true);
            }}
            onBrowseTasks={() => navigateTo('tasks')}
            onBack={handleGoBack}
            backLabel={backLabel}
          />
        )}
      </main>

      <GuideModal task={guideTask} onClose={() => setGuideTask(null)} />

      {showAuthModal && (
        <AuthGate
          initialMode={authModalMode}
          onAuthenticated={handleAuthenticated}
          onPasswordUpdated={() => {
            setShowAuthModal(false);
            setAuthModalMode('signin');
          }}
          onNotify={showToast}
          onClose={() => {
            setShowAuthModal(false);
            setAuthModalMode('signin');
          }}
        />
      )}

      <footer className="border-t border-slate-900 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <BrandLogo size="sm" />
          <span>Multi-user Excel practice &amp; automated .xlsx grading</span>
        </div>
      </footer>
    </div>
  );
}
