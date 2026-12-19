import { supabase, isSupabaseConfigured } from './supabaseClient';
import { generateInitialTaskSet } from './taskGenerator';

const STORAGE_KEYS = {
  USER: 'sheettrack_demo_user_v1',
  PROFILES: 'sheettrack_demo_profiles_v1',
  TASKS: 'sheettrack_demo_tasks_v1',
  USER_TASKS: 'sheettrack_demo_user_tasks_v1',
  SUBMISSIONS: 'sheettrack_demo_submissions_v1',
  EXTRAS_PREFIX: 'exceltasks_profile_extras_',
};

function readProfileExtras(userId) {
  if (!userId) return {};
  return readLS(`${STORAGE_KEYS.EXTRAS_PREFIX}${userId}`, {});
}

function writeProfileExtras(userId, extras) {
  if (!userId) return;
  writeLS(`${STORAGE_KEYS.EXTRAS_PREFIX}${userId}`, extras);
}

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function seedDemoDataIfNeeded() {
  let tasks = readLS(STORAGE_KEYS.TASKS, null);
  if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
    tasks = generateInitialTaskSet().map((t) => ({
      ...t,
      created_at: new Date().toISOString(),
    }));
    writeLS(STORAGE_KEYS.TASKS, tasks);
  }

  let profiles = readLS(STORAGE_KEYS.PROFILES, null);
  if (!profiles || !Array.isArray(profiles) || profiles.length === 0) {
    profiles = [
      {
        id: 'demo-friend-1',
        display_name: 'Maya Chen',
        email: 'maya@example.com',
        tasks_completed: 6,
        total_submissions: 7,
        passed_submissions: 6,
      },
      {
        id: 'demo-friend-2',
        display_name: 'Jordan Patel',
        email: 'jordan@example.com',
        tasks_completed: 4,
        total_submissions: 5,
        passed_submissions: 4,
      },
      {
        id: 'demo-friend-3',
        display_name: 'Samira Okafor',
        email: 'samira@example.com',
        tasks_completed: 2,
        total_submissions: 3,
        passed_submissions: 2,
      },
    ];
    writeLS(STORAGE_KEYS.PROFILES, profiles);
  }
}

export function sortLeaderboard(profiles) {
  return [...profiles].sort((a, b) => {
    if ((b.tasks_completed || 0) !== (a.tasks_completed || 0)) {
      return (b.tasks_completed || 0) - (a.tasks_completed || 0);
    }
    const rateA = a.total_submissions
      ? (a.passed_submissions / a.total_submissions) * 100
      : 0;
    const rateB = b.total_submissions
      ? (b.passed_submissions / b.total_submissions) * 100
      : 0;
    if (rateB !== rateA) return rateB - rateA;
    return (a.display_name || '').localeCompare(b.display_name || '');
  });
}

// ============================================================================
// AUTHENTICATION
// ============================================================================
export async function getActiveSessionProfile() {
  if (!isSupabaseConfigured) {
    seedDemoDataIfNeeded();
    const user = readLS(STORAGE_KEYS.USER, null);
    if (!user) return null;
    const profiles = readLS(STORAGE_KEYS.PROFILES, []);
    return profiles.find((p) => p.id === user.id) || user;
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle();

  const meta = session.user.user_metadata || {};
  const localExtras = readProfileExtras(session.user.id);

  if (profile) {
    return {
      ...profile,
      bio: profile.bio ?? meta.bio ?? localExtras.bio ?? '',
      avatar_url:
        profile.avatar_url ?? meta.avatar_url ?? localExtras.avatar_url ?? null,
    };
  }

  // Fallback if trigger hasn't populated yet
  const fallbackName =
    meta.display_name || session.user.email?.split('@')[0] || 'Friend';
  const { data: inserted } = await supabase
    .from('profiles')
    .upsert({
      id: session.user.id,
      display_name: fallbackName,
      email: session.user.email,
    })
    .select()
    .single();

  const base = inserted || {
    id: session.user.id,
    display_name: fallbackName,
    email: session.user.email,
    tasks_completed: 0,
    total_submissions: 0,
    passed_submissions: 0,
  };
  return {
    ...base,
    bio: meta.bio ?? localExtras.bio ?? '',
    avatar_url: meta.avatar_url ?? localExtras.avatar_url ?? null,
  };
}

export async function signInWithEmail(email, password) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Use Local Demo Sign-In.');
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return getActiveSessionProfile();
}

export async function signUpWithEmail(email, password, displayName) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Use Local Demo Sign-In.');
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName.trim() },
    },
  });
  if (error) throw error;
  if (!data.session) {
    return { needsEmailConfirmation: true };
  }
  return { needsEmailConfirmation: false, profile: await getActiveSessionProfile() };
}

