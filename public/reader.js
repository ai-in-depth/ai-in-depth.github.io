// Theme toggle (persisted in localStorage)
const themeBtn = document.getElementById('theme-toggle');
function syncThemeLabel() {
  if (!themeBtn) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  themeBtn.textContent = dark ? '☀ Light' : '◐ Dark';
  themeBtn.setAttribute('aria-pressed', String(dark));
}
if (themeBtn) {
  syncThemeLabel();
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.dataset.theme = 'dark';
    } else {
      delete document.documentElement.dataset.theme;
    }
    try { localStorage.setItem('theme', next); } catch (_) {}
    syncThemeLabel();
  });
}

// Reading progress gauge
const gauge = document.querySelector('.reading-gauge');
if (gauge) {
  const article = document.querySelector('.reading');
  function updateProgress() {
    const box = article.getBoundingClientRect();
    const available = Math.max(1, box.height - window.innerHeight);
    const percent = Math.round(100 * Math.min(1, Math.max(0, -box.top / available)));
    gauge.querySelector('output').value = percent + '%';
    gauge.style.setProperty('--percent', percent + '%');
  }
  gauge.hidden = false;
  updateProgress();
  window.addEventListener('scroll', updateProgress, {passive: true});
  window.addEventListener('resize', updateProgress);
  document.addEventListener('toggle', updateProgress, true);
}

// Sections menu close & active heading highlight
const sectionMenu = document.querySelector('.sections-menu');
if (sectionMenu) {
  sectionMenu.addEventListener('click', event => {
    if (event.target.closest('a')) sectionMenu.open = false;
  });
  sectionMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      sectionMenu.open = false;
      sectionMenu.querySelector('summary').focus();
    }
  });
  const links = Array.from(sectionMenu.querySelectorAll('nav a[href^="#"]'));
  const targets = links
    .map(a => ({ link: a, el: document.getElementById(a.getAttribute('href').slice(1)) }))
    .filter(item => item.el);
  if ('IntersectionObserver' in window && targets.length) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.remove('is-active'));
          const match = targets.find(t => t.el === entry.target);
          if (match) match.link.classList.add('is-active');
        }
      }
    }, { rootMargin: '-15% 0px -70% 0px' });
    targets.forEach(t => observer.observe(t.el));
  }
}

// Copy-code buttons for standalone <pre> blocks in chapter prose
document.querySelectorAll('.reading pre').forEach(pre => {
  if (pre.closest('[data-notebook]') || pre.closest('[data-ai-widget]')) return;
  const code = pre.querySelector('code');
  const text = (code ? code.textContent : pre.textContent) || '';
  if (!text.trim()) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-code-btn';
  btn.textContent = 'Copy';
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied ✓';
      setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
    } catch (_) {
      btn.textContent = 'Copy failed';
    }
  });
  pre.appendChild(btn);
});

// Keyboard chapter navigation (ArrowLeft / ArrowRight)
if (document.querySelector('.reading')) {
  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = (event.target && event.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (event.target && event.target.isContentEditable)) return;
    if (event.key === 'ArrowLeft') {
      const prev = document.querySelector('a[rel="prev"]');
      if (prev) window.location.href = prev.href;
    } else if (event.key === 'ArrowRight') {
      const next = document.querySelector('a[rel="next"]');
      if (next) window.location.href = next.href;
    }
  });
}

// Live chapter search on Table of Contents
const searchInput = document.getElementById('catalog-search');
if (searchInput) {
  const parts = Array.from(document.querySelectorAll('.catalog-part'));
  const cards = Array.from(document.querySelectorAll('.preview-list .preview'));
  const heading = document.querySelector('.catalog-heading');
  let emptyMsg = null;
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    let totalVisible = 0;
    parts.forEach(part => {
      const partCards = Array.from(part.querySelectorAll('.preview'));
      let partVisible = 0;
      partCards.forEach(card => {
        const match = !q || card.textContent.toLowerCase().includes(q);
        card.style.display = match ? '' : 'none';
        if (match) partVisible += 1;
      });
      part.style.display = partVisible > 0 ? '' : 'none';
      totalVisible += partVisible;
    });
    if (totalVisible === 0 && heading) {
      if (!emptyMsg) {
        emptyMsg = document.createElement('p');
        emptyMsg.className = 'catalog-empty';
        emptyMsg.textContent = 'No matching chapters found.';
        heading.after(emptyMsg);
      }
      emptyMsg.style.display = '';
    } else if (emptyMsg) {
      emptyMsg.style.display = 'none';
    }
  });
}
