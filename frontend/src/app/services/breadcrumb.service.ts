import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { Breadcrumb } from '../models/wiki';

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private readonly crumbsSubject = new BehaviorSubject<Breadcrumb[] | null>(null);
  readonly crumbs$ = this.crumbsSubject.asObservable();

  setBreadcrumbs(crumbs: Breadcrumb[]): void {
    this.crumbsSubject.next(crumbs);
  }
}
