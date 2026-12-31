
/* 登录表单：使用平台 Api 契约，由设计页自己决定页面与路由。 */
(function () {
  'use strict';
  var form = document.getElementById('loginForm');
  if (!form) return;
  var email = document.getElementById('email');
  var code = document.getElementById('code');
  var step = document.getElementById('codeStep');
  var send = document.getElementById('sendCode');
  var verify = document.getElementById('verifyCode');
  var msg = document.getElementById('authMsg');
  if (!window.Api) return;
  function say(text, bad) { if (!msg) return; msg.className = 'auth-msg' + (bad ? ' bad' : ''); msg.textContent = text; }
  async function doSend() {
    var value = email.value.trim();
    if (!email.checkValidity()) { say('请填写正确的邮箱', true); email.focus(); return; }
    send.disabled = true; say('发送中…', false);
    try { await Api.sendCode(value); step.hidden = false; code.focus(); say('验证码已发送，请查收邮箱', false); }
    catch (e) { say((e && e.message) || '验证码发送失败', true); }
    finally { send.disabled = false; }
  }
  async function doVerify() {
    var value = code.value.replace(/\D/g, '');
    if (value.length !== 6) { say('请填写 6 位验证码', true); code.focus(); return; }
    verify.disabled = true; say('登录中…', false);
    try {
      var result = await Api.verify({ email: email.value.trim(), code: value });
      Api.setToken(result.session_token);
      if (window.AppData) AppData.sessionChanged();
      if (result.user && window.AppData) AppData.me.save({ user: result.user });
      location.replace('index.html');
    } catch (e) { say((e && e.message) || '登录失败', true); verify.disabled = false; }
  }
  send.onclick = doSend;
  verify.onclick = doVerify;
  email.onkeydown = function (e) { if (e.key === 'Enter') doSend(); };
  code.onkeydown = function (e) { if (e.key === 'Enter') doVerify(); };
})();
