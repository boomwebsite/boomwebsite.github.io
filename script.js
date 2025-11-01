document.addEventListener("DOMContentLoaded", () => {
  function showViewByName(name) {
    const views = document.querySelectorAll(".app-view");
    views.forEach(v => v.classList.remove("active"));
    const target = document.getElementById(`view-${name}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".menu-button").forEach(b => {
      b.classList.toggle("active", b.dataset.view === name);
    });

    if (name !== "home" && video && !video.paused) {
      video.pause();
      updatePlayIcon();
    }
  }

  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const viewName = btn.dataset.view;
      showViewByName(viewName);
      const appContent = document.getElementById("app-content");
      if (appContent) appContent.scrollTop = 0;
    });
  });

  const activeMenu = document.querySelector(".menu-button.active");
  if (!activeMenu) {
    const firstMenu = document.querySelector(".menu-button");
    if (firstMenu) firstMenu.classList.add("active");
  }

  const video = document.getElementById("intro-video");
  const playPauseBtn = document.querySelector('[data-icon="play-pause"]');
  const soundBtn = document.querySelector('[data-icon="sound"]');
  const maximizeBtn = document.querySelector('[data-icon="maximize"]');

  function updatePlayIcon() {
    if (!playPauseBtn) return;
    const i = playPauseBtn.querySelector("i");
    if (!i) return;
    i.classList.remove("fa-play", "fa-pause");
    i.classList.add(video && !video.paused ? "fa-pause" : "fa-play");
  }

  function updateSoundIcon() {
    if (!soundBtn) return;
    const i = soundBtn.querySelector("i");
    if (!i) return;
    i.classList.remove("fa-volume-mute", "fa-volume-up");
    i.classList.add(video && video.muted ? "fa-volume-mute" : "fa-volume-up");
  }

  function updateMaximizeIcon(isFullscreen) {
    if (!maximizeBtn) return;
    const i = maximizeBtn.querySelector("i");
    if (!i) return;
    i.classList.remove("fa-expand", "fa-compress");
    i.classList.add(isFullscreen ? "fa-compress" : "fa-expand");
  }

  if (playPauseBtn) {
    playPauseBtn.addEventListener("click", () => {
      if (!video) return;
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
      updatePlayIcon();
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      if (!video) return;
      video.muted = !video.muted;
      updateSoundIcon();
    });
  }

  if (maximizeBtn) {
    maximizeBtn.addEventListener("click", async () => {
      if (!video) return;
      try {
        if (!document.fullscreenElement) {
          await (video.requestFullscreen ? video.requestFullscreen() : video.webkitRequestFullscreen && video.webkitRequestFullscreen());
          updateMaximizeIcon(true);
        } else {
          await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen && document.webkitExitFullscreen());
          updateMaximizeIcon(false);
        }
      } catch (err) {
        console.warn("Fullscreen error:", err);
      }
    });
  }

  if (video) {
    updatePlayIcon();
    updateSoundIcon();

    video.addEventListener("play", updatePlayIcon);
    video.addEventListener("pause", updatePlayIcon);
    video.addEventListener("volumechange", updateSoundIcon);

    document.addEventListener("fullscreenchange", () => {
      const isFs = !!document.fullscreenElement;
      updateMaximizeIcon(isFs);
    });
    document.addEventListener("webkitfullscreenchange", () => {
      const isFs = !!document.webkitFullscreenElement;
      updateMaximizeIcon(isFs);
    });
  }

  const entornoBlocks = Array.from(document.querySelectorAll(".entorno-block"));
  const entornoNext = document.getElementById("entorno-next-btn");
  const entornoPrev = document.getElementById("entorno-prev-btn");
  const entornoPageDisplay = document.getElementById("entorno-page-display");
  let entornoIndex = 0;

  function renderEntorno() {
    entornoBlocks.forEach((b, i) => b.classList.toggle("active", i === entornoIndex));
    if (entornoPageDisplay) entornoPageDisplay.textContent = `BLOQUE ${entornoIndex + 1}/${entornoBlocks.length}`;
    if (entornoPrev) entornoPrev.disabled = entornoIndex === 0;
    if (entornoNext) entornoNext.disabled = entornoIndex === entornoBlocks.length - 1;
  }

  if (entornoBlocks.length) {
    renderEntorno();
    if (entornoNext) entornoNext.addEventListener("click", () => {
      if (entornoIndex < entornoBlocks.length - 1) { entornoIndex++; renderEntorno(); }
    });
    if (entornoPrev) entornoPrev.addEventListener("click", () => {
      if (entornoIndex > 0) { entornoIndex--; renderEntorno(); }
    });
  }

  document.querySelectorAll(".entorno-interactive-target").forEach(target => {
    target.addEventListener("click", () => {
      if (target.classList.contains("answered")) return;
      const ok = target.dataset.type === "true";
      if (ok) {
        target.classList.add("correct");
        alert("✅ ¡Correcto! Esta es una fuente oficial y verificada.");
      } else {
        target.classList.add("wrong");
        alert("❌ Fuente no oficial. Verifica siempre la procedencia.");
      }
      target.classList.add("answered");
    });
  });

  const draggableItems = document.querySelectorAll(".item.draggable");
  const dropZone = document.getElementById("drop-zone");
  const itemCountEl = document.getElementById("item-count");
  let itemSet = new Set();

  function updateItemCount() {
    if (!itemCountEl) return;
    itemCountEl.textContent = itemSet.size;
  }

  function addItemToDropZoneById(id) {
    if (!id || !dropZone) return;
    if (itemSet.has(id)) return;
    const original = document.querySelector(`.item[data-item="${id}"]`);
    if (!original) return;
    const clone = original.cloneNode(true);
    clone.classList.remove("draggable");
    clone.classList.add("dropped");
    clone.draggable = false;
    dropZone.appendChild(clone);
    itemSet.add(id);
    updateItemCount();
  }

  draggableItems.forEach(it => {
    it.draggable = true;

    it.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", it.dataset.item || "");
      it.classList.add("dragging");
    });

    it.addEventListener("dragend", () => {
      it.classList.remove("dragging");
    });

    it.addEventListener("click", () => {
      const id = it.dataset.item;
      addItemToDropZoneById(id);
    });
  });

  if (dropZone) {
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("over");
    });

    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("over");
    });

    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("over");
      const id = e.dataTransfer.getData("text/plain");
      addItemToDropZoneById(id);
    });
  }

  dropZone && dropZone.addEventListener("dblclick", (e) => {
    const el = e.target.closest(".item.dropped");
    if (!el) return;
    const id = el.dataset.item;
    if (!id) return;
    el.remove();
    itemSet.delete(id);
    updateItemCount();
  });

  const quizOptions = document.querySelectorAll(".quiz-option");
  quizOptions.forEach(opt => {
    opt.addEventListener("click", () => {
      quizOptions.forEach(o => {
        o.classList.remove("selected", "correct", "wrong");
      });
      opt.classList.add("selected");
      if (opt.classList.contains("correct")) {
        opt.classList.add("correct");
        try { window.navigator.vibrate && window.navigator.vibrate(50); } catch {}
        setTimeout(() => alert("🎉 ¡Respuesta correcta! El color rojo indica evacuación inmediata."), 50);
      } else {
        opt.classList.add("wrong");
        setTimeout(() => alert("⚠️ Incorrecto. El color rojo es el de evacuación."), 50);
      }
    });
  });

  const planBtn = document.getElementById("plan-ready-btn");
  if (planBtn) {
    planBtn.addEventListener("click", () => {
      const itemsArray = Array.from(itemSet);
      const summary = itemsArray.length ? itemsArray.join(", ") : "ningún ítem";
      alert(`🧳 ¡Tu mochila BOOM está lista!\nÍtems agregados: ${summary}`);
    });
  }

  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-view]");
    if (target && video && !video.paused) {
      const viewName = target.dataset.view;
      if (viewName !== "home") {
        video.pause();
        updatePlayIcon();
      }
    }
  });

  const blocks = document.querySelectorAll(".entorno-block");
  const prevBtn = document.getElementById("entorno-prev-btn");
  const nextBtn = document.getElementById("entorno-next-btn");
  const pageDisplay = document.getElementById("entorno-page-display");

  let currentIndex = 0;

  function updateView() {
    blocks.forEach((block, i) => {
      block.classList.remove("active", "previous");
      if (i === currentIndex) block.classList.add("active");
      if (i < currentIndex) block.classList.add("previous");
    });

    pageDisplay.textContent = `BLOQUE ${currentIndex + 1}/${blocks.length}`;

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === blocks.length - 1;
  }

  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateView();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentIndex < blocks.length - 1) {
      currentIndex++;
      updateView();
    }
  });

  updateView();


  document.body.addEventListener("keydown", (e) => {
    if (e.code === "Space" && document.activeElement === document.body) {
      e.preventDefault();
      if (video) {
        if (video.paused) video.play().catch(() => {});
        else video.pause();
        updatePlayIcon();
      }
    }
  });

  updateItemCount();
});