
import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  NavigationEnd,
  Router,
  RouterOutlet
} from '@angular/router';

import {
  filter
} from 'rxjs/operators';
import { Navbar } from './Layout/navbar/navbar';
import { Footer } from './Layout/footer/footer';
import { PriceTicker } from './Layout/price-ticker/price-ticker';
import { QuantityDialog } from './Shared/quantity-dialog';
import { CartService } from './Core/Services/Cart/cart-service';
import { AudioAssistantService } from './Core/Services/Audio/audio-assistant-service';




@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    Navbar,
    Footer,
    PriceTicker,
    QuantityDialog
  ],
  templateUrl: './app.html'
})
export class App implements OnInit {
  protected readonly audioAssistant = inject(AudioAssistantService);

  protected readonly cart = inject(CartService);

  private readonly router = inject(Router);


  protected isWelcomePage = false;

  protected isCartPage = false;


  ngOnInit(): void {

    this.updateLayout(this.router.url);


    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        )
      )
      .subscribe((event) => {

        this.updateLayout(
          event.urlAfterRedirects
        );

      });

  }


  private updateLayout(url: string): void {

    this.isWelcomePage =
      url.split('?')[0] === '/welcome';

    this.isCartPage =
      url.split('?')[0] === '/cart';

  }

}