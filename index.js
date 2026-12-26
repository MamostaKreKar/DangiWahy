/**
 * ============================================================
 *   ئەپلیکەیشنی: نوری قورئان (Nuri Quran Pro)
 *   تایبەتمەندییەکان: گۆڕینی ٥ ڕووکاری ڕەنگ، گەڕانی ٨٠ قورئانخوێن،
 *   ژمێریاری زیرەکی زیکرەکان، و کۆنتڕۆڵی دەنگی قورئان.
 * ============================================================
 */

const NuriQuranApp = {
  // 1. زانیاری گشتی ئەپەکە
  config: {
    appName: "نوری قورئان",
    defaultTheme: "green",
    themes: ["green", "brown", "black", "red", "purple"],
    storageKeys: {
      theme: "nuri_quran_theme",
      zikrProgress: "nuri_quran_zikr_progress",
      lastSurah: "nuri_quran_last_surah"
    }
  },

  // 2. دۆخی ئێستای ئەپەکە (State)
  state: {
    currentTab: "quran",
    currentReciter: null,
    isPlaying: false,
    audioPlayer: new Audio(),
    fontSize: 28
  },

  // 3. دەستپێکردنی ئەپەکە
  init() {
    this.loadTheme();
    this.bindThemeButtons();
    this.bindNavigation();
    this.bindFontControls();
    this.bindAudioEvents();
    this.loadZikrProgress();
    console.log(`✅ ${this.config.appName} بە سەرکەوتوویی چالاک کرا!`);
  },

  // ----------------------------------------------------------
  // بەشی ١: بەڕێوەبردنی ٥ ڕووکارەکە (سەوز، قاوەیی، ڕەش، سوور، مۆر)
  // ----------------------------------------------------------
  loadTheme() {
    const savedTheme = localStorage.getItem(this.config.storageKeys.theme) || this.config.defaultTheme;
    this.applyTheme(savedTheme);
  },

  applyTheme(themeName) {
    if (!this.config.themes.includes(themeName)) return;
    document.documentElement.setAttribute("data-theme", themeName);
    localStorage.setItem(this.config.storageKeys.theme, themeName);

    // چالاککردنی نیشانەی ڕەنگە هەڵبژێردراوەکە
    document.querySelectorAll(".theme-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.theme === themeName);
    });
  },

  bindThemeButtons() {
    document.querySelectorAll(".theme-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.theme;
        this.applyTheme(selected);
      });
    });
  },

  // ----------------------------------------------------------
  // بەشی ٢: گۆڕینی تابەکان (قورئان، قورئانخوێنان، زیکرەکان)
  // ----------------------------------------------------------
  bindNavigation() {
    document.querySelectorAll("[data-tab-target]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tabTarget;
        this.switchTab(target);
      });
    });
  },

  switchTab(tabId) {
    this.state.currentTab = tabId;
    document.querySelectorAll(".tab-section").forEach(sec => {
      sec.classList.toggle("hidden", sec.id !== tabId);
    });
    document.querySelectorAll("[data-tab-target]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tabTarget === tabId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  // ----------------------------------------------------------
  // بەشی ٣: گەورە و بچووککردنەوەی فۆنتی قورئان (موشحەف)
  // ----------------------------------------------------------
  bindFontControls() {
    const zoomIn = document.getElementById("font-increase");
    const zoomOut = document.getElementById("font-decrease");
    const quranText = document.getElementById("quran-text-area");

    if (zoomIn && quranText) {
      zoomIn.addEventListener("click", () => {
        if (this.state.fontSize < 46) {
          this.state.fontSize += 2;
          quranText.style.fontSize = `${this.state.fontSize}px`;
        }
      });
    }

    if (zoomOut && quranText) {
      zoomOut.addEventListener("click", () => {
        if (this.state.fontSize > 18) {
          this.state.fontSize -= 2;
          quranText.style.fontSize = `${this.state.fontSize}px`;
        }
      });
    }
  },

  // ----------------------------------------------------------
  // بەشی ٤: گەڕانی خێرا بۆ ٨٠ قورئانخوێنەکە و لێدانی دەنگ
  // ----------------------------------------------------------
  filterReciters(query) {
    const term = query.trim().toLowerCase();
    document.querySelectorAll(".reciter-card").forEach(card => {
      const name = (card.dataset.name || "").toLowerCase();
      const country = (card.dataset.country || "").toLowerCase();
      const isMatch = name.includes(term) || country.includes(term);
      card.style.display = isMatch ? "flex" : "none";
    });
  },

  playAudio(url, title, reciterName) {
    const playerTitle = document.getElementById("player-title");
    const playerReciter = document.getElementById("player-reciter");
    const playBtn = document.getElementById("player-toggle-btn");

    this.state.audioPlayer.src = url;
    this.state.audioPlayer.play()
      .then(() => {
        this.state.isPlaying = true;
        if (playerTitle) playerTitle.textContent = title;
        if (playerReciter) playerReciter.textContent = reciterName;
        if (playBtn) playBtn.innerHTML = "⏸ ڕاگرتن";
      })
      .catch(err => console.error("هەڵە لە لێدانی دەنگ:", err));
  },

  togglePlayPause() {
    const playBtn = document.getElementById("player-toggle-btn");
    if (this.state.audioPlayer.paused) {
      this.state.audioPlayer.play();
      this.state.isPlaying = true;
      if (playBtn) playBtn.innerHTML = "⏸ ڕاگرتن";
    } else {
      this.state.audioPlayer.pause();
      this.state.isPlaying = false;
      if (playBtn) playBtn.innerHTML = "▶ لێدان";
    }
  },

  bindAudioEvents() {
    this.state.audioPlayer.addEventListener("ended", () => {
      this.state.isPlaying = false;
      const playBtn = document.getElementById("player-toggle-btn");
      if (playBtn) playBtn.innerHTML = "▶ لێدان";
    });
  },

  // ----------------------------------------------------------
  // بەشی ٥: ژمێریاری زیرەکی زیکرەکان (چەند جار ماوە بیخوێنیت)
  // ----------------------------------------------------------
  handleZikrTap(zikrId, targetCount) {
    const saved = this.getZikrData();
    const current = saved[zikrId] || 0;

    if (current < targetCount) {
      const updated = current + 1;
      saved[zikrId] = updated;
      localStorage.setItem(this.config.storageKeys.zikrProgress, JSON.stringify(saved));

      // لەرینەوەی مۆبایل لە کاتی دەست لێدان (Vibration)
      if (navigator.vibrate) navigator.vibrate(25);

      this.updateZikrCardUI(zikrId, updated, targetCount);
    }
  },

  resetZikr(zikrId, targetCount) {
    const saved = this.getZikrData();
    saved[zikrId] = 0;
    localStorage.setItem(this.config.storageKeys.zikrProgress, JSON.stringify(saved));
    this.updateZikrCardUI(zikrId, 0, targetCount);
  },

  getZikrData() {
    try {
      return JSON.parse(localStorage.getItem(this.config.storageKeys.zikrProgress)) || {};
    } catch {
      return {};
    }
  },

  loadZikrProgress() {
    const saved = this.getZikrData();
    document.querySelectorAll(".zikr-card").forEach(card => {
      const id = card.dataset.zikrId;
      const target = parseInt(card.dataset.target, 10) || 1;
      const current = saved[id] || 0;
      this.updateZikrCardUI(id, current, target);
    });
  },

  updateZikrCardUI(zikrId, current, target) {
    const card = document.querySelector(`.zikr-card[data-zikr-id="${zikrId}"]`);
    if (!card) return;

    const remaining = Math.max(0, target - current);
    const statusEl = card.querySelector(".zikr-status");
    const counterEl = card.querySelector(".zikr-counter");
    const progressEl = card.querySelector(".zikr-progress-bar");

    if (counterEl) counterEl.textContent = `${current} / ${target}`;

    if (progressEl) {
      const percent = Math.min(100, (current / target) * 100);
      progressEl.style.width = `${percent}%`;
    }

    if (statusEl) {
      if (remaining === 0) {
        statusEl.textContent = "✅ تەواو بوو، قبوڵ بێت ان شاء الله";
        card.classList.add("completed");
      } else {
        statusEl.textContent = `ئەوەندە جار ماوە بیخوێنیت: ${remaining}`;
        card.classList.remove("completed");
      }
    }
  }
};

// کارپێکردنی ئەپەکە کاتێک پەڕەکە بە تەواوی کرایەوە
document.addEventListener("DOMContentLoaded", () => {
  NuriQuranApp.init();
});
