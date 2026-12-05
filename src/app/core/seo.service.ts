import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface RouteSeoData {
  title?: string;
  description?: string;
  noIndex?: boolean;
}

const DEFAULT_TITLE = 'ManageZio — All-in-One Management Platform for Every Organization';
const DEFAULT_DESCRIPTION =
  'ManageZio is an all-in-one management platform for hospitals, schools, colleges, coaching institutes, retail shops, factories, and companies.';
const SITE_ORIGIN = 'https://managezio.com';
const PRIVATE_PREFIXES = [
  '/super-admin',
  '/owner',
  '/admin',
  '/manager',
  '/staff',
  '/teacher',
  '/student',
  '/parent',
  '/employee',
  '/customer',
];

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly titleService: Title,
    private readonly metaService: Meta,
    @Inject(DOCUMENT) private readonly document: Document,
  ) {}

  init(): void {
    this.applyForUrl(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.applyForUrl(event.urlAfterRedirects));
  }

  private applyForUrl(url: string): void {
    let route = this.activatedRoute;
    while (route.firstChild) {
      route = route.firstChild;
    }

    const seo = (route.snapshot.data?.['seo'] as RouteSeoData | undefined) ?? {};
    const cleanPath = (url.split('?')[0] || '/').replace(/\/+$/, '') || '/';
    const isPrivate = seo.noIndex ?? PRIVATE_PREFIXES.some((p) => cleanPath.startsWith(p));

    const pageTitle = seo.title || DEFAULT_TITLE;
    const pageDesc = seo.description || DEFAULT_DESCRIPTION;
    const canonicalUrl = cleanPath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${cleanPath}`;

    this.titleService.setTitle(pageTitle);
    this.metaService.updateTag({ name: 'description', content: pageDesc });
    this.metaService.updateTag({
      name: 'robots',
      content: isPrivate
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    });

    this.metaService.updateTag({ property: 'og:site_name', content: 'ManageZio' });
    this.metaService.updateTag({ property: 'og:title', content: pageTitle });
    this.metaService.updateTag({ property: 'og:description', content: pageDesc });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });

    this.metaService.updateTag({ name: 'twitter:title', content: pageTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: pageDesc });

    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }
}
