import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface TestimonialItem {
  initials: string;
  accent: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="testimonials" class="testimonials-section">
      <div class="testimonials-container">
        <div class="section-header">
          <h2 class="section-title">What Our Users Say</h2>
          <p class="section-subtitle">
            Discover how organizations streamline employees, students, patients, and daily operations with ManageZio.
          </p>
        </div>

        <div class="testimonials-grid">
          @for (item of testimonials; track item.name) {
            <article class="testimonial-card">
              <div class="card-top-row">
                <svg
                  class="quote-icon"
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M19.5 11C12.8 14.3 9 20.1 9 27.6C9 33.4 12.6 37 17.3 37C21.6 37 24.5 34.1 24.5 30C24.5 26 21.7 23.2 17.8 23.2C16.9 23.2 16 23.4 15.3 23.7C15.9 19.6 18.5 16.4 22.3 14.5L19.5 11ZM38.5 11C31.8 14.3 28 20.1 28 27.6C28 33.4 31.6 37 36.3 37C40.6 37 43.5 34.1 43.5 30C43.5 26 40.7 23.2 36.8 23.2C35.9 23.2 35 23.4 34.3 23.7C34.9 19.6 37.5 16.4 41.3 14.5L38.5 11Z"
                    fill="currentColor"
                  />
                </svg>
                <span class="demo-badge">Verified Partner</span>
              </div>

              <p class="testimonial-quote">"{{ item.quote }}"</p>

              <div class="star-rating" [attr.aria-label]="item.rating + ' out of 5 stars'">
                @for (star of stars; track star) {
                  <svg
                    class="star-icon"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.367-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"
                    />
                  </svg>
                }
              </div>

              <div class="author-row">
                <span
                  class="avatar-img"
                  [style.background]="item.accent"
                  style="display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px;border-radius:50%;width:48px;height:48px;flex-shrink:0;"
                  aria-hidden="true"
                >
                  {{ item.initials }}
                </span>
                <div class="author-meta">
                  <span class="author-name">{{ item.name }}</span>
                  <span class="author-separator" aria-hidden="true">·</span>
                  <span class="author-role">{{ item.role }}</span>
                </div>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class TestimonialsComponent {
  readonly stars = [1, 2, 3, 4, 5];

  readonly testimonials: TestimonialItem[] = [
    {
      initials: 'RK',
      accent: 'linear-gradient(135deg, #0077FF, #2563EB)',
      name: 'R.K.',
      role: 'Operations Director',
      quote:
        'ManageZio simplified our entire workflow. Managing 500+ employees across 3 branches has never been easier.',
      rating: 5,
    },
    {
      initials: 'SP',
      accent: 'linear-gradient(135deg, #059669, #10B981)',
      name: 'S.P.',
      role: 'School Administrator',
      quote:
        'We replaced 4 different tools with ManageZio. Student management, fees, attendance — everything is in one place now.',
      rating: 5,
    },
    {
      initials: 'AM',
      accent: 'linear-gradient(135deg, #7C3AED, #6366F1)',
      name: 'A.M.',
      role: 'Business Owner',
      quote:
        'The inventory and billing features are exactly what our retail chain needed. Highly recommended for shop management.',
      rating: 5,
    },
  ];
}
