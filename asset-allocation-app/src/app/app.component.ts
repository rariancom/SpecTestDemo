import { Component } from '@angular/core';
import { AssetAllocationContainerComponent } from './components/asset-allocation-chart/asset-allocation-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AssetAllocationContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'asset-allocation-app';
}
