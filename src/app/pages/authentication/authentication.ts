import { Component, inject, OnInit } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { AuthService } from '@services/Authentication/auth-service'
import { toast } from 'ngx-sonner'

@Component({
  selector: 'app-authentication',
  imports: [FormsModule],
  templateUrl: './authentication.html',
  styleUrl: './authentication.scss',
})
export class Authentication implements OnInit {
  username = ''
  password = ''

  router = inject(Router)
  authService = inject(AuthService)
  adminExist = '';

  async ngOnInit() {
    const admin = await this.authService.isAdminExist();
    this.adminExist = admin.toString();
    console.log("Admin exist:", this.adminExist);
  }

  onSubmit() {
    if (this.adminExist === 'false') {
      this.authService.signup(this.username, this.password).subscribe(success => {
        if (success.data) {
          localStorage.setItem('access_token', success.data.access_token)
          toast.success('Création du compte réussie !')
          this.router.navigate(['/home/demonstration'])
        } else {
          toast.error('Création du compte échouée. Veuillez réessayer.')
        }
      })
    }
    if (this.adminExist === 'true') {
      this.authService.signin(this.username, this.password).subscribe(success => {
        if (success.data) {
          localStorage.setItem('access_token', success.data.access_token)
          toast.success('Authentification réussie !')
          this.router.navigate(['/home/demonstration'])
        } else {
          toast.error('Authentification échouée. Veuillez vérifier vos identifiants.')
        }
      })
    }
  }
}
