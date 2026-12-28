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
import { Cart } from './pages/cart/cart';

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
    title: 'أهلًا بك', data: { description: 'سجل بياناتك وتابع أسعار الدواجن والأعلاف والأدوية من الزينهم للدواجن.' },
    component: Welcome
  },

  // PROTECTED ROUTES
  {
    path: 'home',
    title: 'الرئيسية', data: { description: 'الزينهم للدواجن: أسعار الفراخ والكتاكيت، أعلاف وأدوية وخامات.' },
    component: Home,
    canActivate: [registrationGuard]
  },
  {
    path: 'chicks',
    title: 'أسعار الكتاكيت اليوم', data: { description: 'أنواع الكتاكيت المتاحة وأسعارها اليوم من الزينهم للدواجن.' },
    component: Chicks,
    canActivate: [registrationGuard]
  },
  {
    path: 'chicken',
    title: 'أسعار الفراخ اليوم', data: { description: 'سعر البيع والسعر الفعلي للفراخ اليوم من الزينهم للدواجن.' },
    component: Chicken,
    canActivate: [registrationGuard]
  },

  // MEDICINE ROUTES
  {
    path: 'medicines',
    title: 'أدوية بيطرية للدواجن', data: { description: 'أقسام الأدوية البيطرية واللقاحات للدواجن.' },
    component: Medicines,
    canActivate: [registrationGuard]
  },
  {
    path: 'medicines/products/:medicineCategoryId',
    title: 'منتجات الأدوية', data: { description: 'أدوية الدواجن مقسمة حسب الاستخدام العلاجي.' },
    component: MedicineProduct,
    canActivate: [registrationGuard]
  },

  // FEED ROUTES
  {
    path: 'feed',
    title: 'أعلاف الدواجن', data: { description: 'شركات الأعلاف المتاحة وأنواعها.' },
    component: Feed,
    canActivate: [registrationGuard]
  },
  {
    path: 'feed/company/:companyId',
    title: 'أقسام الأعلاف', data: { description: 'أقسام أعلاف الشركة: بادي ونامي وناهي.' },
    component: FeedType,
    canActivate: [registrationGuard]
  },
  {
    path: 'feed/products/:feedTypeId',
    title: 'منتجات الأعلاف', data: { description: 'منتجات أعلاف الدواجن المتاحة.' },
    component: FeedProducts,
    canActivate: [registrationGuard]
  },

  // RAW MATERIALS
  {
    path: 'raw-materials',
    title: 'خامات الأعلاف', data: { description: 'خامات تصنيع أعلاف الدواجن المتاحة.' },
    component: RawMaterials,
    canActivate: [registrationGuard]
  },

  { path: 'cart', title: 'سلة الطلبات', data: { description: 'راجع منتجاتك وأرسل الطلب على واتساب.' },  component: Cart, canActivate: [registrationGuard] },

  // CYCLE CALCULATOR
  {
    path: 'cycle-calculator',
    title: 'حاسبة دورة التسمين', data: { description: 'احسب تكلفة وربح دورة الفراخ لكل عنبر ونزّل تقرير PDF.' },
    component: CycleCalculator,
    canDeactivate: [(page: CycleCalculator) => page.confirmDiscard()],
    canActivate: [registrationGuard]
  },

  // OTHER PAGES
  {
    path: 'about',
    title: 'من نحن', data: { description: 'تعرف على الزينهم للدواجن.' },
    component: About,
    canActivate: [registrationGuard]
  },
  {
    path: 'compare-prices',
    title: 'مقارنة الأسعار', data: { description: 'قارن أسعار الفراخ والكتاكيت.' },
    component: ComparePrices,
    canActivate: [registrationGuard]
  },
  {
    path: 'contact',
    title: 'تواصل معنا', data: { description: 'أرقام الزينهم للدواجن وقنوات واتساب وتليجرام.' },
    component: Contact,
    canActivate: [registrationGuard]
  },

  // NOT FOUND
  {
    path: '**',
    title: 'الصفحة غير موجودة',
    component: NotFound,
    canActivate: [registrationGuard]
  }
];