
/* 设计拥有的认证路由：登录/欢迎页和已登录页的跳转由设计决定。 */
(function () {
  'use strict';
  if (!window.Api) return;
  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  var isPublic = file === 'welcome.html' || file === 'login.html';
  if (!isPublic && !Api.hasToken()) { location.replace('welcome.html'); return; }
  if (isPublic && Api.hasToken()) { location.replace('index.html'); return; }
  document.addEventListener('click', function (event) {
    var target = event.target && event.target.closest ? event.target.closest('[data-logout]') : null;
    if (!target) return;
    event.preventDefault();
    Promise.resolve(Api.logout()).catch(function () {}).then(function () {
      try { Api.clearToken(); } catch (e) {}
      if (window.AppData) AppData.sessionChanged();
      location.replace('welcome.html');
    });
  });
})();