export async function signInDemoMode(displayName, email = '') {
  seedDemoDataIfNeeded();
  const cleanName = displayName.trim() || 'Player 1';
  const cleanEmail = email.trim() || `${cleanName.toLowerCase().replace(/\s+/g, '.')}@demo.local`;

  const profiles = readLS(STORAGE_KEYS.PROFILES, []);
  let existing = profiles.find(
    (p) => p.display_name.toLowerCase() === cleanName.toLowerCase()
  );

  if (!existing) {
    existing = {
      id: `demo-user-${Date.now()}`,
      display_name: cleanName,
      email: cleanEmail,
      tasks_completed: 0,
      total_submissions: 0,
      passed_submissions: 0,
    };
    profiles.push(existing);
    writeLS(STORAGE_KEYS.PROFILES, profiles);
  }

  writeLS(STORAGE_KEYS.USER, existing);
  return existing;
}

export async function signOutUser() {
  if (!isSupabaseConfigured) {
    localStorage.removeItem(STORAGE_KEYS.USER);
    return;
  }
  await supabase.auth.signOut();
}

// ============================================================================
// TASKS
// ============================================================================
export async function fetchAllTasks() {
  if (!isSupabaseConfigured) {
    seedDemoDataIfNeeded();
    return readLS(STORAGE_KEYS.TASKS, []);
  }

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  // If the shared Supabase DB is brand new and has zero tasks, seed an initial set
  if (!data || data.length === 0) {
    const initial = generateInitialTaskSet();
    const { data: inserted, error: insertErr } = await supabase
      .from('tasks')
      .insert(initial)
      .select();
    if (insertErr) throw insertErr;
    return inserted || initial;
  }

  return data;
}

export async function saveNewTask(task, userId) {
  const payload = {
    ...task,
    created_by: isSupabaseConfigured ? userId : userId,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    const tasks = readLS(STORAGE_KEYS.TASKS, []);
    const updated = [payload, ...tasks];
    writeLS(STORAGE_KEYS.TASKS, updated);
    return payload;
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      id: task.id,
      template_id: task.template_id,
      tier: task.tier,
      title: task.title,
      description: task.description,
      required_functions: task.required_functions,
      seed_data: task.seed_data,
      grading_spec: task.grading_spec,
      created_by: userId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================================
// USER TASKS ("My Tasks")
// ============================================================================
export async function fetchUserTasks(userId) {
  if (!isSupabaseConfigured) {
    const all = readLS(STORAGE_KEYS.USER_TASKS, []);
    return all.filter((ut) => ut.user_id === userId);
  }

  const { data, error } = await supabase
    .from('user_tasks')
    .select('*')
    .eq('user_id', userId)
    .order('started_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function startUserTask(userId, taskId) {
  if (!isSupabaseConfigured) {
    const all = readLS(STORAGE_KEYS.USER_TASKS, []);
    const existing = all.find((ut) => ut.user_id === userId && ut.task_id === taskId);
    if (existing) return existing;
    const entry = {
      id: `ut-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user_id: userId,
      task_id: taskId,
      status: 'in_progress',
      best_score: 0,
      started_at: new Date().toISOString(),
      completed_at: null,
    };
    writeLS(STORAGE_KEYS.USER_TASKS, [entry, ...all]);
    return entry;
  }

  const { data, error } = await supabase
    .from('user_tasks')
    .upsert(
      { user_id: userId, task_id: taskId },
      { onConflict: 'user_id,task_id', ignoreDuplicates: true }
    )
    .select()
    .maybeSingle();

  if (error) throw error;
  if (data) return data;

  const { data: existing } = await supabase
    .from('user_tasks')
    .select('*')
    .eq('user_id', userId)
    .eq('task_id', taskId)
    .single();
  return existing;
}

export async function cancelUserTask(userId, taskId) {
  if (!isSupabaseConfigured) {
    const all = readLS(STORAGE_KEYS.USER_TASKS, []);
    const filtered = all.filter(
      (ut) => !(ut.user_id === userId && ut.task_id === taskId)
    );
    writeLS(STORAGE_KEYS.USER_TASKS, filtered);
    return;
  }

  const { error } = await supabase
    .from('user_tasks')
    .delete()
    .eq('user_id', userId)
    .eq('task_id', taskId);

  if (error) throw error;
}

export async function updateUserProfile(
  userId,
  { display_name, bio, avatar_url }
) {
  const prevExtras = readProfileExtras(userId);
  const nextDisplayName =
    display_name !== undefined ? display_name.trim() : undefined;
  if (nextDisplayName !== undefined && !nextDisplayName) {
    throw new Error('Display name cannot be empty.');
  }

  const nextExtras = {
    bio: bio !== undefined ? bio.trim() : prevExtras.bio ?? '',
    avatar_url:
      avatar_url !== undefined ? avatar_url : prevExtras.avatar_url ?? null,
  };
  writeProfileExtras(userId, nextExtras);

  if (!isSupabaseConfigured) {
    const profiles = readLS(STORAGE_KEYS.PROFILES, []);
    let updatedProfile = null;
    const nextProfiles = profiles.map((p) => {
      if (p.id === userId) {
        updatedProfile = {
          ...p,
          display_name: nextDisplayName ?? p.display_name,
          bio: nextExtras.bio,
          avatar_url: nextExtras.avatar_url,
        };
        return updatedProfile;
      }
      return p;
    });
    writeLS(STORAGE_KEYS.PROFILES, nextProfiles);
    if (updatedProfile) writeLS(STORAGE_KEYS.USER, updatedProfile);
    return updatedProfile;
  }

  // Persist display_name in Postgres profiles table
  let updatedRow = null;
  if (nextDisplayName !== undefined) {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        display_name: nextDisplayName,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    updatedRow = data;
  } else {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    updatedRow = data;
  }

  // Persist display_name, bio, and avatar_url in Supabase Auth user metadata
  try {
    await supabase.auth.updateUser({
      data: {
        ...(nextDisplayName ? { display_name: nextDisplayName } : {}),
        bio: nextExtras.bio,
        avatar_url: nextExtras.avatar_url,
      },
    });
  } catch {
    // Local fallback already saved cleanly
  }

  return {
    ...(updatedRow || { id: userId }),
    display_name: nextDisplayName ?? updatedRow?.display_name ?? 'User',
    bio: nextExtras.bio,
    avatar_url: nextExtras.avatar_url,
  };
}

export async function updateUserDisplayName(userId, displayName) {
  return updateUserProfile(userId, { display_name: displayName });
}

// ============================================================================
// SUBMISSIONS & AUTO-TICK
// ============================================================================
export async function fetchUserSubmissions(userId) {
  if (!isSupabaseConfigured) {
    const all = readLS(STORAGE_KEYS.SUBMISSIONS, []);
    return all
      .filter((s) => s.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function recordGradedSubmission(userId, task, gradeResult) {
  const submissionPayload = {
    user_id: userId,
    task_id: task.id,
    task_title: task.title,
    file_name: gradeResult.fileName,
    score: gradeResult.score,
    formula_error_count: gradeResult.formulaErrors.length,
    passed: gradeResult.passed,
    diagnostics: gradeResult.diagnostics,
  };

  if (!isSupabaseConfigured) {
    const now = new Date().toISOString();
    const newSub = {
      ...submissionPayload,
      id: `sub-${Date.now()}`,
      created_at: now,
    };

    const subs = [newSub, ...readLS(STORAGE_KEYS.SUBMISSIONS, [])];
    writeLS(STORAGE_KEYS.SUBMISSIONS, subs);

    // Update user_tasks
    const userTasks = readLS(STORAGE_KEYS.USER_TASKS, []);
    const idx = userTasks.findIndex(
      (ut) => ut.user_id === userId && ut.task_id === task.id
    );
    if (idx === -1) {
      userTasks.unshift({
        id: `ut-${Date.now()}`,
        user_id: userId,
        task_id: task.id,
        status: gradeResult.passed ? 'done' : 'in_progress',
        best_score: gradeResult.score,
        started_at: now,
        completed_at: gradeResult.passed ? now : null,
      });
    } else {
      const prev = userTasks[idx];
      userTasks[idx] = {
        ...prev,
        best_score: Math.max(prev.best_score || 0, gradeResult.score),
        status:
          prev.status === 'done' || gradeResult.passed ? 'done' : 'in_progress',
        completed_at: prev.completed_at || (gradeResult.passed ? now : null),
      };
    }
    writeLS(STORAGE_KEYS.USER_TASKS, userTasks);

    // Recalculate profile counters cleanly
    const userSubs = subs.filter((s) => s.user_id === userId);
    const doneCount = userTasks.filter(
      (ut) => ut.user_id === userId && ut.status === 'done'
    ).length;
    const passedCount = userSubs.filter((s) => s.passed).length;

    const profiles = readLS(STORAGE_KEYS.PROFILES, []);
    const pIdx = profiles.findIndex((p) => p.id === userId);
    if (pIdx !== -1) {
      profiles[pIdx] = {
        ...profiles[pIdx],
        tasks_completed: doneCount,
        total_submissions: userSubs.length,
        passed_submissions: passedCount,
      };
      writeLS(STORAGE_KEYS.PROFILES, profiles);
      writeLS(STORAGE_KEYS.USER, profiles[pIdx]);
    }

    return newSub;
  }

  // In Supabase mode, the DB trigger `on_submission_created` automatically
  // updates `user_tasks` and `profiles` counters atomically.
  const { data, error } = await supabase
    .from('submissions')
    .insert(submissionPayload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================================
// LEADERBOARD & REALTIME
// ============================================================================
export async function fetchLeaderboard() {
  if (!isSupabaseConfigured) {
    seedDemoDataIfNeeded();
    return sortLeaderboard(readLS(STORAGE_KEYS.PROFILES, []));
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, email, tasks_completed, total_submissions, passed_submissions');

  if (error) throw error;
  const enriched = (data || []).map((row) => {
    const extras = readProfileExtras(row.id);
    return {
      ...row,
      avatar_url: row.avatar_url ?? extras.avatar_url ?? null,
    };
  });
  return sortLeaderboard(enriched);
}

export function subscribeToRealtimeUpdates(onProfilesChange, onTasksChange) {
  if (!isSupabaseConfigured) return () => {};

  const channel = supabase
    .channel('sheettrack-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'profiles' },
      () => onProfilesChange?.()
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'tasks' },
      () => onTasksChange?.()
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
