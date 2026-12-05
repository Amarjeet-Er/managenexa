import { Component } from '@angular/core';

import { AboutPreviewComponent } from '../sections/about-preview/about-preview.component';
import { CtaComponent } from '../sections/cta/cta.component';
import { DashboardPreviewComponent } from '../sections/dashboard-preview/dashboard-preview.component';
import { FaqComponent } from '../sections/faq/faq.component';
import { FeaturesComponent } from '../sections/features/features.component';
import { HeroComponent } from '../sections/hero/hero.component';
import { HowItWorksComponent } from '../sections/how-it-works/how-it-works.component';
import { IndustriesComponent } from '../sections/industries/industries.component';
import { PricingComponent } from '../sections/pricing/pricing.component';
import { TestimonialsComponent } from '../sections/testimonials/testimonials.component';
import { WhyChooseComponent } from '../sections/why-choose/why-choose.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    IndustriesComponent,
    FeaturesComponent,
    HowItWorksComponent,
    DashboardPreviewComponent,
    WhyChooseComponent,
    AboutPreviewComponent,
    PricingComponent,
    TestimonialsComponent,
    FaqComponent,
    CtaComponent,
  ],
  template: `
    <app-hero />
    <app-about-preview />
    <app-industries />
    <app-features />
    <app-how-it-works />
    @defer (on viewport) {
      <app-dashboard-preview />
    } @placeholder {
      <div style="min-height: 240px;"></div>
    }
    @defer (on viewport) {
      <app-why-choose />
    } @placeholder {
      <div style="min-height: 200px;"></div>
    }
    @defer (on viewport) {
      <app-pricing />
    } @placeholder {
      <div style="min-height: 240px;"></div>
    }
    @defer (on viewport) {
      <app-testimonials />
    } @placeholder {
      <div style="min-height: 200px;"></div>
    }
    @defer (on viewport) {
      <app-faq />
    } @placeholder {
      <div style="min-height: 200px;"></div>
    }
    @defer (on viewport) {
      <app-cta />
    } @placeholder {
      <div style="min-height: 160px;"></div>
    }
  `,
})
export class HomePage {}
