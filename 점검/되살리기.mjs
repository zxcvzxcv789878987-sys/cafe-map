// 점검이 정말 잡는지 보는 자료. 고친 것을 옛 모습으로 되돌린 사본에서 그 줄이 실패로 나와야 한다.
//   node 점검/점검.mjs 3번 되살리기
// 한 줄: [무엇, 잡아야 하는 줄(버그 번호나 줄 이름), 앞 글자, 바꿀 글자, 파일(없으면 index.html)]
// 앱 코드가 바뀌어 앞 글자가 한 번만 나오지 않으면 "자리를 못 찾음"으로 알린다. 그때는 이 줄의 앞 글자를 지금 코드에 맞게 고친다.
export default [
  // 화면마다 똑같이 보는 것들이 잡히는지
  ['버튼이 화면 밖으로 나감', '지도가 켜지고 카페가 보임', '</head>', '<style>#q{position:fixed!important;left:300px;width:200px}</style></head>'],
  ['버튼이 다른 것에 가림', '지도가 켜지고 카페가 보임', '</head>', '<script>addEventListener("load",function(){var d=document.createElement("div");d.textContent="가림";d.style.cssText="position:fixed;right:0;top:540px;width:90px;height:160px;z-index:9999;background:#f00";document.body.appendChild(d)})</script></head>'],
  ['뒤로 한 번에 두 칸을 감', '역을 찾아 도착 시간을 봄', 'function closeTop() {', 'function closeTop() { if (!closeTop.n) { closeTop.n = 1; closeTop(); closeTop.n = 0; }'],
  ['불러오기가 끝나지 않음', '정류장을 찾아 버스와 노선을 봄', "function busFetch(", 'function busFetch() {} function busFetch0('],
  // 지난 버그
  ['B738 설정을 그리다 멈춤', 'B738', "dragPick(stTabs); segSlide(stTabs, 'start');", "dragPick(stTabs); segSlide(stTabs, 'start'); dragPick(nvTabs);"],
  ['B881 고른 결과 창이 안 뜸', 'B881', "else if (document.activeElement === $('q')) openPanel('search'); }, v ? 140 : 60);", "else openPanel('search'); }, v ? 140 : 60);"],
  ['B873 여는 곳마다 높이가 다름', 'B873', "P.kind === 'search' && hereHalf ? cafeHalf(420) : cardHalf()", 'cardHalf()'],
  ['B861 버스 답이 틀리면 다시 묻지 않음', 'B861', 'return d.err && !again ?', 'return false ?'],
  ['B862 고르는 동안 카페 보기가 보임', 'B862', 'return rtLive() && (rtKept || !mobile.matches);', 'return rtLive();'],
  ['B872 켜는 버튼이 없음', 'B872', '} else if (hidN) rtHidRow(sc);', '}'],
  ['B863 끌어내리면 새로고침', 'B863', 'if (!dest || trMapOn()) return;   // B863', 'if (!dest) return;   // B863'],
  ['B864 손을 떼야 움직임', 'B864', 'put(base + dy);\n    });', '});'],
  ['B879 앱에서 나갈 때에야 건다', 'B879', "function rideLoad() {", 'function rideLoad() { return;'],
  ['B870 안 읽은 수가 없음', 'B870', "b.textContent = n > 99 ? '99+' : String(n); b.hidden = !n;", "b.textContent = n > 99 ? '99+' : String(n); b.hidden = true;"],
  ['B877 읽어도 알림이 남음', 'B877', 'function pnCheck() {', 'function pnCheck() { return;'],
  ['B860 위 틈이 다름', 'B860', "- (parseFloat(getComputedStyle($('chips')).paddingBottom) || 0) + FR_EG);", '+ FR_EG);'],
  ['B866 켤 때 빨강이 보임', 'B866', 'if (TEST || frIn(FR.rows, u) || frRowNo[u]) return true;', 'return true;'],
  ['B867 화살표가 없음', 'B867', "map.addLayer({ id: 'frrt-arr'", "0 && map.addLayer({ id: 'frrt-arr'"],
  ['B868 핀 두 개가 겹침', 'B868', 'function rtPinFit() {', 'function rtPinFit() { return;'],
  ['B869 남은 시간이 옛 말', 'B869', "'도착까지 ' + trMin(m * 60)", "trMin(m * 60) + ' 남음'"],
  ['B865 정해도 시작하지 않음', 'B865', 'return !!(pre && pre.tm && !frPreLate(pre));', 'return false;'],
  ['B874 안 되는 폰에도 고르기가 보임', 'B874', 'return alOnce = alOnce || !!alGeo();', 'return true;'],
  ['B882 위치가 지도보다 먼저 오면 멈춤', 'B769', 'return map.style ? getLayer0.call(map, id) : undefined;', 'return getLayer0.call(map, id);'],
  ['B466 내린 뒤 묻는 창이 없음', 'B749', "r.nearM + 100) { rideStop(); ridePassBox(r.off, r.g.m === 'S'); return; }", 'r.nearM + 100) { rideStop(); return; }'],
  ['B886 이 길로 가기가 깔림', 'B886', '#rtgo { position: fixed; z-index: 40; left: 50%; bottom: calc(22px + var(--sab, env(safe-area-inset-bottom, 0px)));', '#rtgo { position: fixed; z-index: 40; left: 50%; bottom: calc(22px + env(safe-area-inset-bottom, 0px));'],
  ['B886 탭 바가 깔림', 'B737', 'calc((var(--sab, env(safe-area-inset-bottom, 0px)) - 40px) * 100))); --tabOff', '0px)); --tabOff'],
  ['B878 답장이 가지 않음', 'B878', "return put('lgt/' + g + '/' + k, a.t, v).catch(", "return put('lgx/' + g + '/' + k, a.t, v).catch(", 'reply.html'],
  ['B880 밀 때 목록도 끌림', 'B880', 'if (e.cancelable) e.preventDefault();   // 막을 수 없으면', '// 막을 수 없으면'],
  ['B885 새로 받은 목록이 삭제를 닫음', 'B885', 'if (NB.l) { fresh(); nbSeen();', 'if (NB.l) { draw(); nbSeen();'],
  ['B885 마이를 다시 그려 삭제를 닫음', 'B885', 'function renderLate() {', 'function renderLate() { renderPanel(); return;'],
  ['B888 답이 없으면 끝없이 기다림', 'B888', 'c.abort(); }, 25000), end', 'c.abort(); }, 1e9), end'],
  ['B889 못 받은 버스 번호를 없음으로 기억', 'B889', 'if (v.err) setTimeout(function () { delete routeQ[key]; }, 15000);', ''],
  ['B892 옛 기록을 안 받음', '새 주소를 처음 열면 옛 주소의 로그인과 설정을 받아 오고 주소창에 남기지 않음', 'if (mine && m[2]) {', 'if (false) {'],
  ['B892 옛 앱까지 새 주소로 보냄', '주소를 바꾼 뒤 옛 주소를 열면 새 주소로 넘어가고, 1.2.7 전의 앱은 그대로 있음', '(!app || app >= 8)', 'true'],
];
