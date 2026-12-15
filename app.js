/* 危险源辨识练习器 — 判题与界面逻辑（零依赖） */
(function () {
  "use strict";

  var SCENARIOS = window.SCENARIOS || [];
  var $ = function (id) { return document.getElementById(id); };

  var TYPE_NAMES = { 1: "第一类危险源", 2: "第二类危险源" };

  var state = {
    si: 0,
    picked: {},     // "场景id:隐患序号" -> 1|2
    score: 0,
    answered: 0,
    wrongs: []
  };

  function sceneKey(si, hi) { return SCENARIOS[si].id + ":" + hi; }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function updateBar() {
    var totalScenes = SCENARIOS.length;
    $("statTotal").textContent = totalScenes;
    $("statScene").textContent = Math.min(state.si + 1, totalScenes);
    $("statScore").textContent = state.score;
    $("statAnswered").textContent = state.answered;
    var pct = totalScenes ? ((state.si + (isSceneDone(state.si) ? 1 : 0)) / totalScenes * 100) : 0;
    $("progressFill").style.width = pct + "%";
  }

  function isSceneDone(si) {
    var sc = SCENARIOS[si];
    for (var i = 0; i < sc.hazards.length; i++) {
      if (!state.picked[sceneKey(si, i)]) return false;
    }
    return true;
  }

  function renderScene() {
    if (state.si >= SCENARIOS.length) { renderDone(); return; }
    var sc = SCENARIOS[state.si];
    var html = "";
    html += '<div class="card"><h2>' + escapeHtml(sc.title) + '</h2>';
    html += '<p class="context">' + escapeHtml(sc.context) + "</p></div>";

    for (var i = 0; i < sc.hazards.length; i++) {
      var h = sc.hazards[i];
      var key = sceneKey(state.si, i);
      var pick = state.picked[key];
      html += '<div class="hazard">';
      html += '<div class="q"><span class="num">' + (i + 1) + '</span><span class="text">' + escapeHtml(h.text) + "</span></div>";
      html += '<div class="choices">';
      [1, 2].forEach(function (t) {
        var cls = "choice";
        if (pick) {
          if (t === h.type) cls += " correct";
          else if (t === pick) cls += " wrong";
        }
        html += '<button class="' + cls + '" data-h="' + i + '" data-t="' + t + '"' +
          (pick ? " disabled" : "") + '>' + TYPE_NAMES[t] + "</button>";
      });
      html += "</div>";
      if (pick) {
        var ok = pick === h.type;
        html += '<div class="explain ' + (ok ? "ok" : "bad") + '">';
        html += (ok ? "✓ 正确。" : "✗ 正确答案是「" + TYPE_NAMES[h.type] + "」。") + " " + escapeHtml(h.why);
        html += "</div>";
      }
      html += "</div>";
    }

    if (isSceneDone(state.si)) {
      var last = state.si === SCENARIOS.length - 1;
      html += '<div style="text-align:center;margin:18px 0">';
      html += '<button class="btn primary" id="btnNext">' + (last ? "查看成绩 →" : "下一场景 →") + "</button></div>";
    }

    $("stage").innerHTML = html;
    $("stage").querySelectorAll(".choice").forEach(function (btn) {
      btn.addEventListener("click", onChoice);
    });
    var next = $("btnNext");
    if (next) next.addEventListener("click", function () { state.si++; render(); });
    updateBar();
  }

  function onChoice(ev) {
    var btn = ev.currentTarget;
    var hi = parseInt(btn.getAttribute("data-h"), 10);
    var t = parseInt(btn.getAttribute("data-t"), 10);
    var key = sceneKey(state.si, hi);
    if (state.picked[key]) return;

    state.picked[key] = t;
    state.answered++;
    var h = SCENARIOS[state.si].hazards[hi];
    if (t === h.type) {
      state.score++;
    } else {
      state.wrongs.push({
        scene: SCENARIOS[state.si].title,
        text: h.text,
        your: TYPE_NAMES[t],
        right: TYPE_NAMES[h.type],
        why: h.why
      });
    }
    renderScene();
  }

  function renderDone() {
    var total = state.answered;
    var pct = total ? Math.round(state.score / total * 100) : 0;
    var html = '<div class="card done">';
    html += '<div class="big">' + state.score + "<small> / " + total + "</small></div>";
    html += '<p class="stat" style="margin:6px 0 0">正确率 <b>' + pct + "%</b></p>";
    if (state.wrongs.length === 0) {
      html += '<p style="color:var(--ok);margin-top:16px">全部答对 🎉</p>';
    } else {
      html += '<div class="wrong-list"><h2 style="font-size:15px;margin:18px 0 10px">错题回顾</h2>';
      state.wrongs.forEach(function (w) {
        html += '<div class="wrong-item"><b>' + escapeHtml(w.text) + "</b><br>";
        html += '<span class="stat">你的判断：' + escapeHtml(w.your) + " · 正确答案：" + escapeHtml(w.right) + "</span><br>";
        html += escapeHtml(w.why) + "</div>";
      });
      html += "</div>";
    }
    html += '<div style="margin-top:22px"><button class="btn primary" id="btnRestart">再练一次</button></div>';
    html += "</div>";
    $("stage").innerHTML = html;
    $("btnRestart").addEventListener("click", function () {
      state = { si: 0, picked: {}, score: 0, answered: 0, wrongs: [] };
      render();
    });
    $("statScene").textContent = SCENARIOS.length;
    $("progressFill").style.width = "100%";
  }

  function render() {
    if (state.si >= SCENARIOS.length) renderDone();
    else renderScene();
  }

  $("btnKcard").addEventListener("click", function () {
    $("kcard").classList.toggle("open");
  });

  render();
})();
