import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

import { PageSkeletonElement } from  '@shaman-apprentice/page-skeleton';

customElements.define('page-skeleton', PageSkeletonElement);

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
