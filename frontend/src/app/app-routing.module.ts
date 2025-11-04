import { Routes } from '@angular/router';
import { ContentViewerComponent } from './components/content-viewer/content-viewer.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'wiki',
    pathMatch: 'full'
  },
  {
    path: 'wiki',
    component: ContentViewerComponent
  },
  {
    path: 'wiki/:sectionId/:entryId',
    component: ContentViewerComponent
  },
  {
    path: '**',
    redirectTo: 'wiki'
  }
];
