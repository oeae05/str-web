import { Component, inject } from '@angular/core'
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
export class Authentication {
  username = ''
  password = ''

  router = inject(Router)
  authService = inject(AuthService)

  onSubmit() {
    this.authService.login(this.username, this.password).subscribe(success => {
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
