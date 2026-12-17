/**
 * Belíssima Spa - Admin Panel
 * ------------------------------------------------------------------
 * Lê e actualiza agendamentos no Google Sheets através do Apps Script.
 *
 * CONFIG:
 * 1. ADMIN_PASSWORD: palavra-passe simples do painel.
 * 2. APPS_SCRIPT_URL: URL do Web App (já configurado com o link fornecido).
 *
 * O Apps Script precisa de suportar:
 * - GET  ?action=list&password=xxx  -> { ok:true, bookings:[...] }
 * - POST { action:'update', password, row, status }
 */
(function () {
  'use strict';

  // Remove a palavra-passe do URL se alguma versão antiga a tiver colocado em ?password=
  if (window.location.search && /[?&]password=/i.test(window.location.search)) {
    history.replaceState(null, '', window.location.pathname);
  }

  const ADMIN_PASSWORD = 'adminbelissima2026'; // <-- alterar
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxI74D6L7-ejGmkTZzAr2ZYTn9f-kAQqJIIQQ-3-863_ip3ka6WPQbalvySgOSWMbIwRA/exec';

  const loginScreen = document.getElementById('loginScreen');
  const dashboardScreen = document.getElementById('dashboardScreen');
  const loginForm = document.getElementById('loginForm');
  const loginMessage = document.getElementById('loginMessage');
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const apiStatus = document.getElementById('apiStatus');
  const refreshBtn = document.getElementById('refreshBtn');
  const bookingsBody = document.getElementById('bookingsBody');
  const dashboardMessage = document.getElementById('dashboardMessage');
  const filterStatus = document.getElementById('filterStatus');
  const filterDate = document.getElementById('filterDate');
  const filterSearch = document.getElementById('filterSearch');

  const statTotal = document.getElementById('statTotal');
  const statPending = document.getElementById('statPending');
  const statConfirmed = document.getElementById('statConfirmed');
  const statCancelled = document.getElementById('statCancelled');

  let bookings = [];
  let currentStatusFilter = '';
  let currentDateFilter = '';
  let currentSearch = '';

  function setMessage(element, message, type) {
    if (!element) return;
    element.textContent = message || '';
    element.className = 'admin-feedback' + (type ? ' ' + type : '');
    if (element === loginMessage && type) {
      element.className = 'admin-form-message ' + type;
    }
  }

  function setApiStatus(state, text) {
    if (!apiStatus) return;
    apiStatus.className = 'admin-status' + (state ? ' ' + state : '');
    apiStatus.innerHTML = '<span class="status-dot"></span> ' + text;
  }

  function showDashboard() {
    loginScreen.hidden = true;
    dashboardScreen.hidden = false;
    logoutBtn.hidden = false;
    loadBookings();
  }

  function showLogin() {
    loginScreen.hidden = false;
    dashboardScreen.hidden = true;
    logoutBtn.hidden = true;
    bookings = [];
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeStatus(status) {
    return String(status || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  async function loadBookings() {
    if (!bookingsBody) return;
    setMessage(dashboardMessage, 'A carregar agendamentos...', '');
    bookingsBody.innerHTML = '<tr><td colspan="8" class="admin-empty">A carregar agendamentos...</td></tr>';

    try {
      const url = APPS_SCRIPT_URL + '?action=list&password=' + encodeURIComponent(ADMIN_PASSWORD) + '&_=' + Date.now();
      const response = await fetch(url, { method: 'GET', redirect: 'follow' });

      if (!response.ok) {
        throw new Error('Erro HTTP ' + response.status);
      }

      const result = await response.json();

      if (!result.ok) {
        throw new Error(result.message || 'Não foi possível carregar os agendamentos.');
      }

      bookings = Array.isArray(result.bookings) ? result.bookings : [];
      setApiStatus('online', 'Ligado ao Sheets');
      setMessage(dashboardMessage, bookings.length + ' agendamento(s) carregado(s).', 'success');
      renderBookings();
    } catch (error) {
      setApiStatus('offline', 'Sem ligação');
      setMessage(dashboardMessage, 'Erro ao carregar: ' + error.message, 'error');
      bookingsBody.innerHTML = '<tr><td colspan="8" class="admin-empty">Não foi possível carregar os agendamentos.</td></tr>';
    }
  }

  function renderBookings() {
    const filtered = bookings.filter(function (booking) {
      const status = String(booking.estado || 'Pendente');
      if (currentStatusFilter && status !== currentStatusFilter) return false;
      if (currentDateFilter && toDateOnly(booking.dataPretendida) !== currentDateFilter) return false;
      if (currentSearch) {
        const haystack = [booking.nome, booking.telefone, booking.servico, booking.observacoes]
          .join(' ').toLowerCase();
        if (!haystack.includes(currentSearch.toLowerCase())) return false;
      }
      return true;
    });

    updateStats(filtered);

    if (!filtered.length) {
      bookingsBody.innerHTML = '<tr><td colspan="8" class="admin-empty">Nenhum agendamento encontrado.</td></tr>';
      return;
    }

    bookingsBody.innerHTML = filtered.map(function (booking) {
      const row = Number(booking.row) || 0;
      const status = String(booking.estado || 'Pendente');
      const statusClass = 'badge--' + normalizeStatus(status).replace(/\s+/g, '-');
      const received = formatDateTime(booking.dataHora);
      const date = formatDate(booking.dataPretendida);
      const time = escapeHtml(formatTimeOnly(booking.horaPretendida));
      const phone = String(booking.telefone || '').replace(/[^\d+]/g, '');
      const waLink = phone ? 'https://wa.me/' + phone.replace('+', '') : '#';

      return [
        '<tr>',
        '<td>' + escapeHtml(received) + '</td>',
        '<td><strong>' + escapeHtml(booking.nome || '') + '</strong></td>',
        '<td>' + (phone ? '<a href="' + waLink + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(booking.telefone) + '</a>' : '-') + '</td>',
        '<td>' + escapeHtml(booking.servico || '') + '</td>',
        '<td>' + escapeHtml(date) + '<br><strong>' + time + '</strong></td>',
        '<td class="admin-cell-notes">' + escapeHtml(booking.observacoes || '-') + '</td>',
        '<td><span class="badge ' + statusClass + '">' + escapeHtml(status) + '</span></td>',
        '<td>',
        '<div class="admin-actions-cell">',
        '<button type="button" class="admin-btn admin-btn--primary admin-btn--small" data-action="confirm" data-row="' + row + '">Confirmar</button>',
        '<button type="button" class="admin-btn admin-btn--ghost admin-btn--small" data-action="cancel" data-row="' + row + '">Cancelar</button>',
        '<button type="button" class="admin-btn admin-btn--ghost admin-btn--small" data-action="done" data-row="' + row + '">Concluído</button>',
        '</div>',
        '</td>',
        '</tr>'
      ].join('');
    }).join('');
  }

  function updateStats(list) {
    const counts = { total: list.length, pendente: 0, confirmado: 0, cancelado: 0 };
    list.forEach(function (booking) {
      const status = normalizeStatus(booking.estado);
      if (status === 'pendente') counts.pendente++;
      if (status === 'confirmado') counts.confirmado++;
      if (status === 'cancelado') counts.cancelado++;
    });
    statTotal.textContent = counts.total;
    statPending.textContent = counts.pendente;
    statConfirmed.textContent = counts.confirmado;
    statCancelled.textContent = counts.cancelado;
  }

  // O Apps Script pode devolver datas como strings ISO (Date do Sheets).
  function toDateOnly(value) {
    if (!value) return '';
    const str = String(value);
    const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return match[1] + '-' + match[2] + '-' + match[3];
    const date = new Date(str);
    if (isNaN(date.getTime())) return '';
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }

  function formatDate(value) {
    const dateOnly = toDateOnly(value);
    if (!dateOnly) return '-';
    const parts = dateOnly.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function formatTimeOnly(value) {
    if (!value) return '-';
    const str = String(value);
    const match = str.match(/(\d{2}):(\d{2})/);
    if (match) return match[1] + ':' + match[2];
    return str;
  }

  function formatDateTime(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (isNaN(date.getTime())) return escapeHtml(value);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return day + '/' + month + '/' + year + ' ' + hours + ':' + minutes;
  }

  async function updateStatus(row, status) {
    if (!row) {
      setMessage(dashboardMessage, 'Não foi possível identificar a linha do agendamento.', 'error');
      return;
    }

    setMessage(dashboardMessage, 'A actualizar estado...', '');
    try {
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'update',
          password: ADMIN_PASSWORD,
          row: row,
          status: status
        }),
        redirect: 'follow'
      });

      if (!response.ok) throw new Error('Erro HTTP ' + response.status);
      const result = await response.json();
      if (!result.ok) throw new Error(result.message || 'Falha ao actualizar.');

      setMessage(dashboardMessage, 'Estado actualizado para: ' + status, 'success');
      await loadBookings();
    } catch (error) {
      setMessage(dashboardMessage, 'Erro ao actualizar: ' + error.message, 'error');
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const password = document.getElementById('password').value;
      setMessage(loginMessage, '', '');
      if (!password) {
        setMessage(loginMessage, 'Introduza a palavra-passe.', 'error');
        return;
      }
      if (password !== ADMIN_PASSWORD) {
        setMessage(loginMessage, 'Palavra-passe incorrecta.', 'error');
        return;
      }
      setMessage(loginMessage, 'Acesso autorizado.', 'success');
      loginBtn.disabled = true;
      setTimeout(function () {
        loginBtn.disabled = false;
        showDashboard();
      }, 250);
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      showLogin();
      const passwordInput = document.getElementById('password');
      if (passwordInput) {
        passwordInput.value = '';
        passwordInput.focus();
      }
    });
  }

  if (refreshBtn) refreshBtn.addEventListener('click', loadBookings);

  if (filterStatus) {
    filterStatus.addEventListener('change', function () {
      currentStatusFilter = filterStatus.value;
      renderBookings();
    });
  }

  if (filterDate) {
    filterDate.addEventListener('change', function () {
      currentDateFilter = filterDate.value;
      renderBookings();
    });
  }

  if (filterSearch) {
    filterSearch.addEventListener('input', function () {
      currentSearch = filterSearch.value.trim();
      renderBookings();
    });
  }

  if (bookingsBody) {
    bookingsBody.addEventListener('click', function (e) {
      const button = e.target.closest('button[data-action]');
      if (!button) return;
      const row = Number(button.dataset.row);
      const action = button.dataset.action;
      const status = action === 'confirm' ? 'Confirmado' : action === 'cancel' ? 'Cancelado' : 'Concluído';
      updateStatus(row, status);
    });
  }

  setApiStatus('', 'A aguardar acesso');
})();
