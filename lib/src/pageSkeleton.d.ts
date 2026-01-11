import { PageSkeletonElement } from './pageSkeleton.mjs';

export { PageSkeletonElement };

declare global {
  interface HTMLElementEventMap {
    'sidebar-width-changed': CustomEvent<{ width: number }>;
  }
}
