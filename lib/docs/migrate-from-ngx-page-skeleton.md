# Migration Guide: From Angular Component to Web Component

This guide describes the changes from `@shaman-apprentice/ngx-page-skeleton` to `@shaman-apprentice/page-skeleton`. This package makes it usable in any framework (Angular, React, Vue, etc.) or vanilla JavaScript.

## 1. Import and Registration

**Before (@shaman-apprentice/ngx-page-skeleton):**
```typescript
import { Component } from '@angular/core';
import { PageSkeletonComponent } from '@shaman-apprentice/ngx-page-skeleton';

@Component({
  selector: 'app-root',
  imports: [PageSkeletonComponent],
  template: `<ngx-page-skeleton>...</ngx-page-skeleton>`
})
export class AppComponent {}
```

**Now (@shaman-apprentice/ngx-page-skeleton):**
```typescript
import { Component } from '@angular/core';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PageSkeletonElement } from '@shaman-apprentice/page-skeleton';

customElements.define('page-skeleton', PageSkeletonElement);

@Component({
  selector: 'app-root',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<page-skeleton>...</page-skeleton>`
})
export class AppComponent {}
```

## 2. Slots (Content Projection)

**Before (@shaman-apprentice/ngx-page-skeleton):**
```html
<ngx-page-skeleton>
  <div ngxpageskeleton_header>Header</div>
  <div ngxpageskeleton_sidebar>Sidebar</div>
  <div ngxpageskeleton_sidebar_border>Border</div>
  <div ngxpageskeleton_content>Content</div>
</ngx-page-skeleton>
```

**Now (@shaman-apprentice/page-skeleton):**
```html
<page-skeleton>
  <div slot="header">Header</div>
  <div slot="sidebar">Sidebar</div>
  <div slot="sidebar-border">Border</div>
  <div slot="content">Content</div>
</page-skeleton>
```

## 3. Properties/Attributes

**Before (@shaman-apprentice/ngx-page-skeleton):**
```html
<ngx-page-skeleton
  [disableDragging]="false"
  [isSidebarOpen]="sidebarOpen"
  [sidebarMinWidthInPx]="240"
  [(sidebarWidthInPx)]="sidebarWidth"
>
  ...
</ngx-page-skeleton>
```

**Now (@shaman-apprentice/page-skeleton):**
```html
<page-skeleton
  [attr.disable-dragging]="disableDragging ? '' : null"
  [attr.sidebar-open]="isSidebarOpen ? '' : null"
  [attr.sidebar-min-width-in-px]="240"
  [attr.sidebar-width-in-px]="sidebarWidth"
  (sidebar-width-changed)="onWidthChanged($event)"
  animated
>
  ...
</page-skeleton>
```

```ts
onWidthChanged(event: CustomEvent<{ width: number }>) {
  event.detail.width; // new width
}
``` 

**Note:** Boolean attributes should be set to empty string when true, or `null` when false.

## 4. Styling

**Before (@shaman-apprentice/ngx-page-skeleton):**

Direct CSS selectors on Angular component elements:

```css
ngx-page-skeleton .header {
  background-color: blue;
}
```

**Now (@shaman-apprentice/page-skeleton):**

Use `::part()` selectors to style shadow DOM elements:

```css
/* Option 2: CSS Parts */
page-skeleton::part(header) {
  background-color: blue;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
```
