class DesktopIcon extends HTMLElement {
  static get observedAttributes() {
    return ['label', 'window', 'icon'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupEvents();
  }

  attributeChangedCallback() {
    this.render();
  }

  get label() {
    return this.getAttribute('label') || 'Untitled';
  }

  get windowId() {
    return this.getAttribute('window');
  }

  get icon() {
    return this.getAttribute('icon') || 'folder';
  }

  getIconSvg(type) {
    const icons = {
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
      folder: '<path d="M3 7v12a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      music: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V5l12-2v13"/>',
      gameboy: '<rect x="5" y="4" width="14" height="16" rx="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="12" y2="13"/><line x1="9" y1="17" x2="12" y2="17"/><circle cx="12" cy="7" r="1"/>',
      doc: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>'
    };
    return icons[type] || icons.folder;
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 70px;
        }
        .icon {
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          padding: 4px;
          border: 1px dotted transparent;
        }
        .icon:hover {
          background: rgba(0, 0, 128, 0.3);
          border-color: dotted #000;
        }
        .icon.selected {
          background: rgba(0, 0, 128, 0.5);
          border: 1px dotted #fff;
        }
        svg {
          width: 32px;
          height: 32px;
        }
        span {
          color: #fff;
          text-align: center;
          margin-top: 4px;
          text-shadow: 1px 1px #000;
          word-wrap: break-word;
          max-width: 70px;
          font-family: Tahoma, sans-serif;
          font-size: 11px;
        }
      </style>
      <div class="icon" data-window="${this.windowId}">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5">
          ${this.getIconSvg(this.icon)}
        </svg>
        <span>${this.label}</span>
      </div>
    `;
  }

  setupEvents() {
    const icon = this.shadowRoot.querySelector('.icon');
    icon.addEventListener('dblclick', () => {
      if (this.windowId) {
        window.dispatchEvent(new CustomEvent('open-window', { detail: this.windowId }));
      }
    });
    icon.addEventListener('click', (e) => {
      window.dispatchEvent(new CustomEvent('select-desktop-icon', { detail: this }));
    });
  }
}

class OsWindow extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'window-id', 'icon', 'scrollable'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupEvents();
  }

  attributeChangedCallback() {
    this.render();
  }

  get title() {
    return this.getAttribute('title') || 'Window';
  }

  get windowId() {
    return this.getAttribute('window-id');
  }

  get icon() {
    return this.getAttribute('icon') || 'folder';
  }

  get scrollable() {
    return this.hasAttribute('scrollable');
  }

  getIconSvg(type) {
    const icons = {
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
      folder: '<path d="M3 7v12a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      music: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M9 18V5l12-2v13"/>',
      gameboy: '<rect x="5" y="4" width="14" height="16" rx="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="12" y2="13"/><line x1="9" y1="17" x2="12" y2="17"/><circle cx="12" cy="7" r="1"/>',
      doc: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>'
    };
    return icons[type] || icons.folder;
  }

  hasIframe() {
    const slot = this.shadowRoot.querySelector('slot');
    if (!slot) return false;
    const assignedNodes = slot.assignedNodes ? slot.assignedNodes() : this.children;
    for (const node of assignedNodes) {
      if (node.tagName === 'IFRAME') return true;
    }
    return false;
  }

  render() {
    const hasIframe = this.hasIframe();
    const shouldScroll = this.scrollable && !hasIframe;
    
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: flex;
          flex-direction: column;
          position: absolute;
          background: #c0c0c0;
          border: 2px solid;
          border-color: #fff #808080 #808080 #fff;
          box-shadow: 1px 1px 0 #000;
          min-width: 200px;
          min-height: 150px;
          overflow: hidden;
        }
        :host([maximized]) {
          top: 0 !important;
          left: 0 !important;
          width: calc(100vw - 4px) !important;
          height: calc(100vh - 32px) !important;
        }
        .titlebar {
          background: linear-gradient(90deg, #000080, #1084d0);
          padding: 2px 4px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: default;
          flex-shrink: 0;
        }
        .titlebar-text {
          color: #fff;
          font-weight: bold;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 4px;
          font-family: Tahoma, sans-serif;
        }
        svg {
          width: 16px;
          height: 16px;
        }
        .controls {
          display: flex;
          gap: 2px;
        }
        .btn {
          width: 16px;
          height: 14px;
          background: #c0c0c0;
          border: 1px solid;
          border-color: #fff #808080 #808080 #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: bold;
          cursor: pointer;
          line-height: 1;
          font-family: Tahoma, sans-serif;
        }
        .btn:active {
          border-color: #808080 #fff #fff #808080;
        }
        .btn-minimize::before { content: "_"; }
        .btn-maximize::before { content: "☐"; font-size: 10px; }
        .btn-close::before { content: "×"; }
        .content {
          flex: 1;
          background: #fff;
          overflow: hidden;
          display: flex;
          ${shouldScroll ? 'overflow-y: auto;' : ''}
        }
        ::slotted(*) {
          flex: 1;
        }
        .resize-handle {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 16px;
          height: 16px;
          cursor: se-resize;
          z-index: 10;
          background: linear-gradient(135deg, transparent 50%, #808080 50%);
        }
        :host([maximized]) .resize-handle {
          display: none;
        }
      </style>
      <div class="titlebar">
        <div class="titlebar-text">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5">
            ${this.getIconSvg(this.icon)}
          </svg>
          <span>${this.title}</span>
        </div>
        <div class="controls">
          <button class="btn btn-minimize"></button>
          <button class="btn btn-maximize"></button>
          <button class="btn btn-close"></button>
        </div>
      </div>
      <div class="content">
        <slot></slot>
      </div>
      <div class="resize-handle"></div>
    `;
  }

  setupEvents() {
    const titlebar = this.shadowRoot.querySelector('.titlebar');
    const closeBtn = this.shadowRoot.querySelector('.btn-close');
    const minimizeBtn = this.shadowRoot.querySelector('.btn-minimize');
    const maximizeBtn = this.shadowRoot.querySelector('.btn-maximize');
    const resizeHandle = this.shadowRoot.querySelector('.resize-handle');

    titlebar.addEventListener('mousedown', (e) => {
      if (this.hasAttribute('maximized')) return;
      window.dispatchEvent(new CustomEvent('window-drag-start', {
        detail: { windowId: this.windowId, event: e }
      }));
    });

    closeBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('close-window', {
        detail: this.windowId
      }));
    });

    minimizeBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('minimize-window', {
        detail: this.windowId
      }));
    });

    maximizeBtn.addEventListener('click', () => {
      this.toggleAttribute('maximized');
      window.dispatchEvent(new CustomEvent('maximize-window', {
        detail: this.windowId
      }));
    });

    resizeHandle.addEventListener('mousedown', (e) => {
      if (this.hasAttribute('maximized')) return;
      window.dispatchEvent(new CustomEvent('window-resize-start', {
        detail: { windowId: this.windowId, event: e }
      }));
    });
  }
}

customElements.define('desktop-icon', DesktopIcon);
customElements.define('os-window', OsWindow);
