let windowZIndex = 100;
let activeWindow = null;
let draggedWindow = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let resizingWindow = null;
let resizingStartX = 0;
let resizingStartY = 0;
let resizingStartWidth = 0;
let resizingStartHeight = 0;
let minimizedWindows = new Set();

const iconSvgs = {
  'about': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg>',
  'skills': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>',
  'contact': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  'music': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V5l12-2v13"/></svg>',
  'rustyboi': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><rect x="5" y="4" width="14" height="16" rx="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="12" y2="13"/><line x1="9" y1="17" x2="12" y2="17"/><circle cx="12" cy="7" r="1"/></svg>',
  'blog': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>'
};

const windowTitles = {
  'about': 'About Me',
  'skills': 'My Skills',
  'contact': 'Contact',
  'music': 'Music',
  'rustyboi': 'Rustyboi',
  'blog': 'Blog'
};

function init() {
  loadClock();
  setupStartMenu();
  setupDesktopIcons();
  setupWindowEvents();
  setupGlobalInputHandlers();
  loadBlogList();
}

function setupDesktopIcons() {
  window.addEventListener('select-desktop-icon', (e) => {
    document.querySelectorAll('desktop-icon').forEach(icon => icon.classList.remove('selected'));
    e.detail.classList.add('selected');
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('desktop-icon').forEach(i => i.classList.remove('selected'));
  });
}

function openWindow(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;

  minimizedWindows.delete(windowId);
  win.style.display = 'flex';
  bringToFront(windowId);

  const iframe = win.querySelector('iframe');
  if (iframe && iframe.dataset.src) {
    iframe.src = iframe.dataset.src;
  }
  
  let taskbarItem = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
  if (!taskbarItem) {
    createTaskbarItem(windowId, windowTitles[windowId] || windowId);
    taskbarItem = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
  }
  taskbarItem.style.display = 'flex';
  taskbarItem.classList.add('active');
}

function closeWindow(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;

  const iframe = win.querySelector('iframe');
  if (iframe && iframe.src && iframe.src !== 'about:blank') {
    iframe.dataset.src = iframe.src;
    iframe.src = 'about:blank';
  }

  win.style.display = 'none';
  minimizedWindows.delete(windowId);
  
  const taskbarItem = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
  if (taskbarItem) {
    taskbarItem.classList.remove('active');
    taskbarItem.style.display = 'none';
  }
}

function minimizeWindow(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;

  win.style.display = 'none';
  minimizedWindows.add(windowId);
  
  const taskbarItem = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
  if (taskbarItem) {
    taskbarItem.classList.remove('active');
  }
}

function bringToFront(windowId) {
  const win = document.getElementById(windowId);
  if (!win) return;

  windowZIndex++;
  win.style.zIndex = windowZIndex;
  activeWindow = windowId;

  document.querySelectorAll('.taskbar-item').forEach(item => {
    item.classList.remove('active');
  });
  
  const taskbarItem = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
  if (taskbarItem) {
    taskbarItem.classList.add('active');
  }
}

function setupWindowEvents() {
  window.addEventListener('open-window', (e) => {
    openWindow(e.detail);
  });

  window.addEventListener('close-window', (e) => {
    closeWindow(e.detail);
  });

  window.addEventListener('minimize-window', (e) => {
    minimizeWindow(e.detail);
  });

  window.addEventListener('maximize-window', (e) => {
    // maximized is handled in the component itself
  });

  window.addEventListener('window-drag-start', (e) => {
    const win = document.getElementById(e.detail.windowId);
    if (!win || win.hasAttribute('maximized')) return;

    e.detail.event.preventDefault();
    draggedWindow = win;
    const rect = win.getBoundingClientRect();
    dragOffsetX = e.detail.event.clientX - rect.left;
    dragOffsetY = e.detail.event.clientY - rect.top;
    bringToFront(e.detail.windowId);
  });

  window.addEventListener('window-resize-start', (e) => {
    const win = document.getElementById(e.detail.windowId);
    if (!win || win.hasAttribute('maximized')) return;

    e.detail.event.preventDefault();
    resizingWindow = win;
    resizingStartX = e.detail.event.clientX;
    resizingStartY = e.detail.event.clientY;
    resizingStartWidth = win.offsetWidth;
    resizingStartHeight = win.offsetHeight;
    bringToFront(e.detail.windowId);
  });
}

function setupGlobalInputHandlers() {
  document.addEventListener('mousemove', (e) => {
    if (draggedWindow) {
      const newLeft = e.clientX - dragOffsetX;
      const newTop = e.clientY - dragOffsetY;
      draggedWindow.style.left = newLeft + 'px';
      draggedWindow.style.top = newTop + 'px';
    }

    if (resizingWindow) {
      const dx = e.clientX - resizingStartX;
      const dy = e.clientY - resizingStartY;
      const newWidth = Math.max(200, resizingStartWidth + dx);
      const newHeight = Math.max(150, resizingStartHeight + dy);
      resizingWindow.style.width = newWidth + 'px';
      resizingWindow.style.height = newHeight + 'px';
    }
  });

  document.addEventListener('mouseup', () => {
    draggedWindow = null;
    resizingWindow = null;
  });
}

function setupStartMenu() {
  const startBtn = document.querySelector('.start-btn');
  const startMenu = document.querySelector('.start-menu');

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startMenu.classList.toggle('open');
  });

  document.addEventListener('click', () => {
    startMenu.classList.remove('open');
  });

  document.querySelectorAll('.start-menu-item').forEach(item => {
    item.addEventListener('click', () => {
      const windowId = item.dataset.window;
      if (windowId) {
        openWindow(windowId);
      }
      startMenu.classList.remove('open');
    });
  });
}

function loadClock() {
  const updateClock = () => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const clockEl = document.getElementById('clock');
    if (clockEl) clockEl.textContent = time;
  };
  updateClock();
  setInterval(updateClock, 1000);
}

function createTaskbarItem(windowId, title) {
  const taskbarItems = document.querySelector('.taskbar-items');
  const item = document.createElement('div');
  item.className = 'taskbar-item';
  item.dataset.window = windowId;
  item.innerHTML = `${iconSvgs[windowId] || ''}<span>${title}</span>`;
  item.addEventListener('click', () => {
    if (minimizedWindows.has(windowId)) {
      openWindow(windowId);
    } else if (activeWindow === windowId) {
      minimizeWindow(windowId);
    } else {
      bringToFront(windowId);
    }
  });
  taskbarItems.appendChild(item);
}

function shutdown() {
  // Create a full-screen overlay instead of replacing document.body so existing timers
  // and other elements (like the clock) remain intact and don't throw errors.
  const overlay = document.createElement('div');
  overlay.id = 'shutdown-screen';
  overlay.style.cssText = 'position:fixed;inset:0;background:#000080;display:flex;align-items:center;justify-content:center;color:#fff;font-family:Tahoma;font-size:24px;text-align:center;padding:20px;z-index:99999;';
  overlay.innerHTML = `<div id="shutdown-text">It's now safe to turn off your computer.</div>`;
  document.body.appendChild(overlay);

  // Konami code easter egg: ArrowUp, ArrowUp, ArrowDown, ArrowDown, ArrowLeft, ArrowRight, ArrowLeft, ArrowRight, b, a, Enter
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a','Enter'];
  let konamiPos = 0;

  function normalizeKey(k) {
    if (!k) return k;
    // single characters to lowercase
    if (k.length === 1) return k.toLowerCase();
    // normalize old/alternate names
    if (k === 'Up') return 'ArrowUp';
    if (k === 'Down') return 'ArrowDown';
    if (k === 'Left') return 'ArrowLeft';
    if (k === 'Right') return 'ArrowRight';
    return k;
  }

  function onShutdownKey(e) {
    const key = normalizeKey(e.key);
    const expected = konami[konamiPos];
    if (key === expected) {
      konamiPos += 1;
      if (konamiPos === konami.length) {
        const textEl = document.getElementById('shutdown-text');
        if (textEl) {
          textEl.textContent = "Konami code activated! You win a virtual cookie. It's now even safer to turn off your computer.";
        }
        window.removeEventListener('keydown', onShutdownKey);
      }
    } else {
      // If the key was the first in the sequence, start at 1, otherwise reset
      konamiPos = (key === konami[0]) ? 1 : 0;
    }
  }

  // Attach to window for more reliable key events after replacing document body
  window.addEventListener('keydown', onShutdownKey);
}

let blogPosts = [];

async function loadBlogList() {
  try {
    const possibleRepos = ['AlyceOsbourne/alyceosbourne.github.io', 'AlyceOsbourne/cthulhu_portfolio_page'];
    let files = null;
    let repo = null;
    
    for (const r of possibleRepos) {
      const response = await fetch(`https://api.github.com/repos/${r}/contents/blog`);
      if (response.ok) {
        files = await response.json();
        repo = r;
        break;
      }
    }
    
    if (!files) {
      console.log('No blog folder found in repos:', possibleRepos);
      return;
    }
    if (!Array.isArray(files)) {
      console.log('Unexpected response:', files);
      return;
    }
    
    const posts = files
      .filter(f => f.name.endsWith('.md'))
      .map(f => ({
        filename: f.name,
        title: f.name.replace('.md', '').replace(/-/g, ' ')
      }));
    window.blogRepo = repo;
    console.log('Blog posts loaded from', repo, ':', posts);
    blogPosts = posts;
    renderBlogList();
  } catch (e) {
    console.error('Failed to load blog posts:', e);
  }
}

function renderBlogList() {
  const container = document.getElementById('blog-list');
  if (!container) return;
  container.innerHTML = blogPosts.map(post => `
    <div class="blog-item" onclick="loadBlogPost('${post.filename}')">${post.title}</div>
  `).join('');
}

async function loadBlogPost(filename) {
  try {
    const repo = window.blogRepo || 'AlyceOsbourne/cthulhu_portfolio_page';
    const response = await fetch(`https://raw.githubusercontent.com/${repo}/main/blog/${filename}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    const { title, date, content } = parseMarkdown(text);
    const postContainer = document.getElementById('blog-post');
    const listContainer = document.getElementById('blog-list');
    listContainer.style.display = 'none';
    postContainer.style.display = 'block';
    document.getElementById('post-content').innerHTML = `
      <h1>${title}</h1>
      <div class="date">${date || ''}</div>
      ${content}
    `;
  } catch (e) {
    console.error('Failed to load blog post:', e);
  }
}

function parseMarkdown(text) {
  let title = 'Untitled';
  let date = '';
  let content = text;
  
  const frontmatterMatch = text.match(/^---\n([\s\S]*?)\n---/);
  if (frontmatterMatch) {
    const frontmatter = frontmatterMatch[1];
    content = text.slice(frontmatterMatch[0].length);
    
    const titleMatch = frontmatter.match(/title:\s*(.+)/);
    if (titleMatch) title = titleMatch[1].trim();
    
    const dateMatch = frontmatter.match(/date:\s*(.+)/);
    if (dateMatch) date = dateMatch[1].trim();
  }
  
  content = content.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  content = content.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  content = content.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  content = content.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  content = content.replace(/\*(.+?)\*/g, '<em>$1</em>');
  content = content.replace(/`([^`]+)`/g, '<code>$1</code>');
  content = content.replace(/^- (.+)$/gm, '<li>$1</li>');
  content = content.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
  content = content.replace(/\n\n/g, '</p><p>');
  content = '<p>' + content + '</p>';
  content = content.replace(/<p><\/p>/g, '');
  content = content.replace(/<p>(<h[123]>)/g, '$1');
  content = content.replace(/(<\/h[123]>)<\/p>/g, '$1');
  content = content.replace(/<p>(<ul>)/g, '$1');
  content = content.replace(/(<\/ul>)<\/p>/g, '$1');
  
  return { title, date, content };
}

function showBlogList() {
  document.getElementById('blog-list').style.display = 'block';
  document.getElementById('blog-post').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', init);
