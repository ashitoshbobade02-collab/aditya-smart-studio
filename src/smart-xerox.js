import "./style.css";

const modal = document.createElement("div");
modal.className = "smart-preview-modal";
modal.id = "smartPreviewModal";
modal.innerHTML = '<section class="smart-preview-panel" role="dialog" aria-modal="true"><header><div><span class="eyebrow">SMART XEROX</span><h2 id="smartPreviewName">Document preview</h2><p id="smartPreviewHelp">Select an area to crop the image.</p></div><button type="button" id="smartPreviewClose" aria-label="Close">×</button></header><div class="smart-preview-tools"><button type="button" id="smartRotateLeft">↶ Rotate left</button><button type="button" id="smartRotateRight">↷ Rotate right</button><button type="button" id="smartResetCrop">Reset crop</button><label class="xerox-adjust">Brightness <input id="xeroxBrightness" type="range" min="50" max="150" value="100"></label><label class="xerox-adjust">Contrast <input id="xeroxContrast" type="range" min="50" max="150" value="100"></label><label class="xerox-check"><input id="xeroxGrayscale" type="checkbox"> Black &amp; white</label><span>Drag on the image to select the area to keep.</span></div><div class="smart-preview-stage" id="smartPreviewStage"><canvas id="smartPreviewCanvas"></canvas><div id="smartCropBox"></div><iframe id="smartPdfFrame" title="PDF preview"></iframe></div><footer><span id="smartPreviewStatus">Your original file will not be changed.</span><div class="smart-export-actions"><button type="button" id="smartDownloadCrop" disabled>Download cropped image</button><button type="button" id="smartDownloadA4" disabled>Download A4 page</button></div></footer></section>';
document.body.appendChild(modal);

const $ = (selector) => modal.querySelector(selector);
let previewImage = null;
let workingCanvas = null;
let crop = null;
let drag = null;
let currentName = "document";
let currentIsPdf = false;

function drawSelection() {
  const box = $("#smartCropBox");
  const canvas = $("#smartPreviewCanvas");
  if (!crop || !previewImage) {
    box.style.display = "none";
    return;
  }
  box.style.display = "block";
  const stageRect = $("#smartPreviewStage").getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const scaleX = canvasRect.width / previewImage.width;
  const scaleY = canvasRect.height / previewImage.height;
  box.style.left = (canvasRect.left - stageRect.left + crop.x * scaleX) + "px";
  box.style.top = (canvasRect.top - stageRect.top + crop.y * scaleY) + "px";
  box.style.width = (crop.width * scaleX) + "px";
  box.style.height = (crop.height * scaleY) + "px";
}

function makeWorkingCanvas(source) {
  const maxDimension = 9000;
  const maxPixels = 36000000;
  const dimensionScale = Math.min(1, maxDimension / Math.max(source.naturalWidth, source.naturalHeight));
  const pixelScale = Math.min(1, Math.sqrt(maxPixels / (source.naturalWidth * source.naturalHeight)));
  const scale = Math.min(dimensionScale, pixelScale);
  const result = document.createElement("canvas");
  result.width = Math.max(1, Math.round(source.naturalWidth * scale));
  result.height = Math.max(1, Math.round(source.naturalHeight * scale));
  result.getContext("2d", { alpha: false }).drawImage(source, 0, 0, result.width, result.height);
  return result;
}

function getImageFilter() {
  const brightness = Number($("#xeroxBrightness")?.value || 100);
  const contrast = Number($("#xeroxContrast")?.value || 100);
  const grayscale = $("#xeroxGrayscale")?.checked ? "grayscale(1) " : "";
  return `${grayscale}brightness(${brightness}%) contrast(${contrast}%)`;
}

function renderPreview(preserveCrop = false) {
  const previousCrop = preserveCrop && crop ? { ...crop } : null;
  const canvas = $("#smartPreviewCanvas");
  const scale = Math.min(1, 2200 / Math.max(workingCanvas.width, workingCanvas.height));
  canvas.width = Math.max(1, Math.round(workingCanvas.width * scale));
  canvas.height = Math.max(1, Math.round(workingCanvas.height * scale));
  const previewContext = canvas.getContext("2d", { alpha: false });
  previewContext.filter = getImageFilter();
  previewContext.drawImage(workingCanvas, 0, 0, canvas.width, canvas.height);
  previewContext.filter = "none";
  previewImage = { width: canvas.width, height: canvas.height };
  crop = previousCrop || { x: 0, y: 0, width: canvas.width, height: canvas.height };
  drawSelection();
  function createCroppedCanvas() {
  if (!workingCanvas || !previewImage || !crop || currentIsPdf || crop.width < 2 || crop.height < 2) return null;
  const scaleX = workingCanvas.width / previewImage.width;
  const scaleY = workingCanvas.height / previewImage.height;
  const sx = Math.max(0, Math.floor(crop.x * scaleX));
  const sy = Math.max(0, Math.floor(crop.y * scaleY));
  const sw = Math.min(workingCanvas.width - sx, Math.max(1, Math.ceil(crop.width * scaleX)));
  const sh = Math.min(workingCanvas.height - sy, Math.max(1, Math.ceil(crop.height * scaleY)));
  const output = document.createElement("canvas");
  output.width = sw;
  output.height = sh;
  const context = output.getContext("2d", { alpha: false });
  context.filter = getImageFilter();
  context.drawImage(workingCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  context.filter = "none";
  return output;
}

function downloadCanvas(canvasToDownload, suffix) {
  canvasToDownload.toBlob(blob => {
    if (!blob) {
      $("#smartPreviewStatus").textContent = "Could not create the output image. Please try again.";
      return;
    }
    const link = document.createElement("a");
    const downloadUrl = URL.createObjectURL(blob);
    link.href = downloadUrl;
    link.download = currentName.replace(/\\.[^.]+$/, "") + suffix + ".png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
    $("#smartPreviewStatus").textContent = "Prepared copy downloaded. Your original file remains unchanged.";
  }, "image/png");
}

$("#smartDownloadCrop").addEventListener("click", () => {
  const output = createCroppedCanvas();
  if (output) downloadCanvas(output, "-prepared");
});

$("#smartDownloadA4").addEventListener("click", () => {
  const cropped = createCroppedCanvas();
  if (!cropped) return;
  const page = document.createElement("canvas");
  page.width = 2480;
  page.height = 3508;
  const context = page.getContext("2d", { alpha: false });
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, page.width, page.height);
  const margin = 118;
  const scale = Math.min((page.width - margin * 2) / cropped.width, (page.height - margin * 2) / cropped.height);
  const width = Math.max(1, Math.round(cropped.width * scale));
  const height = Math.max(1, Math.round(cropped.height * scale));
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(cropped, (page.width - width) / 2, (page.height - height) / 2, width, height);
  downloadCanvas(page, "-A4");
});

window.addEventListener("resize", drawSelection);

document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-preview]");
  if (!trigger) return;
  const row = trigger.closest(".file-row");
  const name = row?.querySelector(".file-info strong")?.textContent || "document";
  openPreview(trigger.dataset.preview, name, trigger.dataset.pdf === "true");
});
