export declare class PageSkeletonElement extends HTMLElement {
  sidebarWidthInPx: number;
  sidebarMinWidthInPx: number;
  sidebarOpen: boolean;
  disableDragging: boolean;
}

declare global {
  interface HTMLElementEventMap {
    'sidebar-width-changed': CustomEvent<{ width: number }>;
  }
}
