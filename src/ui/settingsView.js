const EYE_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;

const EYE_OFF_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a21.8 21.8 0 0 1-3.17 4.49"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function getInitials(name, email) {
  const source = (name || email || '?').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function formatSyncTime(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function getSyncStatusLabel(status) {
  if (!status) return 'Desconectado';
  if (status.state === 'syncing') return 'Sincronizando...';
  if (status.state === 'offline') return 'Offline (dados salvos localmente)';
  if (status.state === 'error') return status.error || 'Erro ao sincronizar';
  if (status.state === 'synced' && status.lastSyncedAt) {
    return `Última sincronização às ${formatSyncTime(status.lastSyncedAt)}`;
  }
  return 'Conectado à nuvem';
}

export function createSettingsView(
  container,
  {
    platform,
    onUpdateSettings,
    onSaveCategory,
    onDeleteCategory,
    onExportBackup,
    onImportBackup,
    onSignIn,
    onSignUp,
    onResetPassword,
    onUpdateProfile,
    onUploadAvatar,
    onRemoveAvatar,
    onDeleteAccount,
    onSignOut,
    onSyncNow,
    onPushCloud,
    onPullCloud,
  }
) {
  let draftEmail = '';
  let confirmingDelete = false;
  let confirmingPull = false;
  let editingCategoryId = null;
  let lastRenderProps = null;

  container.addEventListener('input', (e) => {
    if (e.target.matches('[data-form="cloud-auth"] [name="email"]')) {
      draftEmail = e.target.value;
    }
  });

  container.addEventListener('change', async (e) => {
    const el = e.target;

    if (el.matches('[data-setting]')) {
      const key = el.dataset.setting;
      const value =
        el.type === 'checkbox'
          ? el.checked
          : el.type === 'range'
            ? Number(el.value)
            : el.value;
      onUpdateSettings({ [key]: value });
      return;
    }

    if (el.matches('[data-avatar-file]') && el.files?.[0]) {
      const file = el.files[0];
      el.value = '';
      onUploadAvatar?.(file);
      return;
    }

    if (el.matches('[data-import-file]') && el.files?.[0]) {
      const text = await el.files[0].text();
      try {
        await onImportBackup(text);
        el.value = '';
      } catch {
        alert('Arquivo de backup inválido. Selecione um .json exportado pelo app.');
      }
    }
  });

  container.addEventListener('submit', (e) => {
    const categoryForm = e.target.closest('[data-form="add-category"]');
    if (categoryForm) {
      e.preventDefault();
      const fd = new FormData(categoryForm);
      const name = String(fd.get('name') ?? '').trim();
      const color = String(fd.get('color') ?? '#6366f1');
      if (!name) return;

      onSaveCategory({ name, color });
      categoryForm.reset();
      return;
    }

    const editCatForm = e.target.closest('[data-form="edit-category"]');
    if (editCatForm) {
      e.preventDefault();
      const id = editCatForm.dataset.id;
      const fd = new FormData(editCatForm);
      const name = String(fd.get('name') ?? '').trim();
      const color = String(fd.get('color') ?? '#6366f1');
      if (!id || !name) return;

      editingCategoryId = null;
      onSaveCategory({ id, name, color });
      return;
    }

    const profileForm = e.target.closest('[data-form="profile"]');
    if (profileForm) {
      e.preventDefault();
      const fd = new FormData(profileForm);
      const displayName = String(fd.get('displayName') ?? '').trim();
      onUpdateProfile?.({ displayName });
      return;
    }

    const authForm = e.target.closest('[data-form="cloud-auth"]');
    if (authForm) {
      e.preventDefault();
      const fd = new FormData(authForm);
      const email = String(fd.get('email') ?? '').trim();
      const password = String(fd.get('password') ?? '');
      if (!email || !password) return;

      draftEmail = email;
      const mode = e.submitter?.dataset.authMode === 'signup' ? 'signup' : 'login';
      if (mode === 'signup') {
        onSignUp?.(email, password);
      } else {
        onSignIn?.(email, password);
      }
    }
  });

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const { action, id } = btn.dataset;
    if (action === 'toggle-password') {
      const input = btn.closest('.password-field')?.querySelector('input[name="password"]');
      if (!input) return;
      const isVisible = input.type === 'text';
      input.type = isVisible ? 'password' : 'text';
      btn.setAttribute('aria-label', isVisible ? 'Mostrar senha' : 'Ocultar senha');
      btn.title = isVisible ? 'Mostrar senha' : 'Ocultar senha';
      btn.innerHTML = isVisible ? EYE_ICON : EYE_OFF_ICON;
    } else if (action === 'forgot-password') {
      const emailInput = container.querySelector('[data-form="cloud-auth"] [name="email"]');
      const email = String(emailInput?.value ?? draftEmail).trim();
      draftEmail = email;
      onResetPassword?.(email);
    } else if (action === 'trigger-avatar') {
      container.querySelector('[data-avatar-file]')?.click();
    } else if (action === 'remove-avatar') {
      onRemoveAvatar?.();
    } else if (action === 'ask-pull-cloud') {
      confirmingPull = true;
      if (lastRenderProps) render(lastRenderProps);
    } else if (action === 'cancel-pull-cloud') {
      confirmingPull = false;
      if (lastRenderProps) render(lastRenderProps);
    } else if (action === 'confirm-pull-cloud') {
      confirmingPull = false;
      onPullCloud?.();
    } else if (action === 'push-cloud') {
      confirmingPull = false;
      onPushCloud?.();
    } else if (action === 'sync-now') {
      confirmingPull = false;
      onSyncNow?.();
    } else if (action === 'ask-delete-account') {
      confirmingDelete = true;
      if (lastRenderProps) render(lastRenderProps);
    } else if (action === 'cancel-delete-account') {
      confirmingDelete = false;
      if (lastRenderProps) render(lastRenderProps);
    } else if (action === 'confirm-delete-account') {
      confirmingDelete = false;
      onDeleteAccount?.();
    } else if (action === 'edit-category' && id) {
      editingCategoryId = id;
      if (lastRenderProps) render(lastRenderProps);
    } else if (action === 'cancel-edit-category') {
      editingCategoryId = null;
      if (lastRenderProps) render(lastRenderProps);
    } else if (action === 'delete-category' && id) {
      if (editingCategoryId === id) editingCategoryId = null;
      onDeleteCategory(id);
    } else if (action === 'export-backup') {
      const json = onExportBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `calendar-widget-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (action === 'trigger-import') {
      container.querySelector('[data-import-file]')?.click();
    } else if (action === 'cloud-logout') {
      confirmingDelete = false;
      confirmingPull = false;
      editingCategoryId = null;
      onSignOut?.();
    }
  });

  function renderCloudSection(cloud, settings, pendingCount = 0) {
    if (!cloud || !cloud.status?.configured) {
      return `
        <div class="settings-section">
          <h3 class="section-title">Conta e Nuvem</h3>
          <p class="cloud-hint">
            Modo 100% local ativo. Para sincronizar entre dispositivos, configure
            <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no arquivo <code>.env</code>.
          </p>
        </div>
      `;
    }

    const feedbackHtml = cloud.error
      ? `<p class="cloud-feedback is-error">${escapeHtml(cloud.error)}</p>`
      : cloud.message
        ? `<p class="cloud-feedback is-success">${escapeHtml(cloud.message)}</p>`
        : '';

    if (cloud.user) {
      draftEmail = '';
      const displayName = cloud.user.user_metadata?.display_name || '';
      const avatarUrl = cloud.user.user_metadata?.avatar_url || '';
      const initials = getInitials(displayName, cloud.user.email);
      const isSyncing = cloud.status.state === 'syncing';
      const disabledAttr = isSyncing || cloud.busy ? 'disabled' : '';
      const statusClass =
        cloud.status.state === 'error'
          ? 'is-error'
          : cloud.status.state === 'synced'
            ? 'is-success'
            : '';

      const avatarHtml = avatarUrl
        ? `<img src="${escapeHtml(avatarUrl)}" alt="Foto de perfil" class="avatar-img" />`
        : `<span class="avatar-fallback">${escapeHtml(initials)}</span>`;

      const pendingBadgeHtml =
        pendingCount > 0
          ? `<div class="sync-pending-badge is-pending">● ${pendingCount} ${pendingCount === 1 ? 'alteração local pendente' : 'alterações locais pendentes'}</div>`
          : `<div class="sync-pending-badge is-clean">✓ Nenhuma alteração local pendente</div>`;

      const pullConfirmHtml = confirmingPull
        ? `
          <div class="pull-confirm">
            <p class="pull-confirm-text">
              Isso vai <strong>substituir</strong> as tarefas e categorias deste computador pelo que está salvo na nuvem. Continuar?
            </p>
            <div class="cloud-actions">
              <button type="button" class="btn-primary" data-action="confirm-pull-cloud" ${disabledAttr}>
                Sim, baixar agora
              </button>
              <button type="button" class="btn-secondary" data-action="cancel-pull-cloud" ${disabledAttr}>
                Cancelar
              </button>
            </div>
          </div>
        `
        : '';

      const deleteBlockHtml = confirmingDelete
        ? `
          <div class="danger-confirm">
            <p class="danger-text">
              Apagar sua conta permanentemente? Isso excluirá seu perfil, foto, tarefas e categorias tanto na nuvem quanto neste computador. Essa ação não pode ser desfeita.
            </p>
            <div class="cloud-actions">
              <button type="button" class="btn-danger" data-action="confirm-delete-account" ${disabledAttr}>
                Sim, excluir conta
              </button>
              <button type="button" class="btn-secondary" data-action="cancel-delete-account" ${disabledAttr}>
                Cancelar
              </button>
            </div>
          </div>
        `
        : `
          <button type="button" class="link-btn danger" data-action="ask-delete-account" ${disabledAttr}>
            Excluir conta permanentemente
          </button>
        `;

      return `
        <div class="settings-section">
          <h3 class="section-title">Perfil e Nuvem</h3>

          <div class="profile-card">
            <div class="profile-top">
              <button type="button" class="avatar-btn" data-action="trigger-avatar" title="Alterar foto de perfil" ${disabledAttr}>
                ${avatarHtml}
              </button>
              <div class="profile-info">
                <div class="cloud-email">${escapeHtml(displayName || cloud.user.email || 'Conta conectada')}</div>
                ${displayName ? `<div class="profile-subemail">${escapeHtml(cloud.user.email || '')}</div>` : ''}
                <div class="cloud-status ${statusClass}">${escapeHtml(getSyncStatusLabel(cloud.status))}</div>
              </div>
            </div>

            <div class="avatar-actions">
              <button type="button" class="chip-btn" data-action="trigger-avatar" ${disabledAttr}>
                ${avatarUrl ? 'Trocar foto' : 'Adicionar foto'}
              </button>
              ${
                avatarUrl
                  ? `<button type="button" class="chip-btn danger" data-action="remove-avatar" ${disabledAttr}>Remover foto</button>`
                  : ''
              }
              <input type="file" accept="image/png,image/jpeg,image/webp" class="is-hidden" data-avatar-file />
            </div>

            <form class="profile-name-form" data-form="profile">
              <input class="input" type="text" name="displayName" value="${escapeHtml(displayName)}" placeholder="Seu nome de exibição" maxlength="60" />
              <button type="submit" class="btn-secondary" ${disabledAttr}>Salvar</button>
            </form>
          </div>

          <div class="sync-controls">
            ${pendingBadgeHtml}

            <label class="setting-row">
              <span>Sincronizar automaticamente ao salvar</span>
              <input type="checkbox" ${settings.autoSync ? 'checked' : ''} data-setting="autoSync" />
            </label>

            <button type="button" class="btn-primary sync-push-btn" data-action="push-cloud" ${disabledAttr}>
              ${isSyncing ? 'Sincronizando...' : pendingCount > 0 ? `↑ Enviar para nuvem (${pendingCount})` : '↑ Enviar para nuvem'}
            </button>

            <div class="cloud-actions">
              <button type="button" class="btn-secondary" data-action="ask-pull-cloud" title="Substitui dados locais pelos da nuvem" ${disabledAttr}>
                ↓ Baixar da nuvem
              </button>
              <button type="button" class="btn-secondary" data-action="sync-now" title="Mescla alterações locais e da nuvem" ${disabledAttr}>
                ⇄ Mesclar
              </button>
            </div>

            ${pullConfirmHtml}
          </div>

          ${feedbackHtml}

          <div class="cloud-footer-actions">
            <button type="button" class="btn-secondary" data-action="cloud-logout" ${disabledAttr}>
              Sair da conta
            </button>
          </div>

          <div class="danger-zone">
            ${deleteBlockHtml}
          </div>
        </div>
      `;
    }

    confirmingDelete = false;
    confirmingPull = false;
    return `
      <div class="settings-section">
        <h3 class="section-title">Conta e Nuvem</h3>
        <p class="cloud-hint">
          Opcional: entre com sua conta para sincronizar rotinas e categorias entre dispositivos.
        </p>
        <form class="cloud-auth-form" data-form="cloud-auth">
          <input class="input" type="email" name="email" value="${escapeHtml(draftEmail)}" placeholder="Seu e-mail" autocomplete="email" required />
          <div class="password-field">
            <input class="input" type="password" name="password" placeholder="Senha (mín. 6 caracteres)" minlength="6" autocomplete="current-password" required />
            <button type="button" class="password-toggle" data-action="toggle-password" aria-label="Mostrar senha" title="Mostrar senha">
              ${EYE_ICON}
            </button>
          </div>
          ${feedbackHtml}
          <div class="cloud-actions">
            <button type="submit" class="btn-primary" data-auth-mode="login" ${cloud.busy ? 'disabled' : ''}>
              ${cloud.busy ? 'Aguarde...' : 'Entrar'}
            </button>
            <button type="submit" class="btn-secondary" data-auth-mode="signup" ${cloud.busy ? 'disabled' : ''}>
              Criar conta
            </button>
          </div>
          <button type="button" class="link-btn" data-action="forgot-password" ${cloud.busy ? 'disabled' : ''}>
            Esqueci minha senha
          </button>
        </form>
      </div>
    `;
  }

  function render(props) {
    lastRenderProps = props;
    const { settings, categories, cloud, pendingCount = 0 } = props;
    const activeCategories = categories.filter((c) => !c.deletedAt);
    const caps = platform.capabilities;

    if (editingCategoryId && !activeCategories.some((c) => c.id === editingCategoryId)) {
      editingCategoryId = null;
    }

    const categoriesHtml = activeCategories
      .map((cat) => {
        if (cat.id === editingCategoryId) {
          return `
            <div class="cat-item is-editing">
              <form class="cat-edit-form" data-form="edit-category" data-id="${escapeHtml(cat.id)}">
                <input class="color-input" type="color" name="color" value="${escapeHtml(cat.color || '#6366f1')}" />
                <input class="input" name="name" value="${escapeHtml(cat.name)}" placeholder="Nome da categoria..." required />
                <button type="submit" class="chip-btn is-selected">Salvar</button>
                <button type="button" class="chip-btn" data-action="cancel-edit-category">Cancelar</button>
              </form>
            </div>
          `;
        }

        return `
          <div class="cat-item">
            <span class="cat-dot" style="background:${escapeHtml(cat.color)}"></span>
            <span class="cat-name">${escapeHtml(cat.name)}</span>
            <div class="cat-item-actions">
              <button type="button" class="chip-btn" data-action="edit-category" data-id="${escapeHtml(cat.id)}">Editar</button>
              <button type="button" class="chip-btn danger" data-action="delete-category" data-id="${escapeHtml(cat.id)}">Remover</button>
            </div>
          </div>
        `;
      })
      .join('');

    const desktopHtml = caps.supportsWindowControls
      ? `
        <div class="settings-section">
          <h3 class="section-title">Comportamento no Sistema</h3>
          <label class="setting-row">
            <span>Opacidade (${Math.round(settings.opacity * 100)}%)</span>
            <input type="range" min="0.4" max="1" step="0.05" value="${settings.opacity}" data-setting="opacity" />
          </label>
          <label class="setting-row">
            <span>Sempre visível no topo</span>
            <input type="checkbox" ${settings.alwaysOnTop ? 'checked' : ''} data-setting="alwaysOnTop" />
          </label>
          <label class="setting-row">
            <span>Ignorar cliques (Click-Through)</span>
            <input type="checkbox" ${settings.clickThrough ? 'checked' : ''} data-setting="clickThrough" />
          </label>
          ${
            caps.supportsAutostart
              ? `
                <label class="setting-row">
                  <span>Iniciar com o sistema</span>
                  <input type="checkbox" ${settings.autostart ? 'checked' : ''} data-setting="autostart" />
                </label>
              `
              : ''
          }
        </div>
      `
      : '';

    container.innerHTML = `
      ${renderCloudSection(cloud, settings, pendingCount)}

      <div class="settings-section">
        <h3 class="section-title">Aparência e Alertas</h3>
        <label class="setting-row">
          <span>Tema</span>
          <select class="input" style="width: 120px;" data-setting="theme">
            <option value="dark" ${settings.theme === 'dark' ? 'selected' : ''}>Escuro</option>
            <option value="light" ${settings.theme === 'light' ? 'selected' : ''}>Claro</option>
          </select>
        </label>
        <label class="setting-row">
          <span>Exibir número da semana (ISO)</span>
          <input type="checkbox" ${settings.showWeekNumbers ? 'checked' : ''} data-setting="showWeekNumbers" />
        </label>
        <label class="setting-row">
          <span>Som nos alertas e cronômetro</span>
          <input type="checkbox" ${settings.soundEnabled ? 'checked' : ''} data-setting="soundEnabled" />
        </label>
      </div>

      ${desktopHtml}

      <div class="settings-section">
        <h3 class="section-title">Categorias</h3>
        <form class="cat-form" data-form="add-category">
          <input class="input" name="name" placeholder="Nova categoria..." required />
          <input class="color-input" type="color" name="color" value="#6366f1" />
          <button type="submit" class="btn-primary">Adicionar</button>
        </form>
        <div class="cat-list">${categoriesHtml}</div>
      </div>

      <div class="settings-section">
        <h3 class="section-title">Dados e Backup</h3>
        <div class="backup-actions">
          <button type="button" class="icon-btn" data-action="export-backup">Exportar (.json)</button>
          <button type="button" class="icon-btn" data-action="trigger-import">Importar (.json)</button>
          <input type="file" accept="application/json" class="is-hidden" data-import-file />
        </div>
      </div>
    `;
  }

  return { render };
}