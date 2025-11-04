import { Component, OnInit, signal } from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

import { WikiService } from '../../services/wiki.service';
import { BreadcrumbService } from '../../services/breadcrumb.service';
import { WikiContent } from '../../models/wiki';

@Component({
  selector: 'app-content-viewer',
  standalone: true,
  imports: [NgIf, AsyncPipe, MatProgressSpinnerModule, MatDividerModule],
  templateUrl: './content-viewer.component.html',
  styleUrls: ['./content-viewer.component.scss']
})
export class ContentViewerComponent implements OnInit {
  readonly content = signal<WikiContent | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly wikiService: WikiService,
    private readonly breadcrumbService: BreadcrumbService
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((params) => {
          const sectionId = params.get('sectionId');
          const entryId = params.get('entryId');

          if (!sectionId || !entryId) {
            this.loading.set(false);
            const emptyContent: WikiContent = {
              id: 'welcome',
              title: 'Bienvenido a la Wiki de Arquitectura',
              body: 'Selecciona un apartado en la barra lateral para comenzar a explorar el contenido.',
              sectionId: 'welcome',
              breadcrumbs: ['Inicio']
            };
            this.content.set(emptyContent);
            this.breadcrumbService.setBreadcrumbs([
              { label: 'Inicio', url: '/wiki' }
            ]);
            return of(null);
          }

          return this.wikiService.getContent(sectionId, entryId).pipe(
            tap((content) => {
              this.content.set(content);
              const breadcrumbs = content.breadcrumbs && content.breadcrumbs.length
                ? content.breadcrumbs.map((label, index, arr) => ({
                    label,
                    url: index < arr.length - 1 ? undefined : `/wiki/${content.sectionId}/${content.id}`
                  }))
                : [
                    { label: 'Inicio', url: '/wiki' },
                    { label: content.title }
                  ];
              this.breadcrumbService.setBreadcrumbs(breadcrumbs);
            }),
            catchError(() => {
              this.error.set('No se pudo cargar el contenido seleccionado.');
              this.content.set(null);
              this.breadcrumbService.setBreadcrumbs([
                { label: 'Inicio', url: '/wiki' }
              ]);
              return of(null);
            }),
            finalize(() => this.loading.set(false))
          );
        })
      )
      .subscribe();
  }
}
