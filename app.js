// Klixa Office Suite - Browser Version
let currentView = 'desktop';
let spreadsheetData = { rows: 20, cols: 26, cells: {} };
let slides = [{ content: '', bg: '#ffffff' }];
let currentSlide = 0;
let emails = [];
let currentFolder = 'inbox';
let wordWrap = true;

// Navigation
document.querySelectorAll('.app-tile').forEach(tile => {
  tile.addEventListener('click', () => {
    openApp(tile.dataset.app);
  });
});

document.querySelectorAll('.back-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    closeApp(btn.dataset.back);
  });
});

function openApp(app) {
  document.getElementById('desktop').style.display = 'none';
  document.querySelectorAll('.editor-view').forEach(v => v.classList.remove('active'));
  document.getElementById(`${app}-view`).classList.add('active');
  currentView = app;

  if (app === 'excel') initSpreadsheet();
  if (app === 'powerpoint') initPresentation();
  if (app === 'outlook') initOutlook();
  if (app === 'notepad') initNotepad();
}

function closeApp(app) {
  document.getElementById(`${app}-view`).classList.remove('active');
  document.getElementById('desktop').style.display = 'flex';
  currentView = 'desktop';
}

// Word Processor
document.querySelectorAll('#word-view .tool-btn[data-cmd]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.execCommand(btn.dataset.cmd, false, null);
  });
});

document.querySelectorAll('#word-view .tool-select[data-cmd]').forEach(sel => {
  sel.addEventListener('change', () => {
    document.execCommand(sel.dataset.cmd, false, sel.value);
  });
});

document.querySelector('#word-view .color-picker').addEventListener('input', (e) => {
  document.execCommand('foreColor', false, e.target.value);
});

// PDF Viewer
document.getElementById('pdf-load').addEventListener('click', () => {
  document.getElementById('pdf-file-input').click();
});

document.getElementById('pdf-file-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      document.querySelector('.pdf-placeholder').style.display = 'none';
      const canvas = document.getElementById('pdf-canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#333333';
      ctx.font = '16px Arial';
      ctx.fillText('PDF Preview: ' + file.name, 40, 50);
      ctx.fillText('Size: ' + (file.size / 1024).toFixed(2) + ' KB', 40, 80);
      document.getElementById('pdf-page-info').textContent = 'Page 1 of 1';
    };
    reader.readAsDataURL(file);
  }
});

// Spreadsheet
function initSpreadsheet() {
  const table = document.getElementById('spreadsheet');
  if (table.children.length > 0) return;

  let headerRow = '<tr><th></th>';
  for (let c = 0; c < spreadsheetData.cols; c++) {
    headerRow += `<th>${String.fromCharCode(65 + c)}</th>`;
  }
  headerRow += '</tr>';

  let body = '';
  for (let r = 0; r < spreadsheetData.rows; r++) {
    body += `<tr><th>${r + 1}</th>`;
    for (let c = 0; c < spreadsheetData.cols; c++) {
      const id = `${String.fromCharCode(65 + c)}${r + 1}`;
      body += `<td><input id="cell-${id}" data-id="${id}" value="${spreadsheetData.cells[id] || ''}"></td>`;
    }
    body += '</tr>';
  }

  table.innerHTML = headerRow + body;

  table.querySelectorAll('input').forEach(input => {
    input.addEventListener('focus', () => {
      document.getElementById('formula-bar').value = input.value;
    });
    input.addEventListener('input', () => {
      spreadsheetData.cells[input.dataset.id] = input.value;
    });
  });
}

document.getElementById('formula-bar').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const active = document.activeElement;
    if (active && active.dataset.id) {
      active.value = document.getElementById('formula-bar').value;
      spreadsheetData.cells[active.dataset.id] = active.value;
    }
  }
});

document.getElementById('cell-bg-color').addEventListener('input', (e) => {
  const active = document.activeElement;
  if (active && active.tagName === 'INPUT') {
    active.style.backgroundColor = e.target.value;
  }
});

document.getElementById('cell-text-color').addEventListener('input', (e) => {
  const active = document.activeElement;
  if (active && active.tagName === 'INPUT') {
    active.style.color = e.target.value;
  }
});

document.getElementById('add-row').addEventListener('click', () => {
  spreadsheetData.rows++;
  const table = document.getElementById('spreadsheet');
  const row = table.insertRow(-1);
  const th = document.createElement('th');
  th.textContent = spreadsheetData.rows;
  row.appendChild(th);
  for (let c = 0; c < spreadsheetData.cols; c++) {
    const td = document.createElement('td');
    const input = document.createElement('input');
    const id = `${String.fromCharCode(65 + c)}${spreadsheetData.rows}`;
    input.id = `cell-${id}`;
    input.dataset.id = id;
    input.addEventListener('focus', () => document.getElementById('formula-bar').value = input.value);
    input.addEventListener('input', () => spreadsheetData.cells[id] = input.value);
    td.appendChild(input);
    row.appendChild(td);
  }
});

document.getElementById('add-col').addEventListener('click', () => {
  const table = document.getElementById('spreadsheet');
  const newCol = spreadsheetData.cols;
  spreadsheetData.cols++;
  table.querySelectorAll('tr').forEach((row, i) => {
    if (i === 0) {
      const th = document.createElement('th');
      th.textContent = String.fromCharCode(65 + newCol);
      row.appendChild(th);
    } else {
      const td = document.createElement('td');
      const input = document.createElement('input');
      const id = `${String.fromCharCode(65 + newCol)}${i}`;
      input.id = `cell-${id}`;
      input.dataset.id = id;
      input.addEventListener('focus', () => document.getElementById('formula-bar').value = input.value);
      input.addEventListener('input', () => spreadsheetData.cells[id] = input.value);
      td.appendChild(input);
      row.appendChild(td);
    }
  });
});

document.getElementById('del-row').addEventListener('click', () => {
  if (spreadsheetData.rows > 1) {
    spreadsheetData.rows--;
    document.getElementById('spreadsheet').deleteRow(-1);
  }
});

document.getElementById('del-col').addEventListener('click', () => {
  if (spreadsheetData.cols > 1) {
    spreadsheetData.cols--;
    document.getElementById('spreadsheet').querySelectorAll('tr').forEach(row => {
      row.deleteCell(-1);
    });
  }
});

// Presentation
function initPresentation() {
  renderSlides();
  loadSlide(0);
}

function renderSlides() {
  const panel = document.getElementById('slides-panel');
  panel.innerHTML = '';
  slides.forEach((slide, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'slide-thumb' + (i === currentSlide ? ' active' : '');
    thumb.style.background = slide.bg;
    thumb.textContent = `Slide ${i + 1}`;
    thumb.addEventListener('click', () => loadSlide(i));
    panel.appendChild(thumb);
  });
}

function loadSlide(index) {
  currentSlide = index;
  const canvas = document.getElementById('slide-canvas');
  canvas.innerHTML = slides[index].content;
  canvas.style.background = slides[index].bg;
  renderSlides();
}

document.getElementById('slide-canvas').addEventListener('input', (e) => {
  slides[currentSlide].content = e.target.innerHTML;
});

document.getElementById('slide-bg-color').addEventListener('input', (e) => {
  slides[currentSlide].bg = e.target.value;
  document.getElementById('slide-canvas').style.background = e.target.value;
  renderSlides();
});

document.getElementById('add-slide').addEventListener('click', () => {
  slides.push({ content: '', bg: '#ffffff' });
  loadSlide(slides.length - 1);
});

document.getElementById('del-slide').addEventListener('click', () => {
  if (slides.length > 1) {
    slides.splice(currentSlide, 1);
    if (currentSlide >= slides.length) currentSlide = slides.length - 1;
    loadSlide(currentSlide);
  }
});

// Notepad
function initNotepad() {
  updateLineNumbers();
}

const notepadText = document.getElementById('notepad-text');
const lineNumbers = document.getElementById('line-numbers');

notepadText.addEventListener('input', () => {
  updateWordCount();
  updateLineNumbers();
});

notepadText.addEventListener('scroll', () => {
  lineNumbers.scrollTop = notepadText.scrollTop;
});

function updateLineNumbers() {
  const lines = notepadText.value.split('\n').length;
  let nums = '';
  for (let i = 1; i <= lines; i++) {
    nums += i + '\n';
  }
  lineNumbers.textContent = nums;
}

function updateWordCount() {
  const text = notepadText.value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  document.getElementById('word-count').textContent = `${words} words | ${chars} chars`;
}

document.getElementById('wrap-toggle').addEventListener('click', () => {
  wordWrap = !wordWrap;
  document.getElementById('wrap-toggle').textContent = `Word Wrap: ${wordWrap ? 'On' : 'Off'}`;
  notepadText.classList.toggle('word-wrap-off', !wordWrap);
});

document.getElementById('notepad-font').addEventListener('change', (e) => {
  notepadText.style.fontFamily = e.target.value;
  lineNumbers.style.fontFamily = e.target.value;
});

document.getElementById('notepad-font-size').addEventListener('input', (e) => {
  notepadText.style.fontSize = e.target.value + 'px';
  lineNumbers.style.fontSize = e.target.value + 'px';
});

// Outlook
function initOutlook() {
  renderEmails();
}

document.querySelectorAll('.folder-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.folder-item').forEach(f => f.classList.remove('active'));
    item.classList.add('active');
    currentFolder = item.dataset.folder;
    renderEmails();
  });
});

document.getElementById('compose-btn').addEventListener('click', () => {
  document.getElementById('compose-view').style.display = 'flex';
  document.getElementById('email-list').style.display = 'none';
});

document.getElementById('refresh-btn').addEventListener('click', () => {
  renderEmails();
});

document.getElementById('send-btn').addEventListener('click', () => {
  const to = document.getElementById('compose-to').value;
  const subject = document.getElementById('compose-subject').value;
  const body = document.getElementById('compose-body').value;

  if (to && subject) {
    emails.unshift({
      from: 'me',
      to: to,
      subject: subject,
      body: body,
      date: new Date().toLocaleString(),
      folder: 'sent'
    });
    closeCompose();
    alert('Email sent!');
  }
});

document.getElementById('discard-btn').addEventListener('click', closeCompose);

function closeCompose() {
  document.getElementById('compose-view').style.display = 'none';
  document.getElementById('email-list').style.display = 'block';
  document.getElementById('compose-to').value = '';
  document.getElementById('compose-subject').value = '';
  document.getElementById('compose-body').value = '';
}

function renderEmails() {
  const list = document.getElementById('email-list');
  const filtered = emails.filter(e => e.folder === currentFolder);

  if (filtered.length === 0) {
    list.innerHTML = '<div class="email-empty">No emails to display</div>';
    return;
  }

  list.innerHTML = filtered.map((email, i) => `
    <div class="email-item" data-index="${i}">
      <span class="email-date">${email.date}</span>
      <div class="email-from">${email.from}</div>
      <div class="email-subject">${email.subject}</div>
      <div class="email-preview">${email.body}</div>
    </div>
  `).join('');
}

// Save file handling (browser download)
function downloadFile(content, filename) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    let content = '';
    let filename = 'untitled.txt';

    if (currentView === 'word') {
      content = document.getElementById('word-editor').innerHTML;
      filename = 'document.html';
    } else if (currentView === 'notepad') {
      content = document.getElementById('notepad-text').value;
      filename = 'document.txt';
    } else if (currentView === 'excel') {
      content = JSON.stringify(spreadsheetData);
      filename = 'spreadsheet.json';
    } else if (currentView === 'powerpoint') {
      content = JSON.stringify(slides);
      filename = 'presentation.json';
    }

    if (content) downloadFile(content, filename);
  }

  if (e.ctrlKey && e.key === 'n') {
    e.preventDefault();
    if (currentView === 'word') {
      document.getElementById('word-editor').innerHTML = '';
    } else if (currentView === 'notepad') {
      document.getElementById('notepad-text').value = '';
      updateLineNumbers();
      updateWordCount();
    }
  }
});

updateWordCount();
