import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Ids come from the database, so these cannot be prerendered at build time.
  { path: 'medicines/products/:medicineCategoryId', renderMode: RenderMode.Client },
  { path: 'feed/company/:companyId', renderMode: RenderMode.Client },
  { path: 'feed/products/:feedTypeId', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender }
];
