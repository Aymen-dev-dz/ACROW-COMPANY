(function () {
  'use strict';

  const state = {
    tab: 'overview',
    overview: {},
    leads: [],
    catalogs: [],
    projects: [],
    clients: [],
    videos: [],
    settings: {},
    live: { active: false }
  };

  const TITLES = {
    overview: 'Tableau de bord',
    leads: 'Devis & Messages',
    live: 'Live Chantier',
    catalogs: 'Catalogues produits',
    projects: 'Projets & Chantiers',
    clients: 'Clients & Logos',
    videos: 'Vidéos Projets en Cours',
    settings: 'Paramètres & Sécurité'
  };

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    } catch (_) {
      return iso;
    }
  }

  let toastTimer = null;
  function toast(msg, type = 'ok') {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'adm-toast is-show ' + (type === 'err' ? 'is-err' : 'is-ok');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2800);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !url.includes('/login') && !url.includes('/me')) {
      showLogin();
      throw new Error('Session expirée');
    }
    if (!res.ok) {
      throw new Error(data.error || `Erreur HTTP ${res.status}`);
    }
    return data;
  }

  // Modal helpers
  function openModal(title, html) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('modalBackdrop').hidden = false;
  }
  function closeModal() {
    $('modalBackdrop').hidden = true;
    $('modalBody').innerHTML = '';
  }
  $('modalCloseBtn').addEventListener('click', closeModal);
  $('modalBackdrop').addEventListener('click', (e) => {
    if (e.target === $('modalBackdrop')) closeModal();
  });

  // View switching
  function showLogin() {
    $('loginScreen').hidden = false;
    $('adminApp').hidden = true;
  }
  function showApp() {
    $('loginScreen').hidden = true;
    $('adminApp').hidden = false;
  }

  function switchTab(tab) {
    state.tab = tab;
    $('pageTitle').textContent = TITLES[tab] || 'Administration';
    document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('[data-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== tab;
    });
    $('adminSidebar').classList.remove('is-open');
    $('sidebarOverlay').classList.remove('is-open');
  }

  document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-goto-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.gotoTab));
  });
  $('topbarLiveChip').addEventListener('click', () => switchTab('live'));
  $('menuToggleBtn').addEventListener('click', () => {
    $('adminSidebar').classList.toggle('is-open');
    $('sidebarOverlay').classList.toggle('is-open');
  });
  $('sidebarOverlay').addEventListener('click', () => {
    $('adminSidebar').classList.remove('is-open');
    $('sidebarOverlay').classList.remove('is-open');
  });

  // Auth
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('loginError');
    errEl.hidden = true;
    const username = $('loginUsername').value.trim();
    const password = $('loginPassword').value;
    try {
      await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      $('loginPassword').value = '';
      showApp();
      await loadAllData();
      toast('Connexion réussie');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  $('logoutBtn').addEventListener('click', async () => {
    try { await api('/api/admin/logout', { method: 'POST' }); } catch (_) {}
    showLogin();
    toast('Déconnecté');
  });

  // Render helpers
  function statusBadge(status) {
    if (status === 'done') return '<span class="adm-badge adm-badge--done">Traité</span>';
    if (status === 'in_progress') return '<span class="adm-badge adm-badge--progress">En cours</span>';
    return '<span class="adm-badge adm-badge--new">Nouveau</span>';
  }

  function updateLiveBadges() {
    const active = !!(state.live && state.live.active);
    $('navLiveBadge').textContent = active ? 'LIVE' : 'OFF';
    $('topbarLiveChip').classList.toggle('is-live', active);
    $('topbarLiveText').textContent = active ? 'EN DIRECT' : 'Live hors ligne';
    $('liveStatusPill').classList.toggle('is-live', active);
    $('liveStatusPillText').textContent = active ? 'EN DIRECT sur le site' : 'Hors ligne';
    $('kpiLiveStatus').textContent = active ? 'LIVE' : 'OFF';
    $('kpiLiveSub').textContent = active ? (state.live.title || 'Direct actif') : 'Aucun direct actif';
  }

  function renderBars(elId, entries, total) {
    const el = $(elId);
    if (!el) return;
    if (!entries.length) {
      el.innerHTML = '<div class="adm-empty">Aucune donnée.</div>';
      return;
    }
    const max = Math.max(total || 1, 1);
    el.innerHTML = entries.map(([name, count]) => {
      const pct = Math.round((count / max) * 100);
      return `
        <div class="adm-bar-row">
          <div class="adm-bar-head"><span>${esc(name)}</span><strong>${count} (${pct}%)</strong></div>
          <div class="adm-bar-track"><div class="adm-bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');
  }

  function renderOverview() {
    const ov = state.overview || {};
    const newCount = state.leads.filter((l) => l.status === 'new').length;
    $('kpiLeadsTotal').textContent = state.leads.length;
    $('kpiLeadsNew').textContent = newCount;
    $('kpiCatalogs').textContent = state.catalogs.length;
    $('kpiProjects').textContent = state.projects.length;
    if ($('kpiClients')) $('kpiClients').textContent = state.clients.length || ov.clientLogosCount || 59;
    if ($('kpiModels3d')) $('kpiModels3d').textContent = ov.models3dCount || 11;
    if ($('kpiVideos')) $('kpiVideos').textContent = state.videos.length || ov.videosInProgressCount || 2;
    if ($('kpiLangs')) $('kpiLangs').textContent = ov.languagesCount || 3;
    if ($('kpiPdfFiles')) $('kpiPdfFiles').textContent = ov.pdfFilesCount || state.catalogs.length;
    $('navNewLeadsCount').textContent = newCount;
    $('navCatalogsCount').textContent = state.catalogs.length;
    $('navProjectsCount').textContent = state.projects.length;
    if ($('navClientsCount')) $('navClientsCount').textContent = state.clients.length;
    if ($('navVideosCount')) $('navVideosCount').textContent = state.videos.length;
    updateLiveBadges();

    // Real-time Visit Analytics (Render link)
    const an = ov.analytics || {};
    if ($('kpiViewsTotal')) $('kpiViewsTotal').textContent = an.totalViews || 0;
    if ($('kpiUniquesTotal')) $('kpiUniquesTotal').textContent = an.uniqueTotal || 0;
    if ($('kpiOnlineNow')) $('kpiOnlineNow').textContent = an.onlineNow || 0;
    if ($('kpiTodayViews')) $('kpiTodayViews').textContent = an.todayViews || 0;
    if ($('kpiTodayUniques')) $('kpiTodayUniques').textContent = an.todayUniques || 0;
    const days = Array.isArray(an.last7Days) ? an.last7Days : [];
    const maxDay = Math.max(1, ...days.map((d) => d.views || 0));
    renderBars('dashTrafficBars', days.map((d) => [`${d.label} (${d.uniques} unique${d.uniques > 1 ? 's' : ''})`, d.views || 0]), maxDay);
    const pages = Array.isArray(an.topPages) ? an.topPages : [];
    const maxPage = Math.max(1, ...pages.map((p) => p.count || 0));
    renderBars('dashTopPages', pages.map((p) => [p.page === '/' ? 'Accueil (/)' : p.page, p.count || 0]), maxPage);
    const rvEl = $('dashRecentVisits');
    if (rvEl) {
      const rv = Array.isArray(an.recentVisits) ? an.recentVisits.slice(0, 5) : [];
      rvEl.innerHTML = rv.length
        ? rv.map((v) => `<div style="display:flex;justify-content:space-between;padding:4px 0;border-top:1px solid #f1f5f9;"><span><strong>${esc(v.device)}</strong> · ${esc(v.page === '/' ? 'Accueil' : v.page)}</span><span style="color:#64748b">${esc(fmtDate(v.at))}</span></div>`).join('')
        : '<div style="color:#94a3b8;font-size:0.76rem;">Les visites depuis votre lien Render apparaîtront ici en temps réel.</div>';
    }

    // Category breakdown bars (Catalogs)
    const catMap = {};
    state.catalogs.forEach((c) => {
      const k = c.categoryName || c.category || 'Autres';
      catMap[k] = (catMap[k] || 0) + 1;
    });
    renderBars('dashCatalogBars', Object.entries(catMap).sort((a, b) => b[1] - a[1]), state.catalogs.length);
    if ($('kpiCatalogsSub')) {
      $('kpiCatalogsSub').textContent = Object.entries(catMap).map(([k, v]) => `${v} ${k.split(' ')[0]}`).join(' · ') || 'Fiches techniques officielles';
    }

    // Sector breakdown bars (Projects)
    const projMap = {};
    state.projects.forEach((p) => {
      const k = p.sector || 'Autres';
      projMap[k] = (projMap[k] || 0) + 1;
    });
    renderBars('dashProjectBars', Object.entries(projMap).sort((a, b) => b[1] - a[1]), state.projects.length);

    // Visual catalog preview (first 6 real covers) with inline Edit / Delete right on Dashboard
    const catPrev = $('dashCatalogPreview');
    if (catPrev) {
      catPrev.innerHTML = state.catalogs.slice(0, 6).map((c) => `
        <div class="adm-mini-card">
          <img src="${esc(c.cover || 'assets/images/logo.png')}" alt="" loading="lazy" onerror="this.src='assets/images/logo.png'" />
          <div class="adm-mini-card-body">
            <div class="adm-mini-card-title">${esc(c.title)}</div>
            <div class="adm-mini-card-sub">${esc(c.norm || c.categoryName)}</div>
          </div>
          <div class="adm-mini-actions">
            <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-dash-cat-edit="${esc(c.id)}" title="Modifier"><i class="bi bi-pencil"></i></button>
            <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-dash-cat-del="${esc(c.id)}" title="Supprimer"><i class="bi bi-trash3"></i></button>
          </div>
        </div>
      `).join('');
      catPrev.querySelectorAll('[data-dash-cat-edit]').forEach((b) => {
        b.addEventListener('click', () => openCatalogModal(state.catalogs.find((c) => String(c.id) === b.dataset.dashCatEdit)));
      });
      catPrev.querySelectorAll('[data-dash-cat-del]').forEach((b) => {
        b.addEventListener('click', async () => {
          if (!confirm('Supprimer ce catalogue ?')) return;
          try {
            await api(`/api/admin/catalogs/${b.dataset.dashCatDel}`, { method: 'DELETE' });
            state.catalogs = state.catalogs.filter((c) => String(c.id) !== b.dataset.dashCatDel);
            renderOverview(); renderCatalogs(); toast('Catalogue supprimé');
          } catch (err) { toast(err.message, 'err'); }
        });
      });
    }

    // Visual project preview (first 6 real photos) with inline Edit / Delete right on Dashboard
    const projPrev = $('dashProjectPreview');
    if (projPrev) {
      projPrev.innerHTML = state.projects.slice(0, 6).map((p) => `
        <div class="adm-mini-card">
          <img src="${esc(p.photo || 'assets/images/logo.png')}" alt="" loading="lazy" onerror="this.src='assets/images/logo.png'" />
          <div class="adm-mini-card-body">
            <div class="adm-mini-card-title">${esc(p.title)}</div>
            <div class="adm-mini-card-sub">${esc([p.client, p.location].filter(Boolean).join(' · '))}</div>
          </div>
          <div class="adm-mini-actions">
            <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-dash-proj-edit="${esc(p.id)}" title="Modifier"><i class="bi bi-pencil"></i></button>
            <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-dash-proj-del="${esc(p.id)}" title="Supprimer"><i class="bi bi-trash3"></i></button>
          </div>
        </div>
      `).join('');
      projPrev.querySelectorAll('[data-dash-proj-edit]').forEach((b) => {
        b.addEventListener('click', () => openProjectModal(state.projects.find((p) => String(p.id) === b.dataset.dashProjEdit)));
      });
      projPrev.querySelectorAll('[data-dash-proj-del]').forEach((b) => {
        b.addEventListener('click', async () => {
          if (!confirm('Supprimer ce projet ?')) return;
          try {
            await api(`/api/admin/projects/${b.dataset.dashProjDel}`, { method: 'DELETE' });
            state.projects = state.projects.filter((p) => String(p.id) !== b.dataset.dashProjDel);
            renderOverview(); renderProjects(); toast('Projet supprimé');
          } catch (err) { toast(err.message, 'err'); }
        });
      });
    }

    const tbody = $('overviewRecentLeads');
    const recent = state.leads.slice(0, 6);
    if (!recent.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="adm-empty">Aucune demande reçue pour le moment. Les soumissions des formulaires Contact &amp; Devis apparaîtront ici automatiquement.</td></tr>';
      return;
    }
    tbody.innerHTML = recent.map((l) => `
      <tr>
        <td>${esc(fmtDate(l.createdAt))}</td>
        <td><span class="adm-badge adm-badge--${l.source === 'devis' ? 'devis' : 'contact'}">${l.source === 'devis' ? 'Devis' : 'Contact'}</span></td>
        <td><strong>${esc(l.name || '—')}</strong>${l.company ? `<br><small style="color:#64748b">${esc(l.company)}</small>` : ''}</td>
        <td>${esc(l.phone || l.email || '—')}</td>
        <td>${esc(l.subject || '—')}</td>
        <td>${statusBadge(l.status)}</td>
      </tr>
    `).join('');
  }

  function renderLeads() {
    const q = ($('leadsSearch').value || '').toLowerCase();
    const sf = $('leadsStatusFilter').value;
    const rows = state.leads.filter((l) => {
      if (sf !== 'all' && l.status !== sf) return false;
      if (!q) return true;
      return `${l.name} ${l.company} ${l.phone} ${l.email} ${l.subject} ${l.message}`.toLowerCase().includes(q);
    });
    const tbody = $('leadsTableBody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="adm-empty">Aucune demande trouvée.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map((l) => `
      <tr>
        <td style="white-space:nowrap">${esc(fmtDate(l.createdAt))}</td>
        <td><span class="adm-badge adm-badge--${l.source === 'devis' ? 'devis' : 'contact'}">${l.source === 'devis' ? 'Devis' : 'Contact'}</span></td>
        <td><strong>${esc(l.name || '—')}</strong>${l.company ? `<br><small style="color:#64748b">${esc(l.company)}</small>` : ''}</td>
        <td>${esc(l.phone || '')}${l.email ? `<br><small style="color:#64748b">${esc(l.email)}</small>` : ''}</td>
        <td style="max-width:260px">
          <strong>${esc(l.subject || '')}</strong>
          ${l.message ? `<div style="font-size:0.78rem;color:#475569;margin-top:2px">${esc(l.message)}</div>` : ''}
          ${l.note ? `<div style="font-size:0.74rem;color:#003366;margin-top:4px"><i class="bi bi-sticky"></i> ${esc(l.note)}</div>` : ''}
        </td>
        <td>
          <select class="adm-select adm-input--sm" data-lead-status="${esc(l.id)}">
            <option value="new" ${l.status === 'new' ? 'selected' : ''}>Nouveau</option>
            <option value="in_progress" ${l.status === 'in_progress' ? 'selected' : ''}>En cours</option>
            <option value="done" ${l.status === 'done' ? 'selected' : ''}>Traité</option>
          </select>
        </td>
        <td style="white-space:nowrap">
          <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-lead-note="${esc(l.id)}" title="Note interne"><i class="bi bi-pencil-square"></i></button>
          <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-lead-del="${esc(l.id)}" title="Supprimer"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-lead-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api(`/api/admin/leads/${encodeURIComponent(sel.dataset.leadStatus)}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value })
          });
          const item = state.leads.find((x) => x.id === sel.dataset.leadStatus);
          if (item) item.status = sel.value;
          renderOverview();
          toast('Statut mis à jour');
        } catch (err) { toast(err.message, 'err'); }
      });
    });
    tbody.querySelectorAll('[data-lead-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.leads.find((x) => x.id === btn.dataset.leadNote);
        if (!item) return;
        openModal(`Note interne — ${item.name || item.id}`, `
          <form id="noteForm">
            <div class="adm-field">
              <label class="adm-label">Note de suivi</label>
              <textarea name="note" class="adm-textarea">${esc(item.note || '')}</textarea>
            </div>
            <div class="adm-modal-foot">
              <button type="button" class="adm-btn adm-btn--outline" id="cancelModalBtn">Annuler</button>
              <button type="submit" class="adm-btn adm-btn--primary">Enregistrer</button>
            </div>
          </form>
        `);
        $('cancelModalBtn').addEventListener('click', closeModal);
        $('noteForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const note = new FormData(e.target).get('note') || '';
          try {
            await api(`/api/admin/leads/${encodeURIComponent(item.id)}`, {
              method: 'PATCH',
              body: JSON.stringify({ note })
            });
            item.note = note;
            closeModal();
            renderLeads();
            toast('Note enregistrée');
          } catch (err) { toast(err.message, 'err'); }
        });
      });
    });
    tbody.querySelectorAll('[data-lead-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Supprimer cette demande ?')) return;
        try {
          await api(`/api/admin/leads/${encodeURIComponent(btn.dataset.leadDel)}`, { method: 'DELETE' });
          state.leads = state.leads.filter((x) => x.id !== btn.dataset.leadDel);
          renderOverview();
          renderLeads();
          toast('Demande supprimée');
        } catch (err) { toast(err.message, 'err'); }
      });
    });
  }
  $('leadsSearch').addEventListener('input', renderLeads);
  $('leadsStatusFilter').addEventListener('change', renderLeads);

  // Live Chantier
  function renderLivePreview(embedUrl) {
    const box = $('livePreviewBox');
    if (!embedUrl) {
      box.innerHTML = '<div><i class="bi bi-camera-video-off" style="font-size:2rem;display:block;margin-bottom:8px;"></i>Collez un lien YouTube Live / Facebook Live / Vimeo pour prévisualiser le flux.</div>';
      return;
    }
    box.innerHTML = `<iframe src="${esc(embedUrl)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  }
  function renderLiveForm() {
    $('liveTitle').value = state.live.title || '';
    $('liveLocation').value = state.live.location || '';
    $('liveUrl').value = state.live.url || '';
    $('liveDesc').value = state.live.description || '';
    renderLivePreview(state.live.embedUrl || '');
    updateLiveBadges();
  }
  async function saveLive(active) {
    const payload = {
      active,
      title: $('liveTitle').value.trim(),
      location: $('liveLocation').value.trim(),
      url: $('liveUrl').value.trim(),
      description: $('liveDesc').value.trim()
    };
    try {
      const res = await api('/api/admin/live', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      state.live = res.live;
      renderLiveForm();
      toast(active ? 'Live Chantier démarré sur le site !' : 'Live Chantier arrêté / enregistré.');
    } catch (err) { toast(err.message, 'err'); }
  }
  $('liveForm').addEventListener('submit', (e) => { e.preventDefault(); saveLive(!!state.live.active); });
  $('startLiveBtn').addEventListener('click', () => {
    if (!$('liveUrl').value.trim()) {
      toast('Ajoutez d’abord un lien YouTube Live / Facebook / Vimeo.', 'err');
      return;
    }
    saveLive(true);
  });
  $('stopLiveBtn').addEventListener('click', () => saveLive(false));

  // ==========================================
  // DIRECT PHONE CAMERA BROADCASTER (MJPEG Relay)
  // ==========================================
  let camStream = null;
  let camRunning = false;
  let camFacing = 'environment'; // Back camera by default on phone
  let camTimerId = null;
  let camLoopActive = false;
  let camStartAt = 0;
  let camFramesSent = 0;
  const camCanvas = document.createElement('canvas');
  const camCtx = camCanvas.getContext('2d');

  const CAM_PRESETS = {
    eco: { w: 640, h: 360, q: 0.56, interval: 330 },
    balanced: { w: 854, h: 480, q: 0.66, interval: 200 },
    hd: { w: 1024, h: 576, q: 0.72, interval: 145 }
  };

  function setCamUI(live) {
    const pill = $('camStatusPill');
    const txt = $('camStatusText');
    if (pill) pill.classList.toggle('is-live', live);
    if (txt) txt.textContent = live ? 'EN DIRECT (Caméra)' : 'Caméra arrêtée';
    if ($('camStartBtn')) $('camStartBtn').disabled = live;
    if ($('camFlipBtn')) $('camFlipBtn').disabled = !live;
    if ($('camStopBtn')) $('camStopBtn').disabled = !live;
    if ($('camPreviewVideo')) $('camPreviewVideo').style.display = live ? 'block' : 'none';
    if ($('camPlaceholder')) $('camPlaceholder').style.display = live ? 'none' : 'block';
    if ($('camHudOverlay')) $('camHudOverlay').hidden = !live;
  }

  function formatElapsed(ms) {
    const s = Math.floor(ms / 1000);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  async function sendOneCameraFrame() {
    if (!camRunning || !camStream) return;
    const videoEl = $('camPreviewVideo');
    if (!videoEl || videoEl.readyState < 2) return;
    const preset = CAM_PRESETS[$('camQuality').value] || CAM_PRESETS.balanced;
    const vw = videoEl.videoWidth || preset.w;
    const vh = videoEl.videoHeight || preset.h;
    const scale = Math.min(1, preset.w / vw);
    const tw = Math.max(240, Math.round(vw * scale));
    const th = Math.max(180, Math.round(vh * scale));
    camCanvas.width = tw;
    camCanvas.height = th;
    camCtx.drawImage(videoEl, 0, 0, tw, th);

    const blob = await new Promise((resolve) => camCanvas.toBlob(resolve, 'image/jpeg', preset.q));
    if (!blob || !camRunning) return;

    const resp = await fetch('/api/admin/live/frame', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'image/jpeg' },
      body: blob
    });
    if (resp.status === 401) {
      await stopPhoneCamera(false);
      showLogin();
      return;
    }
    if (!resp.ok) {
      if ($('camStatsBadge')) {
        $('camStatsBadge').textContent = `ERR HTTP ${resp.status}`;
      }
      return;
    }
    const info = await resp.json().catch(() => ({}));
    camFramesSent += 1;
    const elapsedSec = Math.max(1, (Date.now() - camStartAt) / 1000);
    const fps = (camFramesSent / elapsedSec).toFixed(1);
    const kb = Math.round(blob.size / 1024);
    if ($('camStatsBadge')) {
      $('camStatsBadge').textContent = `${fps} FPS · ${kb} KB · #${info.seq || camFramesSent}`;
    }
  }

  async function pumpCameraFrames() {
    if (camLoopActive) return;
    camLoopActive = true;
    while (camRunning) {
      const preset = CAM_PRESETS[$('camQuality').value] || CAM_PRESETS.balanced;
      const t0 = Date.now();
      try {
        await sendOneCameraFrame();
      } catch (_) {}
      const spent = Date.now() - t0;
      const wait = Math.max(20, preset.interval - spent);
      await new Promise((r) => setTimeout(r, wait));
    }
    camLoopActive = false;
  }

  async function startPhoneCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('Votre navigateur bloque la caméra (utilisez HTTPS sur Render).', 'err');
      return;
    }
    try {
      const preset = CAM_PRESETS[$('camQuality').value] || CAM_PRESETS.balanced;
      if (camStream) {
        camStream.getTracks().forEach((t) => t.stop());
      }
      camStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: camFacing },
          width: { ideal: preset.w },
          height: { ideal: preset.h }
        },
        audio: false
      });
      const videoEl = $('camPreviewVideo');
      videoEl.srcObject = camStream;
      await videoEl.play().catch(() => {});

      const res = await api('/api/admin/live/camera/start', {
        method: 'POST',
        body: JSON.stringify({
          title: $('camTitle').value.trim() || 'Live Chantier — ACROW DZ',
          location: $('camLocation').value.trim() || 'Chantier ACROW DZ',
          description: 'Diffusion directe depuis la caméra du chantier.'
        })
      });
      state.live = res.live;
      camRunning = true;
      camStartAt = Date.now();
      camFramesSent = 0;
      setCamUI(true);
      updateLiveBadges();
      if (camTimerId) clearInterval(camTimerId);
      camTimerId = setInterval(() => {
        if ($('camTimer')) $('camTimer').textContent = formatElapsed(Date.now() - camStartAt);
      }, 1000);
      pumpCameraFrames();
      toast('Caméra en DIRECT sur Vidéos Projets en Cours !');
    } catch (err) {
      toast('Impossible d’ouvrir la caméra : ' + (err.message || 'permission refusée'), 'err');
      await stopPhoneCamera(false);
    }
  }

  async function stopPhoneCamera(notifyServer = true) {
    camRunning = false;
    if (camTimerId) {
      clearInterval(camTimerId);
      camTimerId = null;
    }
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
    }
    const videoEl = $('camPreviewVideo');
    if (videoEl) videoEl.srcObject = null;
    setCamUI(false);
    if (notifyServer) {
      try {
        const res = await api('/api/admin/live/camera/stop', { method: 'POST' });
        state.live = res.live;
        updateLiveBadges();
        toast('Diffusion caméra arrêtée.');
      } catch (_) {}
    }
  }

  if ($('camStartBtn')) $('camStartBtn').addEventListener('click', startPhoneCamera);
  if ($('camStopBtn')) $('camStopBtn').addEventListener('click', () => stopPhoneCamera(true));
  if ($('camFlipBtn')) {
    $('camFlipBtn').addEventListener('click', () => {
      camFacing = camFacing === 'environment' ? 'user' : 'environment';
      if (camRunning) startPhoneCamera();
    });
  }
  window.addEventListener('beforeunload', () => {
    if (camRunning) {
      camRunning = false;
      navigator.sendBeacon('/api/admin/live/camera/stop');
    }
  });

  // Catalogs
  function renderCatalogs() {
    const q = ($('catalogsSearch').value || '').toLowerCase();
    const rows = state.catalogs.filter((c) => !q || `${c.title} ${c.categoryName} ${c.norm}`.toLowerCase().includes(q));
    const tbody = $('catalogsTableBody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="adm-empty">Aucun catalogue trouvé.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map((c) => `
      <tr>
        <td><img src="${esc(c.cover || 'assets/images/logo.png')}" alt="" class="adm-thumb" onerror="this.src='assets/images/logo.png'" /></td>
        <td>#${esc(c.id)}</td>
        <td><strong>${esc(c.title)}</strong></td>
        <td>${esc(c.categoryName)}</td>
        <td>${esc(c.norm || '—')}</td>
        <td>${c.pdf ? `<a href="ebook-reader.html?pdf=${encodeURIComponent(c.pdf)}&title=${encodeURIComponent(c.title)}" target="_blank" class="adm-btn adm-btn--outline adm-btn--sm"><i class="bi bi-book-half"></i> Lire</a>` : '—'}</td>
        <td style="white-space:nowrap">
          <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-cat-edit="${esc(c.id)}"><i class="bi bi-pencil"></i></button>
          <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-cat-del="${esc(c.id)}"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-cat-edit]').forEach((btn) => {
      btn.addEventListener('click', () => openCatalogModal(state.catalogs.find((c) => String(c.id) === btn.dataset.catEdit)));
    });
    tbody.querySelectorAll('[data-cat-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Supprimer ce catalogue ?')) return;
        try {
          await api(`/api/admin/catalogs/${btn.dataset.catDel}`, { method: 'DELETE' });
          state.catalogs = state.catalogs.filter((c) => String(c.id) !== btn.dataset.catDel);
          renderOverview();
          renderCatalogs();
          toast('Catalogue supprimé');
        } catch (err) { toast(err.message, 'err'); }
      });
    });
  }
  function openCatalogModal(item) {
    const isEdit = !!item;
    openModal(isEdit ? 'Modifier le catalogue' : 'Ajouter un catalogue', `
      <form id="catForm">
        <div class="adm-field">
          <label class="adm-label">Titre *</label>
          <input name="title" class="adm-input" value="${esc(item ? item.title : '')}" required />
        </div>
        <div class="adm-form-grid">
          <div class="adm-field">
            <label class="adm-label">Catégorie</label>
            <select name="category" class="adm-select">
              <option value="walls" ${item && item.category === 'walls' ? 'selected' : ''}>Voiles &amp; Murs</option>
              <option value="slabs" ${item && item.category === 'slabs' ? 'selected' : ''}>Dalles &amp; Poutres</option>
              <option value="scaffolding" ${item && item.category === 'scaffolding' ? 'selected' : ''}>Échafaudages</option>
            </select>
          </div>
          <div class="adm-field">
            <label class="adm-label">Norme / Pression</label>
            <input name="norm" class="adm-input" value="${esc(item ? item.norm : '')}" placeholder="Ex: Pression 60 kN/m²" />
          </div>
        </div>
        <div class="adm-field">
          <label class="adm-label">Chemin du PDF</label>
          <input name="pdf" class="adm-input" value="${esc(item ? item.pdf : 'pdf/')}" />
        </div>
        <div class="adm-field">
          <label class="adm-label">Chemin de l'image couverture</label>
          <input name="cover" class="adm-input" value="${esc(item ? item.cover : 'assets/images/catalogs/')}" />
        </div>
        <div class="adm-modal-foot">
          <button type="button" class="adm-btn adm-btn--outline" id="cancelModalBtn">Annuler</button>
          <button type="submit" class="adm-btn adm-btn--danger">${isEdit ? 'Enregistrer' : 'Ajouter'}</button>
        </div>
      </form>
    `);
    $('cancelModalBtn').addEventListener('click', closeModal);
    $('catForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const catNames = { walls: 'Voiles & Murs', slabs: 'Dalles & Poutres', scaffolding: 'Échafaudages' };
      const category = fd.get('category');
      const body = {
        title: fd.get('title'),
        category,
        categoryName: catNames[category] || category,
        norm: fd.get('norm'),
        pdf: fd.get('pdf'),
        cover: fd.get('cover')
      };
      try {
        if (isEdit) {
          const res = await api(`/api/admin/catalogs/${item.id}`, { method: 'PUT', body: JSON.stringify(body) });
          const idx = state.catalogs.findIndex((c) => c.id === item.id);
          if (idx > -1) state.catalogs[idx] = res.item;
        } else {
          const res = await api('/api/admin/catalogs', { method: 'POST', body: JSON.stringify(body) });
          state.catalogs.push(res.item);
        }
        closeModal();
        renderOverview();
        renderCatalogs();
        toast(isEdit ? 'Catalogue mis à jour' : 'Catalogue ajouté');
      } catch (err) { toast(err.message, 'err'); }
    });
  }
  $('addCatalogBtn').addEventListener('click', () => openCatalogModal(null));
  $('catalogsSearch').addEventListener('input', renderCatalogs);

  // Projects
  function renderProjects() {
    const q = ($('projectsSearch').value || '').toLowerCase();
    const rows = state.projects.filter((p) => !q || `${p.title} ${p.client} ${p.sector} ${p.location}`.toLowerCase().includes(q));
    const tbody = $('projectsTableBody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="adm-empty">Aucun projet trouvé.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map((p) => `
      <tr>
        <td><img src="${esc(p.photo || 'assets/images/logo.png')}" alt="" class="adm-thumb" onerror="this.src='assets/images/logo.png'" /></td>
        <td><strong>${esc(p.title)}</strong></td>
        <td>${esc(p.client || '—')}</td>
        <td>${esc(p.sector || '—')}</td>
        <td>${esc(p.location || '—')}</td>
        <td style="white-space:nowrap">
          <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-proj-edit="${esc(p.id)}"><i class="bi bi-pencil"></i></button>
          <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-proj-del="${esc(p.id)}"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>
    `).join('');
    tbody.querySelectorAll('[data-proj-edit]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(state.projects.find((p) => String(p.id) === btn.dataset.projEdit)));
    });
    tbody.querySelectorAll('[data-proj-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Supprimer ce projet ?')) return;
        try {
          await api(`/api/admin/projects/${btn.dataset.projDel}`, { method: 'DELETE' });
          state.projects = state.projects.filter((p) => String(p.id) !== btn.dataset.projDel);
          renderOverview();
          renderProjects();
          toast('Projet supprimé');
        } catch (err) { toast(err.message, 'err'); }
      });
    });
  }
  function openProjectModal(item) {
    const isEdit = !!item;
    openModal(isEdit ? 'Modifier le projet' : 'Ajouter un projet', `
      <form id="projForm">
        <div class="adm-field">
          <label class="adm-label">Titre du chantier *</label>
          <input name="title" class="adm-input" value="${esc(item ? item.title : '')}" required />
        </div>
        <div class="adm-form-grid">
          <div class="adm-field">
            <label class="adm-label">Client</label>
            <input name="client" class="adm-input" value="${esc(item ? item.client : '')}" placeholder="Ex: COSIDER, GCB..." />
          </div>
          <div class="adm-field">
            <label class="adm-label">Secteur</label>
            <select name="sector" class="adm-select">
              <option ${item && item.sector === 'Bâtiments & Silos' ? 'selected' : ''}>Bâtiments &amp; Silos</option>
              <option ${item && item.sector === 'Infrastructures & Rail' ? 'selected' : ''}>Infrastructures &amp; Rail</option>
              <option ${item && item.sector === 'Énergie & Pétrole' ? 'selected' : ''}>Énergie &amp; Pétrole</option>
              <option ${item && item.sector === 'Barrages & Eau' ? 'selected' : ''}>Barrages &amp; Eau</option>
            </select>
          </div>
        </div>
        <div class="adm-form-grid">
          <div class="adm-field">
            <label class="adm-label">Wilaya / Lieu</label>
            <input name="location" class="adm-input" value="${esc(item ? item.location : '')}" />
          </div>
          <div class="adm-field">
            <label class="adm-label">Chemin photo principale</label>
            <input name="photo" class="adm-input" value="${esc(item ? item.photo : 'assets/images/projects/')}" />
          </div>
        </div>
        <div class="adm-modal-foot">
          <button type="button" class="adm-btn adm-btn--outline" id="cancelModalBtn">Annuler</button>
          <button type="submit" class="adm-btn adm-btn--danger">${isEdit ? 'Enregistrer' : 'Ajouter'}</button>
        </div>
      </form>
    `);
    $('cancelModalBtn').addEventListener('click', closeModal);
    $('projForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = {
        title: fd.get('title'),
        client: fd.get('client'),
        sector: fd.get('sector'),
        location: fd.get('location'),
        photo: fd.get('photo')
      };
      try {
        if (isEdit) {
          const res = await api(`/api/admin/projects/${item.id}`, { method: 'PUT', body: JSON.stringify(body) });
          const idx = state.projects.findIndex((p) => p.id === item.id);
          if (idx > -1) state.projects[idx] = res.item;
        } else {
          const res = await api('/api/admin/projects', { method: 'POST', body: JSON.stringify(body) });
          state.projects.push(res.item);
        }
        closeModal();
        renderOverview();
        renderProjects();
        toast(isEdit ? 'Projet mis à jour' : 'Projet ajouté');
      } catch (err) { toast(err.message, 'err'); }
    });
  }
  $('addProjectBtn').addEventListener('click', () => openProjectModal(null));
  if ($('dashAddCatalogBtn')) $('dashAddCatalogBtn').addEventListener('click', () => openCatalogModal(null));
  if ($('dashAddProjectBtn')) $('dashAddProjectBtn').addEventListener('click', () => openProjectModal(null));
  $('projectsSearch').addEventListener('input', renderProjects);

  // Clients / Partners CRUD
  function renderClients() {
    const q = ($('clientsSearch') ? $('clientsSearch').value : '').toLowerCase();
    const rows = state.clients.filter((c) => !q || `${c.name} ${c.sector} ${c.logo}`.toLowerCase().includes(q));
    const tbody = $('clientsTableBody');
    if (!tbody) return;
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="adm-empty">Aucun partenaire trouvé.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map((c) => `
      <tr>
        <td><img src="${esc(c.logo || 'assets/images/logo.png')}" alt="" class="adm-thumb" style="object-fit:contain;padding:4px;background:#fff;" onerror="this.src='assets/images/logo.png'" /></td>
        <td>#${esc(c.id)}</td>
        <td><strong>${esc(c.name)}</strong></td>
        <td>${esc(c.sector || 'BTP & Industrie')}</td>
        <td style="font-size:0.75rem;color:#64748b;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.logo)}</td>
        <td style="white-space:nowrap">
          <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-cli-edit="${esc(c.id)}"><i class="bi bi-pencil"></i></button>
          <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-cli-del="${esc(c.id)}"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>
    `).join('');
    tbody.querySelectorAll('[data-cli-edit]').forEach((b) => {
      b.addEventListener('click', () => openClientModal(state.clients.find((c) => String(c.id) === b.dataset.cliEdit)));
    });
    tbody.querySelectorAll('[data-cli-del]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!confirm('Supprimer ce client / logo ?')) return;
        try {
          await api(`/api/admin/clients/${b.dataset.cliDel}`, { method: 'DELETE' });
          state.clients = state.clients.filter((c) => String(c.id) !== b.dataset.cliDel);
          renderOverview(); renderClients(); toast('Client supprimé');
        } catch (err) { toast(err.message, 'err'); }
      });
    });
  }
  function openClientModal(item) {
    const isEdit = !!item;
    openModal(isEdit ? 'Modifier le client / logo' : 'Ajouter un client / logo', `
      <form id="cliForm">
        <div class="adm-field"><label class="adm-label">Nom de la société *</label><input name="name" class="adm-input" value="${esc(item ? item.name : '')}" required /></div>
        <div class="adm-field"><label class="adm-label">Secteur</label><input name="sector" class="adm-input" value="${esc(item ? item.sector : 'BTP & Industrie')}" /></div>
        <div class="adm-field"><label class="adm-label">Chemin ou URL du logo *</label><input name="logo" class="adm-input" value="${esc(item ? item.logo : 'assets/images/clients/')}" required /></div>
        <div class="adm-modal-foot">
          <button type="button" class="adm-btn adm-btn--outline" id="cancelModalBtn">Annuler</button>
          <button type="submit" class="adm-btn adm-btn--danger">${isEdit ? 'Enregistrer' : 'Ajouter'}</button>
        </div>
      </form>
    `);
    $('cancelModalBtn').addEventListener('click', closeModal);
    $('cliForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = { name: fd.get('name'), sector: fd.get('sector'), logo: fd.get('logo') };
      try {
        if (isEdit) {
          const res = await api(`/api/admin/clients/${item.id}`, { method: 'PUT', body: JSON.stringify(body) });
          const idx = state.clients.findIndex((c) => c.id === item.id);
          if (idx > -1) state.clients[idx] = res.item;
        } else {
          const res = await api('/api/admin/clients', { method: 'POST', body: JSON.stringify(body) });
          state.clients.push(res.item);
        }
        closeModal(); renderOverview(); renderClients(); toast(isEdit ? 'Client mis à jour' : 'Client ajouté');
      } catch (err) { toast(err.message, 'err'); }
    });
  }
  if ($('addClientBtn')) $('addClientBtn').addEventListener('click', () => openClientModal(null));
  if ($('clientsSearch')) $('clientsSearch').addEventListener('input', renderClients);

  // Videos CRUD
  function renderVideos() {
    const tbody = $('videosTableBody');
    if (!tbody) return;
    if (!state.videos.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="adm-empty">Aucune vidéo enregistrée.</td></tr>';
      return;
    }
    tbody.innerHTML = state.videos.map((v) => `
      <tr>
        <td><img src="${esc(v.poster || 'assets/images/logo.png')}" alt="" class="adm-thumb" onerror="this.src='assets/images/logo.png'" /></td>
        <td><strong>${esc(v.title)}</strong></td>
        <td>${esc(v.client)}<br><small style="color:#64748b">${esc(v.location)}</small></td>
        <td>${esc(v.duration || '—')}</td>
        <td>${esc(v.systems || '—')}</td>
        <td style="white-space:nowrap">
          <button type="button" class="adm-btn adm-btn--outline adm-btn--sm" data-vid-edit="${esc(v.id)}"><i class="bi bi-pencil"></i></button>
          <button type="button" class="adm-btn adm-btn--ghost-danger adm-btn--sm" data-vid-del="${esc(v.id)}"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>
    `).join('');
    tbody.querySelectorAll('[data-vid-edit]').forEach((b) => {
      b.addEventListener('click', () => openVideoModal(state.videos.find((v) => String(v.id) === b.dataset.vidEdit)));
    });
    tbody.querySelectorAll('[data-vid-del]').forEach((b) => {
      b.addEventListener('click', async () => {
        if (!confirm('Supprimer cette vidéo ?')) return;
        try {
          await api(`/api/admin/videos/${b.dataset.vidDel}`, { method: 'DELETE' });
          state.videos = state.videos.filter((v) => String(v.id) !== b.dataset.vidDel);
          renderOverview(); renderVideos(); toast('Vidéo supprimée');
        } catch (err) { toast(err.message, 'err'); }
      });
    });
  }
  function openVideoModal(item) {
    const isEdit = !!item;
    openModal(isEdit ? 'Modifier la vidéo' : 'Ajouter une vidéo chantier', `
      <form id="vidForm">
        <div class="adm-field"><label class="adm-label">Titre *</label><input name="title" class="adm-input" value="${esc(item ? item.title : '')}" required /></div>
        <div class="adm-form-grid">
          <div class="adm-field"><label class="adm-label">Client</label><input name="client" class="adm-input" value="${esc(item ? item.client : '')}" /></div>
          <div class="adm-field"><label class="adm-label">Localisation</label><input name="location" class="adm-input" value="${esc(item ? item.location : '')}" /></div>
        </div>
        <div class="adm-form-grid">
          <div class="adm-field"><label class="adm-label">Durée / Format</label><input name="duration" class="adm-input" value="${esc(item ? item.duration : 'Full HD 1080p')}" /></div>
          <div class="adm-field"><label class="adm-label">Systèmes ACROW</label><input name="systems" class="adm-input" value="${esc(item ? item.systems : '')}" /></div>
        </div>
        <div class="adm-field"><label class="adm-label">Chemin vidéo MP4</label><input name="src" class="adm-input" value="${esc(item ? item.src : 'assets/videos/')}" /></div>
        <div class="adm-field"><label class="adm-label">Image miniature (poster)</label><input name="poster" class="adm-input" value="${esc(item ? item.poster : 'assets/images/projects/')}" /></div>
        <div class="adm-modal-foot">
          <button type="button" class="adm-btn adm-btn--outline" id="cancelModalBtn">Annuler</button>
          <button type="submit" class="adm-btn adm-btn--danger">${isEdit ? 'Enregistrer' : 'Ajouter'}</button>
        </div>
      </form>
    `);
    $('cancelModalBtn').addEventListener('click', closeModal);
    $('vidForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = {};
      for (const [k, v] of fd.entries()) body[k] = v;
      try {
        if (isEdit) {
          const res = await api(`/api/admin/videos/${item.id}`, { method: 'PUT', body: JSON.stringify(body) });
          const idx = state.videos.findIndex((v) => v.id === item.id);
          if (idx > -1) state.videos[idx] = res.item;
        } else {
          const res = await api('/api/admin/videos', { method: 'POST', body: JSON.stringify(body) });
          state.videos.push(res.item);
        }
        closeModal(); renderOverview(); renderVideos(); toast(isEdit ? 'Vidéo mise à jour' : 'Vidéo ajoutée');
      } catch (err) { toast(err.message, 'err'); }
    });
  }
  if ($('addVideoBtn')) $('addVideoBtn').addEventListener('click', () => openVideoModal(null));

  // Settings & Password
  function renderSettings() {
    const form = $('settingsForm');
    Object.keys(state.settings || {}).forEach((k) => {
      if (form.elements[k]) form.elements[k].value = state.settings[k];
    });
  }
  $('settingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {};
    for (const [k, v] of fd.entries()) body[k] = v;
    try {
      const res = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(body) });
      state.settings = res.settings;
      toast('Paramètres enregistrés');
    } catch (err) { toast(err.message, 'err'); }
  });
  $('passwordForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('/api/admin/password', {
        method: 'POST',
        body: JSON.stringify({
          username: fd.get('username'),
          currentPassword: fd.get('currentPassword'),
          newPassword: fd.get('newPassword')
        })
      });
      e.target.reset();
      toast('Mot de passe mis à jour avec succès');
    } catch (err) { toast(err.message, 'err'); }
  });

  // Load all data
  async function loadAllData() {
    const [overview, leads, catalogs, projects, clients, videos, settings, live] = await Promise.all([
      api('/api/admin/overview'),
      api('/api/admin/leads'),
      api('/api/admin/catalogs'),
      api('/api/admin/projects'),
      api('/api/admin/clients'),
      api('/api/admin/videos'),
      api('/api/admin/settings'),
      api('/api/admin/live')
    ]);
    state.overview = overview || {};
    state.leads = Array.isArray(leads) ? leads : [];
    state.catalogs = Array.isArray(catalogs) ? catalogs : [];
    state.projects = Array.isArray(projects) ? projects : [];
    state.clients = Array.isArray(clients) ? clients : [];
    state.videos = Array.isArray(videos) ? videos : [];
    state.settings = settings || {};
    state.live = live || { active: false };
    renderOverview();
    renderLeads();
    renderLiveForm();
    renderCatalogs();
    renderProjects();
    renderClients();
    renderVideos();
    renderSettings();
  }

  // Boot
  (async function init() {
    try {
      await api('/api/admin/me');
      showApp();
      await loadAllData();
    } catch (_) {
      showLogin();
    }
  })();
})();
