import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChristmasService } from './christmas.service';
import { ChristmasBackgroundComponent } from './layout/christmas-background.component';
import { TaskbarComponent } from './layout/taskbar.component';
import { TopActionsComponent } from './layout/top-actions.component';

@Component({
  imports: [RouterOutlet, ChristmasBackgroundComponent, TaskbarComponent, TopActionsComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly christmas = inject(ChristmasService);
}
