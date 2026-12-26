function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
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
  }
) {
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
    const form = e.target.closest('[data-form="add-category"]');
    if (!form) return;
    e.preventDefault();

    const fd = new FormData(form);
    const name = String(fd.get('name') ?? '').trim();
    const color = String(fd.get('color') ?? '#6366f1');
    if (!name) return;

    onSaveCategory({ name, color });
    form.reset();
  });

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const { action, id } = btn.dataset;
    if (action === 'delete-category' && id) {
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
    }
  });

  function render({ settings, categories }) {
    const activeCategories = categories.filter((c) => !c.deletedAt);
    const caps = platform.capabilities;

    const categoriesHtml = activeCategories
      .map(
        (cat) => `
          <div class="cat-item">
            <span class="cat-dot" style="background:${escapeHtml(cat.color)}"></span>
            <span class="cat-name">${escapeHtml(cat.name)}</span>
            <button type="button" class="chip-btn danger" data-action="delete-category" data-id="${escapeHtml(cat.id)}">Remover</button>
          </div>
        `
      )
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