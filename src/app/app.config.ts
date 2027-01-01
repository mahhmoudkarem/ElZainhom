import { TitleStrategy } from '@angular/router';
import { SeoTitleStrategy } from './Core/seo-title-strategy';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withNavigationErrorHandler } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: TitleStrategy, useExisting: SeoTitleStrategy },
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withNavigationErrorHandler(e => {
      if (/dynamically imported module|module script/i.test(String(e.error))) location.assign(e.url);
    }), withInMemoryScrolling({
      scrollPositionRestoration: 'top',
      anchorScrolling: 'enabled'
    })),
    provideClientHydration(),
    provideHttpClient()
  ]
};
