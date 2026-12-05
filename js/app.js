(function () {
  "use strict";

  var STORAGE_THEME = "haruHanDaneo.theme";
  var STORAGE_FAVORITES = "haruHanDaneo.favorites";
  var STORAGE_HIDE = "haruHanDaneo.hideKorean";

  var state = {
    data: null,
    startDate: null,
    category: "daily",
    currentDate: startOfDay(new Date()),
    favorites: loadFavorites(),
    hideKorean: localStorage.getItem(STORAGE_HIDE) === "1",
    availableVoiceLangs: {}
  };

  var LANGS = [
    { key: "en", flag: "🇺🇸", name: "영어", speechLang: "en-US" },
    { key: "de", flag: "🇩🇪", name: "독일어", speechLang: "de-DE" },
    { key: "ja", flag: "🇯🇵", name: "일본어", speechLang: "ja-JP" },
    { key: "zh", flag: "🇨🇳", name: "중국어", speechLang: "zh-CN" }
  ];

  function startOfDay(d) {
    var r = new Date(d);
    r.setHours(0, 0, 0, 0);
    return r;
  }

  function daysBetween(a, b) {
    var MS = 24 * 60 * 60 * 1000;
    return Math.round((startOfDay(b) - startOfDay(a)) / MS);
  }

  function formatDate(d) {
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    var weekday = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
    return y + "." + pad(m) + "." + pad(day) + " (" + weekday + ")";
  }

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function loadFavorites() {
    try {
      var raw = localStorage.getItem(STORAGE_FAVORITES);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites() {
    localStorage.setItem(STORAGE_FAVORITES, JSON.stringify(state.favorites));
  }

  function isFavorite(id) {
    return state.favorites.indexOf(id) !== -1;
  }

  function toggleFavorite(id) {
    var idx = state.favorites.indexOf(id);
    if (idx === -1) state.favorites.push(id);
    else state.favorites.splice(idx, 1);
    saveFavorites();
  }

  function wordsByCategory(category) {
    return state.data.words.filter(function (w) { return w.category === category; });
  }

  function wordForDate(category, date) {
    var list = wordsByCategory(category);
    if (!list.length) return null;
    var diff = daysBetween(state.startDate, date);
    var idx = ((diff % list.length) + list.length) % list.length;
    return list[idx];
  }

  // ---------- Rendering: today view ----------

  function renderToday() {
    if (!state.data) return;
    var word = wordForDate(state.category, state.currentDate);
    document.getElementById("currentDateLabel").textContent = formatDate(state.currentDate);

    var koreanWordEl = document.getElementById("koreanWord");
    var favBtn = document.getElementById("favBtn");
    var cardsContainer = document.getElementById("cardsContainer");
    cardsContainer.innerHTML = "";

    if (!word) {
      koreanWordEl.textContent = "단어 데이터가 없어요";
      favBtn.style.display = "none";
      return;
    }

    koreanWordEl.textContent = word.korean;
    favBtn.style.display = "";
    favBtn.textContent = isFavorite(word.id) ? "★" : "☆";
    favBtn.onclick = function () {
      toggleFavorite(word.id);
      favBtn.textContent = isFavorite(word.id) ? "★" : "☆";
    };

    LANGS.forEach(function (lang) {
      cardsContainer.appendChild(buildLangCard(word, lang));
    });

    applyHideKoreanClass();
  }

  function buildLangCard(word, lang) {
    var entry = word[lang.key];
    var card = document.createElement("div");
    card.className = "lang-card";

    var header = document.createElement("div");
    header.className = "lang-card-header";
    header.innerHTML =
      '<span class="flag">' + lang.flag + "</span>" +
      '<span class="lang-name">' + lang.name + "</span>";
    card.appendChild(header);

    var wordRow = document.createElement("div");
    wordRow.className = "lang-word-row";

    var wordText = entry.word;
    if (lang.key === "de" && entry.article) {
      wordText = entry.article + " " + entry.word;
    }

    var wordSpan = document.createElement("span");
    wordSpan.className = "lang-word";
    wordSpan.textContent = wordText;
    wordRow.appendChild(wordSpan);

    var pronText = buildPronText(entry, lang.key);
    if (pronText) {
      var pronSpan = document.createElement("span");
      pronSpan.className = "lang-pron";
      pronSpan.textContent = pronText;
      wordRow.appendChild(pronSpan);
    }

    var speakBtn = makeSpeakBtn(entry.word, lang.speechLang);
    if (speakBtn) wordRow.appendChild(speakBtn);

    card.appendChild(wordRow);

    if (lang.key === "de" && entry.plural) {
      var pluralDiv = document.createElement("div");
      pluralDiv.className = "lang-pron";
      pluralDiv.textContent = "복수형: " + entry.plural;
      card.appendChild(pluralDiv);
    }

    var examplesDiv = document.createElement("div");
    examplesDiv.className = "examples";
    (entry.examples || []).forEach(function (ex) {
      examplesDiv.appendChild(buildExampleItem(ex, lang.speechLang));
    });
    card.appendChild(examplesDiv);

    return card;
  }

  function buildPronText(entry, langKey) {
    if (langKey === "en") return entry.ipa || "";
    if (langKey === "de") return "";
    if (langKey === "ja") return entry.reading ? entry.reading + " · " + entry.romaji : "";
    if (langKey === "zh") return entry.pinyin || "";
    return "";
  }

  function buildExampleItem(ex, speechLang) {
    var item = document.createElement("div");
    item.className = "example-item";

    var row = document.createElement("div");
    row.className = "example-text-row";

    var textSpan = document.createElement("span");
    textSpan.className = "example-text";
    textSpan.textContent = ex.text;
    row.appendChild(textSpan);

    var speakBtn = makeSpeakBtn(ex.text, speechLang);
    if (speakBtn) row.appendChild(speakBtn);

    item.appendChild(row);

    if (ex.reading || ex.pinyin) {
      var readingDiv = document.createElement("div");
      readingDiv.className = "example-reading";
      readingDiv.textContent = ex.reading || ex.pinyin;
      item.appendChild(readingDiv);
    }

    var koreanDiv = document.createElement("div");
    koreanDiv.className = "korean-text";
    koreanDiv.textContent = ex.korean;
    item.appendChild(koreanDiv);

    return item;
  }

  function makeSpeakBtn(text, speechLang) {
    if (!("speechSynthesis" in window)) return null;
    if (!state.availableVoiceLangs[speechLang]) return null;

    var btn = document.createElement("button");
    btn.className = "speak-btn";
    btn.textContent = "🔊";
    btn.setAttribute("aria-label", "발음 듣기");
    btn.onclick = function (e) {
      e.stopPropagation();
      speak(text, speechLang);
    };
    return btn;
  }

  function speak(text, lang) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    var voices = window.speechSynthesis.getVoices();
    var match = voices.find(function (v) { return v.lang === lang; }) ||
      voices.find(function (v) { return v.lang.indexOf(lang.split("-")[0]) === 0; });
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  }

  function refreshVoiceAvailability() {
    if (!("speechSynthesis" in window)) return;
    var voices = window.speechSynthesis.getVoices();
    var map = {};
    LANGS.forEach(function (lang) {
      var base = lang.speechLang.split("-")[0];
      map[lang.speechLang] = voices.some(function (v) {
        return v.lang === lang.speechLang || v.lang.indexOf(base) === 0;
      });
    });
    state.availableVoiceLangs = map;
    renderToday();
  }

  function applyHideKoreanClass() {
    document.body.classList.toggle("hide-korean", state.hideKorean);
    var btn = document.getElementById("hideToggle");
    btn.textContent = state.hideKorean ? "해석 보기" : "해석 가리기";
  }

  // ---------- History / Favorites views ----------

  function renderHistory() {
    var list = document.getElementById("historyList");
    list.innerHTML = "";
    var today = startOfDay(new Date());
    var totalDays = daysBetween(state.startDate, today) + 1;
    if (totalDays < 1) totalDays = 1;

    for (var i = totalDays - 1; i >= 0; i--) {
      var d = new Date(state.startDate);
      d.setDate(d.getDate() + i);
      ["daily", "business"].forEach(function (cat) {
        var w = wordForDate(cat, d);
        if (!w) return;
        list.appendChild(buildHistoryItem(d, w, cat));
      });
    }

    if (!list.children.length) {
      list.innerHTML = '<li class="empty-msg">아직 지난 단어가 없어요</li>';
    }
  }

  function buildHistoryItem(date, word, category) {
    var li = document.createElement("li");
    li.className = "history-item";

    var main = document.createElement("div");
    main.className = "history-item-main";
    main.innerHTML =
      '<span class="history-date">' + formatDate(date) + "</span>" +
      '<span class="history-word">' + word.korean + "</span>" +
      '<span class="history-cat">' + (category === "daily" ? "🏠 일상생활" : "💼 비즈니스") + "</span>";
    li.appendChild(main);

    var star = document.createElement("span");
    star.textContent = isFavorite(word.id) ? "★" : "";
    li.appendChild(star);

    li.onclick = function () {
      state.currentDate = startOfDay(date);
      state.category = category;
      updateTabButtons();
      switchView("todayView");
      renderToday();
    };

    return li;
  }

  function renderFavorites() {
    var list = document.getElementById("favoritesList");
    list.innerHTML = "";
    var favWords = state.data.words.filter(function (w) { return isFavorite(w.id); });

    favWords.forEach(function (w) {
      var li = document.createElement("li");
      li.className = "history-item";
      li.innerHTML =
        '<div class="history-item-main">' +
        '<span class="history-word">' + w.korean + "</span>" +
        '<span class="history-cat">' + (w.category === "daily" ? "🏠 일상생활" : "💼 비즈니스") + "</span>" +
        "</div>" +
        '<span>★</span>';
      li.onclick = function () {
        state.category = w.category;
        state.currentDate = findDateForWord(w);
        updateTabButtons();
        switchView("todayView");
        renderToday();
      };
      list.appendChild(li);
    });

    if (!favWords.length) {
      list.innerHTML = '<li class="empty-msg">즐겨찾기한 단어가 없어요</li>';
    }
  }

  function findDateForWord(word) {
    var list = wordsByCategory(word.category);
    var idx = list.findIndex(function (w) { return w.id === word.id; });
    if (idx === -1) return startOfDay(new Date());
    var today = startOfDay(new Date());
    var diff = daysBetween(state.startDate, today);
    var currentIdx = ((diff % list.length) + list.length) % list.length;
    var shift = idx - currentIdx;
    var d = new Date(today);
    d.setDate(d.getDate() + shift);
    return startOfDay(d);
  }

  // ---------- View / Tab switching ----------

  function switchView(viewId) {
    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.toggle("active", v.id === viewId);
    });
    document.querySelectorAll(".bottom-nav-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.view === viewId);
    });
    if (viewId === "historyView") renderHistory();
    if (viewId === "favoritesView") renderFavorites();
  }

  function updateTabButtons() {
    document.querySelectorAll(".tab-btn").forEach(function (b) {
      var active = b.dataset.category === state.category;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  // ---------- Init ----------

  function initTheme() {
    var saved = localStorage.getItem(STORAGE_THEME);
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var theme = saved || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
    document.getElementById("themeToggle").textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function bindEvents() {
    document.getElementById("prevDay").onclick = function () {
      state.currentDate.setDate(state.currentDate.getDate() - 1);
      renderToday();
    };
    document.getElementById("nextDay").onclick = function () {
      state.currentDate.setDate(state.currentDate.getDate() + 1);
      renderToday();
    };
    document.getElementById("todayBtn").onclick = function () {
      state.currentDate = startOfDay(new Date());
      renderToday();
    };

    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.onclick = function () {
        state.category = btn.dataset.category;
        updateTabButtons();
        renderToday();
      };
    });

    document.getElementById("hideToggle").onclick = function () {
      state.hideKorean = !state.hideKorean;
      localStorage.setItem(STORAGE_HIDE, state.hideKorean ? "1" : "0");
      applyHideKoreanClass();
    };

    document.getElementById("themeToggle").onclick = function () {
      var current = document.documentElement.getAttribute("data-theme");
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(STORAGE_THEME, next);
      document.getElementById("themeToggle").textContent = next === "dark" ? "☀️" : "🌙";
    };

    document.querySelectorAll(".bottom-nav-btn").forEach(function (btn) {
      btn.onclick = function () { switchView(btn.dataset.view); };
    });
  }

  function init() {
    initTheme();
    bindEvents();

    fetch("data/words.json")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        state.data = data;
        state.startDate = startOfDay(new Date(data.startDate));
        refreshVoiceAvailability();
        renderToday();
      })
      .catch(function (err) {
        document.getElementById("koreanWord").textContent = "데이터를 불러오지 못했어요";
        console.error(err);
      });

    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = refreshVoiceAvailability;
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function (e) {
        console.warn("SW registration failed", e);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
