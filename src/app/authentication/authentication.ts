import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@services/Authentication/auth-service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-authentication',
  imports: [FormsModule],
  templateUrl: './authentication.html',
  styleUrl: './authentication.scss',
})
export class Authentication implements OnInit {
  username = '';
  password = '';

  router = inject(Router);
  authService = inject(AuthService);
  adminExist = '';
  confirmPassword = '';

  async ngOnInit() {
    const admin = await this.authService.isAdminExist();
    this.adminExist = admin.toString();
  }

  onSubmit() {
    // Vérifier la longueur du mot de passe en premier
    if (!this.password || this.password.length <= 8) {
      toast.error('Veuillez entrer un mot de passe de plus de 8 caractères');
      return;
    }

    if (this.adminExist === 'false') {
      // Inscription - vérifier d'abord si confirmPassword est rempli
      if (!this.confirmPassword || this.confirmPassword.length === 0) {
        toast.error('Veuillez confirmer votre mot de passe');
        return;
      }
      // Ensuite vérifier si les mots de passe correspondent
      if (this.password !== this.confirmPassword) {
        toast.error('Les mots de passe ne correspondent pas');
        return;
      }

      this.authService.signup(this.username, this.password).subscribe((response) => {
        if (response.error) {
          toast.error(`Création du compte échouée, veuillez réessayer`);
          return;
        }
        if (response.data) {
          localStorage.setItem('access_token', response.data.access_token);
          toast.success('Création du compte réussie !');
          this.router.navigate(['/home/demonstration']);
        }
      });
    } else if (this.adminExist === 'true') {
      this.authService.signin(this.username, this.password).subscribe((response) => {
        if (response.error) {
          toast.error(`Connexion échouée, veuillez réessayer`);
          return;
        }
        if (response.data) {
          localStorage.setItem('access_token', response.data.access_token);
          toast.success('Connexion réussie !');
          this.router.navigate(['/home/demonstration']);
        }
      });
    }
  }
}
