import { DialogModule } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { WorkOrdersModule } from './work-orders/work-orders.module';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, DialogModule, WorkOrdersModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'erf';
}
