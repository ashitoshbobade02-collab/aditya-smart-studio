import "./style.css";

const modal = document.createElement("div");
modal.className = "smart-preview-modal";
modal.id = "smartPreviewModal";
modal.innerHTML = '<section class="smart-preview-panel" role="dialog" aria-modal="true"><header><div><span class="eyebrow">SMART XEROX</span><h2 id="smartPreviewName">Document preview</h2><p id="smartPreviewHelp">Select an area to crop the image.</p></div><button type="button" id="smartPreviewClose" aria-label="Close">×</button></header><div class="smart-preview-tools"><button type="button" id="smartRotateLeft">↶ Rotate left</button><button type="button" id="smartRotateRight">↷ Rotate right</button><button type="button" id="smartResetCrop">Reset crop</button><span>Drag on the image to select the area to keep.</span></div><div class="smart-preview-stage" id="smartPreviewStage"><canvas id="smartPreviewCanvas"></canvas><div id="smartCropBox"></div><iframe id="smartPdfFrame" title="PDF preview"></iframe></div><footer><span id="smartPreviewStatus">Your original file will not be changed.</span><button type="button" id="smartDownloadCrop" disabled>Download cropped image</button></footer></section>';
document.body.appendChild(modal);

const $ = (selector) => modal.querySelector(selector);
let image = null;
let crop = null;
let drag = null;
let currentName = "document";
let currentIsPdf = false;

function drawSelection() {
  const box = $("#smartCropBox");
  if (!crop || !image) { box.style.display = "none"; return; }
  box.style.display = "block";
  const stageRect = $("#smartPreviewStage").getBoundingClientRect();
  const canvasRect = $("#smartPreviewCanvas").getBoundingClientRect();
  const scaleX = canvasRect.width / image.width;
  const scaleY = canvasRect.height / image.height;
  box.style.left = (canvasRect.left - stageRect.left + crop.x * scaleX) + "px";
  box.style.top = (canvasRect.top - stageRect.top + crop.y * scaleY) + "px";
  box.style.width = (crop.width * scaleX) + "px";
  box.style.height = (crop.height * scaleY) + "px";
}

function fitCanvas(source) {
  const canvas = $("#smartPreviewCanvas");
  const scale = Math.min(1, 2200 / Math.max(source.width, source.height));
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  image = { width: canvas.width, height: canvas.height };
  crop = { x: 0, y: 0, width: canvas.width, height: canvas.height };
  drawSelection();
}

function closePreview() {
  modal.classList.remove("open");
  $("#smartPdfFrame").src = "about:blank";
  image = null;
  crop = null;
  drag = null;
}

function openPreview(url, name, isPdf) {
  currentName = name || "document";
  currentIsPdf = isPdf;
  $("#smartPreviewName").textContent = currentName;
  $("#smartPreviewStatus").textContent = "Your original file will not be changed.";
  $("#smartDownloadCrop").disabled = true;
  $("#smartPdfFrame").style.display = isPdf ? "block" : "none";
  $("#smartPreviewCanvas").style.display = isPdf ? "none" : "block";
  $("#smartCropBox").style.display = "none";
  $("#smartPreviewHelp").textContent = isPdf ? "PDF preview. Use your browser controls to view pages or download the original." : "Drag over the image to select the area you want to keep.";
  modal.classList.add("open");

  if (isPdf) {
    $("#smartPdfFrame").src = url + "#toolbar=1&navpanes=1";
    return;
  }

  const source = new Image();
  source.onload = () => fitCanvas(source);
  source.onerror = () => { $("#smartPreviewStatus").textContent = "This image could not be previewed."; };
  source.src = url;
}

function rotate(degrees) {
  const canvas = $("#smartPreviewCanvas");
  if (!image || currentIsPdf) return;
  const old = document.createElement("canvas");
  old.width = canvas.width;
  old.height = canvas.height;
  old.getContext("2d").drawImage(canvas, 0, 0);
  canvas.width = old.height;
  canvas.height = old.width;
  const ctx = canvas.getContext("2d");
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(degrees * Math.PI / 180);
  ctx.drawImage(old, -old.width / 2, -old.height / 2);
  image = { width: canvas.width, height: canvas.height };
  crop = { x: 0, y: 0, width: canvas.width, height: canvas.height };
  drawSelection();
}

$("#smartPreviewClose").addEventListener("click", closePreview);
modal.addEventListener("click", event => { if (event.target === modal) closePreview(); });
$("#smartRotateLeft").addEventListener("click", () => rotate(-90));
$("#smartRotateRight").addEventListener("click", () => rotate(90));
$("#smartResetCrop").addEventListener("click", () => {
  if (!image) return;
  crop = { x: 0, y: 0, width: image.width, height: image.height };
  drawSelection();
});

const canvas = $("#smartPreviewCanvas");
canvas.addEventListener("pointerdown", event => {
  if (!image) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * canvas.width / rect.width;
  const y = (event.clientY - rect.top) * canvas.height / rect.height;
  drag = { x, y };
  crop = { x, y, width: 0, height: 0 };
  canvas.setPointerCapture(event.pointerId);
  drawSelection();
});
canvas.addEventListener("pointermove", event => {
  if (!drag || !image) return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * canvas.width / rect.width));
  const y = Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * canvas.height / rect.height));
  crop = { x: Math.min(drag.x, x), y: Math.min(drag.y, y), width: Math.abs(x - drag.x), height: Math.abs(y - drag.y) };
  drawSelection();
});
canvas.addEventListener("pointerup", () => {
  if (crop && (crop.width < 5 || crop.height < 5)) crop = { x: 0, y: 0, width: canvas.width, height: canvas.height };
  drag = null;
  drawSelection();
});

$("#smartDownloadCrop").addEventListener("click", () => {
  if (!image || !crop || currentIsPdf || crop.width < 2 || crop.height < 2) return;
  const output = document.createElement("canvas");
  output.width = Math.round(crop.width);
  output.height = Math.round(crop.height);
  output.getContext("2d").drawImage(canvas, crop.x, crop.y, crop.width, crop.height, 0, 0, output.width, output.height);
  output.toBlob(blob => {
    if (!blob) return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = currentName.replace(/\.[^.]+$/, "") + "-cropped.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $("#smartPreviewStatus").textContent = "Cropped copy downloaded. Original file remains unchanged.";
  }, "image/png");
});

$("#smartPreviewStage").addEventListener("pointerup", () => {
  if (!currentIsPdf && image) $("#smartDownloadCrop").disabled = false;
});

document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-preview]");
  if (!trigger) return;
  const row = trigger.closest(".file-row");
  const name = row?.querySelector(".file-info strong")?.textContent || "document";
  openPreview(trigger.dataset.preview, name, trigger.dataset.pdf === "true");
});
