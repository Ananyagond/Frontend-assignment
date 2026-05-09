import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  combineLatest,
  Observable,
  map,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs';
import { User, TableState, ValidationErrors } from '../types/user.interface';

const API_URL =
  'https://excelerate-profile-dev.s3.ap-south-1.amazonaws.com/1681980949109_users.json';

const PAGE_SIZE = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  private allUsers$    = new BehaviorSubject<User[]>([]);
  private searchQuery$ = new BehaviorSubject<string>('');
  private currentPage$ = new BehaviorSubject<number>(1);
  private selectedIds$ = new BehaviorSubject<Set<string>>(new Set());
  private editingId$   = new BehaviorSubject<string | null>(null);
  private editDraft$   = new BehaviorSubject<User | null>(null);
  private editErrors$  = new BehaviorSubject<ValidationErrors>({});
  private loading$     = new BehaviorSubject<boolean>(false);
  private error$       = new BehaviorSubject<string | null>(null);

  private filteredUsers$: Observable<User[]> = combineLatest([
    this.allUsers$,
    this.searchQuery$.pipe(debounceTime(200), distinctUntilChanged()),
  ]).pipe(
    map(([users, query]) => {
      if (!query.trim()) return users;
      const q = query.toLowerCase();
      return users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          u.id.includes(q)
      );
    })
  );

  public state$: Observable<TableState> = combineLatest([
    this.allUsers$,
    this.filteredUsers$,
    this.currentPage$,
    this.searchQuery$,
    this.selectedIds$,
    this.editingId$,
    this.editDraft$,
    this.editErrors$,
    this.loading$,
    this.error$,
  ]).pipe(
    map(([allUsers, filteredUsers, currentPage, searchQuery, selectedIds,
          editingId, editDraft, editErrors, loading, error]) => {
      const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
      const safePage   = Math.min(currentPage, totalPages);
      const start      = (safePage - 1) * PAGE_SIZE;
      const pageUsers  = filteredUsers.slice(start, start + PAGE_SIZE);
      return {
        allUsers, filteredUsers, pageUsers,
        currentPage: safePage, totalPages, pageSize: PAGE_SIZE,
        searchQuery, selectedIds, editingId, editDraft, editErrors, loading, error,
      } satisfies TableState;
    })
  );

  constructor() {
    // Reset page on search, but NOT selections
    this.searchQuery$.pipe(debounceTime(200), distinctUntilChanged()).subscribe(() => {
      this.currentPage$.next(1);
    });
  }

  fetchUsers(): void {
    this.loading$.next(true);
    this.error$.next(null);
    this.http.get<User[]>(API_URL).subscribe({
      next: (users) => { this.allUsers$.next(users); this.loading$.next(false); },
      error: (err: Error) => { this.error$.next(err.message ?? 'Failed to fetch users'); this.loading$.next(false); },
    });
  }

  setSearch(query: string): void { this.searchQuery$.next(query); }

  // No longer clears selections on page change
  setPage(page: number): void { this.currentPage$.next(page); }

  toggleSelectRow(id: string): void {
    const next = new Set(this.selectedIds$.getValue());
    next.has(id) ? next.delete(id) : next.add(id);
    this.selectedIds$.next(next);
  }

  toggleSelectAll(pageUsers: User[]): void {
    const current     = this.selectedIds$.getValue();
    const pageIds     = pageUsers.map((u) => u.id);
    const allSelected = pageIds.every((id) => current.has(id));
    const next        = new Set(current);
    allSelected
      ? pageIds.forEach((id) => next.delete(id))
      : pageIds.forEach((id) => next.add(id));
    this.selectedIds$.next(next);
  }

  startEdit(user: User): void {
    this.editErrors$.next({});
    this.editingId$.next(user.id);
    this.editDraft$.next({ ...user });
  }

  updateDraft(field: keyof User, value: string): void {
    const draft = this.editDraft$.getValue();
    if (!draft) return;
    this.editDraft$.next({ ...draft, [field]: value } as User);
    // Clear error for the field being typed in
    const errs = { ...this.editErrors$.getValue() };
    delete errs[field as keyof ValidationErrors];
    this.editErrors$.next(errs);
  }

  saveEdit(): boolean {
    const draft = this.editDraft$.getValue();
    const id    = this.editingId$.getValue();
    if (!draft || !id) return false;

    const errors: ValidationErrors = {};

    if (!draft.name.trim()) {
      errors.name = 'Name is required';
    } else if (draft.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!draft.email.trim()) {
      errors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(draft.email.trim())) {
      errors.email = 'Enter a valid email address';
    }

    if (Object.keys(errors).length > 0) {
      this.editErrors$.next(errors);
      return false;
    }

    this.allUsers$.next(
      this.allUsers$.getValue().map((u) =>
        u.id === id
          ? { ...u, ...draft, name: draft.name.trim(), email: draft.email.trim() }
          : u
      )
    );
    this.cancelEdit();
    return true;
  }

  cancelEdit(): void {
    this.editingId$.next(null);
    this.editDraft$.next(null);
    this.editErrors$.next({});
  }

  deleteUser(id: string): void {
    this.allUsers$.next(this.allUsers$.getValue().filter((u) => u.id !== id));
    const sel = new Set(this.selectedIds$.getValue());
    sel.delete(id);
    this.selectedIds$.next(sel);
  }

  deleteSelected(): void {
    const ids = this.selectedIds$.getValue();
    this.allUsers$.next(this.allUsers$.getValue().filter((u) => !ids.has(u.id)));
    this.selectedIds$.next(new Set());
  }
}