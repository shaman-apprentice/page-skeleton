const defaultHeaderHight = 48;
const defaultSidebarWidth = 320;
const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      position: relative;
      display: block;
      height: 100vh;
      width: 100vw;
    }

    [part=header] {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: var(--page-skeleton_header-height, ${defaultHeaderHight}px);
    }

    [part=sidebar] {
      position: fixed;
      top: var(--page-skeleton_header-height, ${defaultHeaderHight}px);
      bottom: 0;
      left: 0;
      width: var(--page-skeleton_sidebar-width, ${defaultSidebarWidth}px);
      transform: translateX(-100%);
    }

    [part=sidebar][open] {
      transform: translateX(0);
    }

    [part=sidebar_border] {
      position: absolute;
      top: var(--page-skeleton_header-height, ${defaultHeaderHight}px);
      bottom: 0;
      left: 0;
      width: var(--page-skeleton_sidebar_border-width, 1px);
      transform: translateX(-100%);
    }

    [part=sidebar_border]:not([disabled]) {
      cursor: ew-resize;
      z-index: 1;
    }

    [part=sidebar][open] + [part=sidebar_border] {
      left: var(--page-skeleton_sidebar-width, ${defaultSidebarWidth}px);
      transform: translateX(0);
    }

    [part=content] {
      position: fixed;
      top: var(--page-skeleton_header-height, ${defaultHeaderHight}px);
      bottom: 0;
      right: 0;
      width: 100vw;
    }

    [part=content]:has(~ [part=sidebar][open]) {
      width: calc(100vw - var(--page-skeleton_sidebar-width, ${defaultSidebarWidth}px) - var(--page-skeleton_sidebar_border-width, 1px));
    }

    :host([animated]:not([dragging])) [part=sidebar]  {
      transition: transform var(--page-skeleton_transition-duration, 0.3s) var(--page-skeleton_transition-timing-function, ease-in-out);
    }

    :host([animated]:not([dragging])) [part=sidebar_border] {
      transition: left var(--page-skeleton_transition-duration, 0.3s) var(--page-skeleton_transition-timing-function, ease-in-out), 
                  transform var(--page-skeleton_transition-duration, 0.3s) var(--page-skeleton_transition-timing-function, ease-in-out);
    }

    :host([animated]:not([dragging])) [part=content] {
      transition: width var(--page-skeleton_transition-duration, 0.3s) var(--page-skeleton_transition-timing-function, ease-in-out);
    }
  </style>
  
  <section part="header">
    <slot name="header"></slot>
  </section>

  <section part="content">
    <slot name="content"></slot>
  </section>

  <section part="sidebar">
    <slot name="sidebar"></slot>
  </section>
  
  <section part="sidebar_border">
    <slot name="sidebar-border"></slot>
  </section>
`;

export class PageSkeletonElement extends HTMLElement {
  #sidebarWidthInPx = defaultSidebarWidth;
  #sidebarMinWidthInPx = 240;
  #sidebarOpen = false;
  #disableDragging = false;
  #dragging = false;
  
  #shadowRoot = this.attachShadow({ mode: 'open' });
  /** @type {HTMLElement|null} */
  #sidebar = null;
  /** @type {HTMLElement|null} */
  #sidebarBorder = null;
  
  static get observedAttributes() {
    return ['sidebar-width-in-px', 'sidebar-min-width-in-px', 'sidebar-open', 'disable-dragging'];
  }

  connectedCallback() {
    this.#shadowRoot.appendChild(template.content.cloneNode(true));
    this.#sidebar = this.#shadowRoot.querySelector('[part=sidebar] ');
    this.#sidebarBorder = this.#shadowRoot.querySelector('[part=sidebar_border]');

    if (this.#sidebarBorder)
      this.#sidebarBorder.addEventListener('mousedown', this.#sidebarDragStarted);
  }

  disconnectedCallback() {
    if (this.#sidebarBorder)
      this.#sidebarBorder.removeEventListener('mousedown', this.#sidebarDragStarted);
    document.removeEventListener('mousemove', this.#sidebarDragged);
    document.removeEventListener('mouseup', this.#sidebarDragEnded);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;

    switch (name) {
      case 'sidebar-width-in-px':
        this.sidebarWidthInPx = newValue && parseInt(newValue) || defaultSidebarWidth;
        break;
      case 'sidebar-min-width-in-px':
        this.#sidebarMinWidthInPx = parseInt(newValue || '240') || 240;
        break;
      case 'sidebar-open':
        this.sidebarOpen = newValue !== null;
        break;
      case 'disable-dragging':
        this.disableDragging = newValue !== null;
        break;
    }
  }

  get sidebarWidthInPx() {
    return this.#sidebarWidthInPx;
  }

  set sidebarWidthInPx(value) {
    this.#sidebarWidthInPx = Math.max(this.#sidebarMinWidthInPx, value);
    this.style.setProperty('--page-skeleton_sidebar-width', `${this.#sidebarWidthInPx}px`);
    this.setAttribute('sidebar-width-in-px', this.#sidebarWidthInPx.toString());
  }

  get sidebarMinWidthInPx() {
    return this.#sidebarMinWidthInPx;
  }

  set sidebarMinWidthInPx(value) {
    this.setAttribute('sidebar-min-width-in-px', value.toString());
  }

  get sidebarOpen() {
    return this.#sidebarOpen;
  }

  set sidebarOpen(value) {
    if (value) {
      this.#sidebarOpen = true;
      this.setAttribute('sidebar-open', '');
      this.#sidebar && this.#sidebar.setAttribute('open', '');
    } else {
      this.#sidebarOpen = false;
      this.removeAttribute('sidebar-open');
      this.#sidebar && this.#sidebar.removeAttribute('open');
    }
  }

  get disableDragging() {
    return this.#disableDragging;
  }

  set disableDragging(value) {
    if (value) {
      this.#disableDragging = true;
      this.setAttribute('disable-dragging', '');
      this.#sidebarBorder && this.#sidebarBorder.setAttribute('disabled', '');
    } else {
      this.disableDragging = false;
      this.removeAttribute('disable-dragging');
      this.#sidebarBorder && this.#sidebarBorder.removeAttribute('disabled');
    }
  }

  /** @param {MouseEvent} event */
  #sidebarDragStarted = (event) => {
    if (this.#disableDragging)
      return;
    
    event.preventDefault();
    this.#dragging = true;
    
    this.setAttribute('dragging', '');
    
    document.addEventListener('mousemove', this.#sidebarDragged);
    document.addEventListener('mouseup', this.#sidebarDragEnded);
  }

  /** @param {MouseEvent} event */
  #sidebarDragged = (event) => {
    if (!this.#dragging)
      return;
    
    this.sidebarWidthInPx = event.clientX;
  }
  
  /** @param {MouseEvent} event */
  #sidebarDragEnded = (event) => {
    if (!this.#dragging)
      return;
    
    this.#dragging = false;
    this.sidebarWidthInPx = event.clientX;
    
    this.removeAttribute('dragging');
    
    document.removeEventListener('mousemove', this.#sidebarDragged);
    document.removeEventListener('mouseup', this.#sidebarDragEnded);
    
    this.dispatchEvent(new CustomEvent('sidebar-width-changed', { 
      detail: { width: this.#sidebarWidthInPx },
    }));
  }
}
