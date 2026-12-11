import "./style.css";
import "./smart-xerox.js";

const app = document.querySelector("#app");

app.innerHTML = `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">AS</div><div><strong>ADITYA</strong><span>SMART STUDIO</span></div></div>
      <div class="nav-label">WORKSPACE</div>
      <button class="nav-item active" data-view="xerox"><span>▤</span> Smart Xerox</button>
      <button class="nav-item" data-view="id"><span>▣</span> ID Card Maker</button>
      <button class="nav-item" data-view="photo"><span>▧</span> Passport Photo Studio</button>
      <button class="nav-item" data-view="print"><span>▤</span> Print Manager</button>
      <div class="sidebar-bottom">
        <button class="nav-item" data-view="recent"><span>◷</span> Recent Jobs</button>
        <button class="nav-item" data-view="settings"><span>⚙</span> Settings</button>
        <div class="offline"><i></i> Local workspace</div><span>Files stay on this computer</span>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div><div class="eyebrow">DOCUMENT WORKSPACE</div><h1 id="pageTitle">Smart Xerox</h1></div>
        <div class="top-actions"><span class="step-pill">LOCAL PROCESSING</span><button class="help-btn" id="helpBtn" title="Help">?</button></div>
      </header>

      <section class="view active" id="view-xerox">
        <div class="welcome"><div><h2>Prepare documents for printing</h2><p>Import photos or PDFs received through WhatsApp. Add one file or a complete batch.</p></div><div class="file-types">JPG <b>·</b> PNG <b>·</b> WEBP <b>·</b> PDF</div></div>
        <section class="import-grid">
          <label class="dropzone" id="dropzone">
            <input id="fileInput" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.pdf" multiple hidden>
            <div class="upload-icon">↑</div><h3>Drop customer documents here</h3>
            <p>Drag photos or PDF files from your WhatsApp Downloads folder</p>
            <span class="browse-btn">Browse files</span><small>You can select multiple files at once</small>
          </label>
          <div class="quick-card"><div class="quick-icon">▧</div><h3>How to import from WhatsApp</h3>
            <ol><li>Open WhatsApp Desktop or Web.</li><li>Download the customer's photo or PDF.</li><li>Drag the downloaded files into this area.</li></ol>
            <div class="privacy-note"><span>✓</span> No WhatsApp account connection required</div>
          </div>
        </section>
        <section class="queue-section">
          <div class="section-heading"><div><h2>Import queue</h2><p id="queueSummary">No documents added yet</p></div><div class="queue-actions"><button id="clearBtn" class="text-btn" disabled>Clear all</button><button id="addMoreBtn" class="secondary-btn">＋ Add files</button></div></div>
          <div id="fileList" class="file-list"><div class="empty-state"><div class="empty-icon">▤</div><strong>Your documents will appear here</strong><span>Add one file or multiple files to get started.</span></div></div>
        </section>
        <div class="bottom-bar"><div class="privacy-foot"><span>●</span> Originals are not modified.</div><button id="continueBtn" class="primary-btn" disabled>Continue to preparation <span>→</span></button></div>
      </section>

      <section class="view" id="view-id">
        <div class="welcome"><div><h2>Prepare identity card documents</h2><p>Crop and arrange a customer's existing card image. Printed identity details are never altered.</p></div></div>
        <div class="tool-card"><h3>Choose an ID card preset</h3><div class="preset-grid" id="idPresets"><button class="preset">Aadhaar</button><button class="preset">Voter ID</button><button class="preset">ABHA</button><button class="preset">Ayushman</button><button class="preset">Other ID</button></div>
          <div class="form-grid"><label>Print format<select id="idFormat"><option value="original">Original card size</option><option value="a4">Full-page A4</option><option value="both">Both formats</option></select></label><label>Card sides<select><option>Front and back</option><option>Front only</option><option>Back only</option></select></label></div>
          <button class="secondary-btn" data-go-import>＋ Import ID card files</button>
        </div>
        <div class="info-banner">Automatic card-edge detection, front/back matching and manual crop correction will be implemented in the ID processing stage.</div>
      </section>

      <section class="view" id="view-photo">
        <div class="welcome"><div><h2>Create passport-size photos</h2><p>Choose a photo size, prepare the background and arrange copies for printing.</p></div></div>
        <div class="tool-card"><h3>Photo dimensions</h3><div class="preset-grid" id="photoPresets"><button class="preset">35 × 45 mm</button><button class="preset">35 × 35 mm</button><button class="preset">25 × 35 mm</button><button class="preset">2 × 2 inches</button><button class="preset">Custom size</button></div>
          <div class="form-grid"><label>Background<select id="photoBackground"><option value="original">Keep original</option><option value="white">White</option><option value="blue">Blue</option><option value="custom">Custom colour</option></select></label><label>Paper layout<select><option>4 × 6 inches</option><option>A4</option></select></label></div>
          <div class="form-grid"><label>Number of copies<input type="number" min="1" max="200" value="8"></label><label>Custom background colour<input type="color" value="#ffffff" id="customBackground"></label></div>
          <button class="secondary-btn" data-go-import>＋ Import portrait photo</button>
        </div>
        <div class="info-banner">Face positioning, background removal and edge refinement will be added in the photo-processing stage. Check the receiving authority's photo requirements before printing.</div>
      </section>

      <section class="view" id="view-print">
        <div class="welcome"><div><h2>Prepare your print job</h2><p>Use installed Windows drivers for supported Epson and Brother printers.</p></div></div>
        <div class="tool-card"><h3>Print settings</h3><div class="form-grid"><label>Printer<select id="printerSelect"><option value="">Printer discovery will be connected in the Windows integration stage</option></select></label><label>Paper size<select><option>A4</option><option>A5</option><option>4 × 6 inches</option><option>Custom</option></select></label><label>Colour mode<select><option>Colour</option><option>Black & white</option><option>Grayscale</option></select></label><label>Copies<input type="number" min="1" max="999" value="1"></label><label>Page arrangement<select><option>Automatic A4 arrangement</option><option>One document per page</option></select></label><label>Print scale<select><option>Actual size</option><option>Fit to page</option></select></label></div></div>
        <div class="info-banner">Printer discovery, driver-specific quality, duplex and DPI options will be connected after the document layout engine is ready.</div>
      </section>

      <section class="view" id="view-recent"><div class="welcome"><div><h2>Recent jobs</h2><p>Files imported during the current session.</p></div></div><div id="recentList" class="file-list"><div class="empty-state"><strong>No recent jobs yet</strong><span>Imported files will appear here.</span></div></div></section>
      <section class="view" id="view-settings"><div class="welcome"><div><h2>Settings</h2><p>Local file handling and workspace preferences.</p></div></div><div class="tool-card"><h3>Customer document privacy</h3><label class="setting-row"><input type="checkbox" checked disabled> Process files locally by default</label><label class="setting-row"><input type="checkbox" checked disabled> Keep original files unchanged</label><label class="setting-row"><input type="checkbox" checked disabled> Do not connect to WhatsApp accounts</label><p class="muted-copy">Temporary-file cleanup controls and printer presets will be configured before production use.</p></div></section>
    </main>
  </div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
`;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const input = $("#fileInput");
const dropzone = $("#dropzone");
const queue = [];
let toastTimer;

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openView(name) {
  const titles = { xerox: "Smart Xerox", id: "ID Card Maker", photo: "Passport Photo Studio", print: "Print Manager", recent: "Recent Jobs", settings: "Settings" };
  if (!titles[name]) return;
  $$(".view").forEach(view => view.classList.toggle("active", view.id === `view-${name}`));
  $$(".nav-item[data-view]").forEach(button => button.classList.toggle("active", button.dataset.view === name));
  $("#pageTitle").textContent = titles[name];
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function renderQueue() {
  const count = queue.length;
  $("#queueSummary").textContent = count ? `${count} document${count === 1 ? "" : "s"} ready to review` : "No documents added yet";
  $("#clearBtn").disabled = !count;
  $("#continueBtn").disabled = !count;
  const markup = count ? queue.map(item => {
    const preview = item.isPdf ? '<div class="pdf-thumb"><b>PDF</b><span>DOCUMENT</span></div>' : `<img class="file-thumb" src="${item.url}" alt="Document preview">`;
    return `<article class="file-row"><button class="file-preview-button" data-preview="${item.url}" data-pdf="${item.isPdf}" title="Preview document">${preview}</button><div class="file-info"><strong title="${escapeHtml(item.file.name)}">${escapeHtml(item.file.name)}</strong><span>${item.isPdf ? "PDF document" : "Image file"} · ${formatSize(item.file.size)}</span></div><button class="secondary-btn edit-file-btn" data-preview="${item.url}" data-pdf="${item.isPdf}">Preview / Edit</button><span class="ready-tag">Imported</span><button class="remove-btn" data-remove="${item.id}" aria-label="Remove file">×</button></article>`;
  }).join("") : '<div class="empty-state"><div class="empty-icon">▤</div><strong>Your documents will appear here</strong><span>Add one file or multiple files to get started.</span></div>';
  $("#fileList").innerHTML = markup;
  $("#recentList").innerHTML = count ? markup : '<div class="empty-state"><strong>No recent jobs yet</strong><span>Imported files will appear here.</span></div>';
}

function addFiles(fileList) {
  const files = [...fileList];
  const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);
  const accepted = files.filter(file => {
    const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] || "";
    return allowedExtensions.has(extension);
  });
  const rejected = files.length - accepted.length;
  let added = 0;
  accepted.forEach(file => {
    const duplicate = queue.some(item => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified);
    if (duplicate) return;
    queue.push({ file, url: URL.createObjectURL(file), isPdf: file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"), id: crypto.randomUUID() });
    added++;
  });
  renderQueue();
  if (added) showToast(`${added} file${added === 1 ? "" : "s"} imported.`);
  if (rejected) showToast(`${rejected} unsupported file(s) skipped. Use JPG, PNG, WEBP or PDF.`);
  if (accepted.length && !added && !rejected) showToast("These files are already in the import queue.");
}

function browseFiles() { input.click(); }

input.addEventListener("change", event => {
  addFiles(event.target.files);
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
dropzone.addEventListener("drop", event => addFiles(event.dataTransfer.files));
$("#addMoreBtn").addEventListener("click", browseFiles);
$("#clearBtn").addEventListener("click", () => {
  queue.forEach(item => URL.revokeObjectURL(item.url));
  queue.length = 0;
  renderQueue();
});
$("#fileList").addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = queue.findIndex(item => item.id === button.dataset.remove);
  if (index >= 0) {
    URL.revokeObjectURL(queue[index].url);
    queue.splice(index, 1);
    renderQueue();
  }
});
$("#continueBtn").addEventListener("click", () => showToast("Files imported. Document detection and crop editing are the next implementation stage."));
$("#helpBtn").addEventListener("click", () => showToast("Download customer attachments from WhatsApp, then import them here."));
$$(".nav-item[data-view]").forEach(button => button.addEventListener("click", () => openView(button.dataset.view)));
$$("[data-go-import]").forEach(button => button.addEventListener("click", () => {
  openView("xerox");
  browseFiles();
}));
$$(".preset").forEach(button => button.addEventListener("click", () => {
  $$(".preset", button.parentElement).forEach(item => item.classList.remove("selected"));
  button.classList.add("selected");
  showToast(`${button.textContent.trim()} selected.`);
}));
window.addEventListener("beforeunload", () => queue.forEach(item => URL.revokeObjectURL(item.url)));
renderQueue();