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
  'rustyboi': '<svg class="icon-img-small" style="width:16px;height:16px;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5"><rect x="5" y="4" width="14" height="16" rx="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="12" y2="13"/><line x1="9" y1="17" x2="12" y2="17"/><circle cx="12" cy="7" r="1"/></svg>'
};

const windowTitles = {
  'about': 'About Me',
  'skills': 'My Skills',
  'contact': 'Contact',
  'music': 'Music',
  'rustyboi': 'Rustyboi'
};

function init() {
  loadClock();
  setupStartMenu();
  setupDesktopIcons();
  setupWindowEvents();
  setupGlobalInputHandlers();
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
    document.getElementById('clock').textContent = time;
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
  document.body.innerHTML = `
    <div style="background:#000080;height:100vh;display:flex;align-items:center;justify-content:center;color:#fff;font-family:Tahoma;font-size:24px;text-align:center;padding:20px;">
      <div>It's now safe to turn off your computer.</div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', init);
