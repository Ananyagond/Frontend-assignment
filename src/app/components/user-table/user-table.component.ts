import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { UserService } from '../../services/user.service';
import { TableState, User } from '../../types/user.interface';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { PaginationComponent } from '../pagination/pagination.component';
import { EditModalComponent } from '../edit-modal/edit-modal.component';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [CommonModule, SearchBarComponent, PaginationComponent, EditModalComponent],
  templateUrl: './user-table.component.html',
  styleUrls: ['./user-table.component.scss'],
})
export class UserTableComponent {
  private userService = inject(UserService);
  state$: Observable<TableState> = this.userService.state$;

  isAllPageSelected(state: TableState): boolean {
    return state.pageUsers.length > 0 && state.pageUsers.every((u) => state.selectedIds.has(u.id));
  }

  isSomePageSelected(state: TableState): boolean {
    return state.pageUsers.some((u) => state.selectedIds.has(u.id)) && !this.isAllPageSelected(state);
  }

  onSearch(query: string): void { this.userService.setSearch(query); }
  onPageChange(page: number): void { this.userService.setPage(page); }
  toggleSelectAll(pageUsers: User[]): void { this.userService.toggleSelectAll(pageUsers); }
  toggleSelectRow(id: string): void { this.userService.toggleSelectRow(id); }
  startEdit(user: User): void { this.userService.startEdit(user); }
  deleteUser(id: string): void { this.userService.deleteUser(id); }
  deleteSelected(): void { this.userService.deleteSelected(); }
  retryFetch(): void { this.userService.fetchUsers(); }
  getInitial(name: string): string { return name.charAt(0).toUpperCase(); }
  trackById(_index: number, user: User): string { return user.id; }
}