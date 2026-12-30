/**
 * @OnlyCurrentDoc
 * 매쓰런 문제집: 학생 아이디와 푼 기록을 이 구글 시트에 저장합니다.
 * 처음 한 번: 시트를 새로고침 → 맨 위 "매쓰런" 메뉴 → "선생님 비밀번호 정하기"
 * 그다음: 배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자)
 */
var S_HEAD = ['아이디', '이름', '학년', '(안 씀)', '상태', '만든 날'];
var L_HEAD = ['시각', '아이디', '이름', '문제집', '문제', '답', '결과', '기록 번호'];
var N_HEAD = ['시각', '아이디', '문제', '풀이 글'];
var A_HEAD = ['시각', '아이디', '이름', '화면', '항목', '걸린 초', '조작', '기록 번호'];
var W_HEAD = ['넣은 때', '아이디', '날짜', '제목', '문제', '번호'];
// 학생은 아이디만으로 들어온다. 그래서 학생에게 보내는 답에는 이름과 공책 사진을 넣지 않는다
var IDOK = /^[가-힣a-z0-9_-]{2,20}$/;
function tidy(v) { return String(v || '').normalize('NFC').trim().toLowerCase(); }
var CHUNK = 45000, NOTE_MAX = 400000;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('매쓰런').addItem('선생님 비밀번호 정하기', 'setTeacherPassword').addToUi();
}
function setTeacherPassword() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('선생님 비밀번호', '선생님 화면에 들어갈 때 쓸 비밀번호를 8자 이상으로 적어 주세요.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var p = r.getResponseText().trim();
  if (p.length < 8) { ui.alert('8자 이상으로 다시 정해 주세요.'); return; }
  saveTeacherPassword(p);
  ui.alert('정했어요. 이제 배포하면 됩니다.');
}
function saveTeacherPassword(p) {
  var P = PropertiesService.getScriptProperties();
  if (!P.getProperty('secret')) P.setProperty('secret', Utilities.getUuid() + Utilities.getUuid());
  P.setProperty('teacher', sign('pw|' + p));
  sheet('학생', S_HEAD); sheet('답 기록', L_HEAD); sheet('풀이', N_HEAD);
}

function doGet() { return out({ ok: true, app: 'mathrun' }); }
function doPost(e) {
  try { return out(handle(JSON.parse(e.postData.contents))); }
  catch (err) { console.error(err); return out({ error: 'server' }); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function sheet(name, head) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.getRange(1, 1, 1, head.length).setValues([head]); s.setFrozenRows(1); }
  return s;
}
// 시트에 줄이 모자라면 늘린다
function room(s, last) { var m = s.getMaxRows(); if (last > m) s.insertRowsAfter(m, last - m + 200); }
function rows(s) { return s.getDataRange().getValues().slice(1); }
// 시트가 3/4를 날짜로, =로 시작하는 글을 수식으로 바꾸지 않게 글자로 넣는다
function t(v) { return "'" + String(v === undefined || v === null ? '' : v); }
function sign(x) {
  var k = PropertiesService.getScriptProperties().getProperty('secret');
  if (!k) throw new Error('선생님 비밀번호를 먼저 정해 주세요');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(x, k, Utilities.Charset.UTF_8));
}
function students() {
  return rows(sheet('학생', S_HEAD)).map(function (r, i) {
    return { row: i + 2, id: tidy(r[0]), name: String(r[1]), grade: String(r[2]), on: String(r[4]) !== '중지' };
  }).filter(function (x) { return x.id; });
}
function student(id) { return students().filter(function (x) { return x.id === id; })[0]; }
// 표: 만료 시각까지 쓰는 서명. 선생님 비밀번호가 바뀌면 선생님의 예전 표는 못 쓴다
function ticket(who, pw, days) { var e = Date.now() + days * 864e5; return [who, e, sign([who, e, pw].join('|'))].join('.'); }
function whois(tk) {
  var p = String(tk || '').split('.');
  if (p.length !== 3 || !(Number(p[1]) > Date.now())) return null;
  if (p[0] === '*') return sign(['*', p[1], PropertiesService.getScriptProperties().getProperty('teacher')].join('|')) === p[2] ? { teacher: true } : null;
  var s = student(p[0]);
  return s && s.on && sign([s.id, p[1], 'student'].join('|')) === p[2] ? s : null;
}
function locked(who) { return Number(CacheService.getScriptCache().get('f' + who) || 0) >= 10; }
function failed(who) { var c = CacheService.getScriptCache(); c.put('f' + who, String(Number(c.get('f' + who) || 0) + 1), 600); }

