import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface IndustryItem {
  name: string;
  icon: 'briefcase' | 'bag' | 'cap' | 'heart' | 'factory' | 'users';
}

@Component({
  selector: 'app-social-proof',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="solutions" class="mn-social-proof">
      <div class="mn-sp-container">
        <h2 class="mn-sp-heading">One Platform. Multiple Industries.</h2>

        <div class="mn-industries-grid">
          @for (item of industries; track item.name) {
            <div class="mn-industry-pill">
              <span class="mn-industry-icon" aria-hidden="true">
                <!-- Briefcase -->
                @if (item.icon === 'briefcase') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <rect x="2.5" y="6" width="15" height="10.5" rx="2" stroke="currentColor" stroke-width="1.6" />
                    <path
                      d="M7 6V4.5C7 3.67 7.67 3 8.5 3H11.5C12.33 3 13 3.67 13 4.5V6"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                    <path d="M2.5 10.5H17.5" stroke="currentColor" stroke-width="1.6" />
                  </svg>
                }

                <!-- Shopping Bag -->
                @if (item.icon === 'bag') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M4.5 7H15.5L16.5 16.5H3.5L4.5 7Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M7 7V5.5C7 3.84 8.34 2.5 10 2.5C11.66 2.5 13 3.84 13 5.5V7"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                  </svg>
                }

                <!-- Graduation Cap -->
                @if (item.icon === 'cap') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M10 3.5L17.5 7.2L10 11L2.5 7.2L10 3.5Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M5.5 9V13.5C5.5 14.9 7.5 16 10 16C12.5 16 14.5 14.9 14.5 13.5V9"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                    <path d="M17.5 7.5V12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                  </svg>
                }

                <!-- Healthcare / Heart -->
                @if (item.icon === 'heart') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M10 16.5C10 16.5 3.2 12.2 3.2 7.2C3.2 5.1 4.9 3.5 6.9 3.5C8.2 3.5 9.3 4.2 10 5.2C10.7 4.2 11.8 3.5 13.1 3.5C15.1 3.5 16.8 5.1 16.8 7.2C16.8 12.2 10 16.5 10 16.5Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path d="M10 7.2V11.2M8 9.2H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                }

                <!-- Manufacturing / Gear -->
                @if (item.icon === 'factory') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="2.8" stroke="currentColor" stroke-width="1.6" />
                    <path
                      d="M10 2.8V4.4M10 15.6V17.2M2.8 10H4.4M15.6 10H17.2M4.9 4.9L6 6M14 14L15.1 15.1M15.1 4.9L14 6M6 14L4.9 15.1"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                  </svg>
                }

                <!-- Professional Services / Users -->
                @if (item.icon === 'users') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <circle cx="7.5" cy="6.5" r="2.6" stroke="currentColor" stroke-width="1.6" />
                    <path
                      d="M2.8 15.8C2.8 13.2 4.9 11.5 7.5 11.5C10.1 11.5 12.2 13.2 12.2 15.8"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                    <circle cx="14" cy="7.2" r="2" stroke="currentColor" stroke-width="1.5" />
                    <path
                      d="M13.5 11.8C15.5 12.1 17.2 13.5 17.2 15.8"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                    />
                  </svg>
                }
              </span>

              <span class="mn-industry-name">{{ item.name }}</span>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class SocialProofComponent {
  readonly industries: IndustryItem[] = [
    { name: 'Corporate', icon: 'briefcase' },
    { name: 'Retail', icon: 'bag' },
    { name: 'Education', icon: 'cap' },
    { name: 'Healthcare', icon: 'heart' },
    { name: 'Manufacturing', icon: 'factory' },
    { name: 'Professional Services', icon: 'users' },
  ];
}
