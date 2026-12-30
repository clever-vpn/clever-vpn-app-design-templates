/* VPN · 设计原型交互（仅用于设计演示；生产实现由 app-studio 接回 bridge/AppData） */
(function () {
  var app = document.querySelector('.app');
  if (!app) return;

  function $(id) { return document.getElementById(id); }
  var toastEl = $('toast');
  var toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  // ── 连接主屏 ─────────────────────────────────────────────
  var connect = $('connect');
  var connectTimer = 0;
  var state = app.getAttribute('data-conn') || 'disconnected';

  function paintConn() {
    app.setAttribute('data-conn', state);
    var label = $('connect-label');
    var status = $('status-text');
    var title = $('conn-title');
    var note = $('state-note');
    var button = $('connect');
    var line = $('route-label') ? $('route-label').textContent : '当前线路';
    if (label) label.textContent = state === 'connected' ? '断开' : state === 'connecting' ? '取消' : '连接';
    if (status) status.textContent = state === 'connected' ? '已连接' : state === 'connecting' ? '连接中' : '未连接';
    if (title) title.textContent = state === 'connected' ? '已连接' : state === 'connecting' ? '正在连接' : '未连接';
    if (note) {
      note.textContent = state === 'connected'
        ? '流量已经通过 ' + line + ' 加密'
        : state === 'connecting'
          ? '正在建立安全通道…'
          : '选择线路后，一键建立安全通道';
    }
    if (button) button.setAttribute('aria-label', state === 'connected' ? '断开连接' : state === 'connecting' ? '取消连接' : '连接');
  }
  if (connect) {
    paintConn();
    connect.addEventListener('click', function () {
      clearTimeout(connectTimer);
      if (state === 'connected') {
        state = 'disconnected'; paintConn(); return;
      }
      if (state === 'connecting') {
        state = 'disconnected'; paintConn(); return;
      }
      state = 'connecting'; paintConn();
      connectTimer = setTimeout(function () {
        if (state === 'connecting') { state = 'connected'; paintConn(); }
      }, 1100);
    });
  }

  function setRoute(row) {
    if (!row) return;
    var label = row.getAttribute('data-line-label') || '香港 01';
    var flag = row.getAttribute('data-line-flag') || 'HK';
    var factor = row.getAttribute('data-line-factor') || 'x1';
    var routeLabel = $('route-label');
    var routeFlag = $('route-flag');
    var routeFactor = $('route-factor');
    if (routeLabel) routeLabel.textContent = label;
    if (routeFlag) routeFlag.textContent = flag;
    if (routeFactor) routeFactor.textContent = factor;
    document.querySelectorAll('.list-row[data-line-id]').forEach(function (el) {
      el.classList.toggle('is-on', el === row);
    });
    try { localStorage.setItem('vpn-design.line', label); } catch (e) { /* design-only */ }
    if (state === 'connected') paintConn();
  }

  var recentRows = Array.prototype.slice.call(document.querySelectorAll('.list-row[data-line-id]'));
  var savedLine = '';
  try { savedLine = localStorage.getItem('vpn-design.line') || ''; } catch (e) { savedLine = ''; }
  if (recentRows.length) {
    var initial = recentRows.find(function (row) { return row.getAttribute('data-line-label') === savedLine; }) || recentRows[0];
    setRoute(initial);
    recentRows.forEach(function (row) {
      row.addEventListener('click', function () { setRoute(row); toast('已选择 ' + row.getAttribute('data-line-label')); });
    });
  }

  // ── 线路页 ───────────────────────────────────────────────
  var lineRows = Array.prototype.slice.call(document.querySelectorAll('.line-row'));
  if (lineRows.length) {
    var selected = lineRows.find(function (row) { return row.getAttribute('aria-checked') === 'true'; }) || lineRows[0];
    lineRows.forEach(function (row) {
      row.addEventListener('click', function () {
        lineRows.forEach(function (other) { other.setAttribute('aria-checked', other === row ? 'true' : 'false'); });
        try { localStorage.setItem('vpn-design.line', row.getAttribute('data-line-label') || ''); } catch (e) { /* design-only */ }
        toast('已选择 ' + row.getAttribute('data-line-label'));
      });
    });
    var search = $('line-search');
    if (search) {
      search.addEventListener('input', function () {
        var q = search.value.trim().toLowerCase();
        lineRows.forEach(function (row) {
          var hay = (row.getAttribute('data-search') || row.textContent || '').toLowerCase();
          row.hidden = !!q && hay.indexOf(q) < 0;
        });
      });
    }
    var refresh = $('refresh-lines');
    if (refresh) refresh.addEventListener('click', function () { toast('线路已刷新（设计样例）'); });
  }

  // ── 套餐 / 通用提示 ────────────────────────────────────────
  document.querySelectorAll('[data-plan]').forEach(function (button) {
    button.addEventListener('click', function () {
      var card = button.closest('.plan');
      var name = card ? (card.querySelector('.plan-name h3') || {}).textContent : '';
      toast((name || '套餐') + ' · 已选择；支付与开通沿用现有流程');
    });
  });
  document.querySelectorAll('[data-toast]').forEach(function (button) {
    button.addEventListener('click', function () { toast(button.getAttribute('data-toast')); });
  });

  // ── 设置 ─────────────────────────────────────────────────
  var protocolRows = Array.prototype.slice.call(document.querySelectorAll('.option-row[data-protocol]'));
  protocolRows.forEach(function (row) {
    row.addEventListener('click', function () {
      protocolRows.forEach(function (other) { other.setAttribute('aria-checked', other === row ? 'true' : 'false'); });
      var name = (row.querySelector('b') || {}).textContent || row.getAttribute('data-protocol');
      toast('协议：' + name);
    });
  });
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-set]'));
  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-theme-set');
      themeButtons.forEach(function (other) { other.setAttribute('aria-pressed', other === button ? 'true' : 'false'); });
      if (value === 'auto') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', value);
      toast('外观：' + (button.textContent || '').trim());
    });
  });
})();
