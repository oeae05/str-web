import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {AuthService} from '../../services/Authentication/auth-service';

@Component({
  selector: 'app-authentication',
  imports: [
    FormsModule
  ],
  templateUrl: './authentication.html',
  styleUrl: './authentication.scss',
})
export class Authentication {
  username: any;
  password: any;

  router = inject(Router);
  authService = inject(AuthService);

  onSubmit(): void {
    this.router.navigate(['/home']);
  }
}
