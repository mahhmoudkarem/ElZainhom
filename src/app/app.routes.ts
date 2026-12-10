import { Routes } from '@angular/router';

import { Welcome } from './pages/welcome/welcome';
import { Home } from './pages/home/home';
import { Chicken } from './pages/chicken/chicken';
import { Chicks } from './pages/chicks/chicks';
import { Feed } from './pages/feed/feed';
import { FeedType } from './pages/feed-type/feed-type';
import { FeedProducts } from './pages/feed-products/feed-products';
import { Medicines } from './pages/medicines/medicines';
import { MedicineProduct } from './pages/medicine-product/medicine-product';
import { NotFound } from './pages/not-found/not-found';
import { About } from './pages/about/about';
import { Contact } from './pages/contact/contact';
import { ComparePrices } from './pages/compare-prices/compare-prices';
import { CycleCalculator } from './pages/cycle-calculator/cycle-calculator';
import { RawMaterials } from './pages/raw-materials/raw-materials';

import { registrationGuard } from './Core/Guards/registration/registration-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },

  // PUBLIC ROUTE
  {
    path: 'welcome',
    component: Welcome
  },

  // PROTECTED ROUTES
  {
    path: 'home',
    component: Home,
    canActivate: [registrationGuard]
  },
  {
    path: 'chicks',
    component: Chicks,
    canActivate: [registrationGuard]
  },
  {
    path: 'chicken',
    component: Chicken,
    canActivate: [registrationGuard]
  },

  // MEDICINE ROUTES
  {
    path: 'medicines',
    component: Medicines,
    canActivate: [registrationGuard]
  },
  {
    path: 'medicines/products/:medicineCategoryId',
    component: MedicineProduct,
    canActivate: [registrationGuard]
  },

  // FEED ROUTES
  {
    path: 'feed',
    component: Feed,
    canActivate: [registrationGuard]
  },
  {
    path: 'feed/company/:companyId',
    component: FeedType,
    canActivate: [registrationGuard]
  },
  {
    path: 'feed/products/:feedTypeId',
    component: FeedProducts,
    canActivate: [registrationGuard]
  },

  // RAW MATERIALS
  {
    path: 'raw-materials',
    component: RawMaterials,
    canActivate: [registrationGuard]
  },

  // CYCLE CALCULATOR
  {
    path: 'cycle-calculator',
    component: CycleCalculator,
    canActivate: [registrationGuard]
  },

  // OTHER PAGES
  {
    path: 'about',
    component: About,
    canActivate: [registrationGuard]
  },
  {
    path: 'compare-prices',
    component: ComparePrices,
    canActivate: [registrationGuard]
  },
  {
    path: 'contact',
    component: Contact,
    canActivate: [registrationGuard]
  },

  // NOT FOUND
  {
    path: '**',
    component: NotFound,
    canActivate: [registrationGuard]
  }
];