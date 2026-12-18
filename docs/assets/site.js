const menu = document.getElementById('menu');
const theme = document.getElementById('theme');
const preference = matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'rainx-wiki-theme';

function applyTheme(mode) {
  const dark = mode === 'dark';
  document.getElementById('dark-theme').media = dark ? 'all' : 'not all';
  document.documentElement.dataset.theme = mode;
  theme.title = dark ? '切换到浅色模式' : '切换到深色模式';
  theme.setAttribute('aria-label', theme.title);
}

let saved;
try { saved = localStorage.getItem(themeKey); } catch { /* Storage is optional. */ }
applyTheme(saved || (preference.matches ? 'dark' : 'light'));
preference.addEventListener('change', () => {
  if (!saved) applyTheme(preference.matches ? 'dark' : 'light');
});
theme.onclick = () => {
  saved = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(saved);
  try { localStorage.setItem(themeKey, saved); } catch { /* Session only. */ }
};

// Keep Docsify in charge of the drawer, keyboard shortcuts, and mobile overlay.
menu.onclick = () => document.querySelector('.sidebar-toggle')?.click();
const icons = {
  '/': 'M3 10 12 3 21 10v10H15v-7H9v7H3Z',
  '/start': 'M5 4h13v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 18q0-2 2-2h13M8 8h6',
  '/commands': 'M4 5l7 7-7 7m9-1h7',
  '/ui': 'M3 4h18v16H3ZM3 9h18M8 9v11',
  '/layout': 'M4 4h16v16H4Zm5 0v16M4 9h16',
  '/components': 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  '/layers': 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  '/animation': 'M4 3l15 9L4 21Z',
  '/assets': 'M3 4h18v16H3ZM3 17l5-5 4 4 4-5 5 6M8 8h.1',
  '/nametags': 'M3 3h9l9 9-9 9-9-9ZM8 8h.1',
  '/events': 'M4 3l6 17 2-7 7-2ZM14 14l6 6M13 3v2M3 13h2M18 6l2-2',
  '/actions': 'M14 2 4 14h7l-1 8 10-13h-7Z',
  '/keys': 'M2 5h20v14H2ZM6 9h.1M10 9h.1M14 9h.1M18 9h.1M7 14h10',
  '/variables': 'M7 3q-3 0-3 4v2q0 3-2 3 2 0 2 3v2q0 4 3 4M17 3q3 0 3 4v2q0 3 2 3-2 0-2 3v2q0 4-3 4',
  '/examples': 'M3 4h7v7H3ZM14 4h7v7h-7ZM3 15h7v5H3Zm11 0h7v5h-7Z',
  '/api': 'M7 6l-6 6 6 6M17 6l6 6-6 6M14 4l-4 16',
  '/protocol': 'M9 3h6v5H9ZM2 16h6v5H2Zm14 0h6v5h-6ZM12 8v4M5 16v-4h14v4',
  '/faq': 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1',
};

function addIcon(link) {
  const path = icons[link.hash.slice(1)];
  if (path && !link.querySelector('svg')) {
    link.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`);
  }
}

function copyButton(code) {
  const button = document.createElement('button');
  button.className = 'copy';
  button.textContent = '复制';
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      button.textContent = '已选中，请手动复制';
    }
    setTimeout(() => { button.textContent = '复制'; }, 1800);
  };
  code.after(button);
}

function renderPage(path) {
  const main = document.querySelector('#main');
  const home = path === '/';
  main.classList.toggle('home', home);
  const tab = path === '/examples' ? path : ['/api', '/protocol'].includes(path) ? '/api' : '/';
  for (const link of document.querySelectorAll('.topbar nav a')) {
    if (link.hash === '#' + tab) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const pages = [...document.querySelectorAll('.sidebar-nav a:not(.section-link)')];
  pages.forEach(addIcon);
  main.querySelectorAll('pre > code').forEach(copyButton);
  main.querySelectorAll('a[href^="examples/"]').forEach(a => { a.download = ''; });
  if (home) {
    const hero = document.createElement('section');
    hero.className = 'hero';
    main.prepend(hero);
    hero.append(...main.querySelectorAll(':scope > h1, :scope > p:nth-of-type(-n+2)'));
    main.querySelectorAll(':scope > ul a').forEach(addIcon);
  } else {
    const index = pages.findIndex(a => a.hash === '#' + path);
    if (index < 0) return;
    const footer = document.createElement('nav');
    footer.className = 'pager';
    footer.setAttribute('aria-label', '相邻文章');
    for (const item of [pages[index - 1], pages[index + 1]]) {
      if (!item) continue;
      const a = document.createElement('a');
      a.href = item.hash;
      a.textContent = item === pages[index - 1] ? `← ${item.textContent}` : `${item.textContent} →`;
      footer.append(a);
    }
    main.append(footer);
  }
}

window.$docsify = {
  loadSidebar: true,
  subMaxLevel: 2,
  auto2top: true,
  noEmoji: true,
  executeScript: false,
  notFoundPage: true,
  noCompileLinks: ['examples/.*\\.yml'],
  skipLink: '跳到正文',
  pageTitleFormatter: title => title ? `${title} · RainX Wiki` : 'RainX Wiki',
  search: {
    paths: 'auto', depth: 3, maxAge: 3600000,
    namespace: 'rainx-wiki-3', resultSource: 'page',
    placeholder: '搜索文档', noData: '没有找到相关内容',
  },
  plugins: [function (hook, vm) {
    hook.mounted(() => {
      const sidebar = document.querySelector('.sidebar');
      const sync = () => menu.setAttribute('aria-expanded', String(sidebar.classList.contains('show')));
      new MutationObserver(sync).observe(sidebar, { attributes: true, attributeFilter: ['class'] });
      sync();
      // A section list should not keep the whole document covered on a phone.
      sidebar.addEventListener('click', event => {
        if (matchMedia('(max-width: 640px)').matches && sidebar.classList.contains('show') &&
            event.target.closest('a[href^="#/"]')) menu.click();
      });
      document.querySelector('.search input')?.setAttribute('aria-label', '搜索文档');
      const clear = document.querySelector('.search .clear-button');
      clear.title = '清空搜索';
      clear.setAttribute('aria-label', clear.title);
      const status = document.querySelector('.search .results-status');
      new MutationObserver(() => {
        const count = status.textContent.match(/^Found (\d+) results?$/);
        if (count) status.textContent = `找到 ${count[1]} 条结果`;
      }).observe(status, {childList: true});
    });
    hook.doneEach(() => renderPage(vm.route.path));
  }],
};
