import type { CycleCalculator } from './pages/cycle-calculator/cycle-calculator';
import { Routes } from '@angular/router';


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
    title: 'أسعار الفراخ والكتاكيت والأعلاف وأدوية الدواجن', data: { description: 'شركة الزينهم للدواجن: أسعار الفراخ والكتاكيت اليوم، أعلاف دواجن بسعر الطن، أدوية بيطرية ولقاحات وخامات أعلاف، وحساب دورة التسمين.' },
    loadComponent: () => import('./pages/welcome/welcome').then(m => m.Welcome)
  },

  // PROTECTED ROUTES
  {
    path: 'home',
    title: 'الرئيسية', data: { description: 'شركة الزينهم للتجارة والتوزيع والإنتاج الداجني: أسعار الفراخ والكتاكيت، أعلاف وأدوية وخامات.' },
    loadComponent: () => import('./pages/home/home').then(m => m.Home),
    canActivate: [registrationGuard]
  },
  {
    path: 'chicks',
    title: 'أسعار الكتاكيت اليوم', data: { description: 'أنواع الكتاكيت المتاحة وأسعارها اليوم من شركة الزينهم للتجارة والتوزيع والإنتاج الداجني.' },
    loadComponent: () => import('./pages/chicks/chicks').then(m => m.Chicks),
    canActivate: [registrationGuard]
  },
  {
    path: 'chicken',
    title: 'أسعار الفراخ اليوم', data: { description: 'سعر البيع والسعر الفعلي للفراخ اليوم من شركة الزينهم للتجارة والتوزيع والإنتاج الداجني.' },
    loadComponent: () => import('./pages/chicken/chicken').then(m => m.Chicken),
    canActivate: [registrationGuard]
  },

  // MEDICINE ROUTES
  {
    path: 'medicines',
    title: 'أدوية ولقاحات الدواجن', data: { description: 'أدوية دواجن ولقاحات وتحصينات بيطرية للفراخ: مضادات حيوية ومضاد كوكسيديا ولاسوتا وجمبورو من شركة الزينهم.' },
    loadComponent: () => import('./pages/medicines/medicines').then(m => m.Medicines),
    canActivate: [registrationGuard]
  },
  {
    path: 'medicines/products/:medicineCategoryId',
    title: 'منتجات الأدوية', data: { description: 'أدوية الدواجن مقسمة حسب الاستخدام العلاجي.' },
    loadComponent: () => import('./pages/medicine-product/medicine-product').then(m => m.MedicineProduct),
    canActivate: [registrationGuard]
  },

  // FEED ROUTES
  {
    path: 'feed',
    title: 'أسعار أعلاف الدواجن', data: { description: 'أسعار أعلاف الدواجن اليوم: علف بادي ونامي وناهي من أكبر شركات الأعلاف، وعروض وخصومات من شركة الزينهم.' },
    loadComponent: () => import('./pages/feed/feed').then(m => m.Feed),
    canActivate: [registrationGuard]
  },
  {
    path: 'feed/company/:companyId',
    title: 'أقسام الأعلاف', data: { description: 'أقسام أعلاف الشركة: بادي ونامي وناهي.' },
    loadComponent: () => import('./pages/feed-type/feed-type').then(m => m.FeedType),
    canActivate: [registrationGuard]
  },
  {
    path: 'feed/products/:feedTypeId',
    title: 'منتجات الأعلاف', data: { description: 'منتجات أعلاف الدواجن المتاحة.' },
    loadComponent: () => import('./pages/feed-products/feed-products').then(m => m.FeedProducts),
    canActivate: [registrationGuard]
  },

  // RAW MATERIALS
  {
    path: 'raw-materials',
    title: 'خامات الأعلاف', data: { description: 'أسعار خامات أعلاف الدواجن بالطن: كسب صويا وذرة وإضافات من شركة الزينهم.' },
    loadComponent: () => import('./pages/raw-materials/raw-materials').then(m => m.RawMaterials),
    canActivate: [registrationGuard]
  },

  { path: 'cart', title: 'سلة الطلبات', data: { description: 'راجع منتجاتك وأرسل الطلب على واتساب.' },  loadComponent: () => import('./pages/cart/cart').then(m => m.Cart), canActivate: [registrationGuard] },

  // CYCLE CALCULATOR
  {
    path: 'cycle-calculator',
    title: 'حاسبة دورة التسمين', data: { description: 'احسب تكلفة وربح دورة الفراخ لكل عنبر ونزّل تقرير PDF.' },
    loadComponent: () => import('./pages/cycle-calculator/cycle-calculator').then(m => m.CycleCalculator),
    canDeactivate: [(page: CycleCalculator) => page.confirmDiscard()],
    canActivate: [registrationGuard]
  },

  // OTHER PAGES
  {
    path: 'about',
    title: 'من نحن', data: { description: 'تعرف على شركة الزينهم للتجارة والتوزيع والإنتاج الداجني.' },
    loadComponent: () => import('./pages/about/about').then(m => m.About),
    canActivate: [registrationGuard]
  },
  { path: 'compare-prices', redirectTo: 'home' },
  {
    path: 'contact',
    title: 'تواصل معنا', data: { description: 'أرقام شركة الزينهم للتجارة والتوزيع والإنتاج الداجني وقنوات واتساب وتليجرام.' },
    loadComponent: () => import('./pages/contact/contact').then(m => m.Contact),
    canActivate: [registrationGuard]
  },

  // NOT FOUND
  {
    path: '**',
    title: 'الصفحة غير موجودة',
    loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFound),
    canActivate: [registrationGuard]
  }
];