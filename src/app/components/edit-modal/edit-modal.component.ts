import { Component, Input, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User, ValidationErrors } from '../../types/user.interface';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-modal.component.html',
  styleUrls: ['./edit-modal.component.scss'],
})
export class EditModalComponent {
  @Input() user!: User;
  @Input() draft!: User;
  @Input() errors!: ValidationErrors;

  private userService = inject(UserService);

  updateField(field: keyof User, value: string): void {
    this.userService.updateDraft(field, value);
  }

  save(): void { this.userService.saveEdit(); }
  cancel(): void { this.userService.cancelEdit(); }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.cancel();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void { this.cancel(); }
}