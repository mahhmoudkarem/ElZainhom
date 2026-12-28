import { DecimalPipe } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { ChicksService } from '../../Core/Services/Chicks/chicks-service';
import { ChickenService } from '../../Core/Services/Chicken/chicken';


// =========================================================
// TYPES
// =========================================================

type PriceTrend = 'Up' | 'Down' | 'Stable';

interface PriceHistory {
  id: number;
  chicksId?: number;
  chickenId?: number;
  price: number;
  date: string;
}

interface PriceSource {
  id: number;
  type: string;
  currentPrice: number;
  currentActualPrice?: number | null;
  prices?: PriceHistory[];
}

interface PriceTickerItem {
  id: string;
  name: string;
  category: 'Chicks' | 'Chicken';
  currentPrice: number;
  actualPrice: number | null;
  previousPrice: number | null;
  difference: number | null;
  trend: PriceTrend;
}


// =========================================================
// COMPONENT
// =========================================================

@Component({
  selector: 'app-price-ticker',
  standalone: true,
  imports: [
    DecimalPipe
  ],
  templateUrl: './price-ticker.html',
  styleUrl: './price-ticker.css'
})
export class PriceTicker implements OnInit {


  // =========================================================
  // SERVICES
  // =========================================================

  private readonly chicksService =
    inject(ChicksService);

  private readonly chickenService =
    inject(ChickenService);


  // =========================================================
  // DATA
  // =========================================================

  protected prices: PriceTickerItem[] = [];

  protected duplicatedPrices: PriceTickerItem[] = [];


  // =========================================================
  // LOADING & ERROR
  // =========================================================

  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);

  // Starts true so prerendered pages show "loading", not "no prices".
  protected isLoading = true;

  protected errorMessage = '';


  // =========================================================
  // LIFECYCLE
  // =========================================================

  ngOnInit(): void {
    // Never bake prices into the prerendered HTML.
    if (isPlatformBrowser(this.platformId)) this.loadPrices();
  }


  // =========================================================
  // LOAD PRICES
  // =========================================================

  private loadPrices(): void {

    this.isLoading = true;

    this.errorMessage = '';


    forkJoin({

      // -------------------------------------------------------
      // CHICKS
      // -------------------------------------------------------

      chicks: this.chicksService
        .getAllChicks()
        .pipe(

          catchError((error) => {

            console.error(
              'CHICKS API ERROR:',
              error
            );

            return of([]);

          })

        ),


      // -------------------------------------------------------
      // CHICKEN
      // -------------------------------------------------------

      chicken: this.chickenService
        .getAllChickens()
        .pipe(

          catchError((error) => {

            console.error(
              'CHICKEN API ERROR:',
              error
            );

            return of([]);

          })

        )

    })


    // =========================================================
    // SUBSCRIBE
    // =========================================================

    .subscribe({

      next: (response) => {

        // -----------------------------------------------------
        // API DATA
        // -----------------------------------------------------

        const chicks =
          response.chicks as unknown as PriceSource[];

        const chicken =
          response.chicken as unknown as PriceSource[];


        // -----------------------------------------------------
        // CHICKS
        // -----------------------------------------------------

        const chicksPrices =
          chicks.map((item) =>
            this.calculatePriceTrend(
              item,
              'Chicks'
            )
          );


        // -----------------------------------------------------
        // CHICKEN
        // -----------------------------------------------------

        const chickenPrices =
          chicken.map((item) =>
            this.calculatePriceTrend(
              item,
              'Chicken'
            )
          );


        // -----------------------------------------------------
        // MERGE
        // -----------------------------------------------------

        this.prices = [
          ...chicksPrices,
          ...chickenPrices
        ];


        // -----------------------------------------------------
        // DUPLICATE FOR TICKER ANIMATION
        // -----------------------------------------------------

        this.duplicatedPrices = [
          ...this.prices,
          ...this.prices
        ];


        // -----------------------------------------------------
        // LOADING
        // -----------------------------------------------------

        this.isLoading = false;

        this.cdr.markForCheck();

      },


      error: (error) => {

        console.error(
          'PRICE TICKER ERROR:',
          error
        );


        this.errorMessage =
          'حصل خطأ أثناء تحميل الأسعار';


        this.isLoading = false;


        this.cdr.markForCheck();

      }

    });

  }


  // =========================================================
  // CALCULATE PRICE TREND
  // =========================================================

  private calculatePriceTrend(
    product: PriceSource,
    category: 'Chicks' | 'Chicken'
  ): PriceTickerItem {


    // -------------------------------------------------------
    // GET PRICE HISTORY
    // -------------------------------------------------------

    const sortedPrices =
      [...(product.prices ?? [])]

        .filter((price) => {

          return (

            price.price !== null &&

            price.price !== undefined &&

            price.date

          );

        })


        // ---------------------------------------------------
        // SORT NEWEST → OLDEST
        // ---------------------------------------------------

        .sort((first, second) => {

          const firstDate =
            new Date(first.date).getTime();

          const secondDate =
            new Date(second.date).getTime();


          const dateDifference =
            secondDate - firstDate;


          // -------------------------------------------------
          // SAME DATE
          // USE ID
          // -------------------------------------------------

          if (dateDifference === 0) {

            return second.id - first.id;

          }


          return dateDifference;

        });




    // =======================================================
    // LATEST PRICE
    // =======================================================

    const latestPrice =
      sortedPrices.length > 0

        ? sortedPrices[0].price

        : product.currentPrice;


    // =======================================================
    // PREVIOUS PRICE
    // =======================================================

    const previousPrice =
      sortedPrices.length > 1

        ? sortedPrices[1].price

        : null;


    // =======================================================
    // DIFFERENCE
    // =======================================================

    const difference =
      previousPrice !== null

        ? latestPrice - previousPrice

        : null;


    // =======================================================
    // TREND
    // =======================================================

    const trend =
      this.getTrend(difference);



    // =======================================================
    // RETURN
    // =======================================================

    return {

      id:
        `${category}-${product.id}`,

      name:
        product.type,

      category,

      currentPrice:
        latestPrice,

      actualPrice:
        product.currentActualPrice || null,

      previousPrice,

      difference,

      trend

    };

  }


  // =========================================================
  // GET TREND
  // =========================================================

  private getTrend(
    difference: number | null
  ): PriceTrend {


    // -------------------------------------------------------
    // NO PREVIOUS PRICE
    // OR PRICE DID NOT CHANGE
    // -------------------------------------------------------

    if (

      difference === null ||

      difference === 0

    ) {

      return 'Stable';

    }


    // -------------------------------------------------------
    // PRICE INCREASE
    // -------------------------------------------------------

    if (difference > 0) {

      return 'Up';

    }


    // -------------------------------------------------------
    // PRICE DECREASE
    // -------------------------------------------------------

    return 'Down';

  }

}