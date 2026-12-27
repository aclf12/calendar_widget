import { formatDateKey } from './core/calendar.js';
import { extendTaskWithCascade } from './core/tasks.js';
import { getPlatform } from './platform/index.js';
import { createRepository } from './storage/repository.js';
import {
  deleteAccount,
  getCurrentUser,
  onAuthChange,
  removeAvatar,
  requestPasswordReset,
  signIn,
  signOut,
  signUp,
  updateProfile,
  uploadAvatar,
} from './sync/authService.js';
import { createSyncEngine } from './sync/syncEngine.js';
import { createAlertMonitor } from './ui/alertMonitor.js';
import { createCalendarView } from './ui/calendarView.js';
import { createSettingsView } from './ui/settingsView.js';
import { createTimerView } from './ui/timerView.js';
import { createTodoView } from './ui/todoView.js';

function translateAuthError(message) {
  const msg = String(message || '');
  if (msg.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (msg.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (msg.includes('User already registered')) return 'Este e-mail já está cadastrado.';
  if (msg.includes('Password should be at least')) return 'A senha deve ter pelo menos 6 caracteres.';
  if (msg.includes('rate limit')) return 'Muitas tentativas seguidas. Aguarde alguns minutos.';
  return msg || 'Não foi possível concluir a operação.';
}

async function bootstrap() {
  const platform = getPlatform();
  const repo = createRepository(platform);
  await repo.init();

  const today = new Date();
  const uiState = {
    viewYear: today.getFullYear(),
    viewMonth: today.getMonth(),
    selectedDate: formatDateKey(today),
    activeTab: 'agenda',
  };

  const cloudState = {
    user: null,
    status: null,
    busy: false,
    message: '',
    error: '',
  };

  const syncEngine = createSyncEngine({
    getLocalState: () => repo.getState(),
    applyMergedState: (merged) => repo.applySyncedState(merged),
    onMarkSynced: (ids) => repo.markSynced(ids),
    onStatusChange: (status) => {
      cloudState.status = status;
      render();
    },
  });
  cloudState.status = syncEngine.getStatus();

  function isAutoSyncEnabled() {
    return Boolean(repo.getState().settings.autoSync);
  }

  function applyPlatformSettings(settings) {
    document.documentElement.dataset.theme = settings.theme;

    const isLocked = Boolean(settings.locked);
    document.querySelector('.app-shell')?.classList.toggle('is-locked', isLocked);

    const lockBtn = document.getElementById('btn-lock');
    if (lockBtn) {
      lockBtn.textContent = isLocked ? '🔒' : '🔓';
      lockBtn.title = isLocked ? 'Desbloquear posição' : 'Bloquear posição';
      lockBtn.classList.toggle('is-active', isLocked);
    }

    if (!platform.capabilities.supportsWindowControls) return;
    platform.window.setOpacity(settings.opacity);
    platform.window.setAlwaysOnTop(settings.alwaysOnTop);
    platform.window.setClickThrough(settings.clickThrough);
    platform.window.setLocked(isLocked);
    if (platform.capabilities.supportsAutostart) {
      platform.window.setAutostart(settings.autostart);
    }
  }

  function handleExtendTask(id, extraMinutes, dateKey) {
    const nextTasks = extendTaskWithCascade(repo.getState().tasks, id, extraMinutes, dateKey);
    repo.replaceTasks(nextTasks);
  }

  async function runCloudAction(fn) {
    cloudState.busy = true;
    cloudState.error = '';
    cloudState.message = '';
    render();
    try {
      await fn();
    } catch (err) {
      cloudState.error = translateAuthError(err?.message);
    } finally {
      cloudState.busy = false;
      render();
    }
  }

  const alertMonitor = createAlertMonitor({
    toastContainer: document.getElementById('toast-root'),
    platform,
    getState: () => repo.getState(),
    onExtendTask: handleExtendTask,
    onCompleteTask: (id, dateKey) => repo.toggleTaskCompleted(id, dateKey),
  });

  const tabButtons = document.querySelectorAll('[data-tab]');
  const panels = {
    agenda: document.getElementById('tab-agenda'),
    timer: document.getElementById('tab-timer'),
    settings: document.getElementById('tab-settings'),
  };

  const calendarView = createCalendarView(document.getElementById('calendar-root'), {
    onSelectDate(dateKey) {
      uiState.selectedDate = dateKey;
      render();
    },
    onChangeMonth(year, month) {
      uiState.viewYear = year;
      uiState.viewMonth = month;
      render();
    },
    onGoToday() {
      const now = new Date();
      uiState.viewYear = now.getFullYear();
      uiState.viewMonth = now.getMonth();
      uiState.selectedDate = formatDateKey(now);
      render();
    },
  });

  const todoView = createTodoView(document.getElementById('todo-root'), {
    onAddTask: (input) => repo.saveTask(input),
    onToggleTask: (id, dateKey) => repo.toggleTaskCompleted(id, dateKey),
    onToggleFocus: (id) => {
      const task = repo.getState().tasks.find((t) => t.id === id);
      if (!task) return;
      repo.saveTask({ ...task, focusAlert: !task.focusAlert });
    },
    onExtendTask: handleExtendTask,
    onDeleteTask: (id) => repo.deleteTask(id),
  });

  const timerView = createTimerView(document.getElementById('timer-root'), {
    onFinishPhase({ phase }) {
      alertMonitor.notify({
        title: phase === 'focus' ? 'Bloco de foco concluído!' : 'Pausa finalizada!',
        body: phase === 'focus' ? 'Hora de descansar um pouco.' : 'Pronto para voltar ao foco.',
      });
    },
    onLogFocus(taskId, elapsedSec) {
      const task = repo.getState().tasks.find((t) => t.id === taskId);
      if (!task) return;
      repo.saveTask({
        ...task,
        focusSeconds: (task.focusSeconds ?? 0) + elapsedSec,
      });
    },
  });

  const settingsView = createSettingsView(document.getElementById('settings-root'), {
    platform,
    onUpdateSettings: (patch) => repo.updateSettings(patch),
    onSaveCategory: (cat) => repo.saveCategory(cat),
    onDeleteCategory: (id) => repo.deleteCategory(id),
    onExportBackup: () => repo.exportBackup(),
    onImportBackup: (json) => repo.importBackup(json),
    onSignIn(email, password) {
      return runCloudAction(async () => {
        syncEngine.cancelPending();
        const user = await signIn(email, password);
        cloudState.user = user;
        // Limpa qualquer dado local anterior e carrega exatamente o que está na nuvem desta conta
        await repo.clearUserData();
        const res = await syncEngine.pullFromCloud();
        if (res) {
          cloudState.message = `Conectado! Dados carregados da nuvem (${res.tasksCount} tarefas, ${res.categoriesCount} categorias).`;
        }
      });
    },
    onSignUp(email, password) {
      return runCloudAction(async () => {
        const result = await signUp(email, password);
        if (result?.session?.user) {
          cloudState.user = result.session.user;
          await repo.setOwnerUserId(result.session.user.id);
          if (isAutoSyncEnabled()) {
            await syncEngine.syncNow();
          }
        } else {
          cloudState.message = 'Conta criada! Confirme o link no seu e-mail e depois clique em Entrar.';
        }
      });
    },
    onResetPassword(email) {
      if (!email) {
        cloudState.error = 'Digite seu e-mail acima para receber o link de redefinição.';
        cloudState.message = '';
        render();
        return;
      }
      return runCloudAction(async () => {
        await requestPasswordReset(email);
        cloudState.message =
          'Se este e-mail estiver cadastrado, você receberá um link de redefinição em instantes.';
      });
    },
    onUpdateProfile({ displayName }) {
      return runCloudAction(async () => {
        cloudState.user = await updateProfile({ displayName });
        cloudState.message = 'Nome atualizado!';
      });
    },
    onUploadAvatar(file) {
      return runCloudAction(async () => {
        cloudState.user = await uploadAvatar(file);
        cloudState.message = 'Foto de perfil atualizada!';
      });
    },
    onRemoveAvatar() {
      return runCloudAction(async () => {
        cloudState.user = await removeAvatar();
        cloudState.message = 'Foto de perfil removida.';
      });
    },
    onDeleteAccount() {
      return runCloudAction(async () => {
        syncEngine.cancelPending();
        await deleteAccount();
        await repo.clearUserData();
        cloudState.user = null;
        cloudState.message = 'Conta e todos os dados vinculados foram excluídos permanentemente.';
      });
    },
    onSignOut() {
      return runCloudAction(async () => {
        syncEngine.cancelPending();
        await signOut();
        // Remove dados da conta da máquina para não expor nem misturar com o próximo usuário
        await repo.clearUserData();
        cloudState.user = null;
        cloudState.message = 'Você saiu da conta. Os dados da tela foram limpos com segurança.';
      });
    },
    onPushCloud() {
      return runCloudAction(async () => {
        const res = await syncEngine.pushToCloud();
        if (res) {
          cloudState.message = `Enviado para a nuvem (${res.tasksCount} tarefas, ${res.categoriesCount} categorias).`;
        }
      });
    },
    onPullCloud() {
      return runCloudAction(async () => {
        const res = await syncEngine.pullFromCloud();
        if (res) {
          cloudState.message = `Baixado da nuvem (${res.tasksCount} tarefas, ${res.categoriesCount} categorias).`;
        }
      });
    },
    onSyncNow() {
      return runCloudAction(async () => {
        await syncEngine.syncNow();
        cloudState.message = 'Dados mesclados entre este computador e a nuvem!';
      });
    },
  });

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.activeTab = btn.dataset.tab;
      render();
    });
  });

  document.getElementById('btn-toggle-theme')?.addEventListener('click', () => {
    const current = repo.getState().settings.theme;
    repo.updateSettings({ theme: current === 'dark' ? 'light' : 'dark' });
  });

  document.getElementById('btn-toggle-calendar')?.addEventListener('click', () => {
    const current = Boolean(repo.getState().settings.calendarHidden);
    repo.updateSettings({ calendarHidden: !current });
  });

  if (platform.capabilities.supportsWindowControls) {
    document.querySelectorAll('[data-desktop-only]').forEach((el) => {
      el.classList.remove('is-hidden');
    });

    document.getElementById('btn-lock')?.addEventListener('click', () => {
      const current = Boolean(repo.getState().settings.locked);
      repo.updateSettings({ locked: !current });
    });

    document.getElementById('btn-minimize')?.addEventListener('click', () => {
      platform.window.hide();
    });

    document.getElementById('btn-close')?.addEventListener('click', () => {
      platform.window.quit();
    });
  }

  platform.events?.onOpenSettings(() => {
    uiState.activeTab = 'settings';
    render();
  });

  platform.events?.onSettingsUpdated((partial) => {
    if (partial && typeof partial === 'object') {
      repo.updateSettings(partial);
    }
  });

  window.addEventListener('online', () => {
    if (cloudState.user && isAutoSyncEnabled()) {
      syncEngine.syncNow().catch(() => {});
    }
  });

  function render() {
    const state = repo.getState();
    const pending = repo.getPendingChanges();
    applyPlatformSettings(state.settings);

    const calendarHidden = Boolean(state.settings.calendarHidden);
    document.getElementById('calendar-root')?.classList.toggle('is-hidden', calendarHidden);

    const toggleCalBtn = document.getElementById('btn-toggle-calendar');
    if (toggleCalBtn) {
      toggleCalBtn.textContent = calendarHidden ? '▸ Mostrar calendário' : '▾ Ocultar calendário';
    }

    tabButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === uiState.activeTab);
    });

    Object.entries(panels).forEach(([key, el]) => {
      el?.classList.toggle('is-hidden', key !== uiState.activeTab);
    });

    calendarView.render({
      year: uiState.viewYear,
      month: uiState.viewMonth,
      selectedDate: uiState.selectedDate,
      tasks: state.tasks,
      categories: state.categories,
      showWeekNumbers: state.settings.showWeekNumbers,
    });

    todoView.render({
      selectedDate: uiState.selectedDate,
      tasks: state.tasks,
      categories: state.categories,
    });

    timerView.render({
      selectedDate: uiState.selectedDate,
      tasks: state.tasks,
    });

    settingsView.render({
      settings: state.settings,
      categories: state.categories,
      cloud: cloudState,
      pendingCount: pending.total,
    });
  }

  repo.subscribe((_state, source) => {
    render();
    if (source === 'data' && cloudState.user && isAutoSyncEnabled()) {
      syncEngine.scheduleSync(1500);
    }
  });

  cloudState.user = await getCurrentUser();

  // Mantém o estado de sessão sincronizado sem disparar merge indevido na troca de conta
  onAuthChange((user) => {
    cloudState.user = user;
    if (!user) {
      syncEngine.cancelPending();
    }
    render();
  });

  if (cloudState.user) {
    const currentOwner = repo.getState().ownerUserId;
    if (currentOwner && currentOwner !== cloudState.user.id) {
      await repo.clearUserData();
      await syncEngine.pullFromCloud().catch(() => {});
    } else {
      if (!currentOwner) {
        await repo.setOwnerUserId(cloudState.user.id);
      }
      if (isAutoSyncEnabled()) {
        syncEngine.syncNow().catch(() => {});
      }
    }
  }

  render();
  alertMonitor.start();
  registerWebPwa(platform);
}

bootstrap();

function registerWebPwa(platform) {
  if (platform.capabilities.supportsWindowControls) return;
  if (!('serviceWorker' in navigator)) return;

  const isSecureContext =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if (!isSecureContext) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
