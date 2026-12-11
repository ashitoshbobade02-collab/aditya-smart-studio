import "./style.css";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const modal = document.createElement("div");
modal.className = "smart-preview-modal";
modal.id = "smartPreviewModal";
modal.innerHTML = '<section class="smart-preview-panel" role="dialog" aria-modal="true"><header><div><span class="eyebrow">SMART XEROX</span><h2 id="smartPreviewName">Document preview</h2><p id="smartPreviewHelp">Select an area to crop the image.</p></div><button type="button" id="smartPreviewClose" aria-label="Close">×</button></header><div class="smart-preview-tools"><button type="button" id="smartRotateLeft">↶ Rotate left</button><button type="button" id="smartRotateRight">↷ Rotate right</button><button type="button" id="smartPdfPrev" hidden>Previous PDF page</button><span id="smartPdfPageLabel" hidden></span><button type="button" id="smartPdfNext" hidden>Next PDF page</button><button type="button" id="smartAutoCrop">Auto detect document</button><button type="button" id="smartResetCrop">Reset crop</button><label class="xerox-adjust">Brightness <input id="xeroxBrightness" type="range" min="50" max="150" value="100"></label><label class="xerox-adjust">Contrast <input id="xeroxContrast" type="range" min="50" max="150" value="100"></label><label class="xerox-check"><input id="xeroxGrayscale" type="checkbox"> Black &amp; white</label><span>Drag on the image to select the area to keep.</span></div><div class="smart-preview-stage" id="smartPreviewStage"><canvas id="smartPreviewCanvas"></canvas><div id="smartCropBox"></div><iframe id="smartPdfFrame" title="PDF preview"></iframe></div><footer><span id="smartPreviewStatus">Your original file will not be changed.</span><div class="smart-export-actions"><button type="button" id="smartDownloadCrop" disabled>Download cropped image</button><button type="button" id="smartDownloadA4" disabled>Download A4 page</button></div></footer></section>';
document.body.appendChild(modal);

const $ = selector => modal.querySelector(selector);
let previewImage = null;
let workingCanvas = null;
let crop = null;
let drag = null;
let currentName = "document";
let currentIsPdf = false;
let pdfDocument = null;
let pdfPageNumber = 1;

function getImageFilter() {
  const brightness = Number($("#xeroxBrightness").value || 100);
  const contrast = Number($("#xeroxContrast").value || 100);
  const grayscale = $("#xeroxGrayscale").checked ? "grayscale(1) " : "";
  return `${grayscale}brightness(${brightness}%) contrast(${contrast}%)`;
}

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

function renderPreview(preserveCrop = false) {
  const previousCrop = preserveCrop && crop ? { ...crop } : null;
  const canvas = $("#smartPreviewCanvas");
  const scale = Math.min(1, 2200 / Math.max(workingCanvas.width, workingCanvas.height));
  canvas.width = Math.max(1, Math.round(workingCanvas.width * scale));
  canvas.height = Math.max(1, Math.round(workingCanvas.height * scale));
  const context = canvas.getContext("2d", { alpha: false });
  context.filter = getImageFilter();
  context.drawImage(workingCanvas, 0, 0, canvas.width, canvas.height);
  context.filter = "none";
  previewImage = { width: canvas.width, height: canvas.height };
  crop = previousCrop || { x: 0, y: 0, width: canvas.width, height: canvas.height };
  drawSelection();
  $("#smartDownloadCrop").disabled = false;
  $("#smartDownloadA4").disabled = false;
}

