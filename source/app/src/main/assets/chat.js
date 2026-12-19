"use strict";
/* Chat with friends. Messages live at chats/<a>/<b>/<id> (a and b are the two friends' ids in sorted order, so both find the same place),
   and a short note at pings/<to>/<from> tells the other phone something new is there. The server's rules let only the two friends read
   or write, and only friends can send. The last 60 messages are kept. */
var CH = {open: null, me: "", msgs: [], poll: 0, ping: 0, unread: {}, sending: false};
var CH_KEEP = 60;
function chPair(a, b) { return a < b ? a + "/" + b : b + "/" + a; }
function chId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function chSeen(uid, t) { var s = read("chatSeen", {}); if (t === undefined) return s[uid] || 0; s[uid] = t; write("chatSeen", s); }

/** Unread notes from friends: checked every 15 seconds while the app is open. */
function chPings() {
  if ((CH.fails || 0) >= 3) return; // the server has no chat rules yet: stop asking
  if (!window.FR || !FR.ready || !(FR.friends || []).length) return;
  lvMe(function (me) {
    if (!me) return; CH.me = me;
    lvNet("get", "pings/" + me, null, function (d, ok) {
      if (!ok) { CH.fails = (CH.fails || 0) + 1; return; }
      var un = {};
      Object.keys(d || {}).forEach(function (from) { var p = d[from]; if (p && p.at > chSeen(from) && !(CH.open && CH.open.uid === from)) un[from] = p; });
      var had = Object.keys(CH.unread).length, now = Object.keys(un);
      now.forEach(function (from) {
        if (!CH.unread[from] || CH.unread[from].at !== un[from].at) {
          var f = (FR.friends || []).filter(function (x) { return x.uid === from; })[0];
          toast((f && f.name || "A friend") + ": " + String(un[from].t || "").slice(0, 60));
        }
      });
      CH.unread = un;
      chBadge();
      if (had !== now.length && !$("friends").hidden && typeof frDraw === "function") frDraw();
    }, true);
  });
}
function chBadge() {
  var n = Object.keys(CH.unread).length;
  document.querySelectorAll("#palbtn .chatdot, #tbpal .chatdot, #advpal .chatdot").forEach(function (d) { d.hidden = !n; });
}
setInterval(function () { if (!document.hidden) chPings(); }, 30000);
setTimeout(chPings, 4000);

// ---------- the chat screen ----------
function chatOpen(f) {
  if (!f || f.waiting) return;
  CH.open = f; CH.msgs = [];
  var box = $("chat");
  if (!box) {
    box = el("div"); box.id = "chat";
    box.innerHTML = '<header><button class="ic" id="chatback" aria-label="Back"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<div class="face" id="chatface"></div><h1 id="chatname"></h1></header><div id="chatlog" aria-live="polite"></div>' +
      '<form id="chatform"><input class="txt" id="chatin" maxlength="300" placeholder="Message" autocomplete="off" enterkeyhint="send"><button class="big" id="chatsend" type="submit">Send</button></form>';
    document.body.append(box);
    $("chatback").onclick = chatClose;
    $("chatform").onsubmit = function (e) { e.preventDefault(); chatSend(); };
  }
  $("chatname").textContent = f.name || "Friend"; $("chatface").textContent = initial(f.name);
  $("chatlog").replaceChildren(el("p", "empty", "Loading…"));
  box.hidden = false;
  delete CH.unread[f.uid]; chBadge();
  lvMe(function (me) { CH.me = me; chatLoad(); });
  clearInterval(CH.poll); CH.poll = setInterval(function () { if (!document.hidden) chatLoad(); }, 5000);
  setTimeout(function () { $("chatin").focus(); }, 200);
}
function chatClose() {
  clearInterval(CH.poll); CH.open = null;
  if ($("chat")) $("chat").hidden = true;
  if (!$("friends").hidden && typeof frDraw === "function") frDraw();
}
function chatLoad() {
  var f = CH.open; if (!f || !CH.me) return;
  lvNet("get", "chats/" + chPair(CH.me, f.uid), null, function (d, ok) {
    if (CH.open !== f) return;
    if (!ok) { $("chatlog").replaceChildren(el("p", "empty", "Chat is not set up on the friends server yet. Its rules need the chat part.")); return; }
    var list = Object.keys(d || {}).map(function (k) { var m = d[k] || {}; m.id = k; return m; }).filter(function (m) { return m.t; })
      .sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
    var key = list.map(function (m) { return m.id; }).join();
    if (key === CH.key) return; CH.key = key; CH.msgs = list;
    chatDraw();
    if (list.length) chSeen(f.uid, Math.max(chSeen(f.uid), list[list.length - 1].at || 0));
  }, true);
}
function chatDraw() {
  var log = $("chatlog"), near = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
  log.replaceChildren();
  if (!CH.msgs.length) log.append(el("p", "empty", "Say hi to " + (CH.open.name || "your friend") + ". Only the two of you can see this chat."));
  var lastDay = "";
  CH.msgs.forEach(function (m) {
    var d = new Date(m.at || 0), day = d.toDateString();
    if (day !== lastDay) { lastDay = day; log.append(el("p", "chatday", day === new Date().toDateString() ? "Today" : d.toLocaleDateString())); }
    var b = el("div", "bub" + (m.from === CH.me ? " mine" : "") + (m.pending ? " pending" : ""));
    b.append(el("span", "", m.t), el("small", "", m.pending ? "Sending…" : d.toLocaleTimeString([], {hour: "numeric", minute: "2-digit"})));
    log.append(b);
  });
  if (near || CH.justSent) log.scrollTop = log.scrollHeight;
  CH.justSent = false;
}
function chatSend() {
  var inp = $("chatin"), t = inp.value.trim(), f = CH.open;
  if (!t || !f || !CH.me || CH.sending) return;
  var id = chId(), at = Date.now(), msg = {from: CH.me, t: t.slice(0, 300), at: at};
  CH.sending = true; inp.value = "";
  CH.msgs.push(Object.assign({id: id, pending: true}, msg)); CH.justSent = true; CH.key = ""; chatDraw();
  lvNet("put", "chats/" + chPair(CH.me, f.uid) + "/" + id, msg, function (d, ok) {
    CH.sending = false;
    if (!ok) { toast("Not sent. Check your internet"); inp.value = t; CH.msgs = CH.msgs.filter(function (m) { return m.id !== id; }); chatDraw(); return; }
    chSeen(f.uid, at);
    lvNet("put", "pings/" + f.uid + "/" + CH.me, {at: at, t: msg.t.slice(0, 60)});
    // keep only the newest messages
    var old = CH.msgs.filter(function (m) { return !m.pending; }).slice(0, Math.max(0, CH.msgs.length - CH_KEEP));
    old.forEach(function (m) { lvNet("delete", "chats/" + chPair(CH.me, f.uid) + "/" + m.id); });
    chatLoad();
  });
}
