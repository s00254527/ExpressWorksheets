import { Component,inject,signal } from '@angular/core';
import { NonNullableFormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { LoginUserDto } from '../../../../core/models/user';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule,MatFormFieldModule,MatInputModule,MatButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthCustomService);
  private router = inject(Router);
  private snackBar = inject (MatSnackBar);

  readonly submitting = signal(false);
  readonly loginForm = this.fb.group({
    email: ['',[Validators.required, Validators.email]],
    password:['',[Validators.required,Validators.minLength(6)]]
  });

  onSubmit():void{
    if(this.loginForm.invalid) return;

    const {email,password} = this.loginForm.getRawValue();
    const userCredentials :LoginUserDto = {email,password}
    this.submitting.set(true);

    this.authService
    .login(userCredentials)
    .pipe(finalize(()=> this.submitting.set(false)))
    .subscribe({
      next:() => this.router.navigateByUrl('/'),
      error :() => this.openErrorSnackBar('incorrecct email or password')
    });
  }
  private openErrorSnackBar(message:string):void{
    this.snackBar.open(message,'Dismiss',{
      duration:1500,
      panelClass:['error-snackbar']
    });
  }
}