async function loadPdfPage(pageNumber) {
  if (!pdfDocument) return;
  try {
    const page = await pdfDocument.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = Math.ceil(viewport.width);
    pageCanvas.height = Math.ceil(viewport.height);
    await page.render({ canvasContext: pageCanvas.getContext("2d", { alpha: false }), viewport }).promise;
    pdfPageNumber = pageNumber;
    workingCanvas = pageCanvas;
    currentIsPdf = false;
    $("#smartPdfPageLabel").textContent = "Page " + pageNumber + " of " + pdfDocument.numPages;
    $("#smartPdfPrev").disabled = pageNumber <= 1;
    $("#smartPdfNext").disabled = pageNumber >= pdfDocument.numPages;
    renderPreview();
    $("#smartPreviewStatus").textContent = "PDF page rendered locally. Crop and export this page; the original PDF remains unchanged.";
  } catch (error) {
    $("#smartPreviewStatus").textContent = "Could not render this PDF page: " + error.message;
  }
}

function closePreview() {
  modal.classList.remove("open");
  $("#smartPdfFrame").src = "about:blank";
  previewImage = null;
  workingCanvas = null;
  pdfDocument = null;
  $("#smartPdfPrev").hidden = true;
  $("#smartPdfNext").hidden = true;
  $("#smartPdfPageLabel").hidden = true;
  crop = null;
  drag = null;
}

function openPreview(url, name, isPdf) {
  currentName = name || "document";
  currentIsPdf = isPdf;
  $("#smartPreviewName").textContent = currentName;
  $("#smartPreviewStatus").textContent = "Your original file will not be changed.";
  $("#smartDownloadCrop").disabled = true;
  $("#smartDownloadA4").disabled = true;
  $("#smartPdfFrame").style.display = "none";
  $("#smartPreviewCanvas").style.display = "block";
  $("#smartPdfPrev").hidden = !isPdf;
  $("#smartPdfNext").hidden = !isPdf;
  $("#smartPdfPageLabel").hidden = !isPdf;
  $("#smartCropBox").style.display = "none";
  $("#smartPreviewHelp").textContent = isPdf ? "PDF preview. Use your browser controls to view pages or download the original." : "Drag over the image to select the area you want to keep.";
  $("#xeroxBrightness").value = "100";
  $("#xeroxContrast").value = "100";
  $("#xeroxGrayscale").checked = false;
  modal.classList.add("open");

  if (isPdf) {
    $("#smartPreviewStatus").textContent = "Loading PDF pages locally...";
    pdfjsLib.getDocument({ url }).promise.then(document => {
      pdfDocument = document;
      loadPdfPage(1);
    }).catch(error => {
      $("#smartPreviewStatus").textContent = "PDF could not be opened: " + error.message;
    });
    return;
  }

  const source = new Image();
  source.onload = () => {
    try {
      workingCanvas = makeWorkingCanvas(source);
      renderPreview();
    } catch (error) {
      $("#smartPreviewStatus").textContent = "This image is too large for the browser to prepare. Try a smaller image.";
      console.error("Smart Xerox image preparation failed:", error);
    }
  };
  source.onerror = () => { $("#smartPreviewStatus").textContent = "This image could not be previewed."; };
  source.src = url;
}

function rotate(degrees) {
  if (!previewImage || !workingCanvas || currentIsPdf) return;
  const result = document.createElement("canvas");
  result.width = workingCanvas.height;
  result.height = workingCanvas.width;
  const context = result.getContext("2d", { alpha: false });
  context.translate(result.width / 2, result.height / 2);
  context.rotate(degrees * Math.PI / 180);
  context.drawImage(workingCanvas, -workingCanvas.width / 2, -workingCanvas.height / 2);
  workingCanvas = result;
  renderPreview();
}

