import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TaskbarComponent } from './layout/taskbar.component';
import { TopActionsComponent } from './layout/top-actions.component';

@Component({
  imports: [RouterOutlet, TaskbarComponent, TopActionsComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
