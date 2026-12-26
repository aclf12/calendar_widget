import { isCloudConfigured, supabase } from './supabaseClient.js';

function toMs(value) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function toIso(value) {
  if (!value) return new Date().toISOString();
  if (typeof value === 'number') return new Date(value).toISOString();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString();
}

function categoryToRemote(cat, userId) {
  return {
    user_id: userId,
    id: cat.id,
    name: cat.name,
    color: cat.color || '#6366f1',
    updated_at: toIso(cat.updatedAt),
    deleted_at: null,
  };
}

function categoryFromRemote(row) {
  return {
    id: row.id,
    name: row.name,
    color: row.color || '#6366f1',
    updatedAt: toIso(row.updated_at),
    deletedAt: row.deleted_at ? toIso(row.deleted_at) : null,
  };
}

function taskToRemote(task, userId) {
  return {
    user_id: userId,
    id: task.id,
    title: task.title,
    date: task.date ?? null,
    start_time: task.startTime ?? '',
    end_time: task.endTime ?? '',
    category_id: task.categoryId ?? null,
    completed_dates: Array.isArray(task.completedDates) ? task.completedDates : [],
    recurrence: task.recurrence ?? { type: 'once', daysOfWeek: [] },
    focus_alert: Boolean(task.focusAlert),
    focus_seconds: Number(task.focusSeconds ?? 0),
    updated_at: toIso(task.updatedAt),
    deleted_at: null,
  };
}

function taskFromRemote(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date ?? '',
    startTime: row.start_time ?? '',
    endTime: row.end_time ?? '',
    categoryId: row.category_id ?? null,
    completedDates: Array.isArray(row.completed_dates) ? row.completed_dates : [],
    recurrence: row.recurrence ?? { type: 'once', daysOfWeek: [] },
    focusAlert: Boolean(row.focus_alert),
    focusSeconds: Number(row.focus_seconds ?? 0),
    updatedAt: toIso(row.updated_at),
    deletedAt: row.deleted_at ? toIso(row.deleted_at) : null,
  };
}

function mergeCollections(localItems, remoteItems) {
  const localMap = new Map(localItems.map((item) => [item.id, item]));
  const remoteMap = new Map(remoteItems.map((item) => [item.id, item]));
  const allIds = new Set([...localMap.keys(), ...remoteMap.keys()]);

  const merged = [];
  const toPush = [];
  const toDelete = [];
  let localChanged = false;

  for (const id of allIds) {
    const local = localMap.get(id);
    const remote = remoteMap.get(id);

    if (local && !remote) {
      if (local.deletedAt) {
        localChanged = true;
      } else {
        merged.push(local);
        toPush.push(local);
      }
    } else if (!local && remote) {
      if (remote.deletedAt) {
        toDelete.push(remote.id);
      } else {
        merged.push(remote);
        localChanged = true;
      }
    } else if (local && remote) {
      const localMs = toMs(local.updatedAt);
      const remoteMs = toMs(remote.updatedAt);

      if (local.deletedAt && (localMs >= remoteMs || local.pendingSync)) {
        toDelete.push(local.id);
        localChanged = true;
      } else if (remote.deletedAt && remoteMs >= localMs) {
        toDelete.push(remote.id);
        localChanged = true;
      } else if (remoteMs > localMs) {
        merged.push(remote);
        localChanged = true;
      } else if (localMs > remoteMs || local.pendingSync) {
        merged.push(local);
        toPush.push(local);
      } else {
        merged.push(local);
      }
    }
  }

  return { merged, toPush, toDelete, localChanged };
}

// Desvincula tarefas no banco antes de apagar as categorias fisicamente
async function deleteCategoriesRemote(userId, categoryIds) {
  if (!categoryIds.length) return;

  const { error: unlinkError } = await supabase
    .from('tasks')
    .update({ category_id: null })
    .eq('user_id', userId)
    .in('category_id', categoryIds);
  if (unlinkError) throw unlinkError;

  const { error: deleteError } = await supabase
    .from('categories')
    .delete()
    .eq('user_id', userId)
    .in('id', categoryIds);
  if (deleteError) throw deleteError;
}

