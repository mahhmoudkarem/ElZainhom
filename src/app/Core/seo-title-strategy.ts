import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE = 'شركة الزينهم للتجارة والتوزيع والإنتاج الداجني';

// Sets <title> and the description from each route; runs during prerender too.
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(state: RouterStateSnapshot): void {
    const page = this.buildTitle(state);
    const title = page ? `${page} | ${SITE}` : SITE;
    let route = state.root;
    while (route.firstChild) route = route.firstChild;

    this.title.setTitle(title);
    this.meta.updateTag({ property: 'og:title', content: title });
    const description = route.data['description'];
    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }
  }
}
