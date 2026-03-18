// ═══════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════
let currentNovel = 0;
let currentChapter = 0;

// ═══════════════════════════════════════════════════
// NOVEL READER
// ═══════════════════════════════════════════════════
function openNovel(novelIdx, chapterIdx) {
  currentNovel = novelIdx;
  currentChapter = chapterIdx;
  renderNovelReader();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('page-novel').classList.add('active');
  document.querySelectorAll('nav button')[4].classList.add('active');
  window.scrollTo(0,0);
}

function renderNovelReader() {
  const novel = novels[currentNovel];
  const ch = novel.chapters[currentChapter];
  document.getElementById('novel-bread-title').textContent = novel.title;
  document.getElementById('novel-header-title').textContent = novel.title;
  document.getElementById('novel-header-meta').textContent = novel.subtitle + ' · ' + novel.meta;
  document.getElementById('ch-vol-label').textContent = novel.subtitle;
  document.getElementById('ch-title').textContent = ch.title;
  document.getElementById('ch-meta').textContent = '第 ' + (currentChapter+1) + ' 章，共 ' + novel.chapters.length + ' 章';
  // Build chapter select
  const sel = document.getElementById('chapter-select');
  sel.innerHTML = novel.chapters.map((c,i) => `<option value="${i}" ${i===currentChapter?'selected':''}>${c.title}</option>`).join('');
  // Render body
  const body = document.getElementById('chapter-body');
  body.innerHTML = ch.body.map(p => p === '' ? '<div class="section-divider">· · ·</div>' : `<p>${p}</p>`).join('');
  // Nav buttons
  const hasPrev = currentChapter > 0;
  const hasNext = currentChapter < novel.chapters.length - 1;
  document.getElementById('btn-prev').disabled = !hasPrev;
  document.getElementById('btn-next').disabled = !hasNext;
  document.getElementById('btn-prev-bottom').disabled = !hasPrev;
  document.getElementById('btn-next-bottom').disabled = !hasNext;
}

function prevChapter() { if(currentChapter > 0){ currentChapter--; renderNovelReader(); window.scrollTo(0,0); } }
function nextChapter() { if(currentChapter < novels[currentNovel].chapters.length-1){ currentChapter++; renderNovelReader(); window.scrollTo(0,0); } }
function goToChapter(idx) { currentChapter = parseInt(idx); renderNovelReader(); window.scrollTo(0,0); }

// ═══════════════════════════════════════════════════
// PAGE NAVIGATION
// ═══════════════════════════════════════════════════
function showPage(p) {
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + p).classList.add('active');
  const map = {home:0,poetry:1,classical:2,prose:3,fiction:4,about:5};
  const idx = map[p];
  if(idx !== undefined) document.querySelectorAll('nav button')[idx].classList.add('active');
  window.scrollTo(0,0);
  if(p==='poetry') renderList('poetry-list','詩');
  if(p==='classical') renderList('classical-list','古詩文');
  if(p==='prose') renderProseList();
}

// ═══════════════════════════════════════════════════
// RENDER HELPERS
// ═══════════════════════════════════════════════════
function renderList(containerId, cat) {
  const container = document.getElementById(containerId);
  if(!container) return;
  const list = works.filter(w => w.cat === cat);
  container.innerHTML = list.map(w => {
    const preview = (w.body||'').replace(/\n/g,' ').substring(0,60);
    return `<div class="work-entry" onclick="showArticle('${w.id}')">
      <div class="entry-meta">${w.sub}</div>
      <h3>${w.title}</h3>
      <div class="preview">${preview}…</div>
      <div class="read-more">閱讀全文 →</div>
    </div>`;
  }).join('');
}

function renderProseList() {
  const container = document.getElementById('prose-list');
  if(!container) return;
  const list = works.filter(w => w.cat === '古文');
  container.innerHTML = list.map(w => {
    const preview = (w.bodyArr||[]).join(' ').substring(0,60);
    return `<div class="work-entry" onclick="showArticle('${w.id}')">
      <div class="entry-meta">${w.sub}</div>
      <h3>${w.title}</h3>
      <div class="preview">${preview}…</div>
      <div class="read-more">閱讀全文 →</div>
    </div>`;
  }).join('');
}

// ═══════════════════════════════════════════════════
// ARTICLE VIEW
// ═══════════════════════════════════════════════════
function showArticle(id) {
  const w = works.find(x => x.id === id);
  if(!w) return;
  const catLabel = w.cat==='詩'?'現代詩':w.cat;
  const catPage = w.catPage==='poetry'?'poetry':w.catPage==='classical'?'classical':'prose';

  let bodyHtml = '';
  if(w.note) bodyHtml += `<div class="prose-note">注：${w.note}</div>`;

  if(w.bodyArr) {
    bodyHtml += w.bodyArr.map(p => `<p class="prose-para">${p}</p>`).join('<div class="art-divider">· · ·</div>');
  } else {
    const stanzas = (w.body||'').split('\n\n');
    bodyHtml += '<div class="poem-lines">';
    stanzas.forEach((stanza, i) => {
      bodyHtml += '<div class="poem-stanza">';
      stanza.split('\n').forEach(line => {
        bodyHtml += line.trim() ? `<div class="poem-line">${line}</div>` : '<div class="poem-blank"></div>';
      });
      bodyHtml += '</div>';
      if(i < stanzas.length-1) bodyHtml += '<div class="art-divider">· · ·</div>';
    });
    bodyHtml += '</div>';
  }

  if(w.english) {
    bodyHtml += '<div class="english-section"><div style="text-align:center;font-family:var(--sans);font-size:.68rem;letter-spacing:.25em;color:var(--gold);margin-bottom:1.5rem">ENGLISH VERSION</div>';
    w.english.split('\n\n').forEach(st => {
      st.split('\n').forEach(line => { bodyHtml += `<p>${line}</p>`; });
      bodyHtml += '<br>';
    });
    bodyHtml += '</div>';
  }

  const el = document.getElementById('page-article');
  el.innerHTML = `<div class="article-header">
    <div class="bread"><span onclick="showPage('home')">首頁</span> &nbsp;›&nbsp; <span onclick="showPage('${catPage}')">${catLabel}</span></div>
    <h1>${w.title}</h1>
    <div class="art-meta">${w.sub}</div>
  </div><div class="article-body">${bodyHtml}</div>`;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  window.scrollTo(0,0);
}

// ═══════════════════════════════════════════════════
// SEARCH
// ═══════════════════════════════════════════════════
function doSearch() {
  const q = document.getElementById('search-input').value.trim();
  if(!q) return;
  const poemResults = works.filter(w => {
    const body = w.body||'';
    const bodyArr = (w.bodyArr||[]).join('');
    return w.title.includes(q)||w.cat.includes(q)||body.includes(q)||bodyArr.includes(q);
  });
  const novelResults = [];
  novels.forEach((nov,ni) => {
    nov.chapters.forEach((ch,ci) => {
      const text = ch.body.join('');
      if(ch.title.includes(q)||text.includes(q)) {
        novelResults.push({novelIdx:ni,chapterIdx:ci,title:ch.title,novTitle:nov.title,preview:text.replace(/\n/g,' ').substring(0,80)});
      }
    });
  });

  document.getElementById('search-heading').textContent = `搜尋「${q}」— 共 ${poemResults.length + novelResults.length} 項`;
  const container = document.getElementById('search-results');
  let html = poemResults.map(w => {
    const body = (w.body||'').replace(/\n/g,' ');
    const preview = body.substring(0,80).replace(new RegExp(q,'g'),`<mark>${q}</mark>`);
    return `<div class="search-result-item" onclick="showArticle('${w.id}')">
      <div class="r-cat">${w.cat} · ${w.sub}</div>
      <h3>${w.title.replace(new RegExp(q,'g'),`<mark>${q}</mark>`)}</h3>
      <p>${preview}…</p>
    </div>`;
  }).join('');
  html += novelResults.map(r => {
    const preview = r.preview.replace(new RegExp(q,'g'),`<mark>${q}</mark>`);
    return `<div class="search-result-item" onclick="openNovel(${r.novelIdx},${r.chapterIdx})">
      <div class="r-cat">小說 · ${r.novTitle}</div>
      <h3>${r.title.replace(new RegExp(q,'g'),`<mark>${q}</mark>`)}</h3>
      <p>${preview}…</p>
    </div>`;
  }).join('');
  if(!html) html = '<p style="color:var(--muted);font-size:.88rem;padding:1rem 0">未找到相關作品。</p>';
  container.innerHTML = html;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('page-search').classList.add('active');
  window.scrollTo(0,0);
}

// ═══════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════
document.getElementById('search-input').addEventListener('keydown', e => {
  if(e.key==='Enter') doSearch();
});
