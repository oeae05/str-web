import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '@services/API/api';
import { AuthService } from '@app/services/Authentication/auth-service';
import { toast } from 'ngx-sonner';

interface UserDto {
  username?: string;
  email?: string;
}

@Component({
  selector: 'app-profile',
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  email = '';
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  loading = false;

  showDeleteModal = false;
  deletePassword = '';
  acceptDelete = false;

  private api = inject(ApiService);
  private auth = inject(AuthService);
  router = inject(Router);

  ngOnInit() {
    this.fetchProfile();
  }

  fetchProfile() {
    this.api.get<UserDto>('users/me').subscribe({
      next: (res) => {
        if (res?.success && res.data) {
          this.email = res.data.username || '';
        }
      },
      error: (err) => {
        console.error('Failed to load profile', err);
      },
    });
  }

  changePassword() {
    if (!this.oldPassword) {
      toast.error("Veuillez saisir l'ancien mot de passe");
      return;
    }
    if (!this.newPassword || this.newPassword.length <= 8) {
      toast.error('Le nouveau mot de passe doit contenir plus de 8 caractères');
      return;
    }
    if (!this.confirmPassword || this.confirmPassword.length <= 8) {
      toast.error('La confirmation du mot de passe doit contenir plus de 8 caractères');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    this.loading = true;
    this.api
      .patch<null>('users/me/password', {
        body: { oldPassword: this.oldPassword, newPassword: this.newPassword },
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res?.success === false) {
            console.error('Change password error', res.error);
            toast.error(res.error?.message || 'Erreur lors de la mise à jour du mot de passe');
            return;
          }
          toast.success('Mot de passe mis à jour');
          this.oldPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
        },
        error: (err) => {
          this.loading = false;
          console.error('Change password error', err);
          toast.error(err?.error?.message || 'Erreur lors de la mise à jour du mot de passe');
        },
      });
  }

  openDeleteModal() {
    this.showDeleteModal = true;
    this.deletePassword = '';
    this.acceptDelete = false;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.deletePassword = '';
    this.acceptDelete = false;
  }

  confirmDeleteAccount() {
    if (!this.deletePassword) {
      toast.error('Veuillez saisir votre mot de passe');
      return;
    }
    if (!this.acceptDelete) {
      toast.error('Vous devez accepter la suppression du compte');
      return;
    }
    this.loading = true;
    this.api.delete<null>('users/me', { body: { password: this.deletePassword } }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res?.success === false) {
          console.error('Delete account error', res.error);
          toast.error(res.error?.message || 'Erreur lors de la suppression');
          return;
        }
        toast.success('Compte supprimé');
        localStorage.removeItem('access_token');
        this.router.navigate(['/auth']);
        this.closeDeleteModal();
      },
      error: (err) => {
        this.loading = false;
        console.error('Delete account error', err);
        toast.error('Erreur lors de la suppression');
        this.closeDeleteModal();
      },
    });
  }
}
