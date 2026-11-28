import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../auth/services/auth.service';
import { ToastService } from '../shared/services/toast.service';

const API_BASE_URL = 'http://localhost:3000/api/v1';

export type EducationWorkspaceMode = 'admin' | 'teacher' | 'student' | 'parent' | 'accountant';

interface RosterMember {
  userId: string;
  fullName: string;
  email: string;
}

interface EducationOverview {
  institutionType?: string | null;
  unitsCount: number;
  enrollmentsCount: number;
  examsCount: number;
  attendanceCount: number;
  paidFeesTotal: number;
  pendingFeesTotal: number;
}

interface AcademicUnit {
  id: string;
  name: string;
  code?: string | null;
  unitType: string;
  teacher?: { id: string; fullName: string; email: string } | null;
  _count?: { enrollments: number; exams: number };
}

interface Enrollment {
  id: string;
  academicUnitId: string;
  studentId: string;
  rollNumber?: string | null;
  academicUnit: { id: string; name: string; unitType: string };
  student: { id: string; fullName: string; email: string };
}

interface AttendanceRec {
  id: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  academicUnit: { id: string; name: string };
  student: { id: string; fullName: string; email: string };
}

interface ExamItem {
  id: string;
  academicUnitId: string;
  title: string;
  examType: 'EXAM' | 'TEST' | 'QUIZ';
  subject: string;
  maxMarks: number;
  examDate: string;
  academicUnit: { id: string; name: string; unitType: string };
  _count?: { results: number; questions?: number };
}

interface ExamQuestionItem {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption?: 'A' | 'B' | 'C' | 'D';
  marks: number;
}

interface ExamResultItem {
  id: string;
  studentId: string;
  marksObtained: number;
  grade?: string | null;
  remarks?: string | null;
  student: { id: string; fullName: string; email: string };
  exam?: {
    id: string;
    title: string;
    maxMarks: number;
    examType: string;
    subject: string;
    examDate?: string;
    academicUnit?: { id: string; name: string };
  };
}

interface FeeItem {
  id: string;
  studentId: string;
  title: string;
  amount: number;
  dueDate: string;
  status: 'PENDING' | 'PAID';
  student: { id: string; fullName: string; email: string };
}

