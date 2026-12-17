const STORAGE_KEY = "gem_studio_drafts_v1";

function loadDrafts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDrafts(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderWorkbench() {
  const hookInput = document.getElementById("hook-input");
  const captionInput = document.getElementById("caption-input");
  const tagsInput = document.getElementById("tags-input");
  const safeToggle = document.getElementById("safe-toggle");
  const previewHook = document.getElementById("preview-hook");
  const previewCaption = document.getElementById("preview-caption");
  const safeGuide = document.getElementById("safe-guide");
  const charCount = document.getElementById("char-count");
  const saveBtn = document.getElementById("save-draft-btn");
  const exportBtn = document.getElementById("export-json-btn");
  const draftList = document.getElementById("draft-list");

  if (!hookInput || !captionInput || !tagsInput) return;

  const updatePreview = () => {
    const hook = hookInput.value.trim() || "Stop memorizing 40-page prompt guides.";
    const body = captionInput.value.trim();
    const tags = tagsInput.value.trim();
    const fullCaption = [body, tags].filter(Boolean).join(" ");

    if (previewHook) previewHook.textContent = hook;
    if (previewCaption) previewCaption.textContent = fullCaption;
    if (charCount) charCount.textContent = `${fullCaption.length} / 2200 chars`;
    if (safeGuide && safeToggle) {
      safeGuide.style.display = safeToggle.checked ? "block" : "none";
    }
  };

  const renderSavedList = () => {
    if (!draftList) return;
    const drafts = loadDrafts();
    if (drafts.length === 0) {
      draftList.innerHTML = '<p class="preview-caption">No saved drafts yet. Save a hook and caption above to queue it for desktop publishing.</p>';
      return;
    }
    draftList.innerHTML = "";
    drafts.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "draft-item";

      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.hook;
      const meta = document.createElement("div");
      meta.className = "preview-caption";
      meta.textContent = `${item.caption.slice(0, 72)}...`;
      info.appendChild(title);
      info.appendChild(meta);

      const del = document.createElement("button");
      del.className = "btn";
      del.type = "button";
      del.textContent = "Remove";
      del.addEventListener("click", () => {
        const next = loadDrafts().filter((_, i) => i !== idx);
        saveDrafts(next);
        renderSavedList();
      });

      row.appendChild(info);
      row.appendChild(del);
      draftList.appendChild(row);
    });
  };

  hookInput.addEventListener("input", updatePreview);
  captionInput.addEventListener("input", updatePreview);
  tagsInput.addEventListener("input", updatePreview);
  if (safeToggle) safeToggle.addEventListener("change", updatePreview);

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const drafts = loadDrafts();
      drafts.unshift({
        hook: hookInput.value.trim(),
        caption: [captionInput.value.trim(), tagsInput.value.trim()].filter(Boolean).join(" "),
        savedAt: new Date().toISOString(),
      });
      saveDrafts(drafts.slice(0, 12));
      renderSavedList();
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const payload = {
        app: "Gem Studio",
        hook: hookInput.value.trim(),
        caption: [captionInput.value.trim(), tagsInput.value.trim()].filter(Boolean).join(" "),
        aspectRatio: "9:16",
        resolution: "1080x1920",
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gem-post-spec.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  updatePreview();
  renderSavedList();
}

document.addEventListener("DOMContentLoaded", renderWorkbench);
