import "./style.css";

const app = document.querySelector("#app");

app.innerHTML = `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">AS</div>
        <div><strong>ADITYA</strong><span>SMART STUDIO</span></div>
      </div>
      <div class="nav-label">WORKSPACE</div>
      <button class="nav-item active" data-view="xerox"><span>▤</span> Smart Xerox</button>
      <button class="nav-item" data-view="id"><span>▣</span> ID Card Maker <small>Coming soon</small></button>
      <button class="nav-item" data-view="photo"><span>▧</span> Passport Photo <small>Coming soon</small></button>
      <div class="sidebar-bottom">
        <div class="offline"><i></i> Local workspace</div>
        <span>Files stay on this computer</span>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div><div class="eyebrow">DOCUMENT WORKSPACE</div><h1>Smart Xerox</h1></div>
        <div class="top-actions"><span class="step-pill">STEP 1 OF 3</span><button class="help-btn" title="Help">?</button></div>
      </header>

      <section class="welcome">
        <div><h2>Prepare documents for printing</h2><p>Import photos or PDFs received through WhatsApp. You can add one file or a complete batch.</p></div>
        <div class="file-types">JPG <b>·</b> PNG <b>·</b> WEBP <b>·</b> PDF</div>
      </section>

      <section class="import-grid">
        <label class="dropzone" id="dropzone">
          <input id="fileInput" type="file" accept="image/*,.pdf,application/pdf" multiple hidden />
          <div class="upload-icon">↑</div>
          <h3>Drop customer documents here</h3>
          <p>Drag photos or PDF files from your WhatsApp Downloads folder</p>
          <span class="browse-btn">Browse files</span>
          <small>You can select multiple files at once</small>
        </label>
        <div class="quick-card">
          <div class="quick-icon">▧</div>
          <h3>How to import from WhatsApp</h3>
          <ol>
            <li>Open WhatsApp Desktop or Web.</li>
            <li>Download the customer's photo or PDF.</li>
            <li>Drag the downloaded files into this area.</li>
          </ol>
          <div class="privacy-note"><span>✓</span> No WhatsApp account connection required</div>
        </div>
      </section>

      <section class="queue-section">
        <div class="section-heading"><div><h2>Import queue</h2><p id="queueSummary">No documents added yet</p></div><div class="queue-actions"><button id="clearBtn" class="text-btn" disabled>Clear all</button><button id="addMoreBtn" class="secondary-btn">＋ Add files</button></div></div>
        <div id="fileList" class="file-list">
          <div class="empty-state"><div class="empty-icon">▤</div><strong>Your documents will appear here</strong><span>Add one file or multiple files to get started.</span></div>
        </div>
      </section>

      <footer class="bottom-bar"><div class="privacy-foot"><span>●</span> Files are opened locally. Originals are not modified.</div><button id="continueBtn" class="primary-btn" disabled>Continue to preparation <span>→</span></button></footer>
    </main>
  </div>
  <div id="toast" class="toast" role="status"></div>
`;

const input = document.querySelector("#fileInput");
const dropzone = document.querySelector("#dropzone");
const list = document.querySelector("#fileList");
const summary = document.querySelector("#queueSummary");
const clearBtn = document.querySelector("#clearBtn");
const continueBtn = document.querySelector("#continueBtn");
const queue = [];
let toastTimer;

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function addFiles(files) {
  const accepted = [...files].filter(file =>
    file.type.startsWith("image/") || file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
  const rejected = files.length - accepted.length;
  accepted.forEach(file => {
    const duplicate = queue.some(item => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified);
    if (!duplicate) queue.push({ file, url: URL.createObjectURL(file), id: crypto.randomUUID() });
  });
  if (rejected) showToast(rejected + " unsupported file(s) skipped.");
  renderQueue();
}

function renderQueue() {
  const count = queue.length;
  summary.textContent = count ? count + " document" + (count === 1 ? "" : "s") + " ready to review" : "No documents added yet";
  clearBtn.disabled = !count;
  continueBtn.disabled = !count;
  if (!count) {
    list.innerHTML = '<div class="empty-state"><div class="empty-icon">▤</div><strong>Your documents will appear here</strong><span>Add one file or multiple files to get started.</span></div>';
    return;
  }
  list.innerHTML = queue.map(item => {
    const isPdf = item.file.type === "application/pdf" || item.file.name.toLowerCase().endsWith(".pdf");
    const preview = isPdf
      ? '<div class="pdf-thumb"><b>PDF</b><span>DOCUMENT</span></div>'
      : '<img class="file-thumb" src="' + item.url + '" alt="Document preview">';
    return '<article class="file-row" data-id="' + item.id + '">' + preview +
      '<div class="file-info"><strong title="' + escapeHtml(item.file.name) + '">' + escapeHtml(item.file.name) + '</strong><span>' + (isPdf ? "PDF document" : "Image file") + ' · ' + formatSize(item.file.size) + '</span></div>' +
      '<span class="ready-tag">Imported</span><button class="remove-btn" data-remove="' + item.id + '" aria-label="Remove file">×</button></article>';
  }).join("");
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

input.addEventListener("change", event => {
  addFiles([...event.target.files]);
  input.value = "";
});

["dragenter", "dragover"].forEach(name => dropzone.addEventListener(name, event => {
  event.preventDefault();
  dropzone.classList.add("dragging");
}));
["dragleave", "drop"].forEach(name => dropzone.addEventListener(name, event => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
}));
dropzone.addEventListener("drop", event => addFiles([...event.dataTransfer.files]));

document.querySelector("#addMoreBtn").addEventListener("click", () => input.click());
clearBtn.addEventListener("click", () => {
  queue.forEach(item => URL.revokeObjectURL(item.url));
  queue.length = 0;
  renderQueue();
});
list.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = queue.findIndex(item => item.id === button.dataset.remove);
  if (index >= 0) {
    URL.revokeObjectURL(queue[index].url);
    queue.splice(index, 1);
    renderQueue();
  }
});
continueBtn.addEventListener("click", () => {
  showToast("Import is ready. Automatic document detection is the next development step.");
});
document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    if (button.dataset.view !== "xerox") {
      showToast("This module will be added in a later development phase.");
      return;
    }
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
  });
});

window.addEventListener("beforeunload", () => queue.forEach(item => URL.revokeObjectURL(item.url)));
