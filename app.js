function studyTracker() {
  const data = window.EXAM_DATA || {};

  return {
    storageKey: "lf-cka-cks-tracker-v1",

    // Navigation & global filters
    activeTab: "roadmap",
    certFilter: "ALL",
    playbookSearch: "",
    labSearch: "",
    noteSearch: "",

    // Loaded datasets
    blueprints: data.blueprints || [],
    speedToolkit: data.speedToolkit || [],
    deepInternals: data.deepInternals || [],
    weeks: [],
    playbooks: data.playbooks || [],
    labs: data.labs || [],
    quizBank: data.quizBank || [],

    // Progress state
    doneMap: {},
    doneLabs: {},
    openContextMap: {},
    labHintOpen: {},
    labSolutionOpen: {},
    copiedKey: "",
    copiedTimer: null,

    // Computed hero stats
    totalTaskCount: 0,
    completedCount: 0,
    overallCompletion: 0,
    currentWeekLabel: "Week 1",
    certProgress: {
      LFCS: { done: 0, total: 0, pct: 0 },
      CKA: { done: 0, total: 0, pct: 0 },
      CKS: { done: 0, total: 0, pct: 0 }
    },
    completedLabsCount: 0,

    // Quiz engine state
    quizCertFilter: "ALL",
    quizCount: 10,
    activeQuiz: [],
    quizActive: false,
    quizIndex: 0,
    quizLastResult: null,
    quizStats: {
      best: 0,
      bestPct: 0,
      last: 0,
      byTopic: {},
      byTopicCorrect: {},
      weakIds: [],
      bestScoreText: "—",
      lastScoreText: "—"
    },
    weakTopics: [],
    strongTopics: [],
    quizSecondsLeft: 0,
    quizTimerId: null,
    secondsPerQuestion: 72,

    // Mistake Log (Spaced Repetition)
    notes: [],
    noteDraft: "",
    noteCert: "CKA",
    reviewIntervals: ["Day 1", "Day 3", "Day 7", "Day 14", "Day 28", "Mastered"],

    init() {
      this.weeks = (data.weeks || []).map((w) => ({
        ...w,
        tasks: (w.tasks || []).map((t) => ({ ...t }))
      }));
      this.totalTaskCount = this.weeks.reduce((sum, w) => sum + w.tasks.length, 0);
      this.loadState();
      this.recompute();
      this.renderWeakTopics();
    },

    // ==================== FILTERED VIEWS ====================
    filteredWeeks() {
      if (this.certFilter === "ALL") {
        return this.weeks;
      }
      return this.weeks
        .map((w) => ({
          ...w,
          tasks: w.tasks.filter((t) => t.cert === this.certFilter)
        }))
        .filter((w) => w.tasks.length > 0);
    },

    filteredBlueprints() {
      if (this.certFilter === "ALL") {
        return this.blueprints;
      }
      return this.blueprints.filter((b) => b.id === this.certFilter);
    },

    filteredToolkit() {
      if (this.certFilter === "ALL") {
        return this.speedToolkit;
      }
      return this.speedToolkit.filter((t) => t.cert === this.certFilter || (this.certFilter === "CKS" && t.cert === "CKA"));
    },

    filteredInternals() {
      if (this.certFilter === "ALL") {
        return this.deepInternals;
      }
      return this.deepInternals.filter((item) => item.cert === this.certFilter);
    },

    filteredPlaybooks() {
      const q = this.playbookSearch.trim().toLowerCase();
      return this.playbooks.filter((pb) => {
        const certMatch = this.certFilter === "ALL" || pb.cert === this.certFilter;
        if (!certMatch) {
          return false;
        }
        if (!q) {
          return true;
        }
        const hay = `${pb.title} ${pb.domain} ${pb.cert} ${pb.trigger} ${pb.commands} ${pb.deepDive} ${pb.traps}`.toLowerCase();
        return hay.includes(q);
      });
    },

    filteredLabs() {
      const q = this.labSearch.trim().toLowerCase();
      return this.labs.filter((lab) => {
        const certMatch = this.certFilter === "ALL" || lab.cert === this.certFilter;
        if (!certMatch) {
          return false;
        }
        if (!q) {
          return true;
        }
        const hay = `${lab.title} ${lab.domain} ${lab.cert} ${lab.scenario} ${lab.solution} ${lab.deepDive || ""}`.toLowerCase();
        return hay.includes(q);
      });
    },

    filteredNotes() {
      const q = this.noteSearch.trim().toLowerCase();
      return this.notes.filter((n) => {
        const certMatch = this.certFilter === "ALL" || !n.cert || n.cert === this.certFilter;
        if (!certMatch) {
          return false;
        }
        if (!q) {
          return true;
        }
        return `${n.text} ${n.cert || ""}`.toLowerCase().includes(q);
      });
    },

    // ==================== ROADMAP & LAB PROGRESS ====================
    toggleTask(taskId) {
      this.doneMap[taskId] = !this.doneMap[taskId];
      this.saveState();
      this.recompute();
    },

    isDone(taskId) {
      return !!this.doneMap[taskId];
    },

    toggleTaskContext(taskId) {
      this.openContextMap[taskId] = !this.openContextMap[taskId];
    },

    isContextOpen(taskId) {
      return !!this.openContextMap[taskId];
    },

    toggleLabDone(labId) {
      this.doneLabs[labId] = !this.doneLabs[labId];
      this.saveState();
      this.recompute();
    },

    isLabDone(labId) {
      return !!this.doneLabs[labId];
    },

    toggleWeekOpen(weekId) {
      const target = this.weeks.find((w) => w.id === weekId);
      if (target) {
        target.open = !target.open;
        this.saveState();
      }
    },

    isWeekOpen(weekId) {
      const target = this.weeks.find((w) => w.id === weekId);
      return target ? !!target.open : false;
    },

    recompute() {
      const allTasks = this.weeks.flatMap((w) => w.tasks);
      this.totalTaskCount = allTasks.length;
      this.completedCount = allTasks.filter((t) => this.isDone(t.id)).length;
      this.overallCompletion = this.totalTaskCount === 0
        ? 0
        : Math.round((this.completedCount / this.totalTaskCount) * 100);

      const firstIncomplete = this.weeks.find((w) => w.tasks.some((t) => !this.isDone(t.id)));
      this.currentWeekLabel = firstIncomplete ? firstIncomplete.title.split(":")[0] : "All Complete";

      ["LFCS", "CKA", "CKS"].forEach((cert) => {
        const certTasks = allTasks.filter((t) => t.cert === cert);
        const done = certTasks.filter((t) => this.isDone(t.id)).length;
        const total = certTasks.length;
        this.certProgress[cert] = {
          done,
          total,
          pct: total === 0 ? 0 : Math.round((done / total) * 100)
        };
      });

      this.completedLabsCount = this.labs.filter((l) => this.isLabDone(l.id)).length;
    },

    weekCompletion(week) {
      if (!week.tasks || week.tasks.length === 0) {
        return 0;
      }
      const done = week.tasks.filter((t) => this.isDone(t.id)).length;
      return Math.round((done / week.tasks.length) * 100);
    },

    expandAll() {
      this.weeks.forEach((w) => {
        w.open = true;
      });
      this.saveState();
    },

    collapseAll() {
      this.weeks.forEach((w) => {
        w.open = false;
      });
      this.saveState();
    },

    resetProgress() {
      if (!window.confirm("Reset all roadmap checkboxes, drill completions, and quiz history? (Your Mistake Log entries will be kept unless removed manually.)")) {
        return;
      }

      this.doneMap = {};
      this.doneLabs = {};
      this.quizLastResult = null;
      this.quizStats = {
        best: 0,
        bestPct: 0,
        last: 0,
        byTopic: {},
        byTopicCorrect: {},
        weakIds: [],
        bestScoreText: "—",
        lastScoreText: "—"
      };
      this.renderWeakTopics();
      this.saveState();
      this.recompute();
    },

    // ==================== CLIPBOARD HELPER ====================
    copyText(text, key) {
      const done = () => {
        this.copiedKey = key;
        if (this.copiedTimer) {
          clearTimeout(this.copiedTimer);
        }
        this.copiedTimer = setTimeout(() => {
          this.copiedKey = "";
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          this.fallbackCopy(text);
          done();
        });
      } else {
        this.fallbackCopy(text);
        done();
      }
    },

    fallbackCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (err) {
        console.error("Fallback copy failed", err);
      }
      document.body.removeChild(ta);
    },

    // ==================== QUIZ ENGINE ====================
    quizPoolForCert(cert) {
      if (!cert || cert === "ALL") {
        return this.quizBank;
      }
      return this.quizBank.filter((q) => q.cert === cert);
    },

    weakQuestionPool() {
      const weakSet = new Set(this.quizStats.weakIds);
      return this.quizBank.filter((q) => weakSet.has(q.id));
    },

    prepareQuizQuestion(q) {
      const tagged = q.options.map((text, idx) => ({ text, isRight: idx === q.answer }));
      const shuffled = this.shuffle(tagged);
      return {
        ...q,
        options: shuffled.map((o) => o.text),
        answer: shuffled.findIndex((o) => o.isRight),
        answered: false,
        isCorrect: false,
        selected: null
      };
    },

    startQuiz() {
      const pool = this.quizPoolForCert(this.quizCertFilter);
      if (pool.length === 0) {
        return;
      }
      const targetLen = this.quizCount === "ALL" ? pool.length : Math.min(Number(this.quizCount) || 10, pool.length);
      this.activeQuiz = this.shuffle([...pool])
        .slice(0, targetLen)
        .map((q) => this.prepareQuizQuestion(q));
      this.quizIndex = 0;
      this.quizLastResult = null;
      this.quizActive = true;
      this.startTimer();
    },

    startWeakQuiz() {
      const pool = this.weakQuestionPool();
      if (pool.length === 0) {
        return;
      }
      const targetLen = Math.min(15, pool.length);
      this.activeQuiz = this.shuffle([...pool])
        .slice(0, targetLen)
        .map((q) => this.prepareQuizQuestion(q));
      this.quizIndex = 0;
      this.quizLastResult = null;
      this.quizActive = true;
      this.startTimer();
    },

    cancelQuiz() {
      this.stopTimer();
      this.quizActive = false;
      this.activeQuiz = [];
      this.quizIndex = 0;
    },

    startTimer() {
      this.stopTimer();
      this.quizSecondsLeft = Math.max(180, Math.round(this.activeQuiz.length * this.secondsPerQuestion));
      this.quizTimerId = setInterval(() => {
        this.quizSecondsLeft -= 1;
        if (this.quizSecondsLeft <= 0) {
          this.finishQuiz();
        }
      }, 1000);
    },

    stopTimer() {
      if (this.quizTimerId) {
        clearInterval(this.quizTimerId);
        this.quizTimerId = null;
      }
    },

    formatTime(totalSeconds) {
      const safeSeconds = Math.max(0, totalSeconds);
      const minutes = Math.floor(safeSeconds / 60);
      const seconds = safeSeconds % 60;
      return minutes + ":" + String(seconds).padStart(2, "0");
    },

    currentQuestion() {
      return this.activeQuiz[this.quizIndex] || { options: [] };
    },

    optionClass(idx) {
      const q = this.currentQuestion();
      if (!q.answered) {
        return "";
      }
      if (idx === q.answer) {
        return "opt-correct";
      }
      if (idx === q.selected && idx !== q.answer) {
        return "opt-wrong";
      }
      return "opt-muted";
    },

    answerQuestion(selected) {
      const q = this.currentQuestion();
      if (q.answered) {
        return;
      }

      q.answered = true;
      q.selected = selected;
      q.isCorrect = selected === q.answer;

      if (!q.isCorrect) {
        this.quizStats.byTopic[q.topic] = (this.quizStats.byTopic[q.topic] || 0) + 1;
        if (!this.quizStats.weakIds.includes(q.id)) {
          this.quizStats.weakIds.push(q.id);
        }
      } else {
        this.quizStats.byTopicCorrect[q.topic] = (this.quizStats.byTopicCorrect[q.topic] || 0) + 1;
        this.quizStats.weakIds = this.quizStats.weakIds.filter((id) => id !== q.id);
      }
    },

    nextQuestion() {
      if (this.quizIndex < this.activeQuiz.length - 1) {
        this.quizIndex += 1;
        return;
      }
      this.finishQuiz();
    },

    finishQuiz() {
      this.stopTimer();
      const correct = this.activeQuiz.filter((q) => q.isCorrect).length;
      const attempted = this.activeQuiz.length || 1;
      const pct = Math.round((correct / attempted) * 100);

      this.quizStats.last = correct;
      this.quizStats.lastScoreText = `${correct}/${attempted} (${pct}%)`;

      // Fixed bug: track best score by percentage so short weak-topic quizzes never produce "9/3"
      if (pct >= (this.quizStats.bestPct || 0)) {
        this.quizStats.bestPct = pct;
        this.quizStats.best = correct;
        this.quizStats.bestScoreText = `${correct}/${attempted} (${pct}%)`;
      }

      this.quizLastResult = {
        correct,
        attempted,
        pct,
        passed: pct >= 67,
        missed: this.activeQuiz.filter((q) => !q.isCorrect)
      };

      this.quizActive = false;
      this.activeQuiz = [];
      this.quizIndex = 0;
      this.renderWeakTopics();
      this.saveState();
    },

    renderWeakTopics() {
      this.weakTopics = Object.entries(this.quizStats.byTopic || {})
        .map(([name, wrong]) => ({ name, wrong }))
        .sort((a, b) => b.wrong - a.wrong);

      this.strongTopics = Object.entries(this.quizStats.byTopicCorrect || {})
        .map(([name, correct]) => ({ name, correct }))
        .sort((a, b) => b.correct - a.correct);
    },

    // ==================== MISTAKE LOG (SPACED REPETITION) ====================
    addNote() {
      const text = this.noteDraft.trim();
      if (!text) {
        return;
      }

      this.notes.unshift({
        id: `n${Date.now()}`,
        cert: this.noteCert,
        text,
        date: new Date().toLocaleDateString(),
        reviewStage: 0
      });
      this.noteDraft = "";
      this.saveState();
    },

    addMistakeFromQuiz(q) {
      const text = `[${q.topic}] ${q.prompt} -> ${q.options[q.answer]}`;
      const exists = this.notes.some((n) => n.text === text);
      if (exists) {
        return;
      }
      this.notes.unshift({
        id: `n${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        cert: q.cert || "CKA",
        text,
        date: new Date().toLocaleDateString(),
        reviewStage: 0
      });
      this.saveState();
    },

    advanceReviewStage(noteId) {
      const note = this.notes.find((n) => n.id === noteId);
      if (!note) {
        return;
      }
      const current = Number(note.reviewStage) || 0;
      note.reviewStage = current < this.reviewIntervals.length - 1 ? current + 1 : 0;
      this.saveState();
    },

    reviewLabel(note) {
      const idx = Math.min(Number(note.reviewStage) || 0, this.reviewIntervals.length - 1);
      return this.reviewIntervals[idx];
    },

    deleteNote(noteId) {
      this.notes = this.notes.filter((n) => n.id !== noteId);
      this.saveState();
    },

    // ==================== BACKUP & PERSISTENCE ====================
    exportProgress() {
      const payload = {
        version: 2,
        doneMap: this.doneMap,
        doneLabs: this.doneLabs,
        quizStats: this.quizStats,
        notes: this.notes,
        exportedAt: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `exam-prep-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
    },

    importProgress(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed.doneMap && typeof parsed.doneMap === "object") {
            this.doneMap = parsed.doneMap;
          }
          if (parsed.doneLabs && typeof parsed.doneLabs === "object") {
            this.doneLabs = parsed.doneLabs;
          }
          if (parsed.quizStats && typeof parsed.quizStats === "object") {
            this.quizStats = {
              best: parsed.quizStats.best || 0,
              bestPct: parsed.quizStats.bestPct || 0,
              last: parsed.quizStats.last || 0,
              byTopic: parsed.quizStats.byTopic || {},
              byTopicCorrect: parsed.quizStats.byTopicCorrect || {},
              weakIds: parsed.quizStats.weakIds || [],
              bestScoreText: parsed.quizStats.bestScoreText || "—",
              lastScoreText: parsed.quizStats.lastScoreText || "—"
            };
          }
          if (Array.isArray(parsed.notes)) {
            this.notes = parsed.notes;
          }
          this.renderWeakTopics();
          this.recompute();
          this.saveState();
          window.alert("Progress imported successfully.");
        } catch (err) {
          console.error("Invalid backup file", err);
          window.alert("Could not import file: invalid or corrupted backup JSON.");
        }
      };
      reader.readAsText(file);
      event.target.value = "";
    },

    severityClass(wrong) {
      if (wrong >= 6) {
        return "high";
      }
      if (wrong >= 3) {
        return "mid";
      }
      return "low";
    },

    certBadgeClass(cert) {
      if (cert === "LFCS") return "cert-lfcs";
      if (cert === "CKA") return "cert-cka";
      if (cert === "CKS") return "cert-cks";
      return "";
    },

    saveState() {
      const payload = {
        doneMap: this.doneMap,
        doneLabs: this.doneLabs,
        weekOpen: this.weeks.map((w) => ({ id: w.id, open: w.open })),
        quizStats: this.quizStats,
        notes: this.notes
      };

      try {
        localStorage.setItem(this.storageKey, JSON.stringify(payload));
      } catch (err) {
        console.error("Could not save progress locally", err);
      }
    },

    loadState() {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        return;
      }

      try {
        const state = JSON.parse(raw);
        this.doneMap = state.doneMap || {};
        this.doneLabs = state.doneLabs || {};

        if (Array.isArray(state.weekOpen)) {
          const openMap = Object.fromEntries(state.weekOpen.map((w) => [w.id, w.open]));
          this.weeks.forEach((w) => {
            if (Object.prototype.hasOwnProperty.call(openMap, w.id)) {
              w.open = !!openMap[w.id];
            }
          });
        }

        if (state.quizStats) {
          this.quizStats = {
            best: state.quizStats.best || 0,
            bestPct: state.quizStats.bestPct || 0,
            last: state.quizStats.last || 0,
            byTopic: state.quizStats.byTopic || {},
            byTopicCorrect: state.quizStats.byTopicCorrect || {},
            weakIds: state.quizStats.weakIds || [],
            bestScoreText: state.quizStats.bestScoreText || "—",
            lastScoreText: state.quizStats.lastScoreText || "—"
          };
        }

        if (Array.isArray(state.notes)) {
          this.notes = state.notes;
        }
      } catch (err) {
        console.error("Could not load state", err);
      }
    },

    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
  };
}
