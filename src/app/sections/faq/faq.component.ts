import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="faq" class="faq-section">
      <div class="faq-container">
        <div class="section-header">
          <span class="section-badge">FAQ</span>
          <h2 class="section-title">Frequently Asked Questions</h2>
          <p class="section-subtitle">
            Everything you need to know about ManageNexa, organization setup, and platform capabilities.
          </p>
        </div>

        <div class="faq-list">
          @for (item of faqs; track item.question; let i = $index) {
            <div class="faq-item" [class.active]="activeIndex === i">
              <button
                type="button"
                class="faq-trigger"
                [attr.aria-expanded]="activeIndex === i"
                [attr.aria-controls]="'faq-answer-' + i"
                [id]="'faq-question-' + i"
                (click)="toggleItem(i)"
              >
                <span class="faq-question">{{ item.question }}</span>
                <span class="faq-icon-wrap" [class.open]="activeIndex === i" aria-hidden="true">
                  <svg class="faq-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      class="bar-horizontal"
                      d="M5 12H19"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                    <path
                      class="bar-vertical"
                      d="M12 5V19"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                  </svg>
                </span>
              </button>

              <div
                class="faq-answer-wrap"
                [id]="'faq-answer-' + i"
                role="region"
                [attr.aria-labelledby]="'faq-question-' + i"
                [class.open]="activeIndex === i"
              >
                <div class="faq-answer-inner">
                  <p class="faq-answer">{{ item.answer }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class FaqComponent {
  activeIndex: number | null = 0;

  readonly faqs: FaqItem[] = [
    {
      question: 'What is ManageNexa?',
      answer:
        'ManageNexa is an all-in-one management platform designed to help organizations manage their employees, students, operations, finances, attendance, and more from a single unified dashboard. It supports companies, schools, colleges, shops, hospitals, factories, coaching institutes, and other organizations.',
    },
    {
      question: 'Which organizations can use ManageNexa?',
      answer:
        'ManageNexa is built for a wide range of organizations including companies, retail shops, schools, colleges, coaching institutes, factories, hospitals, and other business types. The platform adapts to the specific needs of each industry.',
    },
    {
      question: 'Can I manage multiple branches?',
      answer:
        'Yes, ManageNexa supports multi-branch management. You can manage multiple locations, branches, or campuses from a single dashboard with centralized reporting and administration.',
    },
    {
      question: 'Can I create different user roles?',
      answer:
        'Absolutely. ManageNexa offers comprehensive role and permission management. You can create custom roles such as Admin, Manager, Teacher, Accountant, and more, with granular access controls for each.',
    },
    {
      question: 'Does ManageNexa support employee and student management?',
      answer:
        'Yes, ManageNexa provides dedicated modules for both employee and student management. You can track attendance, manage payroll, handle fees, monitor performance, and much more for both groups.',
    },
    {
      question: 'Can I customize features?',
      answer:
        'ManageNexa is designed to be flexible. Organizations can enable or disable specific modules based on their requirements, ensuring they only use the features they need.',
    },
    {
      question: 'Is ManageNexa suitable for small businesses?',
      answer:
        'Yes, ManageNexa offers plans starting from small organizations. The Starter plan is perfect for businesses with up to 50 users, and you can upgrade as your organization grows.',
    },
    {
      question: 'How can I get started?',
      answer:
        'Getting started is simple. Create your organization account, set up your workspace, invite your team members, and begin managing your operations. The platform guides you through each step.',
    },
  ];

  toggleItem(index: number): void {
    this.activeIndex = this.activeIndex === index ? null : index;
  }
}