export function createSyncEngine({
  getLocalState,
  applyMergedState,
  onMarkSynced,
  onStatusChange,
}) {
  let debounceTimer = null;
  let isSyncing = false;
  let status = {
    configured: isCloudConfigured(),
    state: 'idle', // 'idle' | 'syncing' | 'synced' | 'error' | 'offline'
    lastSyncedAt: null,
    error: null,
  };

  function emit(patch) {
    status = { ...status, ...patch };
    onStatusChange?.(status);
  }

  function getStatus() {
    return status;
  }

  async function requireReadyUser() {
    if (!isCloudConfigured()) {
      emit({ state: 'idle', error: null });
      return null;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      emit({ state: 'offline', error: 'Sem conexão com a internet.' });
      return null;
    }

    if (isSyncing) return null;

    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user ?? null;
    if (!user) {
      emit({ state: 'idle', error: null });
      return null;
    }

    return user;
  }

  // 1. MESCLAR (Bidirecional com exclusão real de tarefas e categorias na nuvem)
  async function syncNow() {
    const user = await requireReadyUser();
    if (!user) return null;

    isSyncing = true;
    emit({ state: 'syncing', error: null });

    try {
      const [catRes, taskRes] = await Promise.all([
        supabase.from('categories').select('*'),
        supabase.from('tasks').select('*'),
      ]);

      if (catRes.error) throw catRes.error;
      if (taskRes.error) throw taskRes.error;

      const localState = getLocalState();
      const remoteCategories = (catRes.data ?? []).map(categoryFromRemote);
      const remoteTasks = (taskRes.data ?? []).map(taskFromRemote);

      const catMerge = mergeCollections(localState.categories ?? [], remoteCategories);
      const taskMerge = mergeCollections(localState.tasks ?? [], remoteTasks);

      if (taskMerge.toDelete.length > 0) {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('user_id', user.id)
          .in('id', taskMerge.toDelete);
        if (error) throw error;
      }

      if (catMerge.toDelete.length > 0) {
        await deleteCategoriesRemote(user.id, catMerge.toDelete);
      }

      if (catMerge.toPush.length > 0) {
        const rows = catMerge.toPush.map((c) => categoryToRemote(c, user.id));
        const { error } = await supabase
          .from('categories')
          .upsert(rows, { onConflict: 'user_id,id' });
        if (error) throw error;
      }

      if (taskMerge.toPush.length > 0) {
        const rows = taskMerge.toPush.map((t) => taskToRemote(t, user.id));
        const { error } = await supabase
          .from('tasks')
          .upsert(rows, { onConflict: 'user_id,id' });
        if (error) throw error;
      }

      if (catMerge.localChanged || taskMerge.localChanged) {
        await applyMergedState({
          categories: catMerge.merged,
          tasks: taskMerge.merged,
          ownerUserId: user.id,
        });
      } else {
        await onMarkSynced?.({
          categoryIds: catMerge.merged.map((c) => c.id),
          taskIds: taskMerge.merged.map((t) => t.id),
          ownerUserId: user.id,
        });
      }

      emit({
        state: 'synced',
        lastSyncedAt: new Date().toISOString(),
        error: null,
      });

      return {
        pushed: catMerge.toPush.length + taskMerge.toPush.length,
        deleted: catMerge.toDelete.length + taskMerge.toDelete.length,
      };
    } catch (err) {
      emit({
        state: 'error',
        error: err?.message || 'Erro ao sincronizar com a nuvem.',
      });
      throw err;
    } finally {
      isSyncing = false;
    }
  }

  // 2. ENVIAR PARA NUVEM (Push explícito: envia ativos e apaga excluídos na nuvem)
  async function pushToCloud() {
    const user = await requireReadyUser();
    if (!user) return null;

    isSyncing = true;
    emit({ state: 'syncing', error: null });

    try {
      const localState = getLocalState();
      const localCategories = localState.categories ?? [];
      const localTasks = localState.tasks ?? [];

      const activeCategories = localCategories.filter((c) => !c.deletedAt);
      const deletedCategoryIds = localCategories.filter((c) => c.deletedAt).map((c) => c.id);

      const activeTasks = localTasks.filter((t) => !t.deletedAt);
      const deletedTaskIds = localTasks.filter((t) => t.deletedAt).map((t) => t.id);

      if (deletedTaskIds.length > 0) {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('user_id', user.id)
          .in('id', deletedTaskIds);
        if (error) throw error;
      }

      // Remove também registros legados com soft-delete na nuvem
      await supabase.from('tasks').delete().eq('user_id', user.id).not('deleted_at', 'is', null);

      const { data: legacyDeletedCats } = await supabase
        .from('categories')
        .select('id')
        .eq('user_id', user.id)
        .not('deleted_at', 'is', null);

      const allDeletedCategoryIds = Array.from(
        new Set([...deletedCategoryIds, ...(legacyDeletedCats ?? []).map((c) => c.id)])
      );

      if (allDeletedCategoryIds.length > 0) {
        await deleteCategoriesRemote(user.id, allDeletedCategoryIds);
      }

      if (activeCategories.length > 0) {
        const rows = activeCategories.map((c) => categoryToRemote(c, user.id));
        const { error } = await supabase
          .from('categories')
          .upsert(rows, { onConflict: 'user_id,id' });
        if (error) throw error;
      }

      if (activeTasks.length > 0) {
        const rows = activeTasks.map((t) => taskToRemote(t, user.id));
        const { error } = await supabase
          .from('tasks')
          .upsert(rows, { onConflict: 'user_id,id' });
        if (error) throw error;
      }

      await onMarkSynced?.({
        categoryIds: activeCategories.map((c) => c.id),
        taskIds: activeTasks.map((t) => t.id),
        purgedCategoryIds: deletedCategoryIds,
        purgedTaskIds: deletedTaskIds,
        ownerUserId: user.id,
      });

      emit({
        state: 'synced',
        lastSyncedAt: new Date().toISOString(),
        error: null,
      });

      return {
        tasksCount: activeTasks.length,
        categoriesCount: activeCategories.length,
      };
    } catch (err) {
      emit({
        state: 'error',
        error: err?.message || 'Erro ao enviar dados para a nuvem.',
      });
      throw err;
    } finally {
      isSyncing = false;
    }
  }

  // 3. BAIXAR DA NUVEM (Pull explícito: substitui o local pelos dados da conta na nuvem)
  async function pullFromCloud() {
    const user = await requireReadyUser();
    if (!user) return null;

    isSyncing = true;
    emit({ state: 'syncing', error: null });

    try {
      const [catRes, taskRes] = await Promise.all([
        supabase.from('categories').select('*').is('deleted_at', null),
        supabase.from('tasks').select('*').is('deleted_at', null),
      ]);

      if (catRes.error) throw catRes.error;
      if (taskRes.error) throw taskRes.error;

      const remoteCategories = (catRes.data ?? []).map(categoryFromRemote);
      const remoteTasks = (taskRes.data ?? []).map(taskFromRemote);

      await applyMergedState({
        categories: remoteCategories,
        tasks: remoteTasks,
        ownerUserId: user.id,
      });

      emit({
        state: 'synced',
        lastSyncedAt: new Date().toISOString(),
        error: null,
      });

      return {
        tasksCount: remoteTasks.length,
        categoriesCount: remoteCategories.length,
      };
    } catch (err) {
      emit({
        state: 'error',
        error: err?.message || 'Erro ao baixar dados da nuvem.',
      });
      throw err;
    } finally {
      isSyncing = false;
    }
  }

  function scheduleSync(delayMs = 2000) {
    if (!isCloudConfigured()) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      syncNow().catch(() => {});
    }, delayMs);
  }

  function cancelPending() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  }

  return {
    getStatus,
    syncNow,
    pushToCloud,
    pullFromCloud,
    scheduleSync,
    cancelPending,
  };
}