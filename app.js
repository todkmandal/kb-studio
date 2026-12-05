(function () {
  'use strict';

  function showFatalError(msg) {
    var grid = document.getElementById('toolsGrid');
    if (grid) {
      grid.innerHTML =
        '<div class="tool-card" style="grid-column:1/-1;border-color:#b91c1c;">' +
        '<strong style="color:#b91c1c;">स्क्रिप्ट लोड/रन समस्या:</strong>' +
        '<p class="muted-text">' + msg + '</p>' +
        '</div>';
    }
  }

  window.addEventListener('error', function (ev) {
    if (ev && ev.message) {
      showFatalError(ev.message + (ev.lineno ? ' (Line ' + ev.lineno + ')' : ''));
    }
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  var TOOLS = [
    {
      id: 'camera-to-pdf',
      category: 'pdf',
      tag: 'PDF • Camera',
      emoji: '📸',
      name: 'डायरेक्ट कैमरा / फ़ोटो से PDF बनाएं',
      desc: 'कैमरा से एक या कई पेज खींचकर या गैलरी से चुनकर तुरंत PDF बनाएं और शेयर करें।',
      keywords: ['camera', 'photo to pdf', 'image to pdf', 'jpg to pdf', 'multi page pdf', 'scan', 'pdf', 'कैमरा', 'स्कैन']
    },
    {
      id: 'photo-kb-pixel',
      category: 'photo',
      tag: 'Photo • KB/PX',
      emoji: '📐',
      name: 'फोटो का पिक्सेल, KB साइज़ और फॉर्मेट सेट करें',
      desc: 'कैमरा या गैलरी से फोटो लेकर पिक्सेल, टारगेट KB और JPG/PNG/WEBP तय करें।',
      keywords: ['photo', 'kb', 'compress', 'pixel', 'resize', 'width', 'height', 'format', 'jpg', 'png', 'webp', 'फोटो', 'पिक्सेल', 'साइज']
    },
    {
      id: 'signature-tool',
      category: 'signature',
      tag: 'Signature',
      emoji: '✍️',
      name: 'सिग्नेचर रीसाइज़, KB सेट या ड्रॉ करें',
      desc: 'हस्ताक्षर का साइज़/KB सेट करें या स्क्रीन पर सिग्नेचर बनाएं।',
      keywords: ['signature', 'sign', 'kb', 'resize', 'draw', 'सिग्नेचर', 'हस्ताक्षर']
    },
    {
      id: 'passport-maker',
      category: 'photo',
      tag: 'Photo • Print',
      emoji: '🪪',
      name: 'पासपोर्ट साइज़ फोटो शीट बनाएं',
      desc: 'कैमरा या गैलरी की फोटो से शीट पर बॉर्डर सहित मल्टीपल पासपोर्ट फोटो बनाएं।',
      keywords: ['passport', 'sheet', 'photo copy', 'पासपोर्ट', 'शीट']
    },
    {
      id: 'name-date-photo',
      category: 'doc',
      tag: 'Form Ready',
      emoji: '🏷️',
      name: 'फोटो पर नाम और तारीख लिखें',
      desc: 'परीक्षा या सरकारी फॉर्म की फोटो के नीचे साफ़ पट्टी में नाम और तारीख जोड़ें।',
      keywords: ['name', 'date', 'exam', 'form', 'stamp', 'नाम', 'तारीख']
    },
    {
      id: 'merge-pdf',
      category: 'pdf',
      tag: 'PDF • Merge',
      emoji: '📑',
      name: 'कई PDF को एक साथ जोड़ें (Merge)',
      desc: 'अलग-अलग PDF फ़ाइलों को चुनें और एक सिंगल PDF में मर्ज करें।',
      keywords: ['merge pdf', 'join pdf', 'combine pdf', 'pdf', 'मर्ज', 'जोड़ें']
    },
    {
      id: 'pdf-to-images',
      category: 'pdf',
      tag: 'PDF • Image',
      emoji: '🖼️',
      name: 'PDF को फोटो (JPG/PNG) में बदलें',
      desc: 'PDF के पन्नों को हाई-क्वालिटी इमेज में बदलें और डाउनलोड/शेयर करें।',
      keywords: ['pdf to jpg', 'pdf to png', 'pdf to image', 'pdf', 'इमेज']
    },
    {
      id: 'crop-rotate',
      category: 'doc',
      tag: 'Edit',
      emoji: '✂️',
      name: 'फोटो क्रॉप और रोटेट करें',
      desc: 'किनारे काटें, 90°/180° घुमाएं और तुरंत सेव या शेयर करें।',
      keywords: ['crop', 'rotate', 'cut', 'turn', 'क्रॉप', 'काटें', 'घुमाएं']
    }
  ];

  var activeCategory = 'all';
  var searchQuery = '';
  var currentObjectUrl = null;
  var currentFileObj = null;

  var dom = {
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

  if (!dom.toolsGrid || !dom.searchInput || !dom.categoryTabs) {
    showFatalError('HTML तत्व नहीं मिल पाए। कृपया index.html जांचें।');
    return;
  }

  try {
    if (localStorage.getItem('kb_theme') === 'dark') {
      document.body.classList.add('dark');
      if (dom.themeIcon) dom.themeIcon.textContent = '☀️';
    }
  } catch (e) {}

  if (dom.themeToggleBtn) {
    dom.themeToggleBtn.addEventListener('click', function () {
      document.body.classList.toggle('dark');
      var isDark = document.body.classList.contains('dark');
      try {
        localStorage.setItem('kb_theme', isDark ? 'dark' : 'light');
      } catch (e) {}
      if (dom.themeIcon) dom.themeIcon.textContent = isDark ? '☀️' : '🌙';
    });
  }

  function scoreTool(tool, rawQuery) {
    var q = rawQuery.trim().toLowerCase();
    if (!q) return 1;
    var terms = q.split(/\s+/).filter(Boolean);
    var title = tool.name.toLowerCase();
    var desc = tool.desc.toLowerCase();
    var tag = tool.tag.toLowerCase();
    var kw = tool.keywords.join(' ').toLowerCase();
    var score = 0;

    for (var i = 0; i < terms.length; i++) {
      var term = terms[i];
      if (title.indexOf(term) !== -1) score += 12;
      if (kw.indexOf(term) !== -1) score += 9;
      if (tag.indexOf(term) !== -1) score += 6;
      if (desc.indexOf(term) !== -1) score += 4;
    }
    return score;
  }

  function renderToolsList() {
    var q = searchQuery.trim();
    var list = [];

    for (var i = 0; i < TOOLS.length; i++) {
      var t = TOOLS[i];
      var catOk = activeCategory === 'all' || t.category === activeCategory || q.length > 0;
      if (!catOk) continue;
      var sc = scoreTool(t, q);
      if (sc > 0) list.push({ tool: t, sc: sc });
    }

    if (q.length > 0) {
      list.sort(function (a, b) { return b.sc - a.sc; });
      if (dom.resultsTitle) dom.resultsTitle.textContent = 'Best Match: "' + q + '"';
    } else {
      if (dom.resultsTitle) {
        dom.resultsTitle.textContent = activeCategory === 'all' ? 'लोकप्रिय टूल्स' : 'चुने गए टूल्स';
      }
    }

    if (dom.resultsCount) dom.resultsCount.textContent = list.length + ' टूल्स';
    dom.toolsGrid.innerHTML = '';

    if (list.length === 0) {
      dom.toolsGrid.innerHTML =
        '<div class="tool-card" style="grid-column:1/-1;">' +
        '<strong>कोई टूल नहीं मिला।</strong>' +
        '<p class="muted-text">जैसे: kb, camera, pdf, signature, passport लिखकर खोजें।</p>' +
        '</div>';
      return;
    }

    for (var j = 0; j < list.length; j++) {
      (function (tool) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-tile';
        btn.innerHTML =
          '<div class="tool-tile-top">' +
          '<span class="tool-emoji">' + tool.emoji + '</span>' +
          '<span class="tool-tag">' + tool.tag + '</span>' +
          '</div>' +
          '<h3 class="tool-name">' + tool.name + '</h3>' +
          '<p class="tool-desc">' + tool.desc + '</p>';
        btn.addEventListener('click', function () {
          openTool(tool.id);
        });
        dom.toolsGrid.appendChild(btn);
      })(list[j].tool);
    }
  }

  dom.searchInput.addEventListener('input', function (e) {
    searchQuery = e.target.value || '';
    if (dom.clearSearchBtn) {
      dom.clearSearchBtn.classList.toggle('hidden', searchQuery.length === 0);
    }
    renderToolsList();
  });

  if (dom.clearSearchBtn) {
    dom.clearSearchBtn.addEventListener('click', function () {
      dom.searchInput.value = '';
      searchQuery = '';
      dom.clearSearchBtn.classList.add('hidden');
      renderToolsList();
    });
  }

  dom.categoryTabs.addEventListener('click', function (e) {
    var tab = e.target.closest ? e.target.closest('.cat-tab') : null;
    if (!tab) return;
    var tabs = document.querySelectorAll('.cat-tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
    tab.classList.add('active');
    activeCategory = tab.getAttribute('data-category') || 'all';
    renderToolsList();
  });

  function cleanupOutput() {
    if (currentObjectUrl) {
      try { URL.revokeObjectURL(currentObjectUrl); } catch (e) {}
      currentObjectUrl = null;
    }
    currentFileObj = null;
    if (dom.outputArea) {
      dom.outputArea.innerHTML = '';
      dom.outputArea.classList.add('hidden');
    }
  }

  function setStatus(msg, type) {
    if (!dom.statusBanner) return;
    dom.statusBanner.textContent = msg;
    dom.statusBanner.className = 'status-banner ' + (type || 'info');
    dom.statusBanner.classList.remove('hidden');
  }

  function hideStatus() {
    if (dom.statusBanner) dom.statusBanner.classList.add('hidden');
  }

  function openTool(toolId) {
    var tool = null;
    for (var i = 0; i < TOOLS.length; i++) {
      if (TOOLS[i].id === toolId) { tool = TOOLS[i]; break; }
    }
    if (!tool) return;
    cleanupOutput();
    hideStatus();
    if (dom.homeView) dom.homeView.classList.add('hidden');
    if (dom.toolWorkspace) dom.toolWorkspace.classList.remove('hidden');
    if (dom.activeToolTitle) dom.activeToolTitle.textContent = tool.emoji + ' ' + tool.name;
    if (dom.activeToolDesc) dom.activeToolDesc.textContent = tool.desc;
    buildToolUI(toolId);
    window.scrollTo(0, 0);
  }

  if (dom.backToHomeBtn) {
    dom.backToHomeBtn.addEventListener('click', function () {
      cleanupOutput();
      hideStatus();
      if (dom.toolWorkspace) dom.toolWorkspace.classList.add('hidden');
      if (dom.homeView) dom.homeView.classList.remove('hidden');
    });
  }

  function loadImageFromFile(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('इमेज लोड नहीं हो सकी।'));
      };
      img.src = url;
    });
  }

  function canvasToTargetKB(canvas, mimeType, targetKB) {
    return new Promise(function (resolve) {
      var maxBytes = targetKB * 1024;
      if (mimeType === 'image/png') {
        canvas.toBlob(function (b) { resolve(b); }, 'image/png');
        return;
      }
      var low = 0.08, high = 0.96, best = null;
      function step(iter) {
        var mid = (low + high) / 2;
        canvas.toBlob(function (blob) {
          if (!blob) return resolve(best);
          if (!best || Math.abs(blob.size - maxBytes) < Math.abs(best.size - maxBytes)) {
            best = blob;
          }
          if (iter >= 7) return resolve(best);
          if (blob.size > maxBytes) high = mid; else low = mid;
          step(iter + 1);
        }, mimeType, mid);
      }
      step(0);
    });
  }

  function renderResult(blob, filename, previewType) {
    cleanupOutput();
    try {
      currentFileObj = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
    } catch (e) {
      currentFileObj = null;
    }
    currentObjectUrl = URL.createObjectURL(blob);
    var sizeKB = (blob.size / 1024).toFixed(1);
    var previewHtml = previewType === 'image'
      ? '<img src="' + currentObjectUrl + '" alt="आउटपुट" class="preview-box" />'
      : '<div class="file-chip" style="margin-bottom:12px;"><span>📄 <strong>' + filename + '</strong></span><span>' + sizeKB + ' KB</span></div>';

    var canShare = !!(currentFileObj && navigator.share && navigator.canShare && navigator.canShare({ files: [currentFileObj] }));

    dom.outputArea.innerHTML =
      '<div><strong>तैयार फ़ाइल:</strong> ' + filename + ' (' + sizeKB + ' KB)</div>' +
      previewHtml +
      '<div class="action-row">' +
      '<a href="' + currentObjectUrl + '" download="' + filename + '" class="action-btn download-btn">⬇️ डाउनलोड करें</a>' +
      (canShare ? '<button id="shareOutBtn" type="button" class="action-btn share-btn">📤 शेयर करें</button>' : '') +
      '<button id="resetOutBtn" type="button" class="action-btn secondary-btn">🔄 नया बनाएं</button>' +
      '</div>';
    dom.outputArea.classList.remove('hidden');

    if (canShare) {
      document.getElementById('shareOutBtn').addEventListener('click', function () {
        navigator.share({ title: 'K B Studio', text: filename, files: [currentFileObj] }).catch(function () {});
      });
    }
    document.getElementById('resetOutBtn').addEventListener('click', function () {
      cleanupOutput();
      hideStatus();
    });
  }

  function buildToolUI(toolId) {
    if (toolId === 'camera-to-pdf') {
      var pages = [];
      dom.toolBody.innerHTML =
        '<div class="picker-row">' +
        '<button id="camPdfBtn" type="button" class="pick-btn">📷 कैमरा से पेज खींचें</button>' +
        '<button id="galPdfBtn" type="button" class="pick-btn">🖼️ गैलरी/फ़ाइल चुनें</button>' +
        '</div>' +
        '<input id="camPdfInput" type="file" accept="image/*" capture="environment" class="hidden" />' +
        '<input id="galPdfInput" type="file" accept="image/*" multiple class="hidden" />' +
        '<div id="pdfPagesList" class="file-list">अभी कोई पेज नहीं जोड़ा गया।</div>' +
        '<div class="field-grid">' +
        '<div class="field"><label for="pdfFileName">PDF फ़ाइल का नाम</label><input id="pdfFileName" type="text" value="KB_Studio_Document" /></div>' +
        '<div class="field"><label for="pdfPageSize">पेज साइज़</label><select id="pdfPageSize"><option value="fit">फ़ोटो के अनुसार</option><option value="a4" selected>A4</option></select></div>' +
        '</div>' +
        '<button id="makePdfBtn" type="button" class="primary-btn" disabled>PDF बनाएं</button>';

      var camInput = document.getElementById('camPdfInput');
      var galInput = document.getElementById('galPdfInput');
      var listEl = document.getElementById('pdfPagesList');
      var makeBtn = document.getElementById('makePdfBtn');

      function refreshList() {
        makeBtn.disabled = pages.length === 0;
        if (pages.length === 0) {
          listEl.textContent = 'अभी कोई पेज नहीं जोड़ा गया।';
          return;
        }
        listEl.innerHTML = pages.map(function (f, idx) {
          return '<div class="file-chip"><span>पेज ' + (idx + 1) + ': ' + f.name + '</span><span>' + Math.round(f.size / 1024) + ' KB</span></div>';
        }).join('');
      }

      document.getElementById('camPdfBtn').addEventListener('click', function () { camInput.click(); });
      document.getElementById('galPdfBtn').addEventListener('click', function () { galInput.click(); });

      camInput.addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) {
          pages.push(e.target.files[0]);
          refreshList();
          setStatus('पेज ' + pages.length + ' जुड़ गया।', 'success');
        }
        e.target.value = '';
      });

      galInput.addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length > 0) {
          for (var i = 0; i < e.target.files.length; i++) pages.push(e.target.files[i]);
          refreshList();
          setStatus(pages.length + ' फ़ोटो तैयार हैं।', 'success');
        }
        e.target.value = '';
      });

      makeBtn.addEventListener('click', async function () {
        if (!window.PDFLib) {
          setStatus('PDF लाइब्रेरी लोड नहीं हो पाई। इंटरनेट जांचें।', 'error');
          return;
        }
        makeBtn.disabled = true;
        setStatus('PDF बन रही है...');
        try {
          var PDFDocument = window.PDFLib.PDFDocument;
          var pdfDoc = await PDFDocument.create();
          var pageMode = document.getElementById('pdfPageSize').value;

          for (var i = 0; i < pages.length; i++) {
            var img = await loadImageFromFile(pages[i]);
            var canvas = document.createElement('canvas');
            var maxDim = 1800, w = img.naturalWidth, h = img.naturalHeight;
            if (w > maxDim || h > maxDim) {
              var ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.round(w * ratio);
              h = Math.round(h * ratio);
            }
            canvas.width = w;
            canvas.height = h;
            canvas.getContext('2d').drawImage(img, 0, 0, w, h);

            var jpgBlob = await new Promise(function (res) { canvas.toBlob(res, 'image/jpeg', 0.86); });
            var jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
            var embedded = await pdfDoc.embedJpg(jpgBytes);

            if (pageMode === 'a4') {
              var page = pdfDoc.addPage([595.28, 841.89]);
              var pad = 24;
              var scale = Math.min((page.getWidth() - pad * 2) / embedded.width, (page.getHeight() - pad * 2) / embedded.height);
              var drawW = embedded.width * scale;
              var drawH = embedded.height * scale;
              page.drawImage(embedded, {
                x: (page.getWidth() - drawW) / 2,
                y: (page.getHeight() - drawH) / 2,
                width: drawW,
                height: drawH
              });
            } else {
              var p2 = pdfDoc.addPage([embedded.width, embedded.height]);
              p2.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
            }
          }

          var pdfBytes = await pdfDoc.save();
          var outBlob = new Blob([pdfBytes], { type: 'application/pdf' });
          var cleanName = (document.getElementById('pdfFileName').value || 'KB_Studio_Document').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
          setStatus('PDF तैयार है!', 'success');
          renderResult(outBlob, cleanName + '.pdf', 'pdf');
        } catch (err) {
          setStatus(err.message || 'त्रुटि आई।', 'error');
        } finally {
          makeBtn.disabled = false;
        }
      });
      return;
    }

    if (toolId === 'photo-kb-pixel') {
      var selectedFile = null;
      dom.toolBody.innerHTML =
        '<div class="picker-row">' +
        '<button id="camPhotoBtn" type="button" class="pick-btn">📷 कैमरा से फ़ोटो खींचें</button>' +
        '<button id="galPhotoBtn" type="button" class="pick-btn">🖼️ गैलरी से फ़ोटो चुनें</button>' +
        '</div>' +
        '<input id="camPhotoInput" type="file" accept="image/*" capture="environment" class="hidden" />' +
        '<input id="galPhotoInput" type="file" accept="image/*" class="hidden" />' +
        '<div id="photoPickedInfo" class="file-list">कोई फ़ोटो नहीं चुनी गई।</div>' +
        '<div class="field-grid">' +
        '<div class="field"><label for="pxWidth">चौड़ाई (Pixels)</label><input id="pxWidth" type="number" placeholder="उदा. 600" /></div>' +
        '<div class="field"><label for="pxHeight">ऊंचाई (Pixels)</label><input id="pxHeight" type="number" placeholder="उदा. 800" /></div>' +
        '<div class="field"><label for="targetKB">लक्ष्य साइज़ (KB)</label><input id="targetKB" type="number" placeholder="उदा. 50" /></div>' +
        '<div class="field"><label for="outFormat">फ़ॉर्मेट</label><select id="outFormat"><option value="image/jpeg" selected>JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></div>' +
        '</div>' +
        '<button id="processPhotoBtn" type="button" class="primary-btn" disabled>फ़ोटो तैयार करें</button>';

      var camInp = document.getElementById('camPhotoInput');
      var galInp = document.getElementById('galPhotoInput');
      var runBtn = document.getElementById('processPhotoBtn');

      function onPick(file) {
        if (!file) return;
        selectedFil
