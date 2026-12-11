import "./style.css";
import "./smart-xerox.js";
import { invoke } from "@tauri-apps/api/core";
import { jsPDF } from "jspdf";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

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
        <div class="bottom-bar"><div class="privacy-foot"><span>●</span> Originals are not modified.</div><div class="module-actions"><button id="continueBtn" class="secondary-btn" disabled>Continue to preparation</button><button id="batchPdfBtn" class="primary-btn" disabled>Create A4 batch PDF</button></div></div>
      </section>

      <section class="view" id="view-id">
        <div class="welcome"><div><h2>Prepare identity card documents</h2><p>Crop and arrange a customer's existing card image. Printed identity details are never altered.</p></div></div>
        <div class="tool-card"><h3>Choose an ID card preset</h3><div class="preset-grid" id="idPresets"><button class="preset">Aadhaar</button><button class="preset">Voter ID</button><button class="preset">ABHA</button><button class="preset">Ayushman</button><button class="preset">Other ID</button></div>
          <p class="muted-copy">Standard card crop is 85.6 × 54 mm. Choose separate front and back images below. Export each side or an A4 sheet.</p>
          <button class="secondary-btn" type="button" data-id-import>＋ Import ID card files</button>
        </div>
        <div class="info-banner">Select an imported image, prepare a standard 85.6 × 54 mm card crop, then export card-size or A4 output.</div>
      </section>

      <section class="view" id="view-photo">
        <div class="welcome"><div><h2>Create passport-size photos</h2><p>Choose a photo size, prepare the background and arrange copies for printing.</p></div></div>
        <div class="tool-card"><h3>Photo dimensions</h3><div class="preset-grid" id="photoPresets"><button class="preset">35 × 45 mm</button><button class="preset">35 × 35 mm</button><button class="preset">25 × 35 mm</button><button class="preset">2 × 2 inches</button><button class="preset">Custom size</button></div>
          <div class="form-grid"><label>Background<select id="photoBackground"><option value="original">Keep original</option><option value="white">White</option><option value="blue">Blue</option><option value="custom">Custom colour</option></select></label><label>Paper layout<select><option>4 × 6 inches</option><option>A4</option></select></label></div>
          <div class="form-grid"><label>Number of copies<input type="number" min="1" max="200" value="8"></label><label>Custom background colour<input type="color" value="#ffffff" id="customBackground"></label></div>
          <button class="secondary-btn" data-go-import>＋ Import portrait photo</button>
        </div>
        <div class="info-banner">Prepare a passport photo crop using the selected dimensions and create a 4 × 6 or A4 print sheet. Review the crop before printing. Check the receiving authority's photo requirements before printing.</div>
      </section>

      <section class="view" id="view-print">
        <div class="welcome"><div><h2>Prepare your print job</h2><p>Use installed Windows drivers for supported Epson and Brother printers.</p></div></div>
        <div class="tool-card"><h3>Print settings</h3><div class="form-grid"><label>Printer<select id="printerSelect"><option value="">Printer discovery will be connected in the Windows integration stage</option></select></label><label>Paper size<select><option>A4</option><option>A5</option><option>4 × 6 inches</option><option>Custom</option></select></label><label>Colour mode<select><option>Colour</option><option>Black & white</option><option>Grayscale</option></select></label><label>Copies<input type="number" min="1" max="999" value="1"></label><label>Page arrangement<select><option>Automatic A4 arrangement</option><option>One document per page</option></select></label><label>Print scale<select><option>Actual size</option><option>Fit to page</option></select></label></div><div class="module-actions"><button class="primary-btn" id="printPreviewBtn">Open print preview and print</button><button class="secondary-btn" id="printSavePreset">Save print settings</button></div></div>
        <div class="info-banner" id="printerStatus">The desktop app will list Windows printers here. The Windows print dialog provides driver-supported paper, quality, duplex and colour options.</div>
      </section>

      <section class="view" id="view-recent"><div class="welcome"><div><h2>Recent jobs</h2><p>Recent file activity saved locally on this device.</p></div><button class="secondary-btn" id="clearRecentBtn">Clear history</button></div><div id="recentList" class="file-list"><div class="empty-state"><strong>No recent jobs yet</strong><span>Imported files will appear here.</span></div></div></section>
      <section class="view" id="view-settings"><div class="welcome"><div><h2>Settings</h2><p>Local file handling and workspace preferences.</p></div></div><div class="tool-card"><h3>Customer document privacy</h3><label class="setting-row"><input type="checkbox" checked disabled> Process files locally by default</label><label class="setting-row"><input type="checkbox" id="settingOriginal" checked> Keep original files unchanged</label><label class="setting-row"><input type="checkbox" id="settingRemember"> Remember recent jobs and files on this device</label><label class="setting-row"><input type="checkbox" id="settingAutoClear"> Clear history when app closes</label><label class="setting-row"><input type="checkbox" checked disabled> Do not connect to WhatsApp accounts</label><button class="secondary-btn" id="clearLocalData">Clear saved local data</button><p class="muted-copy">Saved history contains file names and timestamps only, not document contents. Use Clear history to remove saved activity.</p></div></section>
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
  if ($("#batchPdfBtn")) $("#batchPdfBtn").disabled = !count;
  const markup = count ? queue.map(item => {
    const preview = item.isPdf ? '<div class="pdf-thumb"><b>PDF</b><span>DOCUMENT</span></div>' : `<img class="file-thumb" src="${item.url}" alt="Document preview">`;
    return `<article class="file-row"><button class="file-preview-button" data-preview="${item.url}" data-pdf="${item.isPdf}" title="Preview document">${preview}</button><div class="file-info"><strong title="${escapeHtml(item.file.name)}">${escapeHtml(item.file.name)}</strong><span>${item.isPdf ? "PDF document" : "Image file"} · ${formatSize(item.file.size)}</span></div><button class="secondary-btn edit-file-btn" data-preview="${item.url}" data-pdf="${item.isPdf}">Preview / Edit</button><span class="ready-tag">Imported</span><button class="remove-btn" data-remove="${item.id}" aria-label="Remove file">×</button></article>`;
  }).join("") : '<div class="empty-state"><div class="empty-icon">▤</div><strong>Your documents will appear here</strong><span>Add one file or multiple files to get started.</span></div>';
  $("#fileList").innerHTML = markup;
  if (typeof updateModuleFileOptions === "function") updateModuleFileOptions();
}

const HISTORY_KEY = "aditya-smart-studio-history-v1";
const FILE_DB_NAME = "aditya-smart-studio-local-files";
function openFileDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open(FILE_DB_NAME,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("files"))request.result.createObjectStore("files",{keyPath:"id"})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function persistLocalFile(id,file){if(!$("#settingRemember")?.checked)return;const db=await openFileDb();await new Promise((resolve,reject)=>{const tx=db.transaction("files","readwrite");tx.objectStore("files").put({id,name:file.name,type:file.type,size:file.size,lastModified:file.lastModified,blob:file});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}
async function deleteLocalFile(id){try{const db=await openFileDb();await new Promise((resolve,reject)=>{const tx=db.transaction("files","readwrite");tx.objectStore("files").delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn("Could not delete local file",e)}}
async function clearLocalFiles(){try{const db=await openFileDb();await new Promise((resolve,reject)=>{const tx=db.transaction("files","readwrite");tx.objectStore("files").clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn("Could not clear local files",e)}}
async function restoreSavedFiles(){if(!$("#settingRemember")?.checked||!window.indexedDB)return;try{const db=await openFileDb();const items=await new Promise((resolve,reject)=>{const tx=db.transaction("files","readonly"),req=tx.objectStore("files").getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});db.close();items.forEach(item=>{if(queue.some(q=>q.id===item.id))return;const file=new File([item.blob],item.name,{type:item.type,lastModified:item.lastModified});queue.push({file,url:URL.createObjectURL(file),isPdf:item.type==="application/pdf"||item.name.toLowerCase().endsWith(".pdf"),id:item.id})});renderQueue();if(items.length)showToast(items.length+" saved file(s) restored from this device.")}catch(e){console.warn("Could not restore local files",e)}}
function historyItems(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]")}catch(e){return[]}}
function renderHistory(){const list=historyItems();$("#recentList").innerHTML=list.length?list.map((x,i)=>'<article class="file-row"><div class="pdf-thumb"><b>'+escapeHtml(x.kind||"JOB")+'</b><span>LOCAL</span></div><div class="file-info"><strong>'+escapeHtml(x.name)+'</strong><span>'+escapeHtml(x.action)+' · '+escapeHtml(new Date(x.at).toLocaleString())+'</span></div><button class="remove-btn" data-history-remove="'+i+'">×</button></article>').join(""):'<div class="empty-state"><strong>No recent jobs yet</strong><span>Enable history in Settings to save file activity.</span></div>'}
function addHistory(kind,name,action,fileId){if(!$("#settingRemember")?.checked)return;const list=historyItems();list.unshift({kind,name,action,fileId:fileId||null,at:new Date().toISOString()});localStorage.setItem(HISTORY_KEY,JSON.stringify(list.slice(0,60)));renderHistory()}
function updateModuleFileOptions(){
  const images=queue.filter(item=>!item.isPdf);
  ["idSource","idSourceBack","photoSource"].forEach(id=>{
    const el=$("#"+id);if(!el)return;
    const old=el.value;
    const isBack=id==="idSourceBack";
    const placeholder=isBack?'<option value="">Not selected</option>':'<option value="">Select an image</option>';
    el.innerHTML=placeholder+images.map(item=>'<option value="'+item.id+'">'+escapeHtml(item.file.name)+'</option>').join("");
    if(images.some(item=>item.id===old))el.value=old;
    else if(!isBack&&images.length)el.value=images[0].id;
  });
  const status=$("#idImportStatus");
  if(status)status.textContent=images.length?images.length+" image(s) available. Select the front and optional back image.":"No images imported yet. Select ID card images to begin.";
}
function getImage(sourceId){const item=queue.find(x=>!x.isPdf&&(!sourceId||x.id===sourceId));if(!item){showToast("Import an image first. PDF crop editing is not supported yet.");return null}return item}
function loadImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error("Could not open image"))};img.src=url})}
function cropImage(img,ratio){const iw=img.naturalWidth,ih=img.naturalHeight;let w=iw,h=ih;if(iw/ih>ratio)w=Math.round(ih*ratio);else h=Math.round(iw/ratio);const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,(iw-w)/2,(ih-h)/2,w,h,0,0,w,h);return c}
function saveCanvas(c,name){c.toBlob(blob=>{if(!blob)return showToast("Could not create output");const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)},"image/png")}
function mmPx(n){return Math.round(n/25.4*300)}
function makeSheet(source,wmm,hmm,a4,copies=200){const W=a4?2480:1800,H=a4?3508:1200,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);const w=mmPx(wmm),h=mmPx(hmm),gap=35,margin=90,cols=Math.max(1,Math.floor((W-2*margin+gap)/(w+gap))),rows=Math.max(1,Math.floor((H-2*margin+gap)/(h+gap)));for(let i=0;i<Math.min(cols*rows,copies);i++){const px=margin+(i%cols)*(w+gap),py=margin+Math.floor(i/cols)*(h+gap);x.drawImage(source,px,py,w,h);x.strokeStyle="#999";x.strokeRect(px,py,w,h)}return c}
let idPrepared=null,idBackPrepared=null,photoPrepared=null,photoDims=[35,45],selectedPhotoSize="35,45";
$$('#idPresets .preset').forEach(b=>b.addEventListener("click",()=>{window.selectedIdPreset=b.textContent.trim()}));
$$('#photoPresets .preset').forEach(b=>b.addEventListener("click",()=>{const t=b.textContent.trim();selectedPhotoSize=t==="Custom size"?"custom":t;photoDims=t==="35 × 45 mm"?[35,45]:t==="35 × 35 mm"?[35,35]:t==="25 × 35 mm"?[25,35]:t==="2 × 2 inches"?[50.8,50.8]:[Number($("#photoWidth")?.value)||35,Number($("#photoHeight")?.value)||45]}));
const idCardBox=document.querySelector("#view-id .tool-card");
if(idCardBox){const controls=document.createElement("div");controls.className="module-actions";controls.innerHTML='<button class="secondary-btn" type="button" id="idImportImages">＋ Select ID card images</button><input id="idFileInput" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple hidden><p class="muted-copy" id="idImportStatus">Choose one or two image files. Imported images will appear in the front/back selectors.</p><label>Front image<select id="idSource"><option value="">Import an image first</option></select></label><label>Back image (optional)<select id="idSourceBack"><option value="">Not selected</option></select></label><button class="primary-btn" id="idPrepare">Prepare front and back</button><button class="secondary-btn" id="idCardSave" disabled>Download front image</button><button class="secondary-btn" id="idBackSave" disabled>Download back image</button><button class="secondary-btn" id="idA4Save" disabled>Download A4 front/back sheet</button><canvas id="idCanvas" class="output-preview"></canvas><canvas id="idCanvasBack" class="output-preview"></canvas>';idCardBox.append(controls)}
$("#idImportImages")?.addEventListener("click",()=>$("#idFileInput")?.click());
$("#idFileInput")?.addEventListener("change",event=>{
  const files=[...event.target.files];
  if(!files.length)return;
  const previousIds=new Set(queue.map(item=>item.id));
  addFiles(files);
  const addedImages=queue.filter(item=>!item.isPdf&&!previousIds.has(item.id));
  if(addedImages.length){
    $("#idSource").value=addedImages[0].id;
    if(addedImages.length>1)$("#idSourceBack").value=addedImages[1].id;
    updateModuleFileOptions();
    $("#idSource").value=addedImages[0].id;
    if(addedImages.length>1)$("#idSourceBack").value=addedImages[1].id;
    showToast(addedImages.length+" ID card image(s) ready.");
  }else if(files.length){
    const existing=queue.filter(item=>!item.isPdf);
    if(existing.length)$("#idSource").value=existing[0].id;
  }
  event.target.value="";
});
const photoBox=document.querySelector("#view-photo .tool-card");
if(photoBox){const controls=document.createElement("div");controls.className="module-actions";controls.innerHTML='<label>Source portrait<select id="photoSource"></select></label><label>Custom width (mm)<input id="photoWidth" type="number" min="10" max="100" value="35"></label><label>Custom height (mm)<input id="photoHeight" type="number" min="10" max="100" value="45"></label><button class="primary-btn" id="photoPrepare">Prepare portrait</button><button class="secondary-btn" id="photoSheetSave" disabled>Download print-sheet PDF</button><canvas id="photoCanvas" class="output-preview"></canvas>';photoBox.append(controls)}
$("#idPrepare")?.addEventListener("click",async()=>{const item=getImage($("#idSource")?.value);if(!item)return;try{const img=await loadImage(item.file);idPrepared=cropImage(img,85.6/54);idBackPrepared=null;if($("#idSourceBack")?.value){const backItem=getImage($("#idSourceBack").value);if(backItem){const backImg=await loadImage(backItem.file);idBackPrepared=cropImage(backImg,85.6/54)}}const c=$("#idCanvas");c.width=idPrepared.width;c.height=idPrepared.height;c.getContext("2d").drawImage(idPrepared,0,0);const backCanvas=$("#idCanvasBack");backCanvas.width=0;backCanvas.height=0;if(idBackPrepared){backCanvas.width=idBackPrepared.width;backCanvas.height=idBackPrepared.height;backCanvas.getContext("2d").drawImage(idBackPrepared,0,0)}$("#idCardSave").disabled=$("#idA4Save").disabled=false;$("#idBackSave").disabled=!idBackPrepared;addHistory("ID",item.file.name,"ID card crop prepared");showToast("ID card crop ready. Review before printing.")}catch(e){showToast(e.message)}});
$("#idCardSave")?.addEventListener("click",()=>{if(!idPrepared)return;const c=document.createElement("canvas");c.width=mmPx(85.6);c.height=mmPx(54);c.getContext("2d").drawImage(idPrepared,0,0,c.width,c.height);saveCanvas(c,"id-card-front-85x54mm.png")});
$("#idBackSave")?.addEventListener("click",()=>{if(!idBackPrepared)return;const c=document.createElement("canvas");c.width=mmPx(85.6);c.height=mmPx(54);c.getContext("2d").drawImage(idBackPrepared,0,0,c.width,c.height);saveCanvas(c,"id-card-back-85x54mm.png")});
$("#idA4Save")?.addEventListener("click",()=>{if(!idPrepared)return;const page=makeSheet(idPrepared,85.6,54,true,1);if(idBackPrepared){const ctx=page.getContext("2d"),w=mmPx(85.6),h=mmPx(54),x=90+w+40,y=90;ctx.drawImage(idBackPrepared,x,y,w,h);ctx.strokeStyle="#888";ctx.strokeRect(x,y,w,h)}saveCanvas(page,"id-card-front-back-a4-sheet.png")});
function replaceEdgeBackground(canvas,hex){
 const ctx=canvas.getContext("2d",{willReadFrequently:true}),w=canvas.width,h=canvas.height;
 const im=ctx.getImageData(0,0,w,h),d=im.data,seen=new Uint8Array(w*h),stack=[];
 const seeds=[0,w-1,(h-1)*w,h*w-1],base=[0,0,0];seeds.forEach(p=>{const i=p*4;base[0]+=d[i]/4;base[1]+=d[i+1]/4;base[2]+=d[i+2]/4});
 const rgb=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
 for(let x=0;x<w;x++){stack.push(x,(h-1)*w+x)}for(let y=1;y<h-1;y++){stack.push(y*w,y*w+w-1)}
 const threshold=72;
 while(stack.length){const p=stack.pop();if(p<0||p>=w*h||seen[p])continue;seen[p]=1;const i=p*4,dist=Math.abs(d[i]-base[0])+Math.abs(d[i+1]-base[1])+Math.abs(d[i+2]-base[2]);if(dist>threshold*3)continue;d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];const x=p%w,y=Math.floor(p/w);if(x>0)stack.push(p-1);if(x<w-1)stack.push(p+1);if(y>0)stack.push(p-w);if(y<h-1)stack.push(p+w)}
 ctx.putImageData(im,0,0);
}
$("#photoPrepare")?.addEventListener("click",async()=>{const item=getImage($("#photoSource")?.value);if(!item)return;try{if(selectedPhotoSize==="custom"||(photoDims[0]===35&&photoDims[1]===45)){photoDims=[Number($("#photoWidth").value)||35,Number($("#photoHeight").value)||45]}if(photoDims.some(x=>x<10||x>100))throw Error("Photo dimensions must be between 10 and 100 mm.");const img=await loadImage(item.file);photoPrepared=cropImage(img,photoDims[0]/photoDims[1]);const pw=mmPx(photoDims[0]),ph=mmPx(photoDims[1]),scaled=document.createElement("canvas");scaled.width=pw;scaled.height=ph;scaled.getContext("2d").drawImage(photoPrepared,0,0,pw,ph);photoPrepared=scaled;const bg=$("#photoBackground").value;if(bg!=="original"){const colour=bg==="white"?"#ffffff":bg==="blue"?"#8db9e8":$("#customBackground").value;replaceEdgeBackground(photoPrepared,colour)}const c=$("#photoCanvas");c.width=Math.min(600,photoPrepared.width);c.height=Math.round(c.width*photoPrepared.height/photoPrepared.width);c.getContext("2d").drawImage(photoPrepared,0,0,c.width,c.height);$("#photoSheetSave").disabled=false;addHistory("PHOTO",item.file.name,"Passport photo crop prepared");showToast("Photo crop ready. Check face position and background.")}catch(e){showToast(e.message)}});
$("#photoSheetSave")?.addEventListener("click",()=>{if(!photoPrepared)return;const copies=Math.max(1,Math.min(200,Number($("#view-photo input[type=number]").value)||8));const paper=$$("#view-photo select")[1]?.value||"4 × 6 inches";const a4=paper==="A4",pageW=a4?210:101.6,pageH=a4?297:152.4,margin=a4?10:5,gap=3,w=photoDims[0],h=photoDims[1],cols=Math.max(1,Math.floor((pageW-2*margin+gap)/(w+gap))),rows=Math.max(1,Math.floor((pageH-2*margin+gap)/(h+gap))),perPage=cols*rows,data=photoPrepared.toDataURL("image/jpeg",0.94),pdf=new jsPDF({orientation:"portrait",unit:"mm",format:a4?"a4":[101.6,152.4]});for(let i=0;i<copies;i++){const page=Math.floor(i/perPage);if(page>0&&i%perPage===0)pdf.addPage(a4?"a4":[101.6,152.4],"portrait");const slot=i%perPage,col=slot%cols,row=Math.floor(slot/cols),x=margin+col*(w+gap),y=margin+row*(h+gap);pdf.addImage(data,"JPEG",x,y,w,h);pdf.setDrawColor(150);pdf.rect(x,y,w,h)}pdf.save("passport-photo-"+copies+"-copies.pdf");addHistory("PHOTO",copies+" copies","Passport photo print sheet exported")});
$("#printPreviewBtn")?.addEventListener("click",()=>{
 const item=getImage();if(!item)return;
 const win=window.open("","_blank");if(!win)return showToast("Allow pop-ups for print preview.");
 const paper=$$("#view-print select")[1]?.value||"A4";
 const copies=Math.max(1,Math.min(999,Number($("#view-print input[type=number]").value)||1));
 const paperCss=paper==="A5"?"A5":paper==="4 × 6 inches"?"4in 6in":"A4";
 win.document.write('<html><head><title>Aditya Smart Studio print</title><style>@page{size:'+paperCss+';margin:10mm}body{text-align:center;font-family:Arial}img{max-width:100%;max-height:90vh;object-fit:contain}</style></head><body><p>'+escapeHtml(item.file.name)+' · requested copies: '+copies+'</p><img src="'+item.url+'"><script>window.onload=function(){window.print()}<\\/script></body></html>');
 win.document.close();addHistory("PRINT",item.file.name,"Print dialog opened")
});
$("#printSavePreset")?.addEventListener("click",()=>{const selects=$$("#view-print select");localStorage.setItem("aditya-smart-studio-printer-preset",JSON.stringify(selects.map(x=>x.value)));showToast("Print options saved on this device.")});
$("#clearRecentBtn")?.addEventListener("click",async()=>{localStorage.removeItem(HISTORY_KEY);await clearLocalFiles();renderHistory();showToast("Recent history and saved files cleared.")});
$("#recentList")?.addEventListener("click",e=>{const b=e.target.closest("[data-history-remove]");if(!b)return;const a=historyItems();const removed=a.splice(Number(b.dataset.historyRemove),1)[0];if(removed?.fileId)deleteLocalFile(removed.fileId);localStorage.setItem(HISTORY_KEY,JSON.stringify(a));renderHistory()});
const prefKey="aditya-smart-studio-prefs-v1";let prefs={remember:false,autoClear:false};try{prefs={...prefs,...JSON.parse(localStorage.getItem(prefKey)||"{}")}}catch(e){}
if($("#settingRemember"))$("#settingRemember").checked=prefs.remember;
if($("#settingAutoClear"))$("#settingAutoClear").checked=prefs.autoClear;
["settingRemember","settingAutoClear","settingOriginal"].forEach(id=>$("#"+id)?.addEventListener("change",()=>{prefs.remember=$("#settingRemember").checked;prefs.autoClear=$("#settingAutoClear").checked;prefs.keepOriginal=$("#settingOriginal").checked;localStorage.setItem(prefKey,JSON.stringify(prefs))}));
$("#clearLocalData")?.addEventListener("click",async()=>{localStorage.removeItem(HISTORY_KEY);localStorage.removeItem("aditya-smart-studio-printer-preset");await clearLocalFiles();renderHistory();showToast("Local history, saved files and printer preset cleared.")});
renderHistory();
updateModuleFileOptions();
restoreSavedFiles();
window.addEventListener("beforeunload",()=>{if(prefs.autoClear){localStorage.removeItem(HISTORY_KEY);indexedDB.deleteDatabase(FILE_DB_NAME)}});

$("#batchPdfBtn")?.addEventListener("click",async()=>{
 if(!queue.length){showToast("Import documents first.");return}
 try{
  const pages=[];
  for(const item of queue){
   if(item.isPdf){
    const source=await pdfjsLib.getDocument({data:await item.file.arrayBuffer()}).promise;
    for(let n=1;n<=source.numPages;n++){
     const page=await source.getPage(n),viewport=page.getViewport({scale:1.6}),canvas=document.createElement("canvas");
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
     await page.render({canvasContext:canvas.getContext("2d",{alpha:false}),viewport}).promise;
     pages.push(canvas);
    }
   }else{
    const image=await loadImage(item.file),canvas=document.createElement("canvas");
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext("2d").drawImage(image,0,0);
    pages.push(canvas);
   }
  }
  if(!pages.length){showToast("No printable pages found.");return}
  const pdf=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
  const margin=10,gap=5,cellW=92.5,cellH=89;
  for(let i=0;i<pages.length;i++){
   if(i>0&&i%6===0)pdf.addPage();
   const canvas=pages[i],ratio=Math.min((cellW-4)/canvas.width,(cellH-4)/canvas.height);
   const w=canvas.width*ratio,h=canvas.height*ratio,col=i%2,row=Math.floor((i%6)/2);
   const x=margin+col*(cellW+gap)+(cellW-w)/2,y=margin+row*(cellH+gap)+(cellH-h)/2;
   pdf.addImage(canvas.toDataURL("image/jpeg",0.92),"JPEG",x,y,w,h);
   pdf.setDrawColor(180);pdf.rect(margin+col*(cellW+gap),margin+row*(cellH+gap),cellW,cellH);
  }
  pdf.save("aditya-smart-studio-batch-a4.pdf");
  addHistory("BATCH",pages.length+" pages","A4 batch PDF created");
  showToast("A4 batch PDF created with "+pages.length+" page(s).");
 }catch(error){showToast("Batch export failed: "+error.message)}
});


async function loadWindowsPrinters(){
 const select=$("#printerSelect");if(!select)return;
 if(!window.__TAURI_INTERNALS__){select.innerHTML='<option value="">Windows printer list appears in the desktop app</option>';return}
 try{
  const names=await invoke("get_printers"),defaultName=await invoke("get_default_printer");
  select.innerHTML=names.length?names.map(name=>'<option value="'+escapeHtml(name)+'">'+escapeHtml(name)+(name===defaultName?" (Default)":"")+'</option>').join(""):'<option value="">No Windows printers found</option>';
  if(defaultName)select.value=defaultName;
  try{const saved=JSON.parse(localStorage.getItem("aditya-smart-studio-printer-preset")||"[]");$$("#view-print select").forEach((el,index)=>{if(saved[index]&&[...el.options].some(option=>option.value===saved[index]))el.value=saved[index]})}catch(e){}
  $("#printerStatus") && ($("#printerStatus").textContent=names.length+" installed printer(s) found. Choose your printer in the Windows print dialog.");
 }catch(error){
  select.innerHTML='<option value="">Could not read Windows printers</option>';
  $("#printerStatus") && ($("#printerStatus").textContent="Printer discovery error: "+String(error));
 }
}
loadWindowsPrinters();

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
    const id = crypto.randomUUID();
    queue.push({ file, url: URL.createObjectURL(file), isPdf: file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"), id });
    if (typeof persistLocalFile === "function") persistLocalFile(id, file).catch(error => console.warn("Local file could not be saved", error));
    if (typeof addHistory === "function") addHistory("IMPORT", file.name, "Imported to workspace", id);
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
  input.accept = ".jpg,.jpeg,.png,.webp,.pdf,application/pdf,image/jpeg,image/png,image/webp";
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
  clearLocalFiles();
  renderQueue();
});
$("#fileList").addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = queue.findIndex(item => item.id === button.dataset.remove);
  if (index >= 0) {
    URL.revokeObjectURL(queue[index].url);
    deleteLocalFile(queue[index].id);
    queue.splice(index, 1);
    renderQueue();
  }
});
$("#continueBtn").addEventListener("click", () => { const first=$("#fileList [data-preview]"); if(first) first.click(); });
$("#helpBtn").addEventListener("click", () => showToast("Download customer attachments from WhatsApp, then import them here."));
$$(".nav-item[data-view]").forEach(button => button.addEventListener("click", () => openView(button.dataset.view)));
$("[data-go-import]").forEach(button => button.addEventListener("click", () => {
  openView("xerox");
  browseFiles();
}));
$("[data-id-import]").forEach(button => button.addEventListener("click", () => {
  input.accept = "image/jpeg,image/png,image/webp";
  browseFiles();
}));
$$(".preset").forEach(button => button.addEventListener("click", () => {
  $$(".preset", button.parentElement).forEach(item => item.classList.remove("selected"));
  button.classList.add("selected");
  showToast(`${button.textContent.trim()} selected.`);
}));
window.addEventListener("beforeunload", () => queue.forEach(item => URL.revokeObjectURL(item.url)));
renderQueue();