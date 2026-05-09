import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnChanges {
  @Input() currentPage = 1;
  @Input() totalPages  = 1;
  @Output() pageChange = new EventEmitter<number>();

  pages: (number | string)[] = [];

  ngOnChanges(): void {
    this.pages = this.buildPages();
  }

  goTo(page: number | string): void {
    if (typeof page === 'number' && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }

  prev(): void {
    if (this.currentPage > 1) this.pageChange.emit(this.currentPage - 1);
  }

  next(): void {
    if (this.currentPage < this.totalPages) this.pageChange.emit(this.currentPage + 1);
  }

  first(): void {
    if (this.currentPage !== 1) this.pageChange.emit(1);
  }

  last(): void {
    if (this.currentPage !== this.totalPages) this.pageChange.emit(this.totalPages);
  }

  isNumber(p: number | string): p is number {
    return typeof p === 'number';
  }

  private buildPages(): (number | string)[] {
    const { currentPage: c, totalPages: t } = this;
    if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1);
    if (c <= 4)             return [1, 2, 3, 4, 5, '...', t];
    if (c >= t - 3)         return [1, '...', t - 4, t - 3, t - 2, t - 1, t];
    return [1, '...', c - 1, c, c + 1, '...', t];
  }
}
