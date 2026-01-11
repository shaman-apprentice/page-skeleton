import { Component, effect, signal } from '@angular/core';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected sidebarWidth = signal(200);
  protected isSidebarOpen = signal(true);

  constructor() {
    effect(() => {
      console.log(this.sidebarWidth());
    });
  }

  protected onSidebarWidthChanged(event: CustomEvent<{ width: number }>) {
    this.sidebarWidth.set(event.detail.width);
  }
}
