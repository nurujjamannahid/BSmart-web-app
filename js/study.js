const SUBJECTS_KEY = "bsmart_study_subjects_v1";

document.addEventListener("DOMContentLoaded", () => {
  let subjects = readStorage(SUBJECTS_KEY, []);

  const renderSubjects = () => {
    const grid = document.getElementById("subjectsGrid");
    document.getElementById("subjectCount").textContent = subjects.length;

    if (!subjects.length) {
      grid.innerHTML = `<p style="color: var(--muted); font-size: 12px;">No subjects added yet. Add your first subject above!</p>`;
      return;
    }

    grid.innerHTML = subjects.map((sub) => {
      const percent = Math.round((sub.completed / sub.total) * 100);
      return `
        <article class="stat-card">
          <div class="stat-top">
            <span class="stat-icon stat-icon-blue">▤</span>
            <button class="task-delete" data-id="${sub.id}" title="Delete subject">×</button>
          </div>
          <h3 style="margin: 12px 0 4px; font-size: 15px;">${escapeHTML(sub.name)}</h3>
          <p class="stat-description">Completed: ${sub.completed} / ${sub.total} chapters (${percent}%)</p>
          <div class="mini-progress" style="margin-bottom: 14px;">
            <span style="width: ${percent}%;"></span>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="small-outline-button inc-chap" data-id="${sub.id}">+1 Chapter</button>
            <button class="small-outline-button dec-chap" data-id="${sub.id}">-1</button>
          </div>
        </article>
      `;
    }).join("");

    // Increase chapter
    grid.querySelectorAll(".inc-chap").forEach((btn) => {
      btn.addEventListener("click", () => {
        subjects = subjects.map((s) =>
          s.id === btn.dataset.id ? { ...s, completed: Math.min(s.total, s.completed + 1) } : s
        );
        writeStorage(SUBJECTS_KEY, subjects);
        renderSubjects();
      });
    });

    // Decrease chapter
    grid.querySelectorAll(".dec-chap").forEach((btn) => {
      btn.addEventListener("click", () => {
        subjects = subjects.map((s) =>
          s.id === btn.dataset.id ? { ...s, completed: Math.max(0, s.completed - 1) } : s
        );
        writeStorage(SUBJECTS_KEY, subjects);
        renderSubjects();
      });
    });

    // Delete subject
    grid.querySelectorAll(".task-delete").forEach((btn) => {
      btn.addEventListener("click", () => {
        subjects = subjects.filter((s) => s.id !== btn.dataset.id);
        writeStorage(SUBJECTS_KEY, subjects);
        renderSubjects();
        showSharedToast("Subject removed.");
      });
    });
  };

  document.getElementById("addSubjectBtn").addEventListener("click", () => {
    const name = document.getElementById("subjectName").value.trim();
    const total = parseInt(document.getElementById("totalChapters").value, 10);

    if (!name || !total || total < 1) {
      return showSharedToast("Enter a valid subject name and chapter count.");
    }

    subjects.unshift({
      id: Date.now().toString(),
      name,
      total,
      completed: 0
    });

    writeStorage(SUBJECTS_KEY, subjects);
    document.getElementById("subjectName").value = "";
    document.getElementById("totalChapters").value = "";
    renderSubjects();
    showSharedToast("Subject added to Study Management!");
  });

  renderSubjects();
});

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}