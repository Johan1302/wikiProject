import { Component, OnInit, signal } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { MatToolbarModule } from '@angular/material/toolbar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { BreadcrumbService } from './services/breadcrumb.service';
import { Breadcrumb } from './models/wiki';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatToolbarModule, BreadcrumbComponent, SidebarComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  readonly breadcrumbs = signal<Breadcrumb[]>([]);

  constructor(
    private readonly breadcrumbService: BreadcrumbService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.breadcrumbService.crumbs$
      .pipe(takeUntilDestroyed(), map((crumbs) => crumbs ?? []))
      .subscribe((crumbs) => this.breadcrumbs.set(crumbs));

    this.router.events
      .pipe(takeUntilDestroyed(), filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        if (!this.breadcrumbs().length) {
          this.breadcrumbService.setBreadcrumbs([
            { label: 'Inicio', url: '/wiki' }
          ]);
        }
      });
  }
}
