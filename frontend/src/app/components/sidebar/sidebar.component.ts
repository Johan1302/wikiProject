import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { WikiService } from '../../services/wiki.service';
import { WikiSection } from '../../models/wiki';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    AsyncPipe,
    RouterLink,
    RouterLinkActive,
    MatExpansionModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  readonly sections$ = this.wikiService.sections$;
  readonly loading$ = this.wikiService.loading$;
  readonly error$ = this.wikiService.error$;
  readonly loaded$ = this.wikiService.loaded$;

  constructor(private readonly wikiService: WikiService) {}

  ngOnInit(): void {
    this.wikiService.loadSections();
  }

  refresh(): void {
    this.wikiService.refreshSections();
  }

  trackSection(index: number, section: WikiSection): string {
    return section.id ?? String(index);
  }

  trackEntry(index: number, entry: { id: string }): string {
    return entry.id ?? String(index);
  }
}
