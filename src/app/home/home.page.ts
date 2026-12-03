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
import { SocialProofComponent } from '../sections/social-proof/social-proof.component';
import { TestimonialsComponent } from '../sections/testimonials/testimonials.component';
import { WhyChooseComponent } from '../sections/why-choose/why-choose.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    SocialProofComponent,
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
    <app-social-proof />
    <app-about-preview />
    <app-industries />
    <app-features />
    <app-how-it-works />
    <app-dashboard-preview />
    <app-why-choose />
    <app-pricing />
    <app-testimonials />
    <app-faq />
    <app-cta />
  `,
})
export class HomePage {}
