import { Component, signal } from '@angular/core'
import { RouterModule, RouterOutlet } from '@angular/router'
import { Header } from '@components/header/header'
import { NgxSonnerToaster } from 'ngx-sonner'

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule, Header, NgxSonnerToaster],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('StrasTaRoute-Web')
}
