import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { TopNavComponent } from './components/top-nav/top-nav.component';
import { BottomPlayerComponent } from './components/bottom-player/bottom-player.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent, TopNavComponent, BottomPlayerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend');
}
