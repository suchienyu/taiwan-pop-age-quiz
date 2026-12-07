(function () {
  const YEAR = new Date().getFullYear();
  const DEBUG = new URLSearchParams(location.search).has("debug");
  const $ = (id) => document.getElementById(id);

  let index = 0;
  let answers = {};
  let result = null;
  let gapLine = "";

  const COMMENTS = [
    { max: 19, text: "你的童年在手機螢幕裡長大，短影音是你的母語。" },
    { max: 29, text: "無名小站關站時你可能還在念書，但 IG 限動你一天發三則。" },
    { max: 39, text: "你一定記得在網咖通宵，還有在 MSN 上改暱稱給暗戀的人看。" },
    { max: 49, text: "放學衝回家看《灌籃高手》，B.B.Call 留數字暗號是你的青春。" },
    { max: 120, text: "柑仔店、五燈獎、錄音帶，你是台灣流行文化的活字典。" },
  ];

  const SPECIAL = {
    allYes: "時間管理大師，你活了好幾輩子？",
    allNo: "你是剛從山上閉關下來嗎？",
  };

  function show(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $("screen-" + name).classList.add("active");
    window.scrollTo(0, 0);
  }

  function renderQuestion() {
    const q = QUESTIONS[index];
    $("progress-bar").style.width = (index / QUESTIONS.length) * 100 + "%";
    $("q-meta").textContent = `第 ${index + 1} / ${QUESTIONS.length} 題 · ${q.category}`;
    $("q-text").textContent = q.text;
    $("btn-back").style.visibility = index === 0 ? "hidden" : "visible";

    const box = $("q-answers");
    box.innerHTML = "";
    const choices =
      q.type === "recognize"
        ? [
            { value: true, label: "認得" },
            { value: false, label: "不認得" },
          ]
        : q.options.map((o) => ({ value: o.key, label: o.text, key: o.key.toUpperCase() }));
    box.className = "answers" + (q.type === "recognize" ? " yesno" : "");

    choices.forEach((c) => {
      const btn = document.createElement("button");
      btn.className = "btn";
      if (c.key) {
        const k = document.createElement("span");
        k.className = "key";
        k.textContent = c.key;
        btn.appendChild(k);
      }
      btn.appendChild(document.createTextNode(c.label));
      btn.addEventListener("click", () => answer(c.value));
      box.appendChild(btn);
    });
  }

  function answer(value) {
    answers[QUESTIONS[index].id] = value;
    index++;
    if (index < QUESTIONS.length) renderQuestion();
    else finish();
  }

  function finish() {
    result = Scoring.estimate(QUESTIONS, answers, YEAR);
    gapLine = "";
    $("real-age").value = "";
    $("gap-text").textContent = "";
    $("share-hint").textContent = "";

    const main = $("result-main");
    main.innerHTML = "";
    if (result.kind === "age") {
      const comment = COMMENTS.find((c) => result.age <= c.max).text;
      main.innerHTML =
        '<p class="meta">你的流行年齡是</p>' +
        `<p class="age-number">${result.age}<small>歲</small></p>` +
        `<p class="comment"></p>`;
      main.querySelector(".comment").textContent = comment;
      $("real-age-box").hidden = false;
    } else {
      const p = document.createElement("p");
      p.className = "special";
      p.textContent = SPECIAL[result.kind];
      main.appendChild(p);
      $("real-age-box").hidden = true;
    }

    if (DEBUG) renderDebug();
    show("result");
  }

  function answerCode() {
    return QUESTIONS.map((q) => {
      const a = answers[q.id];
      return `${q.id}${a === true ? "✓" : a === false ? "✗" : a}`;
    }).join(" ");
  }

  function compare() {
    const real = parseInt($("real-age").value, 10);
    if (!real || real < 1 || real > 120) {
      $("gap-text").textContent = "請輸入 1–120 之間的數字";
      return;
    }
    const gap = result.age - real;
    let text;
    if (gap === 0) text = "完全猜中！你的流行記憶跟年紀一模一樣。";
    else if (gap > 0) text = `你的靈魂比本人老 ${gap} 歲！`;
    else text = `你的靈魂比本人年輕 ${-gap} 歲！`;
    $("gap-text").textContent = text;
    gapLine = `（實際 ${real} 歲，落差 ${gap > 0 ? "+" : ""}${gap}）`;
  }

  async function share() {
    const head =
      result.kind === "age"
        ? `我的台灣流行年齡是 ${result.age} 歲${gapLine}！`
        : `台灣流行年齡測驗說我：「${SPECIAL[result.kind]}」`;
    const url = location.origin === "null" || location.protocol === "file:" ? "" : location.origin + location.pathname;
    const text = `${head}\n作答紀錄：${answerCode()}\n你幾歲？來測測看${url ? "：" + url : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      $("share-hint").textContent = "已複製！貼到社群或傳給朋友吧。";
    } catch (e) {
      window.prompt("請手動複製以下文字：", text);
    }
  }

  function renderDebug() {
    const rows = Scoring.contributions(QUESTIONS, answers, YEAR)
      .map((c) => {
        const q = QUESTIONS.find((x) => x.id === c.id);
        const period = q.period ? q.period.join("–") : q.options.find((o) => o.key === c.answer).period.join("–");
        const without = c.without.kind === "age" ? c.without.age : c.without.kind;
        const delta = c.delta === null ? "—" : (c.delta > 0 ? "+" : "") + c.delta;
        const ans = c.answer === true ? "認得" : c.answer === false ? "不認得" : c.answer;
        return `<tr><td>${c.id}</td><td>${ans}</td><td>${period}</td><td>${without}</td><td>${delta}</td></tr>`;
      })
      .join("");
    const el = $("debug");
    el.hidden = false;
    el.innerHTML =
      `<strong>除錯模式</strong>（結果：${result.kind === "age" ? result.age : result.kind}）` +
      "<table><tr><th>題</th><th>作答</th><th>流行期間</th><th>拿掉此題</th><th>本題影響</th></tr>" +
      rows +
      "</table>";
  }

  $("btn-start").addEventListener("click", () => {
    index = 0;
    answers = {};
    renderQuestion();
    show("quiz");
  });
  $("btn-back").addEventListener("click", () => {
    if (index > 0) {
      index--;
      renderQuestion();
    }
  });
  $("btn-compare").addEventListener("click", compare);
  $("real-age").addEventListener("keydown", (e) => e.key === "Enter" && compare());
  $("btn-share").addEventListener("click", share);
  $("btn-retry").addEventListener("click", () => show("start"));
})();