@Component({
  selector: 'app-education-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (authService.currentUser(); as user) {
      <div class="mn-sa-workspace">
        <!-- Role-Tailored KPIs -->
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue">
            <span>{{ isStudentOrParent ? 'My ' + unitPluralLabel : unitPluralLabel }}</span>
            <strong>{{ isStudentOrParent ? enrollments().length : overview().unitsCount }}</strong>
            <small class="is-blue">{{ institutionLabel }}</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>{{ isStudentOrParent ? 'My Attendance' : 'Enrolled Students' }}</span>
            <strong>{{ isStudentOrParent ? attendanceRate + '%' : overview().enrollmentsCount }}</strong>
            <small class="is-green">
              {{ isStudentOrParent ? attendanceList().length + ' days logged' : 'Active student rosters' }}
            </small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>{{ isStudentOrParent ? 'My Results' : 'Exams & Tests' }}</span>
            <strong>{{ isStudentOrParent ? myResults().length : overview().examsCount }}</strong>
            <small class="is-blue">
              {{ isStudentOrParent ? 'Graded assessments' : 'Scheduled & graded' }}
            </small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>{{ isStudentOrParent ? 'Pending Fees' : 'Fees Collected' }}</span>
            <strong>
              {{ (isStudentOrParent ? myPendingFeesTotal : overview().paidFeesTotal) | number: '1.0-0' }}
            </strong>
            <small class="is-orange">
              {{ isStudentOrParent ? fees().length + ' invoices' : 'Pending: ' + (overview().pendingFeesTotal | number: '1.0-0') }}
            </small>
          </div>
        </div>

        <!-- Role-Filtered Tabs -->
        <div class="mn-sa-tabs" role="tablist">
          @if (mode !== 'accountant') {
            <button type="button" class="mn-sa-tab" [class.is-active]="activeTab() === 'units'" (click)="activeTab.set('units')">
              {{ isStudentOrParent ? 'My ' + unitPluralLabel : unitPluralLabel + ' & Students' }}
            </button>
            <button type="button" class="mn-sa-tab" [class.is-active]="activeTab() === 'attendance'" (click)="activeTab.set('attendance')">
              {{ isStudentOrParent ? 'My Attendance' : 'Attendance' }}
            </button>
            <button type="button" class="mn-sa-tab" [class.is-active]="activeTab() === 'exams'" (click)="activeTab.set('exams')">
              {{ isStudentOrParent ? 'Exams & My Results' : 'Exams & Tests' }}
            </button>
          }
          @if (mode !== 'teacher') {
            <button type="button" class="mn-sa-tab" [class.is-active]="activeTab() === 'fees'" (click)="activeTab.set('fees')">
              {{ isStudentOrParent ? 'My Fees & Payments' : 'Fees & Billing' }}
            </button>
          }
          @if (mode === 'accountant') {
            <button type="button" class="mn-sa-tab" [class.is-active]="activeTab() === 'units'" (click)="activeTab.set('units')">
              Student Directory
            </button>
          }
        </div>

        <!-- TAB 1: Full-Width Classes / Batches & Students List -->
        @if (activeTab() === 'units') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>
                  {{ mode === 'accountant' ? 'Enrolled Students (' + students().length + ')' : unitPluralLabel + ' (' + displayUnits.length + ')' }}
                </h3>
                <p>
                  {{ isStudentOrParent ? 'Your enrolled academic units.' : 'Active rosters, assigned teachers, and student enrollments.' }}
                </p>
              </div>
              @if (canManageAcademics && mode !== 'accountant') {
                <div class="mn-sa-action-row">
                  <button type="button" class="mn-sa-btn-view" (click)="openModal('enroll')">
                    + Enroll Student
                  </button>
                  @if (mode === 'admin') {
                    <button type="button" class="mn-sa-save-btn" (click)="openModal('unit')">
                      + Create {{ unitSingularLabel }}
                    </button>
                  }
                </div>
              }
            </div>

            @if (mode === 'accountant') {
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (s of students(); track s.userId) {
                      <tr>
                        <td><strong>{{ s.fullName }}</strong></td>
                        <td>{{ s.email }}</td>
                        <td><span class="mn-sa-cat-badge">Student</span></td>
                      </tr>
                    } @empty {
                      <tr><td colspan="3" class="mn-sa-empty">No students registered yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else if (isStudentOrParent) {
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>{{ unitSingularLabel }}</th>
                      <th>Type</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (enr of enrollments(); track enr.id) {
                      <tr>
                        <td><strong>{{ enr.academicUnit.name }}</strong></td>
                        <td><span class="mn-sa-cat-badge">{{ enr.academicUnit.unitType }}</span></td>
                        <td><span class="mn-sa-status is-active">Enrolled</span></td>
                      </tr>
                    } @empty {
                      <tr><td colspan="3" class="mn-sa-empty">You are not enrolled in any {{ unitSingularLabel.toLowerCase() }} yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>{{ unitSingularLabel }}</th>
                      <th>Teacher</th>
                      <th>Students</th>
                      <th>Exams / Tests</th>
                      @if (mode === 'admin') {
                        <th>Action</th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (u of displayUnits; track u.id) {
                      <tr>
                        <td>
                          <div class="mn-sa-org-cell">
                            <strong>{{ u.name }} {{ u.code ? '(' + u.code + ')' : '' }}</strong>
                            @if (mode === 'teacher' && u.teacher?.id === user.id) {
                              <span class="mn-sa-cat-badge">Assigned to You</span>
                            }
                          </div>
                        </td>
                        <td>{{ u.teacher?.fullName || 'Unassigned' }}</td>
                        <td><strong>{{ u._count?.enrollments ?? 0 }}</strong></td>
                        <td><strong>{{ u._count?.exams ?? 0 }}</strong></td>
                        @if (mode === 'admin') {
                          <td>
                            <button type="button" class="mn-sa-btn-suspend" (click)="deleteUnit(u.id)">Remove</button>
                          </td>
                        }
                      </tr>
                    } @empty {
                      <tr>
                        <td [attr.colspan]="mode === 'admin' ? 5 : 4" class="mn-sa-empty">
                          No {{ unitPluralLabel.toLowerCase() }} created yet.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }

        <!-- TAB 2: Full-Width Attendance List -->
        @if (activeTab() === 'attendance') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>{{ isStudentOrParent ? 'My Attendance History' : 'Attendance Records' }} ({{ attendanceList().length }})</h3>
                <p>{{ isStudentOrParent ? 'Overall attendance rate: ' + attendanceRate + '%' : 'Daily student attendance logs.' }}</p>
              </div>
              @if (canManageAcademics) {
                <button type="button" class="mn-sa-save-btn" (click)="openModal('attendance')">
                  + Mark Attendance
                </button>
              }
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student</th>
                    <th>{{ unitSingularLabel }}</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (rec of attendanceList(); track rec.id) {
                    <tr>
                      <td>{{ rec.date }}</td>
                      <td><strong>{{ rec.student.fullName }}</strong></td>
                      <td>{{ rec.academicUnit.name }}</td>
                      <td>
                        <span class="mn-sa-status" [class.is-active]="rec.status === 'PRESENT'" [class.is-rejected]="rec.status === 'ABSENT'">
                          {{ rec.status }}
                        </span>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="mn-sa-empty">No attendance records yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 3: Full-Width Exams, Tests & Results List -->
        @if (activeTab() === 'exams') {
          <div class="mn-sa-workspace">
            @if (isStudentOrParent) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head">
                  <div>
                    <h3>My Exam &amp; Test Results ({{ myResults().length }})</h3>
                    <p>Published marks and grades from your teachers.</p>
                  </div>
                </div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead>
                      <tr>
                        <th>Exam / Test</th>
                        <th>Subject</th>
                        <th>Marks</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (res of myResults(); track res.id) {
                        <tr>
                          <td><strong>{{ res.exam?.title }}</strong></td>
                          <td>{{ res.exam?.subject }}</td>
                          <td><strong>{{ res.marksObtained }} / {{ res.exam?.maxMarks }}</strong></td>
                          <td><span class="mn-sa-cat-badge">{{ res.grade }}</span></td>
                        </tr>
                      } @empty {
                        <tr><td colspan="4" class="mn-sa-empty">No exam results published yet.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Scheduled Exams &amp; Tests ({{ exams().length }})</h3>
                  <p>{{ isStudentOrParent ? 'Upcoming and completed assessments.' : 'Click "Marks & Results" to enter student grades.' }}</p>
                </div>
                @if (canManageAcademics) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('exam')">
                    + Create Exam / Test
                  </button>
                }
              </div>
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Type</th>
                      <th>{{ unitSingularLabel }}</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (ex of exams(); track ex.id) {
                      <tr>
                        <td>
                          <div class="mn-sa-org-cell">
                            <strong>{{ ex.title }}</strong>
                            <span>{{ ex.subject }} &bull; Max {{ ex.maxMarks }}</span>
                          </div>
                        </td>
                        <td><span class="mn-sa-cat-badge">{{ ex.examType }}</span></td>
                        <td>{{ ex.academicUnit.name }}</td>
                        <td>{{ ex.examDate }}</td>
                        <td>
                          <div class="mn-sa-action-row">
                            @if (canManageAcademics) {
                              <button type="button" class="mn-sa-btn-view" (click)="openQuestionModal(ex)">
                                Questions ({{ ex._count?.questions || 0 }})
                              </button>
                              <button type="button" class="mn-sa-btn-view" (click)="openExamResults(ex)">
                                Marks &amp; Results
                              </button>
                              <button type="button" class="mn-sa-btn-suspend" (click)="deleteExam(ex.id)">
                                Delete
                              </button>
                            } @else if (mode === 'student' && (ex._count?.questions || 0) > 0 && !hasSubmittedExam(ex.id)) {
                              <button type="button" class="mn-sa-btn-approve" (click)="openAttemptModal(ex)">
                                Take Test / Exam
                              </button>
                            } @else {
                              <button type="button" class="mn-sa-btn-view" (click)="openExamResults(ex)">
                                {{ isStudentOrParent ? 'View Score' : 'Marks & Results' }}
                              </button>
                            }
                          </div>
                        </td>
                      </tr>
                    } @empty {
                      <tr><td colspan="5" class="mn-sa-empty">No exams or tests scheduled yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        }

        <!-- TAB 4: Full-Width Fees & Billing List -->
        @if (activeTab() === 'fees' && mode !== 'teacher') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Fee Records ({{ fees().length }})</h3>
                <p>Track paid and pending student fees.</p>
              </div>
              @if (mode === 'admin' || mode === 'accountant') {
                <button type="button" class="mn-sa-save-btn" (click)="openModal('fee')">
                  + Create Fee Invoice
                </button>
              }
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (f of fees(); track f.id) {
                    <tr>
                      <td><strong>{{ f.student.fullName }}</strong></td>
                      <td>{{ f.title }} ({{ f.dueDate }})</td>
                      <td><strong>{{ f.amount | number: '1.0-2' }}</strong></td>
                      <td>
                        <span class="mn-sa-status" [class.is-active]="f.status === 'PAID'" [class.is-pending]="f.status === 'PENDING'">
                          {{ f.status }}
                        </span>
                      </td>
                      <td>
                        @if (f.status === 'PENDING') {
                          <button type="button" class="mn-sa-btn-approve" (click)="markPaid(f.id)">
                            {{ isStudentOrParent ? 'Pay Now' : 'Mark Paid' }}
                          </button>
                        } @else {
                          <span class="mn-sa-muted-lbl">Paid</span>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No fee records yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- MODAL: Create Unit -->
        @if (activeModal() === 'unit') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
            <div class="mn-sa-modal" style="max-width: 540px;">
              <h3>Create {{ unitSingularLabel }}</h3>
              <p>Assign a Teacher and organize students.</p>
              <form class="mn-sa-form" (ngSubmit)="createUnit()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="ed-uname">{{ unitSingularLabel }} Name</label>
                    <input id="ed-uname" name="unitName" [(ngModel)]="unitName" class="mn-sa-input" placeholder="Enter name" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ed-ucode">Code (Optional)</label>
                    <input id="ed-ucode" name="unitCode" [(ngModel)]="unitCode" class="mn-sa-input" placeholder="Enter code" />
                  </div>
                </div>
                <div class="mn-sa-field">
                  <label for="ed-uteacher">Assigned Teacher</label>
                  <select id="ed-uteacher" name="unitTeacherId" [(ngModel)]="unitTeacherId" class="mn-sa-select">
                    <option value="">Select Teacher (Optional)</option>
                    @for (t of teachers(); track t.userId) {
                      <option [value]="t.userId">{{ t.fullName }} ({{ t.email }})</option>
                    }
                  </select>
                </div>
                <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Create {{ unitSingularLabel }}</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Enroll Student -->
        @if (activeModal() === 'enroll') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
            <div class="mn-sa-modal" style="max-width: 520px;">
              <h3>Enroll Student</h3>
              <p>Add a registered Student to a {{ unitSingularLabel.toLowerCase() }}.</p>
              <form class="mn-sa-form" (ngSubmit)="enrollStudent()">
                <div class="mn-sa-field">
                  <label for="en-unit">{{ unitSingularLabel }}</label>
                  <select id="en-unit" name="enrollUnitId" [(ngModel)]="enrollUnitId" class="mn-sa-select">
                    <option value="">Select {{ unitSingularLabel }}</option>
                    @for (u of units(); track u.id) {
                      <option [value]="u.id">{{ u.name }}</option>
                    }
                  </select>
                </div>
                <div class="mn-sa-field">
                  <label for="en-stu">Student</label>
                  <select id="en-stu" name="enrollStudentId" [(ngModel)]="enrollStudentId" class="mn-sa-select">
                    <option value="">Select Student</option>
                    @for (s of students(); track s.userId) {
                      <option [value]="s.userId">{{ s.fullName }} ({{ s.email }})</option>
                    }
                  </select>
                </div>
                <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Enroll Student</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Mark Attendance -->
        @if (activeModal() === 'attendance') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
            <div class="mn-sa-modal" style="max-width: 600px;">
              <h3>Mark Daily Attendance</h3>
              <p>Select a {{ unitSingularLabel.toLowerCase() }} and date to mark Present, Absent, or Late.</p>
              <div class="mn-sa-form-grid" style="margin: 12px 0;">
                <div class="mn-sa-field">
                  <label for="att-unit">{{ unitSingularLabel }}</label>
                  <select id="att-unit" name="attUnitId" [(ngModel)]="attUnitId" (ngModelChange)="onAttUnitChange()" class="mn-sa-select">
                    <option value="">Select {{ unitSingularLabel }}</option>
                    @for (u of displayUnits; track u.id) {
                      <option [value]="u.id">{{ u.name }}</option>
                    }
                  </select>
                </div>
                <div class="mn-sa-field">
                  <label for="att-date">Date</label>
                  <input id="att-date" name="attDate" type="date" [(ngModel)]="attDate" class="mn-sa-input" />
                </div>
              </div>

              @if (attRoster().length > 0) {
                <div class="mn-sa-health-list" style="max-height: 260px; overflow-y: auto;">
                  @for (enr of attRoster(); track enr.id) {
                    <div class="mn-sa-health-row">
                      <div>
                        <strong>{{ enr.student.fullName }}</strong>
                        <span>{{ enr.student.email }}</span>
                      </div>
                      <select
                        class="mn-sa-select"
                        [ngModel]="attMarks[enr.studentId] || 'PRESENT'"
                        (ngModelChange)="attMarks[enr.studentId] = $event"
                      >
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                        <option value="LATE">Late</option>
                      </select>
                    </div>
                  }
                </div>
              } @else {
                <p class="mn-sa-empty">Select a {{ unitSingularLabel.toLowerCase() }} with enrolled students.</p>
              }

              <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                <button type="button" class="mn-sa-save-btn" [disabled]="attRoster().length === 0" (click)="saveAttendance()">
                  Save Attendance
                </button>
              </div>
            </div>
          </div>
        }

        <!-- MODAL: Create Exam / Test -->
        @if (activeModal() === 'exam') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
            <div class="mn-sa-modal" style="max-width: 580px;">
              <h3>Create Exam / Test / Quiz</h3>
              <p>Schedule an assessment for a {{ unitSingularLabel.toLowerCase() }}.</p>
              <form class="mn-sa-form" (ngSubmit)="createExam()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="ex-unit">{{ unitSingularLabel }}</label>
                    <select id="ex-unit" name="examUnitId" [(ngModel)]="examUnitId" class="mn-sa-select">
                      <option value="">Select {{ unitSingularLabel }}</option>
                      @for (u of displayUnits; track u.id) {
                        <option [value]="u.id">{{ u.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-type">Type</label>
                    <select id="ex-type" name="examType" [(ngModel)]="examType" class="mn-sa-select">
                      <option value="EXAM">Exam</option>
                      <option value="TEST">Test</option>
                      <option value="QUIZ">Quiz</option>
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-title">Title</label>
                    <input id="ex-title" name="examTitle" [(ngModel)]="examTitle" class="mn-sa-input" placeholder="Enter exam or test title" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-subj">Subject</label>
                    <input id="ex-subj" name="examSubject" [(ngModel)]="examSubject" class="mn-sa-input" placeholder="Enter subject" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-max">Max Marks</label>
                    <input id="ex-max" name="examMaxMarks" type="number" [(ngModel)]="examMaxMarks" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-date">Exam Date</label>
                    <input id="ex-date" name="examDate" type="date" [(ngModel)]="examDate" class="mn-sa-input" />
                  </div>
                </div>
                <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Create Exam / Test</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Marks & Results -->
        @if (selectedExam(); as ex) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
            <div class="mn-sa-modal" style="max-width: 640px;">
              <h3>{{ ex.title }} &mdash; {{ ex.subject }} (Max {{ ex.maxMarks }})</h3>
              <p>{{ isStudentOrParent ? 'Your scored marks and grade.' : 'Enter marks for enrolled students.' }}</p>

              @if (canManageAcademics) {
                <div class="mn-sa-health-list" style="max-height: 260px; overflow-y: auto; margin: 12px 0;">
                  @for (enr of getUnitEnrollments(ex.academicUnitId); track enr.id) {
                    <div class="mn-sa-health-row">
                      <div>
                        <strong>{{ enr.student.fullName }}</strong>
                        <span>{{ enr.student.email }}</span>
                      </div>
                      <input
                        type="number"
                        class="mn-sa-input"
                        style="width: 110px;"
                        min="0"
                        [max]="ex.maxMarks"
                        [(ngModel)]="gradeDraft[enr.studentId]"
                        placeholder="Marks"
                      />
                    </div>
                  } @empty {
                    <p class="mn-sa-empty">No students enrolled in {{ ex.academicUnit.name }}.</p>
                  }
                </div>
              }

              <div class="mn-sa-table-wrap" style="max-height: 220px; overflow-y: auto;">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Marks</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (res of examResults(); track res.id) {
                      <tr>
                        <td>{{ res.student.fullName }}</td>
                        <td><strong>{{ res.marksObtained }} / {{ ex.maxMarks }}</strong></td>
                        <td><span class="mn-sa-cat-badge">{{ res.grade }}</span></td>
                      </tr>
                    } @empty {
                      <tr><td colspan="3" class="mn-sa-empty">No marks recorded yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="mn-sa-modal-actions" style="margin-top: 14px;">
                <button type="button" class="mn-sa-btn-view" (click)="selectedExam.set(null)">Close</button>
                @if (canManageAcademics) {
                  <button type="button" class="mn-sa-btn-approve" (click)="saveExamGrades()">Save Grades</button>
                }
              </div>
            </div>
          </div>
        }

        <!-- MODAL: Manage Questions (Teacher / Admin) -->
        @if (questionModalExam(); as qEx) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="questionModalExam.set(null)">
            <div class="mn-sa-modal" style="max-width: 680px;" (click)="$event.stopPropagation()">
              <div>
                <h3>Questions: {{ qEx.title }} ({{ qEx.subject }})</h3>
                <p>Add multiple-choice questions for students enrolled in {{ qEx.academicUnit.name }}.</p>
              </div>

              <div class="mn-sa-health-list" style="max-height: 220px; overflow-y: auto;">
                @for (q of examQuestions(); track q.id; let idx = $index) {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>Q{{ idx + 1 }}. {{ q.questionText }} ({{ q.marks }}m)</strong>
                      <span>
                        A: {{ q.optionA }} &bull; B: {{ q.optionB }} &bull; C: {{ q.optionC }} &bull; D: {{ q.optionD }}
                        &mdash; <strong>Ans: {{ q.correctOption }}</strong>
                      </span>
                    </div>
                    <button type="button" class="mn-sa-btn-suspend" (click)="deleteQuestion(qEx.id, q.id)">Delete</button>
                  </div>
                } @empty {
                  <p class="mn-sa-empty">No questions added yet. Add your first question below.</p>
                }
              </div>

              <form class="mn-sa-form" (ngSubmit)="addQuestion()">
                <div class="mn-sa-field">
                  <label for="qq-text">Question</label>
                  <input id="qq-text" name="qText" [(ngModel)]="qText" class="mn-sa-input" placeholder="Enter question text" />
                </div>
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="qq-a">Option A</label>
                    <input id="qq-a" name="qOptA" [(ngModel)]="qOptA" class="mn-sa-input" placeholder="Option A" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="qq-b">Option B</label>
                    <input id="qq-b" name="qOptB" [(ngModel)]="qOptB" class="mn-sa-input" placeholder="Option B" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="qq-c">Option C</label>
                    <input id="qq-c" name="qOptC" [(ngModel)]="qOptC" class="mn-sa-input" placeholder="Option C" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="qq-d">Option D</label>
                    <input id="qq-d" name="qOptD" [(ngModel)]="qOptD" class="mn-sa-input" placeholder="Option D" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="qq-ans">Correct Option</label>
                    <select id="qq-ans" name="qCorrect" [(ngModel)]="qCorrect" class="mn-sa-select">
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="qq-marks">Marks</label>
                    <input id="qq-marks" name="qMarks" type="number" min="1" [(ngModel)]="qMarks" class="mn-sa-input" />
                  </div>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="questionModalExam.set(null)">Close</button>
                  <button type="submit" class="mn-sa-save-btn" [disabled]="isSavingQuestion()">
                    {{ isSavingQuestion() ? 'Adding...' : '+ Add Question' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Student Take Test / Exam -->
        @if (attemptModalExam(); as aEx) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="attemptModalExam.set(null)">
            <div class="mn-sa-modal" style="max-width: 680px;" (click)="$event.stopPropagation()">
              <div>
                <h3>{{ aEx.title }} &mdash; {{ aEx.subject }}</h3>
                <p>{{ aEx.academicUnit.name }} &bull; Max Marks: {{ aEx.maxMarks }} &bull; Select the best answer for each question.</p>
              </div>

              <div class="mn-sa-health-list" style="max-height: 420px; overflow-y: auto;">
                @for (q of examQuestions(); track q.id; let idx = $index) {
                  <div class="mn-sa-health-row" style="flex-direction: column; align-items: stretch; gap: 10px;">
                    <div>
                      <strong>Q{{ idx + 1 }}. {{ q.questionText }}</strong>
                      <span>{{ q.marks }} mark(s)</span>
                    </div>
                    <div class="mn-sa-form-grid">
                      @for (opt of ['A', 'B', 'C', 'D']; track opt) {
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px;">
                          <input
                            type="radio"
                            [name]="'ans-' + q.id"
                            [value]="opt"
                            [checked]="attemptAnswers[q.id] === opt"
                            (change)="setAttemptAnswer(q.id, opt)"
                          />
                          <span>
                            <strong>{{ opt }}.</strong>
                            {{ opt === 'A' ? q.optionA : opt === 'B' ? q.optionB : opt === 'C' ? q.optionC : q.optionD }}
                          </span>
                        </label>
                      }
                    </div>
                  </div>
                } @empty {
                  <p class="mn-sa-empty">No questions available for this test/exam yet.</p>
                }
              </div>

              <div class="mn-sa-modal-actions">
                <button type="button" class="mn-sa-btn-view" (click)="attemptModalExam.set(null)">Cancel</button>
                <button
                  type="button"
                  class="mn-sa-save-btn"
                  [disabled]="isSubmittingAttempt() || examQuestions().length === 0"
                  (click)="submitStudentAttempt()"
                >
                  {{ isSubmittingAttempt() ? 'Submitting...' : 'Submit Test / Exam' }}
                </button>
              </div>
            </div>
          </div>
        }

        <!-- MODAL: Create Fee Invoice -->
        @if (activeModal() === 'fee') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
            <div class="mn-sa-modal" style="max-width: 540px;">
              <h3>Create Fee Invoice</h3>
              <p>Issue tuition, exam, or batch fee records for students.</p>
              <form class="mn-sa-form" (ngSubmit)="createFee()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="fe-stu">Student</label>
                    <select id="fe-stu" name="feeStudentId" [(ngModel)]="feeStudentId" class="mn-sa-select">
                      <option value="">Select Student</option>
                      @for (s of students(); track s.userId) {
                        <option [value]="s.userId">{{ s.fullName }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="fe-title">Fee Title</label>
                    <input id="fe-title" name="feeTitle" [(ngModel)]="feeTitle" class="mn-sa-input" placeholder="Enter fee title" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="fe-amt">Amount</label>
                    <input id="fe-amt" name="feeAmount" type="number" [(ngModel)]="feeAmount" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="fe-due">Due Date</label>
                    <input id="fe-due" name="feeDueDate" type="date" [(ngModel)]="feeDueDate" class="mn-sa-input" />
                  </div>
                </div>
                <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Create Invoice</button>
                </div>
              </form>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class EducationWorkspaceComponent implements OnInit {
  @Input() mode: EducationWorkspaceMode = 'admin';
  @Input() set initialTab(tab: 'units' | 'attendance' | 'exams' | 'fees' | undefined) {
    if (tab) {
      this.activeTab.set(tab);
    }
  }
  @Input() set navSection(section: string | undefined) {
    if (!section) return;
    const s = section.toLowerCase();
    if (s.includes('attend')) this.activeTab.set('attendance');
    else if (s.includes('exam') || s.includes('test') || s.includes('result')) this.activeTab.set('exams');
    else if (s.includes('fee') || s.includes('bill') || s.includes('pay')) this.activeTab.set('fees');
    else if (s.includes('class') || s.includes('batch') || s.includes('semester') || s.includes('student') || s.includes('overview')) {
      this.activeTab.set('units');
    }
  }

  readonly activeTab = signal<'units' | 'attendance' | 'exams' | 'fees'>('units');
  readonly activeModal = signal<'unit' | 'enroll' | 'attendance' | 'exam' | 'fee' | null>(null);
  readonly overview = signal<EducationOverview>({
    unitsCount: 0,
    enrollmentsCount: 0,
    examsCount: 0,
    attendanceCount: 0,
    paidFeesTotal: 0,
    pendingFeesTotal: 0,
  });
  readonly teachers = signal<RosterMember[]>([]);
  readonly students = signal<RosterMember[]>([]);
  readonly units = signal<AcademicUnit[]>([]);
  readonly enrollments = signal<Enrollment[]>([]);
  readonly attendanceList = signal<AttendanceRec[]>([]);
  readonly exams = signal<ExamItem[]>([]);
  readonly myResults = signal<ExamResultItem[]>([]);
  readonly examResults = signal<ExamResultItem[]>([]);
  readonly fees = signal<FeeItem[]>([]);
  readonly selectedExam = signal<ExamItem | null>(null);
  readonly questionModalExam = signal<ExamItem | null>(null);
  readonly attemptModalExam = signal<ExamItem | null>(null);
  readonly examQuestions = signal<ExamQuestionItem[]>([]);
  readonly isSavingQuestion = signal(false);
  readonly isSubmittingAttempt = signal(false);

  qText = '';
  qOptA = '';
  qOptB = '';
  qOptC = '';
  qOptD = '';
  qCorrect: 'A' | 'B' | 'C' | 'D' = 'A';
  qMarks = 1;
  attemptAnswers: Record<string, 'A' | 'B' | 'C' | 'D'> = {};

  unitName = '';
  unitCode = '';
  unitTeacherId = '';
  enrollUnitId = '';
  enrollStudentId = '';

  attUnitId = '';
  attDate = new Date().toISOString().slice(0, 10);
  attMarks: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};

  examUnitId = '';
  examType: 'EXAM' | 'TEST' | 'QUIZ' = 'EXAM';
  examTitle = '';
  examSubject = '';
  examMaxMarks = 100;
  examDate = new Date().toISOString().slice(0, 10);
  gradeDraft: Record<string, number> = {};

  feeStudentId = '';
  feeTitle = '';
  feeAmount = 0;
  feeDueDate = new Date().toISOString().slice(0, 10);

  constructor(
    readonly authService: AuthService,
    private readonly http: HttpClient,
    private readonly toast: ToastService,
  ) { }

  ngOnInit(): void {
    if (this.mode === 'accountant') {
      this.activeTab.set('fees');
    }
    void this.loadAll();
  }

  openModal(modal: 'unit' | 'enroll' | 'attendance' | 'exam' | 'fee'): void {
    this.activeModal.set(modal);
  }

  closeModal(): void {
    this.activeModal.set(null);
  }

  get isStudentOrParent(): boolean {
    return this.mode === 'student' || this.mode === 'parent';
  }

  get canManageAcademics(): boolean {
    return this.mode === 'admin' || this.mode === 'teacher';
  }

  get roleTitle(): string {
    if (this.mode === 'teacher') return 'Faculty Portal';
    if (this.mode === 'student') return 'Student Portal';
    if (this.mode === 'parent') return 'Parent Portal';
    if (this.mode === 'accountant') return 'Accounts & Fees';
    return 'Academic Admin';
  }

  get heroHeadline(): string {
    if (this.mode === 'teacher') return 'Teaching, Attendance & Exam Grading';
    if (this.mode === 'student') return 'My Classes, Attendance, Exams & Fees';
    if (this.mode === 'parent') return 'Ward Academic Progress & Fee Portal';
    if (this.mode === 'accountant') return 'Student Fee Invoices & Collection';
    return `${this.unitPluralLabel} & Academic Operations`;
  }

  get heroDescription(): string {
    if (this.mode === 'teacher') {
      return 'Enroll students, mark daily attendance, create exams/tests/quizzes, and publish student grades.';
    }
    if (this.mode === 'student') {
      return 'Track your enrolled classes, daily attendance percentage, exam & test scores, and fee invoices.';
    }
    if (this.mode === 'parent') {
      return 'View academic enrollments, attendance records, exam results, and manage fee payments.';
    }
    if (this.mode === 'accountant') {
      return 'Issue fee invoices for students, track pending dues, and record completed fee payments.';
    }
    return `Create ${this.unitPluralLabel.toLowerCase()}, assign teachers, enroll students, and oversee attendance, exams, and fees.`;
  }

  get institutionLabel(): string {
    const inst = this.authService.currentUser()?.institutionType;
    if (inst === 'college') return 'Education • College';
    if (inst === 'coaching') return 'Education • Coaching Institute';
    return 'Education • School';
  }

  get unitSingularLabel(): string {
    const inst = this.authService.currentUser()?.institutionType;
    if (inst === 'college') return 'Semester';
    if (inst === 'coaching') return 'Batch';
    return 'Class';
  }

  get unitPluralLabel(): string {
    const inst = this.authService.currentUser()?.institutionType;
    if (inst === 'college') return 'Semesters & Programs';
    if (inst === 'coaching') return 'Batches & Courses';
    return 'Classes & Sections';
  }

  get displayUnits(): AcademicUnit[] {
    const all = this.units();
    if (this.mode !== 'teacher') return all;
    const uid = this.authService.currentUser()?.id;
    return [...all].sort((a, b) => (a.teacher?.id === uid ? -1 : b.teacher?.id === uid ? 1 : 0));
  }

  get attendanceRate(): number {
    const list = this.attendanceList();
    if (list.length === 0) return 100;
    const present = list.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
    return Math.round((present / list.length) * 100);
  }

  get myPendingFeesTotal(): number {
    return this.fees()
      .filter((f) => f.status === 'PENDING')
      .reduce((sum, f) => sum + f.amount, 0);
  }

  attRoster(): Enrollment[] {
    if (!this.attUnitId) return [];
    return this.enrollments().filter((e) => e.academicUnitId === this.attUnitId);
  }

  getUnitEnrollments(unitId: string): Enrollment[] {
    return this.enrollments().filter((e) => e.academicUnitId === unitId);
  }

  private extractErr(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const msg = err.error?.message;
      if (Array.isArray(msg)) return msg.join(', ');
      if (typeof msg === 'string' && msg.trim()) return msg;
    }
    return fallback;
  }

  async loadAll(): Promise<void> {
    try {
      const rosterPromise = !this.isStudentOrParent
        ? firstValueFrom(this.http.get<{ teachers: RosterMember[]; students: RosterMember[] }>(`${API_BASE_URL}/education/roster`))
        : Promise.resolve({ teachers: [], students: [] });

      const [ov, roster, un, en, att, ex, myRes, fe] = await Promise.all([
        firstValueFrom(this.http.get<EducationOverview>(`${API_BASE_URL}/education/overview`)),
        rosterPromise,
        firstValueFrom(this.http.get<AcademicUnit[]>(`${API_BASE_URL}/education/units`)),
        firstValueFrom(this.http.get<Enrollment[]>(`${API_BASE_URL}/education/enrollments`)),
        firstValueFrom(this.http.get<AttendanceRec[]>(`${API_BASE_URL}/education/attendance`)),
        firstValueFrom(this.http.get<ExamItem[]>(`${API_BASE_URL}/education/exams`)),
        firstValueFrom(this.http.get<ExamResultItem[]>(`${API_BASE_URL}/education/my-results`)),
        firstValueFrom(this.http.get<FeeItem[]>(`${API_BASE_URL}/education/fees`)),
      ]);
      this.overview.set(ov);
      this.teachers.set(roster.teachers ?? []);
      this.students.set(roster.students ?? []);
      this.units.set(un ?? []);
      this.enrollments.set(en ?? []);
      this.attendanceList.set(att ?? []);
      this.exams.set(ex ?? []);
      this.myResults.set(myRes ?? []);
      this.fees.set(fe ?? []);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load Education data.'));
    }
  }

  async createUnit(): Promise<void> {
    if (!this.unitName.trim()) {
      this.toast.error('Please enter a name.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/units`, {
          name: this.unitName.trim(),
          ...(this.unitCode.trim() ? { code: this.unitCode.trim() } : {}),
          unitType: this.unitSingularLabel.toUpperCase(),
          ...(this.unitTeacherId ? { teacherId: this.unitTeacherId } : {}),
        }),
      );
      this.toast.success(`${this.unitSingularLabel} created.`);
      this.unitName = '';
      this.unitCode = '';
      this.unitTeacherId = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create unit.'));
    }
  }

  async deleteUnit(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/units/${id}`));
      this.toast.info(`${this.unitSingularLabel} removed.`);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to remove unit.'));
    }
  }

  async enrollStudent(): Promise<void> {
    if (!this.enrollUnitId || !this.enrollStudentId) {
      this.toast.error('Select both a class/batch and a student.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/enrollments`, {
          academicUnitId: this.enrollUnitId,
          studentId: this.enrollStudentId,
        }),
      );
      this.toast.success('Student enrolled successfully.');
      this.enrollStudentId = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to enroll student.'));
    }
  }

  onAttUnitChange(): void {
    this.attMarks = {};
    for (const enr of this.attRoster()) {
      this.attMarks[enr.studentId] = 'PRESENT';
    }
  }

  async saveAttendance(): Promise<void> {
    const entries = this.attRoster().map((e) => ({
      studentId: e.studentId,
      status: this.attMarks[e.studentId] || 'PRESENT',
    }));
    if (entries.length === 0) return;

    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/attendance`, {
          academicUnitId: this.attUnitId,
          date: this.attDate,
          entries,
        }),
      );
      this.toast.success('Attendance saved.');
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to save attendance.'));
    }
  }

  async createExam(): Promise<void> {
    if (!this.examUnitId || !this.examTitle.trim() || !this.examSubject.trim()) {
      this.toast.error('Please fill class/batch, title, and subject.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/exams`, {
          academicUnitId: this.examUnitId,
          title: this.examTitle.trim(),
          examType: this.examType,
          subject: this.examSubject.trim(),
          maxMarks: Number(this.examMaxMarks) || 100,
          examDate: this.examDate,
        }),
      );
      this.toast.success(`${this.examType} created.`);
      this.examTitle = '';
      this.examSubject = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create exam/test.'));
    }
  }

  async deleteExam(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/exams/${id}`));
      this.toast.info('Exam/Test removed.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to remove exam.'));
    }
  }

  async openExamResults(ex: ExamItem): Promise<void> {
    this.selectedExam.set(ex);
    this.gradeDraft = {};
    try {
      const results = await firstValueFrom(
        this.http.get<ExamResultItem[]>(`${API_BASE_URL}/education/exams/${ex.id}/results`),
      );
      this.examResults.set(results ?? []);
      for (const r of results ?? []) {
        this.gradeDraft[r.studentId] = r.marksObtained;
      }
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load results.'));
    }
  }

  async saveExamGrades(): Promise<void> {
    const ex = this.selectedExam();
    if (!ex) return;

    const results = this.getUnitEnrollments(ex.academicUnitId)
      .filter((enr) => this.gradeDraft[enr.studentId] !== undefined && this.gradeDraft[enr.studentId] !== null)
      .map((enr) => ({
        studentId: enr.studentId,
        marksObtained: Number(this.gradeDraft[enr.studentId]),
      }));

    if (results.length === 0) {
      this.toast.error('Enter marks for at least one student.');
      return;
    }

    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/exams/${ex.id}/results`, { results }),
      );
      this.toast.success('Grades saved.');
      await this.openExamResults(ex);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to save grades.'));
    }
  }

  hasSubmittedExam(examId: string): boolean {
    return this.myResults().some((r) => r.exam?.id === examId);
  }

  setAttemptAnswer(questionId: string, opt: string): void {
    if (opt === 'A' || opt === 'B' || opt === 'C' || opt === 'D') {
      this.attemptAnswers[questionId] = opt;
    }
  }

  async openQuestionModal(ex: ExamItem): Promise<void> {
    this.questionModalExam.set(ex);
    this.qText = '';
    this.qOptA = '';
    this.qOptB = '';
    this.qOptC = '';
    this.qOptD = '';
    this.qCorrect = 'A';
    this.qMarks = 1;
    try {
      const qs = await firstValueFrom(
        this.http.get<ExamQuestionItem[]>(`${API_BASE_URL}/education/exams/${ex.id}/questions`),
      );
      this.examQuestions.set(qs ?? []);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load questions.'));
    }
  }

  async addQuestion(): Promise<void> {
    const ex = this.questionModalExam();
    if (!ex) return;
    if (!this.qText.trim() || !this.qOptA.trim() || !this.qOptB.trim() || !this.qOptC.trim() || !this.qOptD.trim()) {
      this.toast.error('Please fill question text and all 4 options.');
      return;
    }
    this.isSavingQuestion.set(true);
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/exams/${ex.id}/questions`, {
          questionText: this.qText.trim(),
          optionA: this.qOptA.trim(),
          optionB: this.qOptB.trim(),
          optionC: this.qOptC.trim(),
          optionD: this.qOptD.trim(),
          correctOption: this.qCorrect,
          marks: Number(this.qMarks) || 1,
        }),
      );
      this.toast.success('Question added.');
      await this.openQuestionModal(ex);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to add question.'));
    } finally {
      this.isSavingQuestion.set(false);
    }
  }

  async deleteQuestion(examId: string, questionId: string): Promise<void> {
    const ex = this.questionModalExam();
    try {
      await firstValueFrom(
        this.http.delete(`${API_BASE_URL}/education/exams/${examId}/questions/${questionId}`),
      );
      this.toast.info('Question deleted.');
      if (ex) {
        await this.openQuestionModal(ex);
      }
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete question.'));
    }
  }

  async openAttemptModal(ex: ExamItem): Promise<void> {
    this.attemptModalExam.set(ex);
    this.attemptAnswers = {};
    try {
      const qs = await firstValueFrom(
        this.http.get<ExamQuestionItem[]>(`${API_BASE_URL}/education/exams/${ex.id}/questions`),
      );
      this.examQuestions.set(qs ?? []);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load test/exam questions.'));
    }
  }

  async submitStudentAttempt(): Promise<void> {
    const ex = this.attemptModalExam();
    if (!ex) return;
    const qs = this.examQuestions();
    const answers = qs
      .filter((q) => this.attemptAnswers[q.id])
      .map((q) => ({ questionId: q.id, selectedOption: this.attemptAnswers[q.id] }));

    if (answers.length < qs.length) {
      this.toast.error('Please answer all questions before submitting.');
      return;
    }

    this.isSubmittingAttempt.set(true);
    try {
      const res = await firstValueFrom(
        this.http.post<ExamResultItem>(`${API_BASE_URL}/education/exams/${ex.id}/attempt`, { answers }),
      );
      this.toast.success(`Submitted! Score: ${res.marksObtained} / ${ex.maxMarks} (${res.grade})`, 'Test Completed');
      this.attemptModalExam.set(null);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to submit test/exam.'));
    } finally {
      this.isSubmittingAttempt.set(false);
    }
  }

  async createFee(): Promise<void> {
    if (!this.feeStudentId || !this.feeTitle.trim() || Number(this.feeAmount) <= 0) {
      this.toast.error('Please select student, title, and valid amount.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/fees`, {
          studentId: this.feeStudentId,
          title: this.feeTitle.trim(),
          amount: Number(this.feeAmount),
          dueDate: this.feeDueDate,
        }),
      );
      this.toast.success('Fee invoice created.');
      this.feeTitle = '';
      this.feeAmount = 0;
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create fee invoice.'));
    }
  }

  async markPaid(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(`${API_BASE_URL}/education/fees/${id}/pay`, {}));
      this.toast.success('Fee marked as paid.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update fee status.'));
    }
  }
}