function autoDetectDocument() {
  if (!workingCanvas || !previewImage || currentIsPdf) return;
  const ctx = workingCanvas.getContext("2d", { willReadFrequently: true });
  const width = workingCanvas.width;
  const height = workingCanvas.height;
  const sample = ctx.getImageData(0, 0, width, height);
  const data = sample.data;
  const corners = [[0,0],[width-1,0],[0,height-1],[width-1,height-1]];
  const background = [0,0,0];
  corners.forEach(([x,y]) => {
    const i = (y * width + x) * 4;
    for (let c=0;c<3;c++) background[c] += data[i+c] / 4;
  });
  const threshold = 42;
  let minX=width, minY=height, maxX=-1, maxY=-1;
  const step = Math.max(1, Math.floor(Math.max(width,height)/1800));
  for (let y=0;y<height;y+=step) {
    for (let x=0;x<width;x+=step) {
      const i=(y*width+x)*4;
      const distance=Math.abs(data[i]-background[0])+Math.abs(data[i+1]-background[1])+Math.abs(data[i+2]-background[2]);
      if (distance > threshold*3) {
        if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;
      }
    }
  }
  if(maxX-minX < width*0.12 || maxY-minY < height*0.12) {
    $("#smartPreviewStatus").textContent="Could not confidently detect document edges. Select the crop manually.";
    return;
  }
  const pad=Math.round(Math.min(width,height)*0.012);
  const sx=Math.max(0,minX-pad), sy=Math.max(0,minY-pad);
  const ex=Math.min(width-1,maxX+pad), ey=Math.min(height-1,maxY+pad);
  crop={x:sx*previewImage.width/width,y:sy*previewImage.height/height,width:(ex-sx)*previewImage.width/width,height:(ey-sy)*previewImage.height/height};
  drawSelection();
  $("#smartPreviewStatus").textContent="Suggested document area selected. Check the crop before exporting.";
}

function resetCrop() {
  if (!previewImage) return;
  crop = { x: 0, y: 0, width: previewImage.width, height: previewImage.height };
  drawSelection();
}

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

$("#smartPreviewClose").addEventListener("click", closePreview);
modal.addEventListener("click", event => { if (event.target === modal) closePreview(); });
$("#smartRotateLeft").addEventListener("click", () => rotate(-90));
$("#smartRotateRight").addEventListener("click", () => rotate(90));
$("#smartResetCrop").addEventListener("click", resetCrop);
$("#smartAutoCrop").addEventListener("click", autoDetectDocument);
$("#smartPdfPrev").addEventListener("click", () => { if (pdfDocument && pdfPageNumber > 1) loadPdfPage(pdfPageNumber - 1); });
$("#smartPdfNext").addEventListener("click", () => { if (pdfDocument && pdfPageNumber < pdfDocument.numPages) loadPdfPage(pdfPageNumber + 1); });
["xeroxBrightness", "xeroxContrast", "xeroxGrayscale"].forEach(id => {
  $("#" + id).addEventListener("input", () => renderPreview(true));
  $("#" + id).addEventListener("change", () => renderPreview(true));
});

const canvas = $("#smartPreviewCanvas");
canvas.addEventListener("pointerdown", event => {
  if (!previewImage) return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * canvas.width / rect.width));
  const y = Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * canvas.height / rect.height));
  drag = { x, y };
  crop = { x, y, width: 0, height: 0 };
  canvas.setPointerCapture(event.pointerId);
  drawSelection();
});
canvas.addEventListener("pointermove", event => {
  if (!drag || !previewImage) return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * canvas.width / rect.width));
  const y = Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * canvas.height / rect.height));
  crop = { x: Math.min(drag.x, x), y: Math.min(drag.y, y), width: Math.abs(x - drag.x), height: Math.abs(y - drag.y) };
  drawSelection();
});
canvas.addEventListener("pointerup", () => {
  if (!drag) return;
  if (crop && (crop.width < 5 || crop.height < 5)) resetCrop();
  drag = null;
  drawSelection();
});
canvas.addEventListener("pointercancel", () => {
  drag = null;
  if (crop && (crop.width < 5 || crop.height < 5)) resetCrop();
  drawSelection();
});

$("#smartDownloadCrop").addEventListener("click", () => {
  const output = createCroppedCanvas();
  if (output) downloadCanvas(output, "-prepared");
});

$("#smartDownloadA4").addEventListener("click", () => {
  const cropped = createCroppedCanvas();
  if (!cropped) return;
  // A4 at 300 DPI with approximately 10 mm white margins.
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
