import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import AuthGate from './components/AuthGate';
import Navbar from './components/Navbar';
import TasksTab from './components/TasksTab';
import MyTasksTab from './components/MyTasksTab';
import AutoGraderTab from './components/AutoGraderTab';
import ProgressTab from './components/ProgressTab';
import GuideModal from './components/GuideModal';
import {
  getActiveSessionProfile,
  signOutUser,
  fetchAllTasks,
  saveNewTask,
  fetchUserTasks,
  startUserTask,
  fetchUserSubmissions,
  recordGradedSubmission,
  fetchLeaderboard,
  subscribeToRealtimeUpdates,
} from './lib/dataService';
import {
  TEMPLATES,
  generateTaskByTemplate,
  generateTaskByTier,
} from './lib/taskGenerator';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks');

  const [tasks, setTasks] = useState([]);
  const [userTasks, setUserTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [selectedGraderTaskId, setSelectedGraderTaskId] = useState('');
  const [guideTask, setGuideTask] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const loadWorkspaceData = useCallback(async (activeProfile) => {
    if (!activeProfile) return;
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
  }, [showToast]);

  // Initial session check
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const p = await getActiveSessionProfile();
        if (mounted && p) {
          setProfile(p);
          await loadWorkspaceData(p);
        }
      } finally {
        if (mounted) setBooting(false);
      }
    })();

    if (!isSupabaseConfigured) return () => { mounted = false; };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') {
        setProfile(null);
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
  }, [loadWorkspaceData]);

  // Realtime leaderboard & shared task updates when Supabase is configured
  useEffect(() => {
    if (!profile) return;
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
    setProfile(newProfile);
    await loadWorkspaceData(newProfile);
  }

  async function handleSignOut() {
    await signOutUser();
    setProfile(null);
    setTasks([]);
    setUserTasks([]);
    setSubmissions([]);
    setLeaderboard([]);
    setActiveTab('tasks');
  }

  async function handleStartTask(task) {
    if (!profile) return;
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

  async function handleGenerateNewTask(templateChoice) {
    if (!profile) return;
    setGenerating(true);
    try {
      const templateId =
        templateChoice === 'random'
          ? TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)].id
          : templateChoice;
      const freshTask = generateTaskByTemplate(templateId);
      const saved = await saveNewTask(freshTask, profile.id);
      setTasks((prev) => [saved, ...prev]);
      showToast(`Generated "${saved.title}"!`);
    } catch (err) {
      showToast(err?.message || 'Failed to generate task.', 'error');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSubmissionGraded(task, gradeResult) {
    if (!profile) return { generatedNextTask: null };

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
    setActiveTab('my-tasks');
  }

  function handleOpenGraderForTask(taskId) {
    setSelectedGraderTaskId(taskId);
    setActiveTab('auto-grader');
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Loading SheetTrack...
      </div>
    );
  }

  if (!profile) {
    return <AuthGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeTaskCount={activeTaskCount}
        profile={profile}
        onSignOut={handleSignOut}
      />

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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'tasks' && (
          <TasksTab
            tasks={tasks}
            userTaskMap={userTaskMap}
            onStartTask={handleStartTask}
            onGenerateNewTask={handleGenerateNewTask}
            onOpenMyTasks={() => setActiveTab('my-tasks')}
            onViewGuide={setGuideTask}
            generating={generating}
          />
        )}

        {activeTab === 'my-tasks' && (
          <MyTasksTab
            tasks={tasks}
            userTasks={userTasks}
            onGradeTask={handleOpenGraderForTask}
            onBrowseTasks={() => setActiveTab('tasks')}
            onViewGuide={setGuideTask}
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
            onChooseAnother={() => setActiveTab('tasks')}
            onViewGuide={setGuideTask}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressTab
            profile={profile}
            leaderboard={leaderboard}
            submissions={submissions}
            onRefresh={() => loadWorkspaceData(profile)}
            refreshing={refreshing}
          />
        )}
      </main>

      <GuideModal task={guideTask} onClose={() => setGuideTask(null)} />

      <footer className="border-t border-slate-900 py-5 text-center text-xs text-slate-500">
        SheetTrack — Multi-user Excel practice &amp; automated .xlsx grading
      </footer>
    </div>
  );
}