function withLock(f) {
  var l = LockService.getScriptLock(); l.waitLock(20000);
  try { return f(); } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}
function logOf(id) {
  var seen = {};
  return rows(sheet('답 기록', L_HEAD)).filter(function (r) {
    var k = r[1] + '|' + r[7]; if (!r[1] || (id && r[1] !== id) || seen[k]) return false; return (seen[k] = 1);
  }).map(function (r) { return [String(r[1]), String(r[4]), String(r[5]), String(r[6]), String(r[7])]; });
}
// 활동: 어디에 몇 초 머물렀고 무엇을 몇 번 눌렀는지. 최근 3만 줄까지 읽는다
function acts() {
  var s = sheet('활동', A_HEAD), last = s.getLastRow(), from = Math.max(2, last - 29999), seen = {};
  if (last < 2) return [];
  return s.getRange(from, 2, last - from + 1, 7).getValues().filter(function (r) {
    var k = r[0] + '|' + r[6]; if (!r[0] || seen[k]) return false; return (seen[k] = 1);
  }).map(function (r) { return [String(r[0]), String(r[2]), String(r[3]), Number(r[4]) || 0, String(r[5]), String(r[6])]; });
}
function noteList(id) {
  var s = sheet('풀이', N_HEAD), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 3).getValues().filter(function (r) { return !id || r[1] === id; }).map(function (r) { return [String(r[1]), String(r[2])]; });
}

// 달력: 어느 학생이 어느 날 어떤 문제를 푸는지. 문제는 "d1-1~50,m5-3"처럼 줄여 적는다
var DAYOK = /^20\d\d-\d\d-\d\d$/, SPECOK = /^[a-z]\d+-\d+(~\d+)?(,[a-z]\d+-\d+(~\d+)?)*$/;
function works(id) {
  return rows(sheet('달력', W_HEAD)).filter(function (r) { return r[1] && (!id || String(r[1]) === id); })
    .map(function (r) { return [String(r[1]), String(r[2]), String(r[3]), String(r[4]), String(r[5])]; });
}

function handle(q) {
  var id = tidy(q.id);
  if (q.do === 'login') {
    var s = IDOK.test(id) && student(id);
    if (!s) return { error: 'noid' };
    if (!s.on) return { error: 'off' };
    return { token: ticket(s.id, 'student', 60), grade: s.grade, id: s.id };
  }
  if (q.do === 'teacher') {
    if (locked('*')) return { error: 'locked' };
    var h = PropertiesService.getScriptProperties().getProperty('teacher');
    if (!h) return { error: 'setup' };
    if (sign('pw|' + String(q.pw || '').trim()) !== h) { failed('*'); return { error: 'login' }; }
    return { token: ticket('*', h, 7) };
  }
  var me = whois(q.token);
  if (!me) return { error: 'auth' };
  return me.teacher ? teacher(q, id) : learner(q, me);
}

