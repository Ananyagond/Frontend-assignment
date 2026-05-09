import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserTableComponent } from './components/user-table/user-table.component';
import { ThemeToggleComponent } from './components/theme-toggle/theme-toggle.component';
import { UserService } from './services/user.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, UserTableComponent, ThemeToggleComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  private userService = inject(UserService);
  // Inject ThemeService so it initialises on app boot and applies theme
  private themeService = inject(ThemeService);

  ngOnInit(): void {
    this.userService.fetchUsers();
  }
}
