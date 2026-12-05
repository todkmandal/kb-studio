(() => {
  'use strict';

  // Register Service Worker safely
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  const TOOLS = [
    {
      id: 'camera-to-pdf',
      category: 'pdf',
      tag: 'PDF • Camera',
      emoji: '📸',
      name: 'डायरेक्ट कैमरा / फ़ोटो से PDF बनाएं',
      desc: 'कैमरा से एक या कई पेज खींचकर या गैलरी से चुनकर तुरंत PDF बनाएं और शेयर करें।',
      keywords: ['camera', 'photo to pdf', 'image to pdf', 'jpg to pdf', 'multi page pdf', 'scan', 'document', 'pdf banao', 'camera pdf', 'कैमरा', 'फोटो से pdf', 'स्कैन']
    },
    {
      id: 'photo-kb-pixel',
      category: 'photo',
      tag: 'Photo • KB/PX',
      emoji: '📐',
      name: 'फोटो का पिक्सेल, KB साइज़ और फॉर्मेट सेट करें',
      desc: 'कैमरा या गैलरी से फोटो लेकर पिक्सेल/सेंटीमीटर, टारगेट KB और JPG/PNG/WEBP तय करें।',
      keywords: ['photo', 'kb', 'compress', 'pixel', 'resize', 'width', 'height', 'format', 'jpg', 'png', 'webp', 'form photo', 'फोटो', 'पिक्सेल', 'साइज', 'कम करें', 'kb me karo']
    },
    {
      id: 'signature-tool',
      category: 'signature',
      tag: 'Signature',
      emoji: '✍️',
      name: 'सिग्नेचर रीसाइज़, KB सेट या ड्रॉ करें',
      desc: 'हस्ताक्षर का साइज़/KB सेट करें या स्क्रीन पर उंगली/स्टाइलस से साफ़ सिग्नेचर बनाएं।',
      keywords: ['signature', 'sign', 'dastakhat', 'kb', 'resize', 'draw sign', 'सिग्नेचर', 'हस्ताक्षर', 'दस्तखत', 'छोटा']
    },
    {
      id: 'passport-maker',
      category: 'photo',
      tag: 'Photo • Print',
      emoji: '🪪',
      name: 'पासपोर्ट साइज़ फोटो शीट बनाएं',
      desc: 'कैमरा या गैलरी की फोटो से A4 या 4x6 शीट पर बॉर्डर सहित मल्टीपल पासपोर्ट फोटो तैयार करें।',
      keywords: ['passport', 'passport photo', 'sheet', 'a4', '4x6', 'photo copy', 'पासपोर्ट', 'पासपोर्ट फोटो', 'शीट']
    },
    {
      id: 'name-date-photo',
      category: 'doc',
      tag: 'Form Ready',
      emoji: '🏷️',
      name: 'फोटो पर नाम और तारीख लिखें',
      desc: 'परीक्षा या सरकारी फॉर्म की फोटो के नीचे साफ़ पट्टी में नाम और तारीख जोड़ें।',
      keywords: ['name', 'date', 'exam photo', 'form', 'stamp', 'label', 'नाम', 'तारीख', 'डेट', 'फोटो पर नाम']
    },
    {
      id: 'merge-pdf',
      category: 'pdf',
      tag: 'PDF • Merge',
      emoji: '📑',
      name: 'कई PDF को एक साथ जोड़ें (Merge)',
      desc: 'अलग-अलग PDF फ़ाइलों को चुनें और एक सिंगल PDF में मर्ज करें।',
      keywords: ['merge pdf', 'join pdf', 'combine pdf', 'add pdf', 'pdf jodo', 'मर्ज', 'जोड़ें']
    },
    {
      id: 'pdf-to-images',
      category: 'pdf',
      tag: 'PDF • Image',
      emoji: '🖼️',
      name: 'PDF को फोटो (JPG/PNG) में बदलें',
      desc: 'PDF के पन्नों को हाई-क्वालिटी इमेज में बदलें और आसानी से डाउनलोड/शेयर करें।',
      keywords: ['pdf to jpg', 'pdf to png', 'pdf to image', 'extract pages', 'pdf se photo', 'इमेज']
    },
    {
      id: 'crop-rotate',
      category: 'doc',
      tag: 'Edit',
      emoji: '✂️',
      name: 'फोटो क्रॉप और रोटेट करें',
      desc: 'अनावश्यक किनारों को काटें, 90°/180° घुमाएं और तुरंत सेव या शेयर करें।',
      keywords: ['crop', 'rotate', 'cut photo', 'flip', 'turn', 'क्रॉप', 'काटें', 'घुमाएं']
    }
  ];

  // State & DOM references
  let activeCategory = 'all';
  let searchQuery = '';
  let activeToolId = null;
  let currentObjectUrl = null;
  let currentFileObj = null;

  const dom = {
    homeView: document.getElementById('homeView'),
    toolWorkspace: document.getElementById('toolWorkspace'),
    toolsGrid: document.getElementById('toolsGrid'),
    resultsTitle: document.getElementById('resultsTitle'),
    resultsCount: document.getElementById('resultsCount'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    categoryTabs: document.getElementById('categoryTabs'),
    backToHomeBtn: document.getElementById('backToHomeBtn'),
    activeToolTitle: document.getElementById('activeToolTitle'),
    activeToolDesc: document.getElementById('activeToolDesc'),
    toolBody: document.getElementById('toolBody'),
    statusBanner: document.getElementById('statusBanner'),
    outputArea: document.getElementById('outputArea'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon')
  };

  // Theme initialization
  const savedTheme = localStorage.getItem('kb_theme') || 'light';
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    dom.themeIcon.textContent = '☀️';
  }

  dom.themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('kb_theme', isDark ? 'dark' : 'light');
    dom.themeIcon.textContent = isDark ? '☀️' : '🌙';
  });

  // Smart Search Scoring (Best match without requiring exact phrase)
  function scoreTool(tool, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return 1;

    const terms = q.split(/\s+/).filter(Boolean);
    const title = tool.name.toLowerCase();
    const desc = tool.desc.toLowerCase();
    const tag = tool.tag.toLowerCase();
    const kwText = tool.keywords.join(' ').toLowerCase();

    let score = 0;
    for (const term of terms) {
      let termMatched = false;
      if (title.includes(term)) {
        score += 12;
        termMatched = true;
      }
      if (kwText.includes(term)) {
        score += 9;
        termMatched = true;
      }
      if (tag.includes(term)) {
        score += 6;
        termMatched = true;
      }
      if (desc.includes(term)) {
        score += 4;
        termMatched = true;
      }
      // Prefix / fuzzy token match
      if (!termMatched) {
        const tokens = (title + ' ' + kwText + ' ' + desc).split(/[^a-z0-9\u0900-\u097f]+/);
        for (const tok of tokens) {
          if (tok.length >= 2 && (tok.startsWith(term) || term.startsWith(tok))) {
            score += 3;
            termMatched = true;
            break;
          }
        }
      }
    }
    return score;
  }

  function renderToolsList() {
    const q = searchQuery.trim();
    const filtered = [];

    for (const tool of TOOLS) {
      const catOk = activeCategory === 'all' || tool.category === activeCategory || q.length > 0;
      if (!catOk) continue;

      const sc = scoreTool(tool, q);
      if (sc > 0) {
        filtered.push({ tool, sc });
      }
    }

    if (q.length > 0) {
      filtered.sort((a, b) => b.sc - a.sc);
      dom.resultsTitle.textContent = `Best Match: "${q}"`;
    } else {
      dom.resultsTitle.textContent = activeCategory === 'all' ? 'सभी टूल्स' : 'चुने गए टूल्स';
    }

    dom.resultsCount.textContent = `${filtered.length} टूल्स`;
    dom.toolsGrid.innerHTML = '';

    if (filtered.length === 0) {
      dom.toolsGrid.innerHTML = `
        <div class="tool-card" style="grid-column: 1 / -1;">
          <strong>कोई सटीक टूल नहीं मिला।</strong>
          <p class="muted-text">दूसरे शब्द आज़माएं जैसे: <em>kb, camera, pdf, signature, passport, merge</em>।</p>
        </div>`;
      return;
    }

    for (const { tool } of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-tile';
      btn.innerHTML = `
        <div class="tool-tile-top">
          <span class="tool-emoji">${tool.emoji}</span>
          <span class="tool-tag">${tool.tag}</span>
        </div>
        <h3 class="tool-name">${tool.name}</h3>
        <p class="tool-desc">${tool.desc}</p>
      `;
      btn.addEventListener('click', () => openTool(tool.id));
      dom.toolsGrid.appendChild(btn);
    }
  }

  dom.searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    dom.clearSearchBtn.classList.toggle('hidden', searchQuery.length === 0);
    renderToolsList();
  });

  dom.clearSearchBtn.addEventListener('click', () => {
    dom.searchInput.value = '';
    searchQuery = '';
    dom.clearSearchBtn.classList.add('hidden');
    renderToolsList();
  });

  dom.categoryTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    document.querySelectorAll('.cat-tab').forEach((el) => el.classList.remove('active'));
    tab.classList.add('active');
    activeCategory = tab.dataset.category;
    renderToolsList();
  });

  function cleanupOutput() {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    currentFileObj = null;
    dom.outputArea.innerHTML = '';
    dom.outputArea.classList.add('hidden');
  }

  function setStatus(msg, type = 'info') {
    dom.statusBanner.textContent = msg;
    dom.statusBanner.className = `status-banner ${type}`;
    dom.statusBanner.classList.remove('hidden');
  }

  function hideStatus() {
    dom.statusBanner.classList.add('hidden');
  }

  function openTool(toolId) {
    const tool = TOOLS.find((t) => t.id === toolId);
    if (!tool) return;

    activeToolId = toolId;
    cleanupOutput();
    hideStatus();

    dom.homeView.classList.add('hidden');
    dom.toolWorkspace.classList.remove('hidden');
    dom.activeToolTitle.textContent = `${tool.emoji} ${tool.name}`;
    dom.activeToolDesc.textContent = tool.desc;

    buildToolUI(toolId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  dom.backToHomeBtn.addEventListener('click', () => {
    cleanupOutput();
    hideStatus();
    activeToolId = null;
    dom.toolWorkspace.classList.add('hidden');
    dom.homeView.classList.remove('hidden');
  });

  // Helper: Load image safely from File/Blob
  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('इमेज लोड नहीं हो सकी। फ़ाइल जांचें।'));
      };
      img.src = url;
    });
  }

  // Helper: Compress canvas to target KB using binary search on quality
  function canvasToTargetKB(canvas, mimeType, targetKB) {
    return new Promise((resolve) => {
      const maxBytes = targetKB * 1024;
      if (mimeType === 'image/png') {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
        return;
      }

      let low = 0.08;
      let high = 0.96;
      let bestBlob = null;

      function step(iter) {
        const mid = (low + high) / 2;
        canvas.toBlob((blob) => {
          if (!blob) {
            resolve(bestBlob);
            return;
          }
          if (!bestBlob || Math.abs(blob.size - maxBytes) < Math.abs(bestBlob.size - maxBytes)) {
            bestBlob = blob;
          }
          if (iter >= 7) {
            resolve(bestBlob);
            return;
          }
          if (blob.size > maxBytes) {
            high = mid;
          } else {
            low = mid;
          }
          step(iter + 1);
        }, mimeType, mid);
      }

      step(0);
    });
  }

  // Render Download + Share + Reset buttons
  function renderResult(blob, filename, previewType = 'image') {
    cleanupOutput();
    currentFileObj = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
    currentObjectUrl = URL.createObjectURL(blob);

    const sizeKB = (blob.size / 1024).toFixed(1);
    let previewHtml = '';

    if (previewType === 'image') {
      previewHtml = `<img src="${currentObjectUrl}" alt="आउटपुट प्रीव्यू" class="preview-box" />`;
    } else {
      previewHtml = `
        <div class="file-chip" style="margin-bottom:12px;">
          <span>📄 <strong>${filename}</strong></span>
          <span>${sizeKB} KB</span>
        </div>`;
    }

    const canShareFiles = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [currentFileObj] }));

    dom.outputArea.innerHTML = `
      <div><strong>तैयार फ़ाइल:</strong> ${filename} (${sizeKB} KB)</div>
      ${previewHtml}
      <div class="action-row">
        <a href="${currentObjectUrl}" download="${filename}" class="action-btn download-btn">⬇️ डाउनलोड करें</a>
        ${canShareFiles ? `<button id="shareOutBtn" type="button" class="action-btn share-btn">📤 शेयर करें</button>` : ''}
        <button id="resetOutBtn" type="button" class="action-btn secondary-btn">🔄 नया बनाएं</button>
      </div>
    `;
    dom.outputArea.classList.remove('hidden');

    if (canShareFiles) {
      document.getElementById('shareOutBtn').addEventListener('click', async () => {
        try {
          await navigator.share({
            title: 'K B Studio',
            text: `${filename} — K B Studio`,
            files: [currentFileObj]
          });
        } catch (err) {
          if (err && err.name !== 'AbortError') {
            setStatus('शेयर करने में समस्या आई, आप डाउनलोड बटन का उपयोग करें।', 'error');
          }
        }
      });
    }

    document.getElementById('resetOutBtn').addEventListener('click', () => {
      cleanupOutput();
      hideStatus();
    });
  }

  // Build individual tool UIs
  function buildToolUI(toolId) {
    if (toolId === 'camera-to-pdf') {
      let pages = [];
      dom.toolBody.innerHTML = `
        <div class="picker-row">
          <button id="camPdfBtn" type="button" class="pick-btn">📷 कैमरा से पेज खींचें</button>
          <button id="galPdfBtn" type="button" class="pick-btn">🖼️ गैलरी/फ़ाइल चुनें</button>
        </div>
        <input id="camPdfInput" type="file" accept="image/*" capture="environment" class="hidden" />
        <input id="galPdfInput" type="file" accept="image/*" multiple class="hidden" />
        <div id="pdfPagesList" class="file-list">अभी कोई पेज नहीं जोड़ा गया।</div>
        <div class="field-grid">
          <div class="field">
            <label for="pdfFileName">PDF फ़ाइल का नाम</label>
            <input id="pdfFileName" type="text" value="KB_Studio_Document" />
          </div>
          <div class="field">
            <label for="pdfPageSize">पेज साइज़</label>
            <select id="pdfPageSize">
              <option value="fit">फ़ोटो के अनुसार (Auto Fit)</option>
              <option value="a4" selected>A4 (पोर्ट्रेट)</option>
            </select>
          </div>
        </div>
        <button id="makePdfBtn" type="button" class="primary-btn" disabled>PDF बनाएं</button>
      `;

      const camInput = document.getElementById('camPdfInput');
      const galInput = document.getElementById('galPdfInput');
      const listEl = document.getElementById('pdfPagesList');
      const makeBtn = document.getElementById('makePdfBtn');

      function refreshList() {
        makeBtn.disabled = pages.length === 0;
        if (pages.length === 0) {
          listEl.textContent = 'अभी कोई पेज नहीं जोड़ा गया।';
          return;
        }
        listEl.innerHTML = pages
          .map((f, idx) => `<div class="file-chip"><span>पेज ${idx + 1}: ${f.name}</span><span>${(f.size / 1024).toFixed(0)} KB</span></div>`)
          .join('');
      }

      document.getElementById('camPdfBtn').addEventListener('click', () => camInput.click());
      document.getElementById('galPdfBtn').addEventListener('click', () => galInput.click());

      camInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          pages.push(e.target.files[0]);
          refreshList();
          setStatus(`पेज ${pages.length} जुड़ गया। अगला पेज खींचें या "PDF बनाएं" दबाएं।`, 'success');
        }
        e.target.value = '';
      });

      galInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          pages.push(...Array.from(e.target.files));
          refreshList();
          setStatus(`${pages.length} फ़ोटो तैयार हैं।`, 'success');
        }
        e.target.value = '';
      });

      makeBtn.addEventListener('click', async () => {
        if (!window.PDFLib) {
          setStatus('PDF लाइब्रेरी लोड हो रही है या इंटरनेट उपलब्ध नहीं है। कृपया पुनः प्रयास करें।', 'error');
          return;
        }
        makeBtn.disabled = true;
        setStatus('PDF तैयार हो रही है, कृपया प्रतीक्षा करें...');
        try {
          const { PDFDocument } = window.PDFLib;
          const pdfDoc = await PDFDocument.create();
          const pageMode = document.getElementById('pdfPageSize').value;

          for (const file of pages) {
            const img = await loadImageFromFile(file);
            const canvas = document.createElement('canvas');
            const maxDim = 1800;
            let w = img.naturalWidth;
            let h = img.naturalHeight;
            if (w > maxDim || h > maxDim) {
              const ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.round(w * ratio);
              h = Math.round(h * ratio);
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);

            const jpgBlob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.86));
            const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
            const embedded = await pdfDoc.embedJpg(jpgBytes);

            if (pageMode === 'a4') {
              const page = pdfDoc.addPage([595.28, 841.89]);
              const pad = 24;
              const availW = page.getWidth() - pad * 2;
              const availH = page.getHeight() - pad * 2;
              const scale = Math.min(availW / embedded.width, availH / embedded.height);
              const drawW = embedded.width * scale;
              const drawH = embedded.height * scale;
              page.drawImage(embedded, {
                x: (page.getWidth() - drawW) / 2,
                y: (page.getHeight() - drawH) / 2,
                width: drawW,
                height: drawH
              });
            } else {
              const page = pdfDoc.addPage([embedded.width, embedded.height]);
              page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
            }
          }

          const pdfBytes = await pdfDoc.save();
          const outBlob = new Blob([pdfBytes], { type: 'application/pdf' });
          const cleanName = (document.getElementById('pdfFileName').value || 'KB_Studio_Document').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
          setStatus('PDF सफलतापूर्वक बन गई!', 'success');
          renderResult(outBlob, `${cleanName}.pdf`, 'pdf');
        } catch (err) {
          setStatus(err.message || 'PDF बनाने में त्रुटि आई।', 'error');
        } finally {
          makeBtn.disabled = false;
        }
      });
      return;
    }

    if (toolId === 'photo-kb-pixel') {
      let selectedFile = null;
      dom.toolBody.innerHTML = `
        <div class="picker-row">
          <button id="camPhotoBtn" type="button" class="pick-btn">📷 कैमरा से फ़ोटो खींचें</button>
          <button id="galPhotoBtn" type="button" class="pick-btn">🖼️ गैलरी से फ़ोटो चुनें</button>
        </div>
        <input id="camPhotoInput" type="file" accept="image/*" capture="environment" class="hidden" />
        <input id="galPhotoInput" type="file" accept="image/*" class="hidden" />
        <div id="photoPickedInfo" class="file-list">कोई फ़ोटो नहीं चुनी गई।</div>
        <div class="field-grid">
          <div class="field">
            <label for="pxWidth">चौड़ाई (Pixels — खाली छोड़ने पर Auto)</label>
            <input id="pxWidth" type="number" min="16" max="6000" placeholder="उदा. 600" />
          </div>
          <div class="field">
            <label for="pxHeight">ऊंचाई (Pixels — खाली छोड़ने पर Auto)</label>
            <input id="pxHeight" type="number" min="16" max="6000" placeholder="उदा. 800" />
          </div>
          <div class="field">
            <label for="targetKB">लक्ष्य साइज़ (KB — वैकल्पिक)</label>
            <input id="targetKB" type="number" min="5" max="5000" placeholder="उदा. 50" />
          </
