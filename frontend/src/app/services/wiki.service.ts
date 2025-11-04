import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, catchError, finalize, map, of, tap, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { WikiContent, WikiSection } from '../models/wiki';

@Injectable({ providedIn: 'root' })
export class WikiService {
  private readonly sectionsSubject = new BehaviorSubject<WikiSection[]>([]);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  private readonly loadedSubject = new BehaviorSubject<boolean>(false);

  readonly sections$ = this.sectionsSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();
  readonly loaded$ = this.loadedSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  loadSections(force = false): void {
    const hasData = this.sectionsSubject.value.length > 0;

    if (hasData && !force) {
      this.loadedSubject.next(true);
      return;
    }

    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    if (force) {
      this.loadedSubject.next(false);
    }

    this.http
      .get<WikiSection[]>(`${environment.apiUrl}/sections`)
      .pipe(
        tap(() => this.loadedSubject.next(true)),
        catchError((error) => {
          this.errorSubject.next('No se pudieron cargar los apartados.');
          console.error('Error al cargar apartados', error);
          this.loadedSubject.next(true);
          return of([...this.sectionsSubject.value]);
        }),
        finalize(() => this.loadingSubject.next(false))
      )
      .subscribe((sections) => this.sectionsSubject.next([...sections]));
  }

  refreshSections(): void {
    this.loadedSubject.next(false);
    this.loadSections(true);
  }

  getContent(sectionId: string, entryId: string): Observable<WikiContent> {
    return this.http
      .get<WikiContent>(`${environment.apiUrl}/sections/${sectionId}/entries/${entryId}`)
      .pipe(
        map((content) => ({
          ...content,
          breadcrumbs: content.breadcrumbs ?? []
        })),
        catchError((error) => {
          console.error('Error al cargar contenido', error);
          return throwError(() => error);
        })
      );
  }
}