function learner(q, me) {
  if (q.do === 'mine') return { grade: me.grade, id: me.id, work: works(me.id), log: logOf(me.id), notes: noteList(me.id).map(function (n) { return n[1]; }) };
  if (q.do === 'save') return withLock(function () {
    var s = sheet('답 기록', L_HEAD), last = s.getLastRow(), from = Math.max(2, last - 400), old = {};
    if (last >= 2) s.getRange(from, 1, last - from + 1, 8).getValues().forEach(function (r) { old[r[1] + '|' + r[7]] = 1; });
    var now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    var add = (q.items || []).slice(0, 100).filter(function (x) {
      return /^[a-z]\d+-\d+$/.test(x.q) && /^\d{13}-\d{1,6}$/.test(x.k) && ['맞음', '틀림', '풀이 봄'].indexOf(x.r) >= 0 && !old[me.id + '|' + x.k];
    }).map(function (x) { return [now, me.id, me.name, x.q.split('-')[0], x.q, String(x.v).slice(0, 60), x.r, x.k].map(t); });
    if (add.length) room(s, last + add.length);
    if (add.length) s.getRange(last + 1, 1, add.length, 8).setValues(add);
    return { ok: true };
  });
  if (q.do === 'act') return withLock(function () {
    var s = sheet('활동', A_HEAD), last = s.getLastRow(), from = Math.max(2, last - 400), old = {};
    if (last >= 2) s.getRange(from, 2, last - from + 1, 7).getValues().forEach(function (r) { old[r[0] + '|' + r[6]] = 1; });
    var now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    var add = (q.items || []).slice(0, 50).filter(function (x) {
      return ['문제집', '시간 실험실', '유리수 풀이'].indexOf(x.w) >= 0 && /^\d{13}-\d{1,6}$/.test(x.k) && x.s >= 0 && x.s < 86400 && !old[me.id + '|' + x.k];
    }).map(function (x) {
      var o = x.o || {}, ops = Object.keys(o).slice(0, 30).map(function (k) { return k.replace(/\//g, ' ').slice(0, 20) + ' ' + Math.floor(Number(o[k]) || 0); }).join(' / ');
      return [t(now), t(me.id), t(me.name), t(x.w), t(String(x.q).slice(0, 60)), Math.round(x.s), t(ops), t(x.k)];
    });
    if (add.length) { room(s, last + add.length); s.getRange(last + 1, 1, add.length, 8).setValues(add); }
    return { ok: true };
  });
  if (q.do === 'note') {
    if (!/^[a-z]\d+-\d+$/.test(q.q)) return { error: 'bad' };
    var d = String(q.data || ''); if (d.length > NOTE_MAX) return { error: 'big' };
    return withLock(function () {
      // 학생 화면에는 사진을 내려보내지 않으므로, keep이면 전에 올린 사진을 그대로 둔다
      if (q.keep) { var o = {}, was = {}; try { o = JSON.parse(d || '{}'); was = JSON.parse(readNote(me.id, q.q).data || '{}'); } catch (e) {} if (was.photo) { o.photo = was.photo; d = JSON.stringify(o); if (d.length > NOTE_MAX) return { error: 'big' }; } }
      var s = sheet('풀이', N_HEAD), n = s.getLastRow() - 1, at = 0;
      if (n > 0) s.getRange(2, 1, n, 3).getValues().forEach(function (r, i) { if (r[1] === me.id && r[2] === q.q) at = i + 2; });
      var row = [Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss'), me.id, q.q, String(q.text || '').slice(0, 2000)];
      for (var i = 0; i < d.length; i += CHUNK) row.push(d.substr(i, CHUNK));
      while (row.length < 4 + Math.ceil(NOTE_MAX / CHUNK)) row.push('');
      room(s, n + 2);
      s.getRange(at || n + 2, 1, 1, row.length).setValues([row.map(function (x) { return x === '' ? '' : t(x); })]);
      return { ok: true };
    });
  }
  if (q.do === 'readnote') {
    var r = readNote(me.id, q.q), x = {}; try { x = JSON.parse(r.data || '{}'); } catch (e) {}
    return { text: r.text, data: JSON.stringify({ ink: x.ink || [] }), photo: !!x.photo };
  }
  return { error: 'bad' };
}
function readNote(id, qid) {
  var s = sheet('풀이', N_HEAD), n = s.getLastRow() - 1, at = 0;
  if (n > 0) s.getRange(2, 1, n, 3).getValues().forEach(function (r, i) { if (r[1] === id && r[2] === qid) at = i + 2; });
  if (!at) return { text: '', data: '' };
  var r = s.getRange(at, 4, 1, s.getLastColumn() - 3).getValues()[0];
  return { text: String(r[0]), data: r.slice(1).join('') };
}

function teacher(q, id) {
  if (q.do === 'all') return { students: students().map(function (s) { delete s.row; return s; }), log: logOf(), notes: noteList(), acts: acts(), work: works() };
  if (q.do === 'assign') return withLock(function () {
    var s = sheet('달력', W_HEAD), known = {}, old = {}, stamp = Date.now();
    students().forEach(function (x) { known[x.id] = 1; });
    works().forEach(function (w) { old[w[0] + '|' + w[1] + '|' + w[3]] = 1; });
    var now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    var add = (q.items || []).slice(0, 1000).filter(function (x) {
      var k = tidy(x.id) + '|' + x.d + '|' + x.q;
      if (!known[tidy(x.id)] || !DAYOK.test(x.d) || String(x.q).length > 4000 || !SPECOK.test(x.q) || old[k]) return false;
      return (old[k] = 1);
    }).map(function (x, i) { return [now, tidy(x.id), x.d, String(x.t || '').slice(0, 60), x.q, stamp + '-' + (i + 1)]; });
    if (add.length) { var last = s.getLastRow(); room(s, last + add.length); s.getRange(last + 1, 1, add.length, 6).setValues(add.map(function (r) { return r.map(t); })); }
    return { ok: true, added: add.length, work: works() };
  });
  // 달력에서 빼거나(d 없음) 다른 날로 옮긴다. 푼 기록은 건드리지 않는다
  if (q.do === 'replan') return withLock(function () {
    if (q.d && !DAYOK.test(q.d)) return { error: 'bad' };
    var s = sheet('달력', W_HEAD), v = rows(s), n = v.length, hit = {}, keep = [];
    (q.keys || []).forEach(function (k) { hit[k] = 1; });
    v.forEach(function (r) {
      r = r.slice(0, 6); if (!r[1]) return;
      if (hit[r[5]]) { if (!q.d) return; r[2] = q.d; }
      keep.push(r.map(t));
    });
    while (keep.length < n) keep.push(['', '', '', '', '', '']);
    if (n) s.getRange(2, 1, n, 6).setValues(keep);
    return { ok: true, work: works() };
  });
  if (q.do === 'readnote') return readNote(id, q.q);
  if (q.do === 'issue') return withLock(function () {
    var s = sheet('학생', S_HEAD), used = {}, made = [], bad = [], g = String(q.grade || '').slice(0, 4);
    students().forEach(function (x) { used[x.id] = 1; });
    (q.list || []).slice(0, 60).forEach(function (x) {
      var name = String(x.name || '').trim().slice(0, 20), sid = tidy(x.id);
      if (!IDOK.test(sid) || used[sid]) { bad.push(sid); return; }
      used[sid] = 1; made.push({ id: sid, name: name, grade: g, on: true });
    });
    var now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    if (made.length) room(s, s.getLastRow() + made.length);
    if (made.length) s.getRange(s.getLastRow() + 1, 1, made.length, 6).setValues(made.map(function (m) { return [m.id, m.name, m.grade, '', '사용', now].map(t); }));
    return { made: made, bad: bad };
  });
  if (q.do === 'change') return withLock(function () {
    var x = student(id), s = sheet('학생', S_HEAD); if (!x) return { error: 'none' };
    if (q.what === 'on' || q.what === 'off') { s.getRange(x.row, 5, 1, 1).setValues([[q.what === 'on' ? '사용' : '중지']]); return { ok: true }; }
    if (q.what === 'delete') {
      [['답 기록', L_HEAD], ['풀이', N_HEAD], ['활동', A_HEAD], ['달력', W_HEAD]].forEach(function (a) {
        var sh = sheet(a[0], a[1]), v = rows(sh);
        for (var i = v.length - 1; i >= 0; i--) if (v[i][1] === id) sh.deleteRow(i + 2);
      });
      s.deleteRow(x.row); return { ok: true };
    }
    return { error: 'bad' };
  });
  return { error: 'bad' };
}
