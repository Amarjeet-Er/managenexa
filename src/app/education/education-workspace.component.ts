import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../auth/services/auth.service';
import { API_BASE_URL } from '../core/api-endpoints';
import { ToastService } from '../shared/services/toast.service';
import { LiveClassroomModalComponent, LiveRoomJoinInfo } from './live-classroom-modal.component';

export type EducationWorkspaceMode = 'admin' | 'teacher' | 'student' | 'parent' | 'accountant' | 'staff';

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
  startTime?: string;
  durationMinutes?: number;
  negativeMarks?: number;
  proctoringRequired?: boolean;
  resultPublished?: boolean;
  resultPublishedAt?: string | null;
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
  marksObtained: number | null;
  grade?: string | null;
  remarks?: string | null;
  answers?: Array<{ questionId: string; selectedOption: 'A' | 'B' | 'C' | 'D' }> | null;
  student: { id: string; fullName: string; email: string };
  exam?: {
    id: string;
    title: string;
    maxMarks: number;
    examType: string;
    subject: string;
    examDate?: string;
    resultPublished?: boolean;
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

interface TimetableItem {
  id: string;
  academicUnitId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  subject: string;
  room?: string | null;
  academicUnit: { id: string; name: string; unitType: string };
  teacher?: { id: string; fullName: string; email: string } | null;
}

interface AssignmentSubmissionItem {
  id: string;
  assignmentId: string;
  studentId: string;
  submissionText: string;
  attachmentUrl?: string | null;
  marksObtained?: number | null;
  feedback?: string | null;
  submittedAt: string;
  student?: { id: string; fullName: string; email: string };
}

interface AssignmentItem {
  id: string;
  academicUnitId: string;
  title: string;
  subject: string;
  description?: string | null;
  dueDate: string;
  maxMarks: number;
  academicUnit: { id: string; name: string; unitType: string };
  teacher?: { id: string; fullName: string; email: string } | null;
  _count?: { submissions: number };
  submissions?: AssignmentSubmissionItem[];
}

interface StudyMaterialItem {
  id: string;
  academicUnitId: string;
  title: string;
  subject: string;
  description?: string | null;
  resourceUrl: string;
  createdAt: string;
  academicUnit: { id: string; name: string; unitType: string };
  uploadedBy?: { id: string; fullName: string; email: string } | null;
}

interface EducationNoticeItem {
  id: string;
  academicUnitId?: string | null;
  title: string;
  message: string;
  audience: string;
  priority: string;
  createdAt: string;
  academicUnit?: { id: string; name: string } | null;
  postedBy?: { id: string; fullName: string; email: string } | null;
}

interface ParentLinkItem {
  id: string;
  parentId: string;
  studentId: string;
  relationship: string;
  parent: { id: string; fullName: string; email: string };
  student: { id: string; fullName: string; email: string };
}

interface ApprovalRequestItem {
  id: string;
  workflowType: string;
  resourceType: string;
  title: string;
  description?: string | null;
  status: 'PENDING' | 'VERIFIED' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | null;
  createdAt: string;
  requestedBy: { id: string; fullName: string; email: string };
  verifiedBy?: { id: string; fullName: string; email: string } | null;
  approvedBy?: { id: string; fullName: string; email: string } | null;
}

interface ModuleResponsibilityRule {
  moduleKey: string;
  moduleName: string;
  ownerRole: string;
  managerRole: string;
  dailyOperatorRoles: string[];
  approverRoles: string[];
  reportViewerRoles: string[];
  scopeRule: string;
  approvalChain: string;
}

interface RoleResponsibilitySummary {
  roleKey: string;
  title: string;
  scope: string;
  responsibleFor: string[];
  canCreate: string[];
  canModify: string[];
  canApprove: string[];
  viewOnly: string[];
  restrictedFrom: string[];
}

interface WorkTaskItem {
  id: string;
  category: string;
  title: string;
  description?: string | null;
  instructions?: string | null;
  priority: string;
  status: string;
  progress: number;
  dueDate: string;
  approvalRequired: boolean;
  assignedBy: { id: string; fullName: string; email: string };
  assignedTo: { id: string; fullName: string; email: string };
}

interface LiveClassItem {
  id: string;
  academicUnitId: string;
  title: string;
  subject: string;
  description?: string | null;
  provider: string;
  meetingUrl: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  status: 'SCHEDULED' | 'LIVE' | 'ENDED' | 'CANCELLED';
  recordingUrl?: string | null;
  academicUnit: { id: string; name: string; unitType: string };
  teacher: { id: string; fullName: string; email: string };
}

interface AdmissionItem {
  id: string;
  applicantName: string;
  email?: string | null;
  mobile: string;
  appliedClass: string;
  source: string;
  status: string;
  notes?: string | null;
  createdAt: string;
}

interface LibraryBookItem {
  id: string;
  title: string;
  author: string;
  isbn?: string | null;
  category: string;
  totalCopies: number;
  availableCopies: number;
}

interface LibraryTxItem {
  id: string;
  dueDate: string;
  fineAmount: number;
  status: 'ISSUED' | 'RETURNED';
  book: { id: string; title: string; author: string; isbn?: string | null };
  borrower: { id: string; fullName: string; email: string };
}

@Component({
  selector: 'app-education-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, LiveClassroomModalComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <div class="mn-sa-workspace">
        @if (activeTab() === 'overview') {
          <!-- Compact Role Context Strip -->
          <div class="mn-sa-card" style="padding: 16px 20px;">
            <div class="mn-sa-card-head" style="margin-bottom: 0;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                  <span class="mn-sa-cat-badge">{{ roleTitle }}</span>
                  <span class="mn-sa-muted-lbl">{{ user.organizationName }} &bull; {{ institutionLabel }}</span>
                </div>
                <h3>{{ heroHeadline }}</h3>
                <p>{{ heroDescription }}</p>
              </div>
              <button type="button" class="mn-sa-btn-view" (click)="loadAll()">Sync Data</button>
            </div>
          </div>

          <!-- Role-Tailored Summary Cards Only (Click a card or Sidebar item to open list) -->
          <div class="mn-sa-kpi-grid">
            <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="switchTab('units')">
              <span>{{ isStudentOrParent ? 'My ' + unitPluralLabel : unitPluralLabel }}</span>
              <strong>{{ isStudentOrParent ? enrollments().length : overview().unitsCount }}</strong>
              <small class="is-blue">{{ institutionLabel }}</small>
            </div>
            <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="switchTab('attendance')">
              <span>{{ isStudentOrParent ? 'My Attendance' : 'Enrolled Students' }}</span>
              <strong>{{ isStudentOrParent ? attendanceRate + '%' : overview().enrollmentsCount }}</strong>
              <small class="is-green">
                {{ isStudentOrParent ? attendanceList().length + ' days logged' : 'Active student rosters' }}
              </small>
            </div>
            <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="switchTab('exams')">
              <span>{{ isStudentOrParent ? 'My Results' : 'Exams & Tests' }}</span>
              <strong>{{ isStudentOrParent ? myResults().length : overview().examsCount }}</strong>
              <small class="is-blue">
                {{ isStudentOrParent ? 'Graded assessments' : 'Scheduled & graded' }}
              </small>
            </div>
            <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="switchTab('fees')">
              <span>{{ isStudentOrParent ? 'Pending Fees' : 'Fees Collected' }}</span>
              <strong>
                {{ (isStudentOrParent ? myPendingFeesTotal : overview().paidFeesTotal) | number: '1.0-0' }}
              </strong>
              <small class="is-orange">
                {{ isStudentOrParent ? fees().length + ' invoices' : 'Pending: ' + (overview().pendingFeesTotal | number: '1.0-0') }}
              </small>
            </div>
          </div>
        }

        <!-- TAB 1: Full-Width Classes / Batches & Students List -->
        @if (activeTab() === 'units') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>
                  {{ isFinanceOrStaff ? 'Enrolled Students (' + students().length + ')' : unitPluralLabel + ' (' + filteredUnits.length + ')' }}
                </h3>
                <p>
                  {{ isStudentOrParent ? 'Your enrolled academic units.' : isFinanceOrStaff ? 'Registered students in your institution.' : 'Active rosters, assigned teachers, and student enrollments.' }}
                </p>
              </div>
              <div class="mn-sa-controls">
                <input
                  type="search"
                  class="mn-sa-input"
                  [(ngModel)]="searchUnitTerm"
                  placeholder="Search class, code, teacher..."
                />
                @if (mode === 'admin') {
                  <button type="button" class="mn-sa-btn-view" (click)="openModal('enroll')">
                    + Enroll Student
                  </button>
                  <button type="button" class="mn-sa-btn-view" (click)="openModal('parentLink')">
                    Parent Links ({{ parentLinks().length }})
                  </button>
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('unit')">
                    + Create {{ unitSingularLabel }}
                  </button>
                }
              </div>
            </div>

            @if (isFinanceOrStaff) {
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
                      <th>Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (enr of enrollments(); track enr.id) {
                      <tr>
                        <td><strong>{{ enr.academicUnit.name }}</strong></td>
                        <td><span class="mn-sa-cat-badge">{{ enr.academicUnit.unitType }}</span></td>
                        <td><span class="mn-sa-status is-active">Enrolled</span></td>
                        <td>
                          <div class="mn-sa-action-row">
                            <button type="button" class="mn-sa-btn-view" (click)="switchTab('attendance')">Attendance</button>
                            <button type="button" class="mn-sa-btn-approve" (click)="switchTab('exams')">Exams &amp; Tests</button>
                          </div>
                        </td>
                      </tr>
                    } @empty {
                      <tr><td colspan="4" class="mn-sa-empty">You are not enrolled in any {{ unitSingularLabel.toLowerCase() }} yet.</td></tr>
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
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (u of filteredUnits; track u.id) {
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
                        <td>
                          <div class="mn-sa-action-row">
                            <button type="button" class="mn-sa-btn-view" (click)="rosterUnit.set(u)">
                              View Roster
                            </button>
                            @if (mode === 'admin') {
                              <button type="button" class="mn-sa-btn-suspend" (click)="deleteUnit(u.id)">Remove</button>
                            }
                          </div>
                        </td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="5" class="mn-sa-empty">
                          No {{ unitPluralLabel.toLowerCase() }} found.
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
                <h3>{{ isStudentOrParent ? 'My Attendance History' : 'Attendance Records' }} ({{ filteredAttendance.length }})</h3>
                <p>{{ isStudentOrParent ? 'Overall attendance rate: ' + attendanceRate + '%' : 'Daily student attendance logs.' }}</p>
              </div>
              <div class="mn-sa-controls">
                <input
                  type="search"
                  class="mn-sa-input"
                  [(ngModel)]="searchAttTerm"
                  placeholder="Search student, class, date..."
                />
                @if (!isStudentOrParent && displayUnits.length > 0) {
                  <select class="mn-sa-select" [(ngModel)]="attFilterUnitId" aria-label="Filter by class">
                    <option value="">All {{ unitPluralLabel }}</option>
                    @for (u of displayUnits; track u.id) {
                      <option [value]="u.id">{{ u.name }}</option>
                    }
                  </select>
                }
                @if (canManageAcademics) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('attendance')">
                    + Mark Attendance
                  </button>
                }
              </div>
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
                  @for (rec of filteredAttendance; track rec.id) {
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
                          <td>
                            @if (res.exam?.resultPublished && res.marksObtained !== null) {
                              <strong>{{ res.marksObtained }} / {{ res.exam?.maxMarks }}</strong>
                            } @else {
                              <span class="mn-sa-muted-lbl">Awaiting Publish</span>
                            }
                          </td>
                          <td>
                            <span class="mn-sa-cat-badge">
                              {{ res.exam?.resultPublished ? res.grade : 'PENDING' }}
                            </span>
                          </td>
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
                  <h3>Scheduled Exams &amp; Tests ({{ filteredExams.length }})</h3>
                  <p>{{ isStudentOrParent ? 'Upcoming and completed assessments for your enrolled classes.' : 'Add MCQ questions or enter student marks.' }}</p>
                </div>
                <div class="mn-sa-controls">
                  <input
                    type="search"
                    class="mn-sa-input"
                    [(ngModel)]="searchExamTerm"
                    placeholder="Search title, subject, class..."
                  />
                  <select class="mn-sa-select" [(ngModel)]="examTypeFilter" aria-label="Filter by exam type">
                    <option value="ALL">All Types</option>
                    <option value="EXAM">Exam</option>
                    <option value="TEST">Test</option>
                    <option value="QUIZ">Quiz</option>
                  </select>
                  @if (canManageAcademics) {
                    <button type="button" class="mn-sa-save-btn" (click)="openModal('exam')">
                      + Create Exam / Test
                    </button>
                  }
                </div>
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
                    @for (ex of filteredExams; track ex.id) {
                      <tr>
                        <td>
                          <div class="mn-sa-org-cell">
                            <strong>{{ ex.title }}</strong>
                            <span>
                              {{ ex.subject }} &bull; Max {{ ex.maxMarks }}
                              &bull; {{ ex.durationMinutes || 30 }}m
                              @if ((ex.negativeMarks ?? 0) > 0) {
                                &bull; -{{ ex.negativeMarks }} neg
                              }
                              @if (ex.proctoringRequired !== false) {
                                &bull; Cam Proctored
                              }
                              &bull; {{ ex.resultPublished ? 'Result Published' : 'Result Pending' }}
                            </span>
                          </div>
                        </td>
                        <td><span class="mn-sa-cat-badge">{{ ex.examType }}</span></td>
                        <td>{{ ex.academicUnit.name }}</td>
                        <td>{{ ex.examDate }} {{ ex.startTime || '09:00' }}</td>
                        <td>
                          <div class="mn-sa-action-row">
                            @if (canManageAcademics) {
                              @if (canEditQuestions(ex)) {
                                <button type="button" class="mn-sa-btn-view" (click)="openQuestionModal(ex)">
                                  Questions ({{ ex._count?.questions || 0 }})
                                </button>
                              } @else {
                                <span class="mn-sa-muted-lbl" style="font-size: 11px;">
                                  {{ ex.examType === 'EXAM' ? 'Admin/Mgr Questions' : 'Teacher Questions' }}
                                </span>
                              }
                              <button type="button" class="mn-sa-btn-view" (click)="openExamResults(ex)">
                                Marks &amp; Results
                              </button>
                              @if (!ex.resultPublished && canPublishResults(ex)) {
                                <button
                                  type="button"
                                  class="mn-sa-btn-approve"
                                  [disabled]="(ex._count?.results ?? 0) === 0"
                                  [title]="(ex._count?.results ?? 0) === 0 ? 'No student attempts or marks recorded yet' : 'Publish results to students'"
                                  (click)="publishExamResults(ex.id)"
                                >
                                  Publish Result
                                </button>
                              }
                              <button type="button" class="mn-sa-btn-suspend" (click)="deleteExam(ex.id)">
                                Delete
                              </button>
                            } @else if (mode === 'student' && (ex._count?.questions || 0) > 0 && !hasSubmittedExam(ex.id)) {
                              @if (canStartExam(ex)) {
                                <button type="button" class="mn-sa-btn-approve" (click)="openAttemptModal(ex)">
                                  Start Live CBT
                                </button>
                              } @else {
                                <button type="button" class="mn-sa-btn-view" disabled title="Locked until scheduled start time">
                                  Starts {{ ex.examDate }} {{ ex.startTime || '09:00' }}
                                </button>
                              }
                            } @else if (isStudentOrParent && hasSubmittedExam(ex.id)) {
                              <button type="button" class="mn-sa-btn-view" (click)="openAttemptSummary(ex)">
                                View Attempt
                              </button>
                              @if (ex.resultPublished) {
                                <button type="button" class="mn-sa-btn-approve" (click)="openExamResults(ex)">
                                  View Score
                                </button>
                              } @else {
                                <span class="mn-sa-muted-lbl" style="font-size: 12px;">Result Pending</span>
                              }
                            } @else if (isStudentOrParent && !ex.resultPublished) {
                              <span class="mn-sa-muted-lbl" style="font-size: 12px;">Result Pending</span>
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
                <h3>Fee Records ({{ filteredFees.length }})</h3>
                <p>Track paid and pending student fees.</p>
              </div>
              <div class="mn-sa-controls">
                <input
                  type="search"
                  class="mn-sa-input"
                  [(ngModel)]="searchFeeTerm"
                  placeholder="Search student or fee title..."
                />
                <select class="mn-sa-select" [(ngModel)]="feeStatusFilter" aria-label="Filter by fee status">
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                </select>
                @if (mode === 'admin' || isFinanceOrStaff) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('fee')">
                    + Create Fee Invoice
                  </button>
                }
              </div>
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
                  @for (f of filteredFees; track f.id) {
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
                  <input id="att-date" name="attDate" type="date" [min]="todayDate" [(ngModel)]="attDate" class="mn-sa-input" />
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
                      @if (isAdminOrManagerUser || authService.currentUser()?.role === 'owner') {
                        <option value="EXAM">Final Exam (Admin / Manager)</option>
                      }
                      <option value="TEST">Test (Teacher)</option>
                      <option value="QUIZ">Quiz (Teacher)</option>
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
                    <input id="ex-date" name="examDate" type="date" [min]="todayDate" [(ngModel)]="examDate" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-time">Start Time</label>
                    <input id="ex-time" name="examStartTime" type="time" [(ngModel)]="examStartTime" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-dur">Duration (Minutes)</label>
                    <input id="ex-dur" name="examDurationMinutes" type="number" min="5" [(ngModel)]="examDurationMinutes" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ex-neg">Negative Marks (per wrong)</label>
                    <input id="ex-neg" name="examNegativeMarks" type="number" step="0.25" min="0" [(ngModel)]="examNegativeMarks" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field" style="display: flex; align-items: center; gap: 8px; padding-top: 22px;">
                    <input id="ex-proc" name="examProctoringRequired" type="checkbox" [(ngModel)]="examProctoringRequired" />
                    <label for="ex-proc" style="margin: 0; cursor: pointer;">Require Live Camera Proctoring</label>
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
                  @if (!ex.resultPublished && canPublishResults(ex)) {
                    <button
                      type="button"
                      class="mn-sa-save-btn"
                      [disabled]="examResults().length === 0"
                      [title]="examResults().length === 0 ? 'No student attempts or marks recorded yet' : 'Publish results to students'"
                      (click)="publishExamResults(ex.id)"
                    >
                      Publish Results
                    </button>
                  }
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

        <!-- FULLSCREEN CBT: Student Take Test / Exam / Quiz (SSC / Railway Pattern + Proctoring) -->
        @if (attemptModalExam(); as aEx) {
          <div
            role="dialog"
            aria-modal="true"
            style="position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 9999; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; user-select: none;"
            (copy)="$event.preventDefault()"
            (cut)="$event.preventDefault()"
            (paste)="$event.preventDefault()"
            (contextmenu)="$event.preventDefault()"
          >
            <!-- CBT Top Header Bar -->
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; background: #0f172a; color: #f8fafc; flex-shrink: 0;">
              <div>
                <h3 style="margin: 0; color: #ffffff; font-size: 17px;">{{ aEx.title }} &mdash; {{ aEx.subject }}</h3>
                <p style="margin: 2px 0 0; color: #94a3b8; font-size: 12px;">
                  {{ aEx.academicUnit.name }} &bull; {{ aEx.examType }} &bull; Max Marks: {{ aEx.maxMarks }}
                  @if ((aEx.negativeMarks ?? 0) > 0) {
                    &bull; Negative: -{{ aEx.negativeMarks }} / wrong
                  }
                  &bull; Fullscreen Proctored CBT
                </p>
              </div>
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="background: #1e293b; border: 1px solid #334155; padding: 6px 12px; border-radius: 8px; text-align: center;">
                  <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8;">Warnings</div>
                  <strong style="font-size: 14px;" [style.color]="proctorViolations() > 0 ? '#f87171' : '#4ade80'">
                    {{ proctorViolations() }} / 3
                  </strong>
                </div>
                <div style="background: #1e293b; border: 1px solid #334155; padding: 6px 14px; border-radius: 8px; text-align: center;">
                  <div style="font-size: 10px; text-transform: uppercase; color: #94a3b8;">Time Left</div>
                  <strong style="font-size: 17px; font-variant-numeric: tabular-nums;" [style.color]="remainingSeconds() <= 60 ? '#f87171' : '#38bdf8'">
                    {{ formattedCbtTimer }}
                  </strong>
                </div>
                @if (!isFullscreen()) {
                  <button type="button" class="mn-sa-btn-approve" (click)="requestCbtFullscreen()">
                    Enter Fullscreen
                  </button>
                }
                <button type="button" class="mn-sa-btn-suspend" (click)="closeAttemptModal()">Exit CBT</button>
              </div>
            </div>

            @if (!isFullscreen()) {
              <div style="background: #fffbeb; border-bottom: 1px solid #fde68a; color: #92400e; padding: 8px 24px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; flex-shrink: 0;">
                <span><strong>Fullscreen Required:</strong> Stay in fullscreen mode during the test/exam. Exiting fullscreen counts as a proctoring warning.</span>
                <button type="button" class="mn-sa-btn-view" (click)="requestCbtFullscreen()">Re-enter Fullscreen</button>
              </div>
            }

            @if (cameraError()) {
              <div style="background: #fef2f2; border-bottom: 1px solid #fecaca; color: #991b1b; padding: 8px 24px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; flex-shrink: 0;">
                <span><strong>Camera Proctoring Notice:</strong> {{ cameraError() }}</span>
                <button type="button" class="mn-sa-btn-view" (click)="startProctorCamera(aEx.proctoringRequired !== false)">Retry Camera</button>
              </div>
            }

            <!-- Split CBT Body: Left Question Area, Right Camera + Question Palette -->
            <div style="display: grid; grid-template-columns: 1fr 320px; flex: 1; min-height: 0; overflow: hidden;">
              <!-- Left: Single Question View -->
              <div style="padding: 28px 32px; overflow-y: auto; display: flex; flex-direction: column; justify-content: space-between; border-right: 1px solid #e2e8f0; background: #ffffff;">
                @if (currentCbtQuestion; as q) {
                  <div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0;">
                      <strong style="font-size: 16px; color: #0f172a;">Question No. {{ currentQuestionIndex() + 1 }} of {{ examQuestions().length }}</strong>
                      <span class="mn-sa-cat-badge">+{{ q.marks }} mark(s) @if ((aEx.negativeMarks ?? 0) > 0) { / -{{ aEx.negativeMarks }} }</span>
                    </div>
                    <p style="font-size: 16px; font-weight: 500; color: #0f172a; margin-bottom: 20px; line-height: 1.6;">
                      {{ q.questionText }}
                    </p>
                    <div style="display: flex; flex-direction: column; gap: 12px;">
                      @for (opt of ['A', 'B', 'C', 'D']; track opt) {
                        <label
                          style="display: flex; align-items: center; gap: 12px; cursor: pointer; font-size: 15px; padding: 14px 16px; border-radius: 10px; border: 1px solid #cbd5e1;"
                          [style.background]="attemptAnswers[q.id] === opt ? '#eff6ff' : '#ffffff'"
                          [style.borderColor]="attemptAnswers[q.id] === opt ? '#0077FF' : '#cbd5e1'"
                        >
                          <input
                            type="radio"
                            [name]="'ans-' + q.id"
                            [value]="opt"
                            [checked]="attemptAnswers[q.id] === opt"
                            (change)="setAttemptAnswer(q.id, opt)"
                          />
                          <span>
                            <strong>({{ opt }})</strong>
                            {{ opt === 'A' ? q.optionA : opt === 'B' ? q.optionB : opt === 'C' ? q.optionC : q.optionD }}
                          </span>
                        </label>
                      }
                    </div>
                  </div>

                  <!-- SSC / Railway CBT Action Bar -->
                  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0;">
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                      <button type="button" class="mn-sa-btn-view" [disabled]="currentQuestionIndex() === 0" (click)="goToQuestion(currentQuestionIndex() - 1)">
                        Previous
                      </button>
                      <button type="button" class="mn-sa-btn-view" (click)="clearCurrentResponse()">
                        Clear Response
                      </button>
                      <button type="button" class="mn-sa-btn-view" style="border-color: #7c3aed; color: #6d28d9;" (click)="markForReviewAndNext()">
                        Mark for Review &amp; Next
                      </button>
                    </div>
                    <button type="button" class="mn-sa-btn-approve" (click)="saveAndNext()">
                      {{ currentQuestionIndex() + 1 < examQuestions().length ? 'Save & Next' : 'Save Response' }}
                    </button>
                  </div>
                } @else {
                  <p class="mn-sa-empty">No questions available for this test/exam yet.</p>
                }
              </div>

              <!-- Right: Live Camera Feed + Question Palette -->
              <div style="background: #f8fafc; padding: 18px; display: flex; flex-direction: column; justify-content: space-between; overflow-y: auto;">
                <div>
                  <!-- Live Camera Box -->
                  <div style="margin-bottom: 14px; background: #0f172a; border-radius: 10px; overflow: hidden; border: 1px solid #cbd5e1;">
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 5px 10px; background: #1e293b; color: #f8fafc; font-size: 11px;">
                      <span>Live Proctoring Camera</span>
                      <span [style.color]="cameraActive() ? '#4ade80' : '#f87171'">
                        {{ cameraActive() ? 'LIVE' : 'OFF' }}
                      </span>
                    </div>
                    <video #proctorVideo autoplay muted playsinline style="width: 100%; height: 155px; object-fit: cover; display: block; background: #020617;"></video>
                  </div>

                  <!-- Palette Legend -->
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; margin-bottom: 14px;">
                    <span><strong style="color: #16a34a;">&#9632;</strong> Answered ({{ cbtStats.answered }})</span>
                    <span><strong style="color: #dc2626;">&#9632;</strong> Not Answered ({{ cbtStats.unanswered }})</span>
                    <span><strong style="color: #7c3aed;">&#9632;</strong> Marked ({{ cbtStats.marked }})</span>
                    <span><strong style="color: #64748b;">&#9632;</strong> Not Visited ({{ cbtStats.notVisited }})</span>
                  </div>

                  <!-- Question Number Palette -->
                  <div style="font-size: 13px; font-weight: 600; margin-bottom: 10px; color: #334155;">Question Palette</div>
                  <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px;">
                    @for (q of examQuestions(); track q.id; let idx = $index) {
                      <button
                        type="button"
                        (click)="goToQuestion(idx)"
                        style="height: 36px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: 2px solid transparent;"
                        [style.background]="getQuestionPaletteColor(q).bg"
                        [style.color]="getQuestionPaletteColor(q).fg"
                        [style.borderColor]="currentQuestionIndex() === idx ? '#0f172a' : 'transparent'"
                      >
                        {{ idx + 1 }}
                      </button>
                    }
                  </div>
                </div>

                <button
                  type="button"
                  class="mn-sa-save-btn"
                  style="width: 100%; margin-top: 18px; padding: 12px;"
                  [disabled]="isSubmittingAttempt() || examQuestions().length === 0 || (aEx.proctoringRequired !== false && !cameraActive())"
                  (click)="showSubmitConfirm.set(true)"
                >
                  {{ isSubmittingAttempt() ? 'Submitting...' : 'Final Submit Exam' }}
                </button>
              </div>
            </div>

            <!-- Pre-Submit Summary Confirmation Overlay -->
            @if (showSubmitConfirm()) {
              <div style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.72); display: flex; align-items: center; justify-content: center; z-index: 10000;">
                <div class="mn-sa-modal" style="max-width: 480px; width: 92vw;">
                  <h3>Confirm Final Submission</h3>
                  <p>Review your attempt summary before submitting <strong>{{ aEx.title }}</strong>.</p>
                  <div class="mn-sa-health-list" style="margin: 14px 0;">
                    <div class="mn-sa-health-row"><span>Total Questions</span><strong>{{ examQuestions().length }}</strong></div>
                    <div class="mn-sa-health-row"><span>Answered</span><strong style="color: #16a34a;">{{ cbtStats.answered }}</strong></div>
                    <div class="mn-sa-health-row"><span>Marked for Review</span><strong style="color: #7c3aed;">{{ cbtStats.marked }}</strong></div>
                    <div class="mn-sa-health-row"><span>Not Answered / Not Visited</span><strong style="color: #dc2626;">{{ cbtStats.unanswered + cbtStats.notVisited }}</strong></div>
                    <div class="mn-sa-health-row"><span>Proctoring Warnings</span><strong>{{ proctorViolations() }} / 3</strong></div>
                    <div class="mn-sa-health-row"><span>Time Remaining</span><strong>{{ formattedCbtTimer }}</strong></div>
                  </div>
                  <div class="mn-sa-modal-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="showSubmitConfirm.set(false)">Back to Questions</button>
                    <button type="button" class="mn-sa-save-btn" [disabled]="isSubmittingAttempt()" (click)="submitStudentAttempt(false)">
                      {{ isSubmittingAttempt() ? 'Submitting...' : 'Confirm & Submit Now' }}
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }

        <!-- MODAL: Student Attempt Summary (Only Marked vs Unattempted — Correct Answers Hidden) -->
        @if (attemptSummaryExam(); as sEx) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="attemptSummaryExam.set(null)">
            <div class="mn-sa-modal" style="max-width: 720px; width: 94vw;" (click)="$event.stopPropagation()">
              <h3>Attempt Summary: {{ sEx.title }} &mdash; {{ sEx.subject }}</h3>
              <p>Shows only the options you marked vs unattempted questions. Correct answers are hidden.</p>

              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 12px 0;">
                <div style="padding: 10px 12px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; text-align: center;">
                  <div style="font-size: 11px; color: #64748b;">Total Questions</div>
                  <strong style="font-size: 18px; color: #0f172a;">{{ attemptSummaryCounts.total }}</strong>
                </div>
                <div style="padding: 10px 12px; border-radius: 8px; background: #eff6ff; border: 1px solid #bfdbfe; text-align: center;">
                  <div style="font-size: 11px; color: #6D28D9;">Marked / Attempted</div>
                  <strong style="font-size: 18px; color: #6D28D9;">{{ attemptSummaryCounts.marked }}</strong>
                </div>
                <div style="padding: 10px 12px; border-radius: 8px; background: #fef2f2; border: 1px solid #fecaca; text-align: center;">
                  <div style="font-size: 11px; color: #b91c1c;">Not Attempted</div>
                  <strong style="font-size: 18px; color: #b91c1c;">{{ attemptSummaryCounts.unattempted }}</strong>
                </div>
              </div>

              <div class="mn-sa-health-list" style="max-height: 380px; overflow-y: auto;">
                @for (q of examQuestions(); track q.id; let idx = $index) {
                  <div class="mn-sa-health-row" style="flex-direction: column; align-items: stretch; gap: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                      <strong>Q{{ idx + 1 }}. {{ q.questionText }}</strong>
                      @if (attemptSummaryMap()[q.id]; as chosen) {
                        <span class="mn-sa-cat-badge" style="background: #dbeafe; color: #6D28D9;">Marked: {{ chosen }}</span>
                      } @else {
                        <span class="mn-sa-cat-badge" style="background: #fee2e2; color: #b91c1c;">Not Attempted</span>
                      }
                    </div>
                    <div class="mn-sa-form-grid" style="gap: 6px;">
                      @for (opt of ['A', 'B', 'C', 'D']; track opt) {
                        <div
                          style="padding: 6px 10px; border-radius: 6px; font-size: 13px; border: 1px solid #e2e8f0;"
                          [style.background]="attemptSummaryMap()[q.id] === opt ? '#eff6ff' : '#ffffff'"
                          [style.borderColor]="attemptSummaryMap()[q.id] === opt ? '#0077FF' : '#e2e8f0'"
                        >
                          <strong>({{ opt }})</strong>
                          {{ opt === 'A' ? q.optionA : opt === 'B' ? q.optionB : opt === 'C' ? q.optionC : q.optionD }}
                        </div>
                      }
                    </div>
                  </div>
                } @empty {
                  <p class="mn-sa-empty">No questions found for this attempt.</p>
                }
              </div>

              <div class="mn-sa-modal-actions" style="margin-top: 14px;">
                <span class="mn-sa-muted-lbl" style="font-size: 12px; margin-right: auto;">
                  {{ sEx.resultPublished ? 'Result is published — click View Score for marks.' : 'Result is pending publication by Teacher / Admin.' }}
                </span>
                <button type="button" class="mn-sa-btn-view" (click)="attemptSummaryExam.set(null)">Close</button>
              </div>
            </div>
          </div>
        }

        <!-- MODAL: Class / Batch Roster -->
        @if (rosterUnit(); as rUnit) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="rosterUnit.set(null)">
            <div class="mn-sa-modal" style="max-width: 620px;" (click)="$event.stopPropagation()">
              <div>
                <h3>{{ rUnit.name }} &mdash; Enrolled Students ({{ getUnitEnrollments(rUnit.id).length }})</h3>
                <p>Assigned Teacher: {{ rUnit.teacher?.fullName || 'Unassigned' }}</p>
              </div>

              <div class="mn-sa-table-wrap" style="max-height: 300px; overflow-y: auto;">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      @if (mode === 'admin') {
                        <th>Action</th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (enr of getUnitEnrollments(rUnit.id); track enr.id) {
                      <tr>
                        <td><strong>{{ enr.student.fullName }}</strong></td>
                        <td>{{ enr.student.email }}</td>
                        @if (mode === 'admin') {
                          <td>
                            <button type="button" class="mn-sa-btn-suspend" (click)="unenrollStudent(enr.id)">
                              Remove
                            </button>
                          </td>
                        }
                      </tr>
                    } @empty {
                      <tr>
                        <td [attr.colspan]="mode === 'admin' ? 3 : 2" class="mn-sa-empty">
                          No students enrolled in {{ rUnit.name }} yet.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="mn-sa-modal-actions">
                <button type="button" class="mn-sa-btn-view" (click)="rosterUnit.set(null)">Close</button>
                @if (canManageAcademics) {
                  <button
                    type="button"
                    class="mn-sa-save-btn"
                    (click)="enrollUnitId = rUnit.id; rosterUnit.set(null); openModal('enroll')"
                  >
                    + Enroll Student
                  </button>
                }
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
                    <input id="fe-due" name="feeDueDate" type="date" [min]="todayDate" [(ngModel)]="feeDueDate" class="mn-sa-input" />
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

        <!-- TAB 5: Timetable -->
        @if (activeTab() === 'timetable') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Weekly Timetable ({{ filteredTimetable.length }})</h3>
                <p>Class schedule, timings, rooms, and assigned faculty.</p>
              </div>
              <div class="mn-sa-controls">
                <select class="mn-sa-select" [(ngModel)]="ttFilterDay" aria-label="Filter by day">
                  <option value="ALL">All Days</option>
                  <option value="MONDAY">Monday</option>
                  <option value="TUESDAY">Tuesday</option>
                  <option value="WEDNESDAY">Wednesday</option>
                  <option value="THURSDAY">Thursday</option>
                  <option value="FRIDAY">Friday</option>
                  <option value="SATURDAY">Saturday</option>
                </select>
                @if (canManageAcademics) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('timetable')">
                    + Add Schedule Slot
                  </button>
                }
              </div>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Subject</th>
                    <th>{{ unitSingularLabel }}</th>
                    <th>Teacher / Room</th>
                    @if (canManageAcademics) {
                      <th>Action</th>
                    }
                  </tr>
                </thead>
                <tbody>
                  @for (slot of filteredTimetable; track slot.id) {
                    <tr>
                      <td><span class="mn-sa-cat-badge">{{ slot.dayOfWeek }}</span></td>
                      <td><strong>{{ slot.startTime }} - {{ slot.endTime }}</strong></td>
                      <td><strong>{{ slot.subject }}</strong></td>
                      <td>{{ slot.academicUnit.name }}</td>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ slot.teacher?.fullName || 'Faculty' }}</strong>
                          <span>{{ slot.room || 'Room TBD' }}</span>
                        </div>
                      </td>
                      @if (canManageAcademics) {
                        <td>
                          <button type="button" class="mn-sa-btn-suspend" (click)="deleteTimetable(slot.id)">Delete</button>
                        </td>
                      }
                    </tr>
                  } @empty {
                    <tr>
                      <td [attr.colspan]="canManageAcademics ? 6 : 5" class="mn-sa-empty">No timetable slots scheduled yet.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 6: Assignments & Homework -->
        @if (activeTab() === 'assignments') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Assignments &amp; Homework ({{ filteredAssignments.length }})</h3>
                <p>{{ isStudentOrParent ? 'Submit your homework and view teacher feedback.' : 'Post assignments and grade student submissions.' }}</p>
              </div>
              <div class="mn-sa-controls">
                <input type="search" class="mn-sa-input" [(ngModel)]="searchAssignTerm" placeholder="Search title, subject..." />
                @if (canManageAcademics) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('assignment')">
                    + Create Assignment
                  </button>
                }
              </div>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Title &amp; Subject</th>
                    <th>{{ unitSingularLabel }}</th>
                    <th>Due Date</th>
                    <th>{{ isStudentOrParent ? 'My Status' : 'Submissions' }}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (asg of filteredAssignments; track asg.id) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ asg.title }}</strong>
                          <span>{{ asg.subject }} &bull; Max {{ asg.maxMarks }} marks</span>
                        </div>
                      </td>
                      <td>{{ asg.academicUnit.name }}</td>
                      <td>{{ asg.dueDate }}</td>
                      <td>
                        @if (isStudentOrParent) {
                          @if (asg.submissions?.[0]; as mySub) {
                            <span class="mn-sa-status is-active">
                              {{ mySub.marksObtained !== null && mySub.marksObtained !== undefined ? 'Graded: ' + mySub.marksObtained + '/' + asg.maxMarks : 'Submitted' }}
                            </span>
                          } @else {
                            <span class="mn-sa-status is-pending">Pending</span>
                          }
                        } @else {
                          <strong>{{ asg._count?.submissions ?? 0 }}</strong>
                        }
                      </td>
                      <td>
                        <div class="mn-sa-action-row">
                          @if (canManageAcademics) {
                            <button type="button" class="mn-sa-btn-view" (click)="openSubmissionsModal(asg)">
                              Submissions
                            </button>
                            <button type="button" class="mn-sa-btn-suspend" (click)="deleteAssignment(asg.id)">
                              Delete
                            </button>
                          } @else if (mode === 'student') {
                            <button type="button" class="mn-sa-btn-approve" (click)="openSubmitAssignmentModal(asg)">
                              {{ asg.submissions?.length ? 'Update Submission' : 'Submit Work' }}
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No assignments posted yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 7: Study Materials & Notes -->
        @if (activeTab() === 'materials') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Study Materials &amp; Notes ({{ filteredMaterials.length }})</h3>
                <p>Lecture notes, syllabus PDFs, and reference links.</p>
              </div>
              <div class="mn-sa-controls">
                <input type="search" class="mn-sa-input" [(ngModel)]="searchMaterialTerm" placeholder="Search title, subject..." />
                @if (canManageAcademics) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('material')">
                    + Add Material
                  </button>
                }
              </div>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Title &amp; Subject</th>
                    <th>{{ unitSingularLabel }}</th>
                    <th>Shared By</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (mat of filteredMaterials; track mat.id) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ mat.title }}</strong>
                          <span>{{ mat.subject }}{{ mat.description ? ' • ' + mat.description : '' }}</span>
                        </div>
                      </td>
                      <td>{{ mat.academicUnit.name }}</td>
                      <td>{{ mat.uploadedBy?.fullName || 'Faculty' }}</td>
                      <td>
                        <div class="mn-sa-action-row">
                          <a [href]="mat.resourceUrl" target="_blank" rel="noopener" class="mn-sa-btn-view">Open Resource</a>
                          @if (canManageAcademics) {
                            <button type="button" class="mn-sa-btn-suspend" (click)="deleteMaterial(mat.id)">Delete</button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="mn-sa-empty">No study materials shared yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 8: Campus Notices -->
        @if (activeTab() === 'notices') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Campus Notices &amp; Announcements ({{ notices().length }})</h3>
                <p>Important updates for students, teachers, and parents.</p>
              </div>
              @if (canManageAcademics) {
                <button type="button" class="mn-sa-save-btn" (click)="openModal('notice')">
                  + Post Notice
                </button>
              }
            </div>
            <div class="mn-sa-health-list">
              @for (n of notices(); track n.id) {
                <div class="mn-sa-health-row">
                  <div>
                    <strong>
                      {{ n.title }}
                      @if (n.priority === 'URGENT') {
                        <span class="mn-sa-status is-rejected" style="margin-left: 8px;">URGENT</span>
                      }
                    </strong>
                    <span>{{ n.message }}</span>
                    <small class="mn-sa-muted-lbl" style="display: block; margin-top: 4px;">
                      Audience: {{ n.audience }}{{ n.academicUnit ? ' • ' + n.academicUnit.name : '' }} &bull; By {{ n.postedBy?.fullName || 'Admin' }} &bull; {{ n.createdAt | date: 'mediumDate' }}
                    </small>
                  </div>
                  @if (canManageAcademics) {
                    <button type="button" class="mn-sa-btn-suspend" (click)="deleteNotice(n.id)">Delete</button>
                  }
                </div>
              } @empty {
                <p class="mn-sa-empty">No notices posted yet.</p>
              }
            </div>
          </div>
        }

        <!-- MODAL: Add Timetable Slot -->
        @if (activeModal() === 'timetable') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 560px;" (click)="$event.stopPropagation()">
              <h3>Add Timetable Slot</h3>
              <form class="mn-sa-form" (ngSubmit)="createTimetable()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="tt-unit">{{ unitSingularLabel }}</label>
                    <select id="tt-unit" name="ttUnitId" [(ngModel)]="ttUnitId" class="mn-sa-select">
                      <option value="">Select {{ unitSingularLabel }}</option>
                      @for (u of displayUnits; track u.id) {
                        <option [value]="u.id">{{ u.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="tt-day">Day</label>
                    <select id="tt-day" name="ttDay" [(ngModel)]="ttDay" class="mn-sa-select">
                      <option value="MONDAY">Monday</option>
                      <option value="TUESDAY">Tuesday</option>
                      <option value="WEDNESDAY">Wednesday</option>
                      <option value="THURSDAY">Thursday</option>
                      <option value="FRIDAY">Friday</option>
                      <option value="SATURDAY">Saturday</option>
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="tt-start">Start Time</label>
                    <input id="tt-start" name="ttStart" type="time" [(ngModel)]="ttStart" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="tt-end">End Time</label>
                    <input id="tt-end" name="ttEnd" type="time" [(ngModel)]="ttEnd" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="tt-subj">Subject</label>
                    <input id="tt-subj" name="ttSubject" [(ngModel)]="ttSubject" class="mn-sa-input" placeholder="e.g. Physics" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="tt-room">Room / Lab (Optional)</label>
                    <input id="tt-room" name="ttRoom" [(ngModel)]="ttRoom" class="mn-sa-input" placeholder="e.g. Room 204" />
                  </div>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Add Slot</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Create Assignment -->
        @if (activeModal() === 'assignment') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 560px;" (click)="$event.stopPropagation()">
              <h3>Create Assignment</h3>
              <form class="mn-sa-form" (ngSubmit)="createAssignment()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="asg-unit">{{ unitSingularLabel }}</label>
                    <select id="asg-unit" name="asgUnitId" [(ngModel)]="asgUnitId" class="mn-sa-select">
                      <option value="">Select {{ unitSingularLabel }}</option>
                      @for (u of displayUnits; track u.id) {
                        <option [value]="u.id">{{ u.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="asg-subj">Subject</label>
                    <input id="asg-subj" name="asgSubject" [(ngModel)]="asgSubject" class="mn-sa-input" placeholder="e.g. Data Structures" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="asg-title">Title</label>
                    <input id="asg-title" name="asgTitle" [(ngModel)]="asgTitle" class="mn-sa-input" placeholder="Assignment title" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="asg-due">Due Date</label>
                    <input id="asg-due" name="asgDueDate" type="date" [min]="todayDate" [(ngModel)]="asgDueDate" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="asg-max">Max Marks</label>
                    <input id="asg-max" name="asgMaxMarks" type="number" min="1" [(ngModel)]="asgMaxMarks" class="mn-sa-input" />
                  </div>
                </div>
                <div class="mn-sa-field">
                  <label for="asg-desc">Instructions (Optional)</label>
                  <textarea id="asg-desc" name="asgDescription" rows="3" [(ngModel)]="asgDescription" class="mn-sa-textarea" placeholder="Instructions for students..."></textarea>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Create Assignment</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Student Submit Assignment -->
        @if (submitAssignmentTarget(); as subTarget) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="submitAssignmentTarget.set(null)">
            <div class="mn-sa-modal" style="max-width: 560px;" (click)="$event.stopPropagation()">
              <h3>Submit: {{ subTarget.title }}</h3>
              <p>{{ subTarget.subject }} &bull; Due: {{ subTarget.dueDate }}</p>
              <form class="mn-sa-form" (ngSubmit)="submitStudentAssignment()">
                <div class="mn-sa-field">
                  <label for="sub-text">Your Answer / Notes</label>
                  <textarea id="sub-text" name="subText" rows="4" [(ngModel)]="subText" class="mn-sa-textarea" placeholder="Write your solution or summary..."></textarea>
                </div>
                <div class="mn-sa-field">
                  <label for="sub-url">Attachment / Drive Link (Optional)</label>
                  <input id="sub-url" name="subUrl" [(ngModel)]="subUrl" class="mn-sa-input" placeholder="https://..." />
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="submitAssignmentTarget.set(null)">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Submit Assignment</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: View & Grade Submissions -->
        @if (submissionsAssignment(); as sAsg) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="submissionsAssignment.set(null)">
            <div class="mn-sa-modal" style="max-width: 680px;" (click)="$event.stopPropagation()">
              <h3>Submissions: {{ sAsg.title }} (Max {{ sAsg.maxMarks }})</h3>
              <div class="mn-sa-health-list" style="max-height: 360px; overflow-y: auto;">
                @for (sub of assignmentSubmissions(); track sub.id) {
                  <div class="mn-sa-health-row" style="flex-direction: column; align-items: stretch; gap: 8px;">
                    <div>
                      <strong>{{ sub.student?.fullName }} ({{ sub.student?.email }})</strong>
                      <span>{{ sub.submissionText }}</span>
                      @if (sub.attachmentUrl) {
                        <a [href]="sub.attachmentUrl" target="_blank" rel="noopener" class="mn-sa-btn-link" style="display: block; margin-top: 4px;">Open Attachment</a>
                      }
                    </div>
                    <div class="mn-sa-controls">
                      <input type="number" class="mn-sa-input" style="width: 100px;" min="0" [max]="sAsg.maxMarks" [(ngModel)]="subGradeMarks[sub.id]" placeholder="Marks" />
                      <input type="text" class="mn-sa-input" style="flex: 1;" [(ngModel)]="subGradeFeedback[sub.id]" placeholder="Feedback (optional)" />
                      <button type="button" class="mn-sa-btn-approve" (click)="gradeSubmission(sub.id)">Save Grade</button>
                    </div>
                  </div>
                } @empty {
                  <p class="mn-sa-empty">No student submissions yet.</p>
                }
              </div>
              <div class="mn-sa-modal-actions">
                <button type="button" class="mn-sa-btn-view" (click)="submissionsAssignment.set(null)">Close</button>
              </div>
            </div>
          </div>
        }

        <!-- MODAL: Add Study Material -->
        @if (activeModal() === 'material') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 540px;" (click)="$event.stopPropagation()">
              <h3>Share Study Material / Notes</h3>
              <form class="mn-sa-form" (ngSubmit)="createMaterial()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="mat-unit">{{ unitSingularLabel }}</label>
                    <select id="mat-unit" name="matUnitId" [(ngModel)]="matUnitId" class="mn-sa-select">
                      <option value="">Select {{ unitSingularLabel }}</option>
                      @for (u of displayUnits; track u.id) {
                        <option [value]="u.id">{{ u.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="mat-subj">Subject</label>
                    <input id="mat-subj" name="matSubject" [(ngModel)]="matSubject" class="mn-sa-input" placeholder="e.g. Chemistry" />
                  </div>
                </div>
                <div class="mn-sa-field">
                  <label for="mat-title">Title</label>
                  <input id="mat-title" name="matTitle" [(ngModel)]="matTitle" class="mn-sa-input" placeholder="e.g. Chapter 4 Lecture Notes" />
                </div>
                <div class="mn-sa-field">
                  <label for="mat-url">Resource / PDF URL</label>
                  <input id="mat-url" name="matUrl" [(ngModel)]="matUrl" class="mn-sa-input" placeholder="https://..." />
                </div>
                <div class="mn-sa-field">
                  <label for="mat-desc">Description (Optional)</label>
                  <input id="mat-desc" name="matDesc" [(ngModel)]="matDesc" class="mn-sa-input" placeholder="Brief summary" />
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Share Material</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Post Notice -->
        @if (activeModal() === 'notice') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 540px;" (click)="$event.stopPropagation()">
              <h3>Post Campus Notice</h3>
              <form class="mn-sa-form" (ngSubmit)="createNotice()">
                <div class="mn-sa-field">
                  <label for="nt-title">Title</label>
                  <input id="nt-title" name="noticeTitle" [(ngModel)]="noticeTitle" class="mn-sa-input" placeholder="Notice title" />
                </div>
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="nt-aud">Audience</label>
                    <select id="nt-aud" name="noticeAudience" [(ngModel)]="noticeAudience" class="mn-sa-select">
                      <option value="ALL">All (Teachers &amp; Students)</option>
                      <option value="STUDENTS">Students Only</option>
                      <option value="TEACHERS">Teachers Only</option>
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="nt-pri">Priority</label>
                    <select id="nt-pri" name="noticePriority" [(ngModel)]="noticePriority" class="mn-sa-select">
                      <option value="NORMAL">Normal</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                </div>
                <div class="mn-sa-field">
                  <label for="nt-msg">Message</label>
                  <textarea id="nt-msg" name="noticeMessage" rows="3" [(ngModel)]="noticeMessage" class="mn-sa-textarea" placeholder="Announcement details..."></textarea>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Post Notice</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- TAB 9: Approval Workflows -->
        @if (activeTab() === 'approvals') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Approval Workflows ({{ approvals().length }})</h3>
                <p>Separation of duties: creators cannot verify or approve their own requests.</p>
              </div>
              <button type="button" class="mn-sa-save-btn" (click)="openModal('approval')">
                + New Approval Request
              </button>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Workflow</th>
                    <th>Requested By</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (req of approvals(); track req.id) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ req.title }}</strong>
                          <span>{{ req.description || req.resourceType }}</span>
                          @if (req.rejectionReason) {
                            <small style="color: var(--mn-red);">Reason: {{ req.rejectionReason }}</small>
                          }
                        </div>
                      </td>
                      <td><span class="mn-sa-cat-badge">{{ req.workflowType }}</span></td>
                      <td>{{ req.requestedBy.fullName }}</td>
                      <td>
                        <span
                          class="mn-sa-status"
                          [class.is-active]="req.status === 'APPROVED'"
                          [class.is-pending]="req.status === 'PENDING' || req.status === 'VERIFIED'"
                          [class.is-rejected]="req.status === 'REJECTED'"
                        >
                          {{ req.status }}
                        </span>
                      </td>
                      <td>
                        <div class="mn-sa-action-row">
                          @if (canReviewApprovals && req.requestedBy.id !== user.id) {
                            @if (req.status === 'PENDING') {
                              <button type="button" class="mn-sa-btn-view" (click)="verifyApproval(req.id)">Verify</button>
                            }
                            @if (req.status === 'PENDING' || req.status === 'VERIFIED') {
                              <button type="button" class="mn-sa-btn-approve" (click)="approveRequest(req.id)">Approve</button>
                              <button type="button" class="mn-sa-btn-suspend" (click)="rejectRequest(req.id)">Reject</button>
                            }
                          } @else {
                            <span class="mn-sa-muted-lbl">
                              {{ req.requestedBy.id === user.id ? 'Your Request' : req.status }}
                            </span>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No approval requests submitted yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 10: My Responsibilities & Centralized Matrix -->
        @if (activeTab() === 'responsibilities') {
          <div class="mn-sa-workspace">
            @if (myResponsibilityProfile(); as prof) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head">
                  <div>
                    <h3>{{ prof.title }} &mdash; Strict Responsibility Scope ({{ prof.scope }})</h3>
                    <p>Clearly separated duties and boundaries for your role.</p>
                  </div>
                  <span class="mn-sa-cat-badge">{{ prof.roleKey }}</span>
                </div>
                <div class="mn-sa-detail-grid">
                  <div>
                    <span>Responsible For</span>
                    <strong>{{ prof.responsibleFor.join(' • ') || '—' }}</strong>
                  </div>
                  <div>
                    <span>Can Create</span>
                    <strong>{{ prof.canCreate.join(' • ') || 'None' }}</strong>
                  </div>
                  <div>
                    <span>Can Modify</span>
                    <strong>{{ prof.canModify.join(' • ') || 'None' }}</strong>
                  </div>
                  <div>
                    <span>Can Approve</span>
                    <strong>{{ prof.canApprove.join(' • ') || 'None' }}</strong>
                  </div>
                  <div>
                    <span>View Only</span>
                    <strong>{{ prof.viewOnly.join(' • ') || 'None' }}</strong>
                  </div>
                  <div>
                    <span>Restricted From</span>
                    <strong>{{ prof.restrictedFrom.join(' • ') || 'None' }}</strong>
                  </div>
                </div>
              </div>
            }

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Centralized Institution Responsibility Matrix</h3>
                  <p>Single source of truth for ownership, operations, approvals, and scope rules.</p>
                </div>
              </div>
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Module</th>
                      <th>Owner</th>
                      <th>Daily Operators</th>
                      <th>Approvers</th>
                      <th>Scope &amp; Workflow</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (rule of responsibilityMatrix(); track rule.moduleKey) {
                      <tr>
                        <td><strong>{{ rule.moduleName }}</strong></td>
                        <td><span class="mn-sa-cat-badge">{{ rule.ownerRole }}</span></td>
                        <td>{{ rule.dailyOperatorRoles.join(', ') }}</td>
                        <td>{{ rule.approverRoles.join(', ') }}</td>
                        <td>
                          <div class="mn-sa-org-cell">
                            <strong>{{ rule.approvalChain }}</strong>
                            <span>{{ rule.scopeRule }}</span>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        }

        <!-- MODAL: New Approval Request -->
        @if (activeModal() === 'approval') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 540px;" (click)="$event.stopPropagation()">
              <h3>Submit Approval Request</h3>
              <form class="mn-sa-form" (ngSubmit)="createApproval()">
                <div class="mn-sa-field">
                  <label for="ap-type">Workflow Type</label>
                  <select id="ap-type" name="appWorkflowType" [(ngModel)]="appWorkflowType" class="mn-sa-select">
                    <option value="LEAVE_REQUEST">Leave Request</option>
                    <option value="EXAM_RESULT_PUBLISH">Exam Result Publication</option>
                    <option value="FEE_REFUND">Fee Refund Request</option>
                    <option value="BRANCH_CREATE">New Branch Request</option>
                    <option value="POLICY_CHANGE">Organization Policy Change</option>
                  </select>
                </div>
                <div class="mn-sa-field">
                  <label for="ap-title">Request Title</label>
                  <input id="ap-title" name="appTitle" [(ngModel)]="appTitle" class="mn-sa-input" placeholder="e.g. Medical Leave for 2 Days" />
                </div>
                <div class="mn-sa-field">
                  <label for="ap-desc">Details / Justification</label>
                  <textarea id="ap-desc" name="appDescription" rows="3" [(ngModel)]="appDescription" class="mn-sa-textarea" placeholder="Provide details for the reviewer..."></textarea>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Submit Request</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Parent-Student Linking (Admin) -->
        @if (activeModal() === 'parentLink') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 640px;" (click)="$event.stopPropagation()">
              <div>
                <h3>Parent-Student Links ({{ parentLinks().length }})</h3>
                <p>Parents can only view records of students explicitly linked to them.</p>
              </div>
              <form class="mn-sa-form" (ngSubmit)="createParentLink()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="pl-par">Parent</label>
                    <select id="pl-par" name="linkParentId" [(ngModel)]="linkParentId" class="mn-sa-select">
                      <option value="">Select Parent</option>
                      @for (p of parents(); track p.userId) {
                        <option [value]="p.userId">{{ p.fullName }} ({{ p.email }})</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="pl-stu">Student</label>
                    <select id="pl-stu" name="linkStudentId" [(ngModel)]="linkStudentId" class="mn-sa-select">
                      <option value="">Select Student</option>
                      @for (s of students(); track s.userId) {
                        <option [value]="s.userId">{{ s.fullName }} ({{ s.email }})</option>
                      }
                    </select>
                  </div>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="submit" class="mn-sa-save-btn">+ Link Parent &amp; Student</button>
                </div>
              </form>
              <div class="mn-sa-table-wrap" style="max-height: 220px; overflow-y: auto;">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Parent</th>
                      <th>Linked Student</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (lnk of parentLinks(); track lnk.id) {
                      <tr>
                        <td><strong>{{ lnk.parent.fullName }}</strong></td>
                        <td>{{ lnk.student.fullName }}</td>
                        <td>
                          <button type="button" class="mn-sa-btn-suspend" (click)="deleteParentLink(lnk.id)">Unlink</button>
                        </td>
                      </tr>
                    } @empty {
                      <tr><td colspan="3" class="mn-sa-empty">No parent-student links configured yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
              <div class="mn-sa-modal-actions">
                <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Close</button>
              </div>
            </div>
          </div>
        }

        <!-- TAB 11: Live Classroom System -->
        @if (activeTab() === 'liveClasses') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Live Classes ({{ liveClasses().length }})</h3>
                <p>Live classroom between Host (Teacher) and enrolled Students — with auto-recording &amp; playback.</p>
              </div>
              @if (canManageAcademics) {
                <button type="button" class="mn-sa-save-btn" (click)="openModal('liveClass')">
                  + Schedule Live Class
                </button>
              }
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Session &amp; Subject</th>
                    <th>{{ unitSingularLabel }}</th>
                    <th>Schedule</th>
                    <th>Room &amp; Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (lc of liveClasses(); track lc.id) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ lc.title }}</strong>
                          <span>{{ lc.subject }} &bull; Host: {{ lc.teacher.fullName }}</span>
                        </div>
                      </td>
                      <td>{{ lc.academicUnit.name }}</td>
                      <td>{{ lc.scheduledDate }} &bull; {{ lc.startTime }} ({{ lc.durationMinutes }}m)</td>
                      <td>
                        <div class="mn-sa-org-cell">
                          <span class="mn-sa-cat-badge">Live Class</span>
                          <span class="mn-sa-status" [class.is-active]="lc.status === 'LIVE'" [class.is-pending]="lc.status === 'SCHEDULED'" [class.is-rejected]="lc.status === 'CANCELLED'">
                            {{ lc.status }}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div class="mn-sa-action-row">
                          @if (lc.status === 'SCHEDULED' || lc.status === 'LIVE') {
                            @if (canJoinLiveClass(lc)) {
                              <button type="button" class="mn-sa-btn-approve" (click)="joinLiveClass(lc)">
                                Join Class
                              </button>
                            } @else {
                              <span class="mn-sa-muted-lbl">Starts {{ lc.scheduledDate }} {{ lc.startTime }}</span>
                            }
                          }
                          @if (lc.recordingUrl) {
                            <button type="button" class="mn-sa-btn-approve" (click)="watchRecording(lc)">
                              Watch Recording
                            </button>
                          }
                          @if (canManageAcademics) {
                            <button type="button" class="mn-sa-btn-view" (click)="openLiveAttendance(lc.id)">Attendance</button>
                            @if (lc.status === 'SCHEDULED') {
                              <button type="button" class="mn-sa-btn-view" (click)="setLiveClassStatus(lc.id, 'LIVE')">Go Live</button>
                            }
                            @if (lc.status === 'LIVE') {
                              <button type="button" class="mn-sa-btn-view" (click)="setLiveClassStatus(lc.id, 'ENDED')">End</button>
                            }
                            <button type="button" class="mn-sa-btn-suspend" (click)="deleteLiveClass(lc.id)">Delete</button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No live classes scheduled yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 12: My Work / Task & Responsibility Assignments -->
        @if (activeTab() === 'tasks') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>My Work &amp; Assigned Tasks ({{ filteredTasks.length }})</h3>
                <p>Track responsibilities assigned to you and tasks you delegated.</p>
              </div>
              <div class="mn-sa-controls">
                <select class="mn-sa-select" [(ngModel)]="taskStatusFilter" aria-label="Filter tasks by status">
                  <option value="ALL">All Statuses</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="APPROVED">Approved</option>
                </select>
                @if (canAssignTasks) {
                  <button type="button" class="mn-sa-save-btn" (click)="openModal('task')">
                    + Assign Task
                  </button>
                }
              </div>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Task &amp; Category</th>
                    <th>Assigned To / By</th>
                    <th>Due &amp; Priority</th>
                    <th>Status &amp; Progress</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (t of filteredTasks; track t.id) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ t.title }}</strong>
                          <span>{{ t.category }}{{ t.description ? ' • ' + t.description : '' }}</span>
                        </div>
                      </td>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>To: {{ t.assignedTo.fullName }}</strong>
                          <span>By: {{ t.assignedBy.fullName }}</span>
                        </div>
                      </td>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ t.dueDate }}</strong>
                          <span class="mn-sa-cat-badge">{{ t.priority }}</span>
                        </div>
                      </td>
                      <td>
                        <span class="mn-sa-status" [class.is-active]="t.status === 'COMPLETED' || t.status === 'APPROVED'" [class.is-pending]="t.status === 'IN_PROGRESS' || t.status === 'SUBMITTED'">
                          {{ t.status }} ({{ t.progress }}%)
                        </span>
                      </td>
                      <td>
                        <div class="mn-sa-action-row">
                          @if (t.assignedTo.id === user.id && (t.status === 'ASSIGNED' || t.status === 'REVISION_REQUIRED')) {
                            <button type="button" class="mn-sa-btn-view" (click)="updateTaskStatus(t.id, 'IN_PROGRESS', 40)">Start</button>
                          }
                          @if (t.assignedTo.id === user.id && (t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED')) {
                            <button type="button" class="mn-sa-btn-approve" (click)="updateTaskStatus(t.id, t.approvalRequired ? 'SUBMITTED' : 'COMPLETED', 100)">
                              {{ t.approvalRequired ? 'Submit for Approval' : 'Mark Complete' }}
                            </button>
                          }
                          @if (t.assignedBy.id === user.id && t.assignedTo.id !== user.id && (t.status === 'SUBMITTED' || t.status === 'COMPLETED')) {
                            <button type="button" class="mn-sa-btn-approve" (click)="updateTaskStatus(t.id, 'APPROVED', 100)">Approve</button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No assigned tasks found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 13: Admissions & Enquiries -->
        @if (activeTab() === 'admissions') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Admissions &amp; Enquiries ({{ admissions().length }})</h3>
                <p>Manage walk-in and online admission applications through verification &amp; approval.</p>
              </div>
              <button type="button" class="mn-sa-save-btn" (click)="openModal('admission')">
                + New Enquiry
              </button>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Applied Class</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (adm of admissions(); track adm.id) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ adm.applicantName }}</strong>
                          <span>{{ adm.mobile }}{{ adm.email ? ' • ' + adm.email : '' }}</span>
                        </div>
                      </td>
                      <td>{{ adm.appliedClass }}</td>
                      <td><span class="mn-sa-cat-badge">{{ adm.source }}</span></td>
                      <td><span class="mn-sa-status is-pending">{{ adm.status }}</span></td>
                      <td>
                        <div class="mn-sa-action-row">
                          @if (mode === 'admin' && adm.status === 'ENQUIRY') {
                            <button type="button" class="mn-sa-btn-view" (click)="setAdmissionStatus(adm.id, 'VERIFIED')">Verify</button>
                          }
                          @if (mode === 'admin' && (adm.status === 'VERIFIED' || adm.status === 'APPLIED')) {
                            <button type="button" class="mn-sa-btn-approve" (click)="setAdmissionStatus(adm.id, 'APPROVED')">Approve</button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No admission enquiries yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB 14: Library Management -->
        @if (activeTab() === 'library') {
          <div class="mn-sa-workspace">
            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Library Catalog ({{ libraryBooks().length }})</h3>
                  <p>Browse books, ISBNs, and available copies.</p>
                </div>
                @if (mode === 'admin' || mode === 'staff') {
                  <div class="mn-sa-controls">
                    <button type="button" class="mn-sa-btn-view" (click)="openModal('issueBook')">+ Issue Book</button>
                    <button type="button" class="mn-sa-save-btn" (click)="openModal('book')">+ Add Book</button>
                  </div>
                }
              </div>
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Title &amp; Author</th>
                      <th>Category / ISBN</th>
                      <th>Available / Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (bk of libraryBooks(); track bk.id) {
                      <tr>
                        <td>
                          <div class="mn-sa-org-cell">
                            <strong>{{ bk.title }}</strong>
                            <span>{{ bk.author }}</span>
                          </div>
                        </td>
                        <td><span class="mn-sa-cat-badge">{{ bk.category }}{{ bk.isbn ? ' • ' + bk.isbn : '' }}</span></td>
                        <td><strong>{{ bk.availableCopies }} / {{ bk.totalCopies }}</strong></td>
                      </tr>
                    } @empty {
                      <tr><td colspan="3" class="mn-sa-empty">No books registered in the library yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Book Issue &amp; Return Records ({{ libraryTransactions().length }})</h3>
                  <p>Track issued books, due dates, and overdue fines.</p>
                </div>
              </div>
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Borrower</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      @if (mode === 'admin' || mode === 'staff') {
                        <th>Action</th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (tx of libraryTransactions(); track tx.id) {
                      <tr>
                        <td><strong>{{ tx.book.title }}</strong></td>
                        <td>{{ tx.borrower.fullName }}</td>
                        <td>{{ tx.dueDate }}</td>
                        <td>
                          <span class="mn-sa-status" [class.is-active]="tx.status === 'RETURNED'" [class.is-pending]="tx.status === 'ISSUED'">
                            {{ tx.status }}{{ tx.fineAmount > 0 ? ' (Fine: ' + tx.fineAmount + ')' : '' }}
                          </span>
                        </td>
                        @if (mode === 'admin' || mode === 'staff') {
                          <td>
                            @if (tx.status === 'ISSUED') {
                              <button type="button" class="mn-sa-btn-approve" (click)="returnBook(tx.id)">Mark Returned</button>
                            } @else {
                              <span class="mn-sa-muted-lbl">Returned</span>
                            }
                          </td>
                        }
                      </tr>
                    } @empty {
                      <tr><td [attr.colspan]="(mode === 'admin' || mode === 'staff') ? 5 : 4" class="mn-sa-empty">No library transactions yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        }

        <!-- TAB: Doubts & Q&A -->
        @if (activeTab() === 'doubts') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Student Doubts &amp; Q&amp;A ({{ doubts().length }})</h3>
                <p>Subject doubts asked by students and answered by teachers.</p>
              </div>
            </div>

            @if (mode === 'student') {
              <form class="mn-sa-form" style="margin-bottom: 16px;" (ngSubmit)="submitDoubt()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="dbt-subj">Subject</label>
                    <input id="dbt-subj" name="doubtSubject" [(ngModel)]="doubtSubject" class="mn-sa-input" placeholder="e.g. Mathematics" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="dbt-q">Your Question</label>
                    <input id="dbt-q" name="doubtQuestion" [(ngModel)]="doubtQuestion" class="mn-sa-input" placeholder="Describe your doubt..." />
                  </div>
                </div>
                <div class="mn-sa-action-row" style="margin-top: 8px;">
                  <button type="submit" class="mn-sa-save-btn">Ask Doubt</button>
                </div>
              </form>
            }

            <div class="mn-sa-audit-list">
              @for (d of doubts(); track d.id) {
                <div class="mn-sa-audit-item">
                  <div class="mn-sa-audit-top">
                    <strong>{{ d.subject }} &mdash; {{ d.student?.fullName || 'Student' }}</strong>
                    <span class="mn-sa-status" [class.is-active]="d.status === 'ANSWERED'" [class.is-pending]="d.status !== 'ANSWERED'">
                      {{ d.status }}
                    </span>
                  </div>
                  <p class="mn-sa-audit-action" style="margin: 6px 0;">{{ d.question }}</p>
                  @if (d.answer) {
                    <div style="padding: 8px 12px; border-radius: 8px; background: rgba(16, 185, 129, 0.12); font-size: 13px;">
                      <strong>Answer:</strong> {{ d.answer }}
                    </div>
                  } @else if (canManageAcademics) {
                    <div style="display: flex; gap: 8px; margin-top: 8px;">
                      <input
                        type="text"
                        class="mn-sa-input"
                        [(ngModel)]="doubtAnswerDrafts[d.id]"
                        [name]="'ans-' + d.id"
                        placeholder="Write answer..."
                      />
                      <button type="button" class="mn-sa-btn-approve" (click)="answerDoubt(d.id)">Reply</button>
                    </div>
                  }
                </div>
              } @empty {
                <p class="mn-sa-empty">No doubts posted yet.</p>
              }
            </div>
          </div>
        }

        <!-- TAB: Staff & Teacher Attendance -->
        @if (activeTab() === 'staffAttendance') {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>{{ mode === 'teacher' ? 'My Official Attendance' : 'Teacher & Staff Attendance' }}</h3>
                <p>{{ mode === 'teacher' ? 'Official attendance recorded by Admin/HR (read-only).' : 'Record official attendance for teachers and staff (no self-marking).' }}</p>
              </div>
            </div>

            @if (mode === 'admin') {
              <form class="mn-sa-form" style="margin-bottom: 16px;" (ngSubmit)="markStaffAttendance()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="sa-user">Teacher / Staff</label>
                    <select id="sa-user" name="staffAttUserId" [(ngModel)]="staffAttUserId" class="mn-sa-select">
                      <option value="">Select Member</option>
                      @for (t of teachers(); track t.userId) {
                        <option [value]="t.userId">{{ t.fullName }} ({{ t.email }})</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="sa-date">Date</label>
                    <input id="sa-date" name="staffAttDate" type="date" [(ngModel)]="staffAttDate" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="sa-status">Status</label>
                    <select id="sa-status" name="staffAttStatus" [(ngModel)]="staffAttStatus" class="mn-sa-select">
                      <option value="PRESENT">PRESENT</option>
                      <option value="ABSENT">ABSENT</option>
                      <option value="LATE">LATE</option>
                      <option value="LEAVE">LEAVE</option>
                    </select>
                  </div>
                </div>
                <div class="mn-sa-action-row" style="margin-top: 8px;">
                  <button type="submit" class="mn-sa-save-btn">Save Attendance</button>
                </div>
              </form>
            }

            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  @for (rec of staffAttendances(); track rec.id) {
                    <tr>
                      <td><strong>{{ rec.member?.fullName || '-' }}</strong></td>
                      <td>{{ rec.date }}</td>
                      <td>
                        <span class="mn-sa-status" [class.is-active]="rec.status === 'PRESENT'" [class.is-pending]="rec.status === 'LATE' || rec.status === 'LEAVE'">
                          {{ rec.status }}
                        </span>
                      </td>
                      <td>{{ rec.notes || '-' }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="mn-sa-empty">No staff attendance records yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- TAB: Campus Operations & Institutional Expenses -->
        @if (activeTab() === 'campusOps') {
          <div style="display: flex; flex-direction: column; gap: 18px;">
            @if (mode === 'admin' || mode === 'accountant') {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head">
                  <div>
                    <h3>Institutional Expenses ({{ expenses().length }})</h3>
                    <p>Track campus operational, salary, and utility expenses.</p>
                  </div>
                </div>
                <form class="mn-sa-form" style="margin-bottom: 14px;" (ngSubmit)="addExpense()">
                  <div class="mn-sa-form-grid">
                    <div class="mn-sa-field">
                      <label for="exp-title">Title</label>
                      <input id="exp-title" name="expTitle" [(ngModel)]="expTitle" class="mn-sa-input" placeholder="e.g. Lab Equipment" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="exp-cat">Category</label>
                      <input id="exp-cat" name="expCategory" [(ngModel)]="expCategory" class="mn-sa-input" placeholder="OPERATIONAL" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="exp-amt">Amount</label>
                      <input id="exp-amt" name="expAmount" type="number" min="1" [(ngModel)]="expAmount" class="mn-sa-input" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="exp-date">Date</label>
                      <input id="exp-date" name="expDate" type="date" [(ngModel)]="expDate" class="mn-sa-input" />
                    </div>
                  </div>
                  <div class="mn-sa-action-row" style="margin-top: 8px;">
                    <button type="submit" class="mn-sa-save-btn">+ Record Expense</button>
                  </div>
                </form>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Title</th><th>Category</th><th>Amount</th><th>Date</th></tr></thead>
                    <tbody>
                      @for (ex of expenses(); track ex.id) {
                        <tr>
                          <td><strong>{{ ex.title }}</strong></td>
                          <td>{{ ex.category }}</td>
                          <td>{{ ex.amount | number: '1.0-2' }}</td>
                          <td>{{ ex.expenseDate }}</td>
                        </tr>
                      } @empty {
                        <tr><td colspan="4" class="mn-sa-empty">No expenses recorded yet.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (mode === 'admin' || mode === 'staff') {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head">
                  <div>
                    <h3>Transport Routes ({{ transportRoutes().length }})</h3>
                    <p>Campus bus routes, drivers, and vehicle capacities.</p>
                  </div>
                </div>
                <form class="mn-sa-form" style="margin-bottom: 14px;" (ngSubmit)="addTransportRoute()">
                  <div class="mn-sa-form-grid">
                    <div class="mn-sa-field">
                      <label for="tr-name">Route Name</label>
                      <input id="tr-name" name="trName" [(ngModel)]="trName" class="mn-sa-input" placeholder="e.g. Route A - North" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="tr-veh">Vehicle No.</label>
                      <input id="tr-veh" name="trVehicle" [(ngModel)]="trVehicle" class="mn-sa-input" placeholder="e.g. DL-01-AB-1234" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="tr-drv">Driver Name</label>
                      <input id="tr-drv" name="trDriver" [(ngModel)]="trDriver" class="mn-sa-input" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="tr-cap">Capacity</label>
                      <input id="tr-cap" name="trCapacity" type="number" min="1" [(ngModel)]="trCapacity" class="mn-sa-input" />
                    </div>
                  </div>
                  <div class="mn-sa-action-row" style="margin-top: 8px;">
                    <button type="submit" class="mn-sa-save-btn">+ Add Route</button>
                  </div>
                </form>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Route</th><th>Vehicle</th><th>Driver</th><th>Capacity</th></tr></thead>
                    <tbody>
                      @for (r of transportRoutes(); track r.id) {
                        <tr><td><strong>{{ r.routeName }}</strong></td><td>{{ r.vehicleNumber }}</td><td>{{ r.driverName }}</td><td>{{ r.capacity }}</td></tr>
                      } @empty {
                        <tr><td colspan="4" class="mn-sa-empty">No transport routes added yet.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="mn-sa-card">
                <div class="mn-sa-card-head">
                  <div>
                    <h3>Hostel Rooms ({{ hostelRooms().length }})</h3>
                    <p>Hostel blocks, room numbers, and bed capacity.</p>
                  </div>
                </div>
                <form class="mn-sa-form" style="margin-bottom: 14px;" (ngSubmit)="addHostelRoom()">
                  <div class="mn-sa-form-grid">
                    <div class="mn-sa-field">
                      <label for="hr-blk">Hostel / Block</label>
                      <input id="hr-blk" name="hrBlock" [(ngModel)]="hrBlock" class="mn-sa-input" placeholder="e.g. Boys Block A" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="hr-num">Room No.</label>
                      <input id="hr-num" name="hrRoom" [(ngModel)]="hrRoom" class="mn-sa-input" placeholder="e.g. 101" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="hr-cap">Beds</label>
                      <input id="hr-cap" name="hrCapacity" type="number" min="1" [(ngModel)]="hrCapacity" class="mn-sa-input" />
                    </div>
                  </div>
                  <div class="mn-sa-action-row" style="margin-top: 8px;">
                    <button type="submit" class="mn-sa-save-btn">+ Add Room</button>
                  </div>
                </form>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Block</th><th>Room</th><th>Capacity</th><th>Occupied</th></tr></thead>
                    <tbody>
                      @for (h of hostelRooms(); track h.id) {
                        <tr><td><strong>{{ h.blockName }}</strong></td><td>{{ h.roomNumber }}</td><td>{{ h.capacity }}</td><td>{{ h.occupied }}</td></tr>
                      } @empty {
                        <tr><td colspan="4" class="mn-sa-empty">No hostel rooms added yet.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            }
          </div>
        }

        <!-- MODAL: Live Class Automatic Online Attendance -->
        @if (liveAttendanceModal(); as la) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="liveAttendanceModal.set(null)">
            <div class="mn-sa-modal" style="max-width: 720px;" (click)="$event.stopPropagation()">
              <h3>Online Attendance &mdash; {{ la.liveClass?.title }}</h3>
              <p class="mn-sa-muted-lbl" style="margin-bottom: 12px;">
                Enrolled: {{ la.summary?.totalEnrolled }} &bull;
                Joined: {{ la.summary?.totalJoined }} &bull;
                Present: {{ la.summary?.presentCount }} &bull;
                Late: {{ la.summary?.lateCount }} &bull;
                Absent: {{ la.summary?.absentCount }} ({{ la.summary?.attendancePercentage }}%)
              </p>
              <div class="mn-sa-table-wrap" style="max-height: 360px; overflow-y: auto;">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Joined At</th>
                      <th>Duration</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (p of la.participants; track p.studentId) {
                      <tr>
                        <td><strong>{{ p.fullName }}</strong><br /><small>{{ p.email }}</small></td>
                        <td>{{ p.joinedAt ? (p.joinedAt | date: 'shortTime') : 'Not joined' }}</td>
                        <td>{{ p.durationSeconds }}s</td>
                        <td>
                          <span
                            class="mn-sa-status"
                            [class.is-active]="p.attendanceStatus === 'PRESENT'"
                            [class.is-pending]="p.attendanceStatus === 'LATE' || p.attendanceStatus === 'PARTIAL'"
                          >
                            {{ p.attendanceStatus }}
                          </span>
                        </td>
                      </tr>
                    } @empty {
                      <tr><td colspan="4" class="mn-sa-empty">No enrolled students found for this class.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
              <div class="mn-sa-modal-actions" style="margin-top: 14px;">
                <button type="button" class="mn-sa-btn-view" (click)="liveAttendanceModal.set(null)">Close</button>
              </div>
            </div>
          </div>
        }

        <!-- MODAL: Schedule Live Class -->
        @if (activeModal() === 'liveClass') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 580px;" (click)="$event.stopPropagation()">
              <h3>Schedule Live Class</h3>
              <form class="mn-sa-form" (ngSubmit)="createLiveClass()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="lc-unit">{{ unitSingularLabel }}</label>
                    <select id="lc-unit" name="lcUnitId" [(ngModel)]="lcUnitId" class="mn-sa-select">
                      <option value="">Select {{ unitSingularLabel }}</option>
                      @for (u of displayUnits; track u.id) {
                        <option [value]="u.id">{{ u.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="lc-dur">Duration (Minutes)</label>
                    <input id="lc-dur" name="lcDuration" type="number" min="10" [(ngModel)]="lcDuration" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="lc-title">Session Title</label>
                    <input id="lc-title" name="lcTitle" [(ngModel)]="lcTitle" class="mn-sa-input" placeholder="e.g. Calculus Doubt Session" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="lc-subj">Subject</label>
                    <input id="lc-subj" name="lcSubject" [(ngModel)]="lcSubject" class="mn-sa-input" placeholder="e.g. Mathematics" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="lc-date">Date</label>
                    <input id="lc-date" name="lcDate" type="date" [min]="todayDate" [(ngModel)]="lcDate" class="mn-sa-input" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="lc-time">Start Time</label>
                    <input id="lc-time" name="lcStartTime" type="time" [(ngModel)]="lcStartTime" class="mn-sa-input" />
                  </div>
                </div>
                <p class="mn-sa-muted-lbl" style="margin: 8px 0 0;">
                  Host: <strong>You (Teacher ID)</strong> &bull; Enrolled students join directly inside ManageZio without any external link.
                </p>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Schedule Session</button>
                </div>
              </form>
            </div>
          </div>
        }

        @if (activeLiveRoom(); as liveRoom) {
          <app-live-classroom-modal [room]="liveRoom" (closed)="onLiveRoomClosed($event)" />
        }

        @if (recordingPlayer(); as rec) {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeRecordingPlayer()">
            <div class="mn-sa-modal" style="max-width: 820px;" (click)="$event.stopPropagation()">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px;">
                <div>
                  <h3 style="margin: 0;">{{ rec.title }}</h3>
                  <span class="mn-sa-muted-lbl">{{ rec.subject }} &bull; Host: {{ rec.teacherName }}</span>
                </div>
                <button type="button" class="mn-sa-btn-view" (click)="closeRecordingPlayer()">Close</button>
              </div>
              <video
                [src]="rec.url"
                controls
                autoplay
                playsinline
                style="width: 100%; max-height: 70vh; border-radius: 12px; background: #000;"
              ></video>
            </div>
          </div>
        }

        <!-- MODAL: Assign Task -->
        @if (activeModal() === 'task') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 580px;" (click)="$event.stopPropagation()">
              <h3>Assign Work / Responsibility</h3>
              <form class="mn-sa-form" (ngSubmit)="createTask()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="tk-to">Assign To</label>
                    <select id="tk-to" name="tkAssignedToId" [(ngModel)]="tkAssignedToId" class="mn-sa-select">
                      <option value="">Select Member</option>
                      @for (m of allAssignableMembers; track m.userId) {
                        <option [value]="m.userId">{{ m.fullName }} ({{ m.email }})</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="tk-cat">Category</label>
                    <select id="tk-cat" name="tkCategory" [(ngModel)]="tkCategory" class="mn-sa-select">
                      <option value="ADMINISTRATIVE">Administrative Task</option>
                      <option value="ACADEMIC">Academic Task</option>
                      <option value="TEACHING">Teaching Task</option>
                      <option value="EXAMINATION">Examination Task</option>
                      <option value="STUDENT">Student Task</option>
                      <option value="STAFF">Staff Task</option>
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="tk-pri">Priority</label>
                    <select id="tk-pri" name="tkPriority" [(ngModel)]="tkPriority" class="mn-sa-select">
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="tk-due">Due Date</label>
                    <input id="tk-due" name="tkDueDate" type="date" [min]="todayDate" [(ngModel)]="tkDueDate" class="mn-sa-input" />
                  </div>
                </div>
                <div class="mn-sa-field">
                  <label for="tk-title">Task Title</label>
                  <input id="tk-title" name="tkTitle" [(ngModel)]="tkTitle" class="mn-sa-input" placeholder="e.g. Prepare Mid-Term Question Paper" />
                </div>
                <div class="mn-sa-field">
                  <label for="tk-desc">Description / Instructions</label>
                  <textarea id="tk-desc" name="tkDesc" rows="3" [(ngModel)]="tkDesc" class="mn-sa-textarea" placeholder="Task deliverables and instructions..."></textarea>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Assign Task</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: New Admission Enquiry -->
        @if (activeModal() === 'admission') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 540px;" (click)="$event.stopPropagation()">
              <h3>New Admission Enquiry</h3>
              <form class="mn-sa-form" (ngSubmit)="createAdmission()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="adm-name">Applicant Name</label>
                    <input id="adm-name" name="admName" [(ngModel)]="admName" class="mn-sa-input" placeholder="Full name" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="adm-mob">Mobile Number</label>
                    <input id="adm-mob" name="admMobile" [(ngModel)]="admMobile" class="mn-sa-input" placeholder="Phone number" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="adm-email">Email (Optional)</label>
                    <input id="adm-email" name="admEmail" [(ngModel)]="admEmail" class="mn-sa-input" placeholder="Email" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="adm-cls">Applied Class / Program</label>
                    <input id="adm-cls" name="admClass" [(ngModel)]="admClass" class="mn-sa-input" placeholder="e.g. Class 10 / B.Tech" />
                  </div>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Save Enquiry</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Add Library Book -->
        @if (activeModal() === 'book') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 520px;" (click)="$event.stopPropagation()">
              <h3>Register Library Book</h3>
              <form class="mn-sa-form" (ngSubmit)="createBook()">
                <div class="mn-sa-form-grid">
                  <div class="mn-sa-field">
                    <label for="bk-title">Book Title</label>
                    <input id="bk-title" name="bkTitle" [(ngModel)]="bkTitle" class="mn-sa-input" placeholder="Book title" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="bk-auth">Author</label>
                    <input id="bk-auth" name="bkAuthor" [(ngModel)]="bkAuthor" class="mn-sa-input" placeholder="Author name" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="bk-isbn">ISBN (Optional)</label>
                    <input id="bk-isbn" name="bkIsbn" [(ngModel)]="bkIsbn" class="mn-sa-input" placeholder="ISBN" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="bk-copies">Copies</label>
                    <input id="bk-copies" name="bkCopies" type="number" min="1" [(ngModel)]="bkCopies" class="mn-sa-input" />
                  </div>
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Add Book</button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: Issue Library Book -->
        @if (activeModal() === 'issueBook') {
          <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="closeModal()">
            <div class="mn-sa-modal" style="max-width: 520px;" (click)="$event.stopPropagation()">
              <h3>Issue Library Book</h3>
              <form class="mn-sa-form" (ngSubmit)="issueBook()">
                <div class="mn-sa-field">
                  <label for="ib-bk">Book</label>
                  <select id="ib-bk" name="ibBookId" [(ngModel)]="ibBookId" class="mn-sa-select">
                    <option value="">Select Book</option>
                    @for (bk of libraryBooks(); track bk.id) {
                      @if (bk.availableCopies > 0) {
                        <option [value]="bk.id">{{ bk.title }} ({{ bk.availableCopies }} avail)</option>
                      }
                    }
                  </select>
                </div>
                <div class="mn-sa-field">
                  <label for="ib-user">Borrower (Student / Teacher)</label>
                  <select id="ib-user" name="ibBorrowerId" [(ngModel)]="ibBorrowerId" class="mn-sa-select">
                    <option value="">Select Member</option>
                    @for (m of allAssignableMembers; track m.userId) {
                      <option [value]="m.userId">{{ m.fullName }} ({{ m.email }})</option>
                    }
                  </select>
                </div>
                <div class="mn-sa-field">
                  <label for="ib-due">Return Due Date</label>
                  <input id="ib-due" name="ibDueDate" type="date" [min]="todayDate" [(ngModel)]="ibDueDate" class="mn-sa-input" />
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="mn-sa-save-btn">Issue Book</button>
                </div>
              </form>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class EducationWorkspaceComponent implements OnInit, OnDestroy {
  @ViewChild('proctorVideo') proctorVideoRef?: ElementRef<HTMLVideoElement>;
  @Input() mode: EducationWorkspaceMode = 'admin';
  @Input() set initialTab(tab: 'units' | 'attendance' | 'exams' | 'fees' | 'timetable' | 'assignments' | 'materials' | 'notices' | 'approvals' | 'responsibilities' | 'doubts' | 'staffAttendance' | 'campusOps' | undefined) {
    if (tab) {
      this.switchTab(tab);
    }
  }
  @Input() set navSection(section: string | undefined) {
    if (!section) return;
    const s = section.toLowerCase();
    if (s.includes('approv')) this.switchTab('approvals');
    else if (s.includes('live')) this.switchTab('liveClasses');
    else if (s.includes('doubt') || s.includes('q&a')) this.switchTab('doubts');
    else if (s.includes('staff attend') || (s.includes('my attend') && this.mode === 'teacher')) this.switchTab('staffAttendance');
    else if (s.includes('expense') || s.includes('transport') || s.includes('hostel') || s.includes('campus')) this.switchTab('campusOps');
    else if (s.includes('work') || s.includes('task')) this.switchTab('tasks');
    else if (s.includes('admis')) this.switchTab('admissions');
    else if (s.includes('librar')) this.switchTab('library');
    else if (s.includes('responsib') || s.includes('permission')) this.switchTab('responsibilities');
    else if (s.includes('timetable') || s.includes('schedule')) this.switchTab('timetable');
    else if (s.includes('assign') || s.includes('homework')) this.switchTab('assignments');
    else if (s.includes('material') || s.includes('note')) this.switchTab('materials');
    else if (s.includes('notice') || s.includes('announce')) this.switchTab('notices');
    else if (s.includes('attend')) this.switchTab('attendance');
    else if (s.includes('exam') || s.includes('test') || s.includes('result')) this.switchTab('exams');
    else if (s.includes('fee') || s.includes('bill') || s.includes('pay')) this.switchTab('fees');
    else if (s.includes('overview') || s.includes('dashboard')) {
      this.switchTab('overview');
    } else if (s.includes('class') || s.includes('batch') || s.includes('semester') || s.includes('student')) {
      this.switchTab('units');
    }
  }

  readonly activeTab = signal<'overview' | 'units' | 'attendance' | 'exams' | 'fees' | 'timetable' | 'assignments' | 'materials' | 'notices' | 'approvals' | 'responsibilities' | 'liveClasses' | 'tasks' | 'admissions' | 'library' | 'doubts' | 'staffAttendance' | 'campusOps'>('overview');
  readonly isLoading = signal(false);
  private initialized = false;
  private readonly loadedTabs = new Set<string>();
  private rosterLoaded = false;
  private unitsLoaded = false;
  readonly activeModal = signal<'unit' | 'enroll' | 'attendance' | 'exam' | 'fee' | 'timetable' | 'assignment' | 'material' | 'notice' | 'approval' | 'parentLink' | 'liveClass' | 'task' | 'admission' | 'book' | 'issueBook' | null>(null);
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
  readonly parents = signal<RosterMember[]>([]);
  readonly parentLinks = signal<ParentLinkItem[]>([]);
  readonly approvals = signal<ApprovalRequestItem[]>([]);
  readonly responsibilityMatrix = signal<ModuleResponsibilityRule[]>([]);
  readonly myResponsibilityProfile = signal<RoleResponsibilitySummary | null>(null);
  readonly workTasks = signal<WorkTaskItem[]>([]);
  readonly liveClasses = signal<LiveClassItem[]>([]);
  readonly activeLiveRoom = signal<LiveRoomJoinInfo | null>(null);
  readonly recordingPlayer = signal<{ title: string; subject: string; teacherName: string; url: string } | null>(null);
  readonly admissions = signal<AdmissionItem[]>([]);
  readonly libraryBooks = signal<LibraryBookItem[]>([]);
  readonly libraryTransactions = signal<LibraryTxItem[]>([]);
  readonly units = signal<AcademicUnit[]>([]);
  readonly enrollments = signal<Enrollment[]>([]);
  readonly attendanceList = signal<AttendanceRec[]>([]);
  readonly exams = signal<ExamItem[]>([]);
  readonly myResults = signal<ExamResultItem[]>([]);
  readonly examResults = signal<ExamResultItem[]>([]);
  readonly fees = signal<FeeItem[]>([]);
  readonly timetable = signal<TimetableItem[]>([]);
  readonly assignments = signal<AssignmentItem[]>([]);
  readonly materials = signal<StudyMaterialItem[]>([]);
  readonly notices = signal<EducationNoticeItem[]>([]);
  readonly doubts = signal<any[]>([]);
  readonly staffAttendances = signal<any[]>([]);
  readonly expenses = signal<any[]>([]);
  readonly transportRoutes = signal<any[]>([]);
  readonly hostelRooms = signal<any[]>([]);
  readonly liveAttendanceModal = signal<any | null>(null);
  doubtSubject = '';
  doubtQuestion = '';
  doubtAnswerDrafts: Record<string, string> = {};
  staffAttUserId = '';
  staffAttDate = new Date().toLocaleDateString('en-CA');
  staffAttStatus: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' = 'PRESENT';
  expTitle = '';
  expCategory = 'OPERATIONAL';
  expAmount = 0;
  expDate = new Date().toLocaleDateString('en-CA');
  trName = '';
  trVehicle = '';
  trDriver = '';
  trCapacity = 40;
  hrBlock = '';
  hrRoom = '';
  hrCapacity = 2;
  readonly selectedExam = signal<ExamItem | null>(null);
  readonly rosterUnit = signal<AcademicUnit | null>(null);
  readonly questionModalExam = signal<ExamItem | null>(null);
  readonly attemptModalExam = signal<ExamItem | null>(null);
  readonly attemptSummaryExam = signal<ExamItem | null>(null);
  readonly attemptSummaryMap = signal<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  readonly examQuestions = signal<ExamQuestionItem[]>([]);
  readonly submitAssignmentTarget = signal<AssignmentItem | null>(null);
  readonly submissionsAssignment = signal<AssignmentItem | null>(null);
  readonly assignmentSubmissions = signal<AssignmentSubmissionItem[]>([]);
  readonly isSavingQuestion = signal(false);
  readonly isSubmittingAttempt = signal(false);
  readonly currentQuestionIndex = signal(0);
  readonly remainingSeconds = signal(0);
  readonly cameraError = signal<string | null>(null);
  readonly cameraActive = signal(false);
  readonly isFullscreen = signal(false);
  readonly proctorViolations = signal(0);
  readonly showSubmitConfirm = signal(false);
  attemptMarkedReview: Record<string, boolean> = {};
  attemptVisited: Record<string, boolean> = {};
  private cbtTimerId: ReturnType<typeof setInterval> | null = null;
  private proctorStream: MediaStream | null = null;
  private lastViolationAt = 0;
  private proctorListenersActive = false;

  ttFilterDay = 'ALL';
  searchAssignTerm = '';
  searchMaterialTerm = '';
  ttUnitId = '';
  ttDay = 'MONDAY';
  ttStart = '09:00';
  ttEnd = '10:00';
  ttSubject = '';
  ttRoom = '';
  asgUnitId = '';
  asgTitle = '';
  asgSubject = '';
  asgDescription = '';
  asgDueDate = new Date().toISOString().slice(0, 10);
  asgMaxMarks = 100;
  subText = '';
  subUrl = '';
  subGradeMarks: Record<string, number> = {};
  subGradeFeedback: Record<string, string> = {};
  matUnitId = '';
  matTitle = '';
  matSubject = '';
  matDesc = '';
  matUrl = '';
  noticeTitle = '';
  noticeMessage = '';
  noticeAudience: 'ALL' | 'STUDENTS' | 'TEACHERS' = 'ALL';
  noticePriority: 'NORMAL' | 'URGENT' = 'NORMAL';
  appWorkflowType = 'LEAVE_REQUEST';
  appTitle = '';
  appDescription = '';
  linkParentId = '';
  linkStudentId = '';
  taskStatusFilter = 'ALL';
  lcUnitId = '';
  lcDuration = 60;
  lcTitle = '';
  lcSubject = '';
  lcDate = new Date().toISOString().slice(0, 10);
  lcStartTime = '10:00';
  tkAssignedToId = '';
  tkCategory = 'ADMINISTRATIVE';
  tkPriority = 'MEDIUM';
  tkDueDate = new Date().toISOString().slice(0, 10);
  tkTitle = '';
  tkDesc = '';
  admName = '';
  admMobile = '';
  admEmail = '';
  admClass = '';
  bkTitle = '';
  bkAuthor = '';
  bkIsbn = '';
  bkCopies = 1;
  ibBookId = '';
  ibBorrowerId = '';
  ibDueDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  searchUnitTerm = '';
  searchAttTerm = '';
  attFilterUnitId = '';
  searchExamTerm = '';
  examTypeFilter: 'ALL' | 'EXAM' | 'TEST' | 'QUIZ' = 'ALL';
  searchFeeTerm = '';
  feeStatusFilter: 'ALL' | 'PENDING' | 'PAID' = 'ALL';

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

  readonly todayDate = new Date().toLocaleDateString('en-CA');
  attUnitId = '';
  attDate = this.todayDate;
  attMarks: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};

  examUnitId = '';
  examType: 'EXAM' | 'TEST' | 'QUIZ' = 'EXAM';
  examTitle = '';
  examSubject = '';
  examMaxMarks = 100;
  examDate = new Date().toISOString().slice(0, 10);
  examStartTime = '09:00';
  examDurationMinutes = 30;
  examNegativeMarks = 0.25;
  examProctoringRequired = true;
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
    this.initialized = true;
    void this.loadTabData(this.activeTab(), true);
  }

  switchTab(tab: 'overview' | 'units' | 'attendance' | 'exams' | 'fees' | 'timetable' | 'assignments' | 'materials' | 'notices' | 'approvals' | 'responsibilities' | 'liveClasses' | 'tasks' | 'admissions' | 'library' | 'doubts' | 'staffAttendance' | 'campusOps'): void {
    this.activeTab.set(tab);
    if (this.initialized) {
      void this.loadTabData(tab);
    }
  }

  ngOnDestroy(): void {
    this.stopCbtTimer();
    this.stopProctorCamera();
    this.detachProctorListeners();
    void this.exitCbtFullscreen();
  }

  openModal(modal: 'unit' | 'enroll' | 'attendance' | 'exam' | 'fee' | 'timetable' | 'assignment' | 'material' | 'notice' | 'approval' | 'parentLink' | 'liveClass' | 'task' | 'admission' | 'book' | 'issueBook'): void {
    if (modal === 'exam' && this.isTeacherUser && !this.isAdminOrManagerUser) {
      this.examType = 'TEST';
    }
    this.activeModal.set(modal);
  }

  closeModal(): void {
    this.activeModal.set(null);
  }

  get canAssignTasks(): boolean {
    const r = this.authService.currentUser()?.role;
    return r === 'admin' || r === 'owner' || r === 'manager' || r === 'teacher';
  }

  get allAssignableMembers(): RosterMember[] {
    return [...this.teachers(), ...this.students(), ...this.parents()];
  }

  get filteredTasks(): WorkTaskItem[] {
    if (this.taskStatusFilter === 'ALL') return this.workTasks();
    return this.workTasks().filter((t) => t.status === this.taskStatusFilter);
  }

  get canReviewApprovals(): boolean {
    const r = this.authService.currentUser()?.role;
    return r === 'admin' || r === 'owner' || r === 'manager';
  }

  get isStudentOrParent(): boolean {
    return this.mode === 'student' || this.mode === 'parent';
  }

  get isFinanceOrStaff(): boolean {
    return this.mode === 'accountant' || this.mode === 'staff';
  }

  get canManageAcademics(): boolean {
    return this.mode === 'admin' || this.mode === 'teacher';
  }

  get isTeacherUser(): boolean {
    return this.authService.currentUser()?.role === 'teacher' || this.mode === 'teacher';
  }

  get isAdminOrManagerUser(): boolean {
    const r = this.authService.currentUser()?.role;
    return r === 'admin' || r === 'manager';
  }

  canEditQuestions(ex: ExamItem): boolean {
    return ex.examType === 'EXAM' ? this.isAdminOrManagerUser : this.isTeacherUser;
  }

  canPublishResults(ex: ExamItem): boolean {
    if (ex.examType === 'EXAM') {
      return this.isAdminOrManagerUser || this.authService.currentUser()?.role === 'owner';
    }
    return this.canManageAcademics;
  }

  async publishExamResults(examId: string): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(`${API_BASE_URL}/education/exams/${examId}/publish`, {}));
      this.toast.success('Results published! Students and parents can now view scores.');
      const sel = this.selectedExam();
      if (sel && sel.id === examId) {
        this.selectedExam.set({ ...sel, resultPublished: true });
      }
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to publish results.'));
    }
  }

  canStartExam(ex: ExamItem): boolean {
    const start = new Date(`${ex.examDate}T${ex.startTime || '09:00'}:00`);
    return Date.now() >= start.getTime();
  }

  get roleTitle(): string {
    if (this.mode === 'teacher') return 'Faculty Portal';
    if (this.mode === 'student') return 'Student Portal';
    if (this.mode === 'parent') return 'Parent Portal';
    if (this.mode === 'accountant') return 'Accountant • Finance';
    if (this.mode === 'staff') return 'Campus Staff • Support';
    return 'Academic Admin';
  }

  get heroHeadline(): string {
    if (this.mode === 'teacher') return 'Teaching, Attendance, Assignments & Exams';
    if (this.mode === 'student') return 'My Classes, Timetable, Homework, Tests & Fees';
    if (this.mode === 'parent') return 'Ward Academic Progress & Fee Portal';
    if (this.mode === 'accountant') return 'Student Fee Invoices & Collection';
    if (this.mode === 'staff') return 'Campus Notices, Timetable & Front Desk';
    return `${this.unitPluralLabel} & Academic Operations`;
  }

  get heroDescription(): string {
    if (this.mode === 'teacher') {
      return 'Manage classes, weekly timetable, student attendance, homework grading, study materials, and exams/tests.';
    }
    if (this.mode === 'student') {
      return 'View your enrolled classes, timetable, attendance, submit assignments, study notes, take online tests, and pay fees.';
    }
    if (this.mode === 'parent') {
      return 'Track enrolled classes, weekly schedule, attendance records, assignments, exam results, and fee payments.';
    }
    if (this.mode === 'accountant') {
      return 'Issue fee invoices for students, track pending dues, and record completed fee payments.';
    }
    if (this.mode === 'staff') {
      return 'View campus notices, class schedules, student directory, and assist with front-desk fee collection.';
    }
    return `Create ${this.unitPluralLabel.toLowerCase()}, assign teachers, enroll students, and oversee timetable, attendance, assignments, exams, and fees.`;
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

  get filteredUnits(): AcademicUnit[] {
    const q = this.searchUnitTerm.trim().toLowerCase();
    if (!q) return this.displayUnits;
    return this.displayUnits.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.code ?? '').toLowerCase().includes(q) ||
        (u.teacher?.fullName ?? '').toLowerCase().includes(q),
    );
  }

  get filteredAttendance(): AttendanceRec[] {
    const q = this.searchAttTerm.trim().toLowerCase();
    return this.attendanceList().filter((rec) => {
      const matchUnit = !this.attFilterUnitId || rec.academicUnit.id === this.attFilterUnitId;
      const matchQ =
        !q ||
        rec.student.fullName.toLowerCase().includes(q) ||
        rec.academicUnit.name.toLowerCase().includes(q) ||
        rec.date.toLowerCase().includes(q);
      return matchUnit && matchQ;
    });
  }

  get filteredExams(): ExamItem[] {
    const q = this.searchExamTerm.trim().toLowerCase();
    return this.exams().filter((ex) => {
      const matchType = this.examTypeFilter === 'ALL' || ex.examType === this.examTypeFilter;
      const matchQ =
        !q ||
        ex.title.toLowerCase().includes(q) ||
        ex.subject.toLowerCase().includes(q) ||
        ex.academicUnit.name.toLowerCase().includes(q);
      return matchType && matchQ;
    });
  }

  get filteredFees(): FeeItem[] {
    const q = this.searchFeeTerm.trim().toLowerCase();
    return this.fees().filter((f) => {
      const matchStatus = this.feeStatusFilter === 'ALL' || f.status === this.feeStatusFilter;
      const matchQ =
        !q ||
        f.student.fullName.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }

  get filteredTimetable(): TimetableItem[] {
    if (this.ttFilterDay === 'ALL') return this.timetable();
    return this.timetable().filter((s) => s.dayOfWeek === this.ttFilterDay);
  }

  get filteredAssignments(): AssignmentItem[] {
    const q = this.searchAssignTerm.trim().toLowerCase();
    if (!q) return this.assignments();
    return this.assignments().filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subject.toLowerCase().includes(q) ||
        a.academicUnit.name.toLowerCase().includes(q),
    );
  }

  get filteredMaterials(): StudyMaterialItem[] {
    const q = this.searchMaterialTerm.trim().toLowerCase();
    if (!q) return this.materials();
    return this.materials().filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.academicUnit.name.toLowerCase().includes(q),
    );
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
    await this.loadTabData(this.activeTab(), true);
  }

  private async ensureUnitsAndEnrollments(force = false): Promise<void> {
    if (this.unitsLoaded && !force) return;
    const [un, en] = await Promise.all([
      firstValueFrom(this.http.get<AcademicUnit[]>(`${API_BASE_URL}/education/units`)),
      firstValueFrom(this.http.get<Enrollment[]>(`${API_BASE_URL}/education/enrollments`)),
    ]);
    this.units.set(un ?? []);
    this.enrollments.set(en ?? []);
    this.unitsLoaded = true;
  }

  private async ensureRoster(force = false): Promise<void> {
    if (this.isStudentOrParent || (this.rosterLoaded && !force)) return;
    const roster = await firstValueFrom(
      this.http.get<{ teachers: RosterMember[]; students: RosterMember[]; parents?: RosterMember[] }>(
        `${API_BASE_URL}/education/roster`,
      ),
    );
    this.teachers.set(roster.teachers ?? []);
    this.students.set(roster.students ?? []);
    this.parents.set(roster.parents ?? []);
    this.rosterLoaded = true;
  }

  async loadTabData(
    tab: 'overview' | 'units' | 'attendance' | 'exams' | 'fees' | 'timetable' | 'assignments' | 'materials' | 'notices' | 'approvals' | 'responsibilities' | 'liveClasses' | 'tasks' | 'admissions' | 'library' | 'doubts' | 'staffAttendance' | 'campusOps',
    force = false,
  ): Promise<void> {
    if (!force && this.loadedTabs.has(tab)) {
      return;
    }
    this.isLoading.set(true);
    try {
      const ovPromise =
        force || !this.loadedTabs.size
          ? firstValueFrom(this.http.get<EducationOverview>(`${API_BASE_URL}/education/overview`)).then((ov) =>
            this.overview.set(ov),
          )
          : Promise.resolve();

      let tabPromise: Promise<unknown> = Promise.resolve();
      switch (tab) {
        case 'overview':
          tabPromise = Promise.resolve();
          break;
        case 'units':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            this.ensureRoster(force),
            this.mode === 'admin' || this.mode === 'parent'
              ? firstValueFrom(this.http.get<ParentLinkItem[]>(`${API_BASE_URL}/education/parent-links`)).then((links) =>
                this.parentLinks.set(links ?? []),
              )
              : Promise.resolve(),
          ]);
          break;
        case 'attendance':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            this.ensureRoster(force),
            firstValueFrom(this.http.get<AttendanceRec[]>(`${API_BASE_URL}/education/attendance`)).then((att) =>
              this.attendanceList.set(att ?? []),
            ),
          ]);
          break;
        case 'exams':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            firstValueFrom(this.http.get<ExamItem[]>(`${API_BASE_URL}/education/exams`)).then((ex) =>
              this.exams.set(ex ?? []),
            ),
            firstValueFrom(this.http.get<ExamResultItem[]>(`${API_BASE_URL}/education/my-results`)).then((res) =>
              this.myResults.set(res ?? []),
            ),
          ]);
          break;
        case 'fees':
          tabPromise = Promise.all([
            this.ensureRoster(force),
            firstValueFrom(this.http.get<FeeItem[]>(`${API_BASE_URL}/education/fees`)).then((fe) =>
              this.fees.set(fe ?? []),
            ),
          ]);
          break;
        case 'timetable':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            firstValueFrom(this.http.get<TimetableItem[]>(`${API_BASE_URL}/education/timetable`)).then((tt) =>
              this.timetable.set(tt ?? []),
            ),
          ]);
          break;
        case 'assignments':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            firstValueFrom(this.http.get<AssignmentItem[]>(`${API_BASE_URL}/education/assignments`)).then((asg) =>
              this.assignments.set(asg ?? []),
            ),
          ]);
          break;
        case 'materials':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            firstValueFrom(this.http.get<StudyMaterialItem[]>(`${API_BASE_URL}/education/materials`)).then((mat) =>
              this.materials.set(mat ?? []),
            ),
          ]);
          break;
        case 'notices':
          tabPromise = firstValueFrom(this.http.get<EducationNoticeItem[]>(`${API_BASE_URL}/education/notices`)).then(
            (nts) => this.notices.set(nts ?? []),
          );
          break;
        case 'approvals':
          tabPromise = firstValueFrom(this.http.get<ApprovalRequestItem[]>(`${API_BASE_URL}/education/approvals`)).then(
            (apps) => this.approvals.set(apps ?? []),
          );
          break;
        case 'responsibilities':
          tabPromise = firstValueFrom(
            this.http.get<{ matrix: ModuleResponsibilityRule[]; myProfile: RoleResponsibilitySummary }>(
              `${API_BASE_URL}/education/responsibility-matrix`,
            ),
          ).then((matrixRes) => {
            this.responsibilityMatrix.set(matrixRes?.matrix ?? []);
            this.myResponsibilityProfile.set(matrixRes?.myProfile ?? null);
          });
          break;
        case 'liveClasses':
          tabPromise = Promise.all([
            this.ensureUnitsAndEnrollments(force),
            firstValueFrom(this.http.get<LiveClassItem[]>(`${API_BASE_URL}/education/live-classes`)).then((lcs) =>
              this.liveClasses.set(lcs ?? []),
            ),
          ]);
          break;
        case 'tasks':
          tabPromise = Promise.all([
            this.ensureRoster(force),
            firstValueFrom(this.http.get<WorkTaskItem[]>(`${API_BASE_URL}/education/tasks`)).then((tks) =>
              this.workTasks.set(tks ?? []),
            ),
          ]);
          break;
        case 'admissions':
          tabPromise =
            this.mode === 'admin' || this.mode === 'staff'
              ? firstValueFrom(this.http.get<AdmissionItem[]>(`${API_BASE_URL}/education/admissions`)).then((adms) =>
                this.admissions.set(adms ?? []),
              )
              : Promise.resolve();
          break;
        case 'library':
          tabPromise = Promise.all([
            this.ensureRoster(force),
            firstValueFrom(this.http.get<LibraryBookItem[]>(`${API_BASE_URL}/education/library/books`)).then((bks) =>
              this.libraryBooks.set(bks ?? []),
            ),
            firstValueFrom(this.http.get<LibraryTxItem[]>(`${API_BASE_URL}/education/library/transactions`)).then(
              (txs) => this.libraryTransactions.set(txs ?? []),
            ),
          ]);
          break;
        case 'doubts':
          tabPromise = firstValueFrom(this.http.get<any[]>(`${API_BASE_URL}/education/doubts`)).then((res) =>
            this.doubts.set(res ?? []),
          );
          break;
        case 'staffAttendance':
          tabPromise = Promise.all([
            this.ensureRoster(force),
            firstValueFrom(this.http.get<any[]>(`${API_BASE_URL}/education/staff-attendance`)).then((res) =>
              this.staffAttendances.set(res ?? []),
            ),
          ]);
          break;
        case 'campusOps':
          tabPromise = Promise.all([
            this.mode === 'admin' || this.mode === 'accountant'
              ? firstValueFrom(this.http.get<any[]>(`${API_BASE_URL}/education/expenses`)).then((res) =>
                  this.expenses.set(res ?? []),
                )
              : Promise.resolve(),
            this.mode === 'admin' || this.mode === 'staff'
              ? Promise.all([
                  firstValueFrom(this.http.get<any[]>(`${API_BASE_URL}/education/transport`)).then((res) =>
                    this.transportRoutes.set(res ?? []),
                  ),
                  firstValueFrom(this.http.get<any[]>(`${API_BASE_URL}/education/hostel`)).then((res) =>
                    this.hostelRooms.set(res ?? []),
                  ),
                ])
              : Promise.resolve(),
          ]);
          break;
      }

      await Promise.all([ovPromise, tabPromise]);
      this.loadedTabs.add(tab);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load Education data.'));
    } finally {
      this.isLoading.set(false);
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

  async unenrollStudent(enrollmentId: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/enrollments/${enrollmentId}`));
      this.toast.info('Student removed from class.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to remove student.'));
    }
  }

  onAttUnitChange(): void {
    this.attMarks = {};
    for (const enr of this.attRoster()) {
      this.attMarks[enr.studentId] = 'PRESENT';
    }
  }

  async saveAttendance(): Promise<void> {
    if (!this.attDate || this.attDate < this.todayDate) {
      this.toast.error('Attendance date cannot be a previous date.');
      return;
    }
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
    if (!this.examUnitId || this.examTitle.trim().length < 2 || this.examSubject.trim().length < 2) {
      this.toast.error('Select class/batch and enter title and subject (at least 2 characters).');
      return;
    }
    if (!this.examDate || this.examDate < this.todayDate) {
      this.toast.error('Exam date cannot be a previous date.');
      return;
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(this.examStartTime || '')) {
      this.toast.error('Please enter a valid 24-hour Start Time (HH:MM).');
      return;
    }
    const maxMarks = Number(this.examMaxMarks);
    const duration = Number(this.examDurationMinutes);
    const negMarks = Number(this.examNegativeMarks);
    if (!Number.isFinite(maxMarks) || maxMarks < 1) {
      this.toast.error('Max Marks must be at least 1.');
      return;
    }
    if (!Number.isInteger(duration) || duration < 5 || duration > 300) {
      this.toast.error('Duration must be between 5 and 300 minutes.');
      return;
    }
    if (!Number.isFinite(negMarks) || negMarks < 0 || negMarks >= maxMarks) {
      this.toast.error('Negative marks must be 0 or greater and less than Max Marks.');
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
          startTime: this.examStartTime || '09:00',
          durationMinutes: Number(this.examDurationMinutes) || 30,
          negativeMarks: Number(this.examNegativeMarks) || 0,
          proctoringRequired: this.examProctoringRequired,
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
        if (r.marksObtained !== null) {
          this.gradeDraft[r.studentId] = r.marksObtained;
        }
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
    const qText = this.qText.trim();
    const opts = [this.qOptA.trim(), this.qOptB.trim(), this.qOptC.trim(), this.qOptD.trim()];
    if (qText.length < 3 || opts.some((o) => !o)) {
      this.toast.error('Enter a valid question (min 3 chars) and all 4 options.');
      return;
    }
    if (new Set(opts.map((o) => o.toLowerCase())).size < 4) {
      this.toast.error('All 4 answer options (A, B, C, D) must be distinct.');
      return;
    }
    const marks = Number(this.qMarks);
    if (!Number.isInteger(marks) || marks < 1) {
      this.toast.error('Question marks must be a positive whole number.');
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

  get currentCbtQuestion(): ExamQuestionItem | null {
    const qs = this.examQuestions();
    const idx = this.currentQuestionIndex();
    return qs[idx] ?? null;
  }

  get formattedCbtTimer(): string {
    const total = Math.max(0, this.remainingSeconds());
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  get cbtStats(): { answered: number; unanswered: number; marked: number; notVisited: number } {
    let answered = 0;
    let unanswered = 0;
    let marked = 0;
    let notVisited = 0;
    for (const q of this.examQuestions()) {
      if (this.attemptMarkedReview[q.id]) {
        marked++;
      } else if (this.attemptAnswers[q.id]) {
        answered++;
      } else if (this.attemptVisited[q.id]) {
        unanswered++;
      } else {
        notVisited++;
      }
    }
    return { answered, unanswered, marked, notVisited };
  }

  goToQuestion(index: number): void {
    const qs = this.examQuestions();
    if (index < 0 || index >= qs.length) return;
    this.currentQuestionIndex.set(index);
    const q = qs[index];
    if (q) {
      this.attemptVisited[q.id] = true;
    }
  }

  saveAndNext(): void {
    const q = this.currentCbtQuestion;
    if (q) {
      this.attemptVisited[q.id] = true;
      delete this.attemptMarkedReview[q.id];
    }
    const next = this.currentQuestionIndex() + 1;
    if (next < this.examQuestions().length) {
      this.goToQuestion(next);
    }
  }

  markForReviewAndNext(): void {
    const q = this.currentCbtQuestion;
    if (q) {
      this.attemptVisited[q.id] = true;
      this.attemptMarkedReview[q.id] = true;
    }
    const next = this.currentQuestionIndex() + 1;
    if (next < this.examQuestions().length) {
      this.goToQuestion(next);
    }
  }

  clearCurrentResponse(): void {
    const q = this.currentCbtQuestion;
    if (q) {
      delete this.attemptAnswers[q.id];
      delete this.attemptMarkedReview[q.id];
    }
  }

  getQuestionPaletteColor(q: ExamQuestionItem): { bg: string; fg: string } {
    if (this.attemptMarkedReview[q.id]) return { bg: '#7c3aed', fg: '#ffffff' };
    if (this.attemptAnswers[q.id]) return { bg: '#16a34a', fg: '#ffffff' };
    if (this.attemptVisited[q.id]) return { bg: '#dc2626', fg: '#ffffff' };
    return { bg: '#e2e8f0', fg: '#334155' };
  }

  async startProctorCamera(required: boolean): Promise<void> {
    this.cameraError.set(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.cameraActive.set(false);
      this.cameraError.set(
        required
          ? 'Webcam API is unavailable in this browser. Live camera proctoring is required.'
          : 'Webcam unavailable.',
      );
      return;
    }
    try {
      this.stopProctorCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false,
      });
      this.proctorStream = stream;
      for (const track of stream.getVideoTracks()) {
        track.onended = () => {
          this.cameraActive.set(false);
          if (this.attemptModalExam()?.proctoringRequired !== false) {
            this.cameraError.set('Live camera disconnected! Reconnect your camera to continue/submit.');
            this.toast.error('Live camera disconnected during CBT!');
          }
        };
      }
      this.cameraActive.set(true);
      setTimeout(() => {
        const video = this.proctorVideoRef?.nativeElement;
        if (video && this.proctorStream) {
          video.srcObject = this.proctorStream;
        }
      }, 50);
    } catch {
      this.cameraActive.set(false);
      this.cameraError.set(
        required
          ? 'Camera permission denied or no webcam found. Allow camera access to submit this proctored CBT.'
          : 'Camera unavailable; proceeding without video feed.',
      );
    }
  }

  stopProctorCamera(): void {
    if (this.proctorStream) {
      for (const track of this.proctorStream.getTracks()) {
        track.onended = null;
        track.stop();
      }
      this.proctorStream = null;
    }
    const video = this.proctorVideoRef?.nativeElement;
    if (video) {
      video.srcObject = null;
    }
    this.cameraActive.set(false);
  }

  async requestCbtFullscreen(): Promise<void> {
    if (typeof document === 'undefined') return;
    const docEl = document.documentElement;
    if (document.fullscreenElement) {
      this.isFullscreen.set(true);
      return;
    }
    try {
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
        this.isFullscreen.set(true);
      }
    } catch {
      this.isFullscreen.set(false);
    }
  }

  private async exitCbtFullscreen(): Promise<void> {
    if (typeof document === 'undefined') return;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore exit errors
    } finally {
      this.isFullscreen.set(false);
    }
  }

  private readonly onVisibilityOrBlur = (): void => {
    if (!this.attemptModalExam() || this.isSubmittingAttempt()) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'visible' && document.hasFocus()) {
      return;
    }
    this.recordProctorViolation('Tab switch or window focus lost');
  };

  private readonly onFullscreenChange = (): void => {
    if (typeof document === 'undefined') return;
    const active = Boolean(document.fullscreenElement);
    this.isFullscreen.set(active);
    if (!active && this.attemptModalExam() && !this.isSubmittingAttempt()) {
      this.recordProctorViolation('Exited fullscreen mode');
    }
  };

  private readonly onCbtKeyDown = (e: KeyboardEvent): void => {
    if (!this.attemptModalExam()) return;
    const key = e.key.toLowerCase();
    if (
      e.key === 'F12' ||
      e.key === 'PrintScreen' ||
      ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 'p', 's'].includes(key))
    ) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  private attachProctorListeners(): void {
    if (this.proctorListenersActive || typeof document === 'undefined' || typeof window === 'undefined') return;
    document.addEventListener('visibilitychange', this.onVisibilityOrBlur);
    window.addEventListener('blur', this.onVisibilityOrBlur);
    document.addEventListener('fullscreenchange', this.onFullscreenChange);
    window.addEventListener('keydown', this.onCbtKeyDown, true);
    this.proctorListenersActive = true;
  }

  private detachProctorListeners(): void {
    if (!this.proctorListenersActive || typeof document === 'undefined' || typeof window === 'undefined') return;
    document.removeEventListener('visibilitychange', this.onVisibilityOrBlur);
    window.removeEventListener('blur', this.onVisibilityOrBlur);
    document.removeEventListener('fullscreenchange', this.onFullscreenChange);
    window.removeEventListener('keydown', this.onCbtKeyDown, true);
    this.proctorListenersActive = false;
  }

  private recordProctorViolation(reason: string): void {
    const now = Date.now();
    if (now - this.lastViolationAt < 1500) return;
    this.lastViolationAt = now;
    const count = this.proctorViolations() + 1;
    this.proctorViolations.set(count);
    if (count >= 3) {
      this.toast.error(`${reason} (3/3). Auto-submitting CBT now.`);
      void this.submitStudentAttempt(true, `Auto-submitted after 3 proctoring violations (${reason})`);
    } else {
      this.toast.error(`${reason}! Proctoring warning ${count} of 3.`);
    }
  }

  private startCbtTimer(durationMinutes: number): void {
    this.stopCbtTimer();
    this.remainingSeconds.set(Math.max(1, durationMinutes) * 60);
    this.cbtTimerId = setInterval(() => {
      const next = this.remainingSeconds() - 1;
      if (next <= 0) {
        this.remainingSeconds.set(0);
        this.stopCbtTimer();
        void this.submitStudentAttempt(true, 'Time expired');
      } else {
        this.remainingSeconds.set(next);
      }
    }, 1000);
  }

  private stopCbtTimer(): void {
    if (this.cbtTimerId !== null) {
      clearInterval(this.cbtTimerId);
      this.cbtTimerId = null;
    }
  }

  closeAttemptModal(): void {
    this.stopCbtTimer();
    this.stopProctorCamera();
    this.detachProctorListeners();
    this.showSubmitConfirm.set(false);
    this.attemptModalExam.set(null);
    void this.exitCbtFullscreen();
  }

  async openAttemptModal(ex: ExamItem): Promise<void> {
    this.attemptAnswers = {};
    this.attemptMarkedReview = {};
    this.attemptVisited = {};
    this.currentQuestionIndex.set(0);
    this.proctorViolations.set(0);
    this.showSubmitConfirm.set(false);
    this.lastViolationAt = Date.now();
    try {
      const qs = await firstValueFrom(
        this.http.get<ExamQuestionItem[]>(`${API_BASE_URL}/education/exams/${ex.id}/questions`),
      );
      const list = qs ?? [];
      if (list.length === 0) {
        this.toast.error('No questions available in this test/exam yet.');
        return;
      }
      this.examQuestions.set(list);
      this.attemptVisited[list[0].id] = true;
      this.attemptModalExam.set(ex);
      await this.requestCbtFullscreen();
      this.attachProctorListeners();
      this.startCbtTimer(ex.durationMinutes || 30);
      await this.startProctorCamera(ex.proctoringRequired !== false);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load test/exam questions.'));
    }
  }

  get attemptSummaryCounts(): { total: number; marked: number; unattempted: number } {
    const qs = this.examQuestions();
    const map = this.attemptSummaryMap();
    const marked = qs.filter((q) => Boolean(map[q.id])).length;
    return { total: qs.length, marked, unattempted: Math.max(0, qs.length - marked) };
  }

  async openAttemptSummary(ex: ExamItem): Promise<void> {
    const myRes = this.myResults().find((r) => r.exam?.id === ex.id);
    const map: Record<string, 'A' | 'B' | 'C' | 'D'> = {};
    for (const a of myRes?.answers ?? []) {
      map[a.questionId] = a.selectedOption;
    }
    this.attemptSummaryMap.set(map);
    try {
      const qs = await firstValueFrom(
        this.http.get<ExamQuestionItem[]>(`${API_BASE_URL}/education/exams/${ex.id}/questions`),
      );
      this.examQuestions.set(qs ?? []);
      this.attemptSummaryExam.set(ex);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load attempt summary.'));
    }
  }

  async submitStudentAttempt(autoSubmit = false, autoSubmittedReason?: string): Promise<void> {
    const ex = this.attemptModalExam();
    if (!ex || this.isSubmittingAttempt()) return;
    if (ex.proctoringRequired !== false && !this.cameraActive() && !autoSubmit) {
      this.toast.error('Live camera must be active for proctored exam submission.');
      return;
    }
    const qs = this.examQuestions();
    const answers = qs
      .filter((q) => this.attemptAnswers[q.id])
      .map((q) => ({ questionId: q.id, selectedOption: this.attemptAnswers[q.id] }));

    this.isSubmittingAttempt.set(true);
    this.showSubmitConfirm.set(false);
    try {
      const res = await firstValueFrom(
        this.http.post<{ resultPublished?: boolean; marksObtained?: number; grade?: string; message?: string }>(
          `${API_BASE_URL}/education/exams/${ex.id}/attempt`,
          {
            answers,
            violationsCount: this.proctorViolations(),
            ...(autoSubmittedReason ? { autoSubmittedReason } : {}),
          },
        ),
      );
      if (res?.resultPublished && res.marksObtained !== undefined) {
        this.toast.success(
          `${autoSubmit ? 'Auto-submitted!' : 'Submitted!'} Score: ${res.marksObtained} / ${ex.maxMarks} (${res.grade})`,
          'Test Completed',
        );
      } else {
        this.toast.success(
          res?.message || `${autoSubmit ? 'Auto-submitted!' : 'Submitted!'} Result will appear once published by Teacher / Admin.`,
          'Test Submitted',
        );
      }
      this.closeAttemptModal();
      await this.loadAll();
      await this.openAttemptSummary(ex);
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
    if (!this.feeDueDate || this.feeDueDate < this.todayDate) {
      this.toast.error('Fee due date cannot be a previous date.');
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

  async createTimetable(): Promise<void> {
    if (!this.ttUnitId || !this.ttSubject.trim()) {
      this.toast.error('Select class and enter subject.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/timetable`, {
          academicUnitId: this.ttUnitId,
          dayOfWeek: this.ttDay,
          startTime: this.ttStart,
          endTime: this.ttEnd,
          subject: this.ttSubject.trim(),
          ...(this.ttRoom.trim() ? { room: this.ttRoom.trim() } : {}),
        }),
      );
      this.toast.success('Timetable slot added.');
      this.ttSubject = '';
      this.ttRoom = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to add timetable slot.'));
    }
  }

  async deleteTimetable(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/timetable/${id}`));
      this.toast.info('Timetable slot removed.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to remove timetable slot.'));
    }
  }

  async createAssignment(): Promise<void> {
    if (!this.asgUnitId || !this.asgTitle.trim() || !this.asgSubject.trim()) {
      this.toast.error('Please fill class, title, and subject.');
      return;
    }
    if (!this.asgDueDate || this.asgDueDate < this.todayDate) {
      this.toast.error('Assignment due date cannot be a previous date.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/assignments`, {
          academicUnitId: this.asgUnitId,
          title: this.asgTitle.trim(),
          subject: this.asgSubject.trim(),
          ...(this.asgDescription.trim() ? { description: this.asgDescription.trim() } : {}),
          dueDate: this.asgDueDate,
          maxMarks: Number(this.asgMaxMarks) || 100,
        }),
      );
      this.toast.success('Assignment created.');
      this.asgTitle = '';
      this.asgSubject = '';
      this.asgDescription = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create assignment.'));
    }
  }

  async deleteAssignment(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/assignments/${id}`));
      this.toast.info('Assignment deleted.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete assignment.'));
    }
  }

  openSubmitAssignmentModal(asg: AssignmentItem): void {
    this.submitAssignmentTarget.set(asg);
    this.subText = asg.submissions?.[0]?.submissionText ?? '';
    this.subUrl = asg.submissions?.[0]?.attachmentUrl ?? '';
  }

  async submitStudentAssignment(): Promise<void> {
    const asg = this.submitAssignmentTarget();
    if (!asg || !this.subText.trim()) {
      this.toast.error('Please enter your answer or submission notes.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/assignments/${asg.id}/submit`, {
          submissionText: this.subText.trim(),
          ...(this.subUrl.trim() ? { attachmentUrl: this.subUrl.trim() } : {}),
        }),
      );
      this.toast.success('Assignment submitted.');
      this.submitAssignmentTarget.set(null);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to submit assignment.'));
    }
  }

  async openSubmissionsModal(asg: AssignmentItem): Promise<void> {
    this.submissionsAssignment.set(asg);
    this.subGradeMarks = {};
    this.subGradeFeedback = {};
    try {
      const subs = await firstValueFrom(
        this.http.get<AssignmentSubmissionItem[]>(`${API_BASE_URL}/education/assignments/${asg.id}/submissions`),
      );
      this.assignmentSubmissions.set(subs ?? []);
      for (const s of subs ?? []) {
        if (s.marksObtained !== null && s.marksObtained !== undefined) {
          this.subGradeMarks[s.id] = s.marksObtained;
        }
        if (s.feedback) {
          this.subGradeFeedback[s.id] = s.feedback;
        }
      }
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load submissions.'));
    }
  }

  async gradeSubmission(submissionId: string): Promise<void> {
    const marks = this.subGradeMarks[submissionId];
    if (marks === undefined || marks === null) {
      this.toast.error('Enter marks before saving.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/education/submissions/${submissionId}/grade`, {
          marksObtained: Number(marks),
          ...(this.subGradeFeedback[submissionId]?.trim()
            ? { feedback: this.subGradeFeedback[submissionId].trim() }
            : {}),
        }),
      );
      this.toast.success('Submission graded.');
      const asg = this.submissionsAssignment();
      if (asg) await this.openSubmissionsModal(asg);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to grade submission.'));
    }
  }

  async createMaterial(): Promise<void> {
    if (!this.matUnitId || !this.matTitle.trim() || !this.matSubject.trim() || !this.matUrl.trim()) {
      this.toast.error('Please fill class, subject, title, and resource URL.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/materials`, {
          academicUnitId: this.matUnitId,
          title: this.matTitle.trim(),
          subject: this.matSubject.trim(),
          resourceUrl: this.matUrl.trim(),
          ...(this.matDesc.trim() ? { description: this.matDesc.trim() } : {}),
        }),
      );
      this.toast.success('Study material shared.');
      this.matTitle = '';
      this.matSubject = '';
      this.matUrl = '';
      this.matDesc = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to share study material.'));
    }
  }

  async deleteMaterial(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/materials/${id}`));
      this.toast.info('Material deleted.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete material.'));
    }
  }

  async createNotice(): Promise<void> {
    if (!this.noticeTitle.trim() || !this.noticeMessage.trim()) {
      this.toast.error('Please enter notice title and message.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/notices`, {
          title: this.noticeTitle.trim(),
          message: this.noticeMessage.trim(),
          audience: this.noticeAudience,
          priority: this.noticePriority,
        }),
      );
      this.toast.success('Notice posted.');
      this.noticeTitle = '';
      this.noticeMessage = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to post notice.'));
    }
  }

  async deleteNotice(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/notices/${id}`));
      this.toast.info('Notice deleted.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete notice.'));
    }
  }

  async createApproval(): Promise<void> {
    if (!this.appTitle.trim()) {
      this.toast.error('Please enter a request title.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/approvals`, {
          workflowType: this.appWorkflowType,
          resourceType: this.appWorkflowType,
          title: this.appTitle.trim(),
          ...(this.appDescription.trim() ? { description: this.appDescription.trim() } : {}),
        }),
      );
      this.toast.success('Approval request submitted.');
      this.appTitle = '';
      this.appDescription = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to submit approval request.'));
    }
  }

  async verifyApproval(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(`${API_BASE_URL}/education/approvals/${id}/verify`, {}));
      this.toast.success('Request verified.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to verify request.'));
    }
  }

  async approveRequest(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(`${API_BASE_URL}/education/approvals/${id}/approve`, {}));
      this.toast.success('Request approved.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to approve request.'));
    }
  }

  async rejectRequest(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(`${API_BASE_URL}/education/approvals/${id}/reject`, { reason: 'Rejected by reviewer' }));
      this.toast.info('Request rejected.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to reject request.'));
    }
  }

  async createParentLink(): Promise<void> {
    if (!this.linkParentId || !this.linkStudentId) {
      this.toast.error('Select both a parent and a student.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/parent-links`, {
          parentId: this.linkParentId,
          studentId: this.linkStudentId,
        }),
      );
      this.toast.success('Parent linked to student.');
      this.linkStudentId = '';
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to link parent and student.'));
    }
  }

  async deleteParentLink(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/parent-links/${id}`));
      this.toast.info('Parent-student link removed.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to unlink parent.'));
    }
  }

  canJoinLiveClass(lc: LiveClassItem): boolean {
    if (lc.status === 'LIVE') return true;
    if (lc.status !== 'SCHEDULED') return false;
    const start = new Date(`${lc.scheduledDate}T${lc.startTime}:00`);
    if (Number.isNaN(start.getTime())) return false;
    return Date.now() >= start.getTime();
  }

  async joinLiveClass(lc: LiveClassItem): Promise<void> {
    if (!this.canJoinLiveClass(lc)) {
      this.toast.error(`Live class cannot be joined before ${lc.scheduledDate} at ${lc.startTime}.`);
      return;
    }
    try {
      const res = await firstValueFrom(
        this.http.get<Partial<LiveRoomJoinInfo>>(
          `${API_BASE_URL}/education/live-classes/${lc.id}/join?tzOffset=${new Date().getTimezoneOffset()}`,
        ),
      );
      const currentUser = this.authService.currentUser();
      const myUserId = res.myUserId || currentUser?.id || '';
      const hostUserId = res.hostUserId || lc.teacher.id;
      this.activeLiveRoom.set({
        roomId: res.roomId || lc.id,
        hostUserId,
        isHost: res.isHost ?? (myUserId === hostUserId),
        myUserId,
        myName: res.myName || currentUser?.name || currentUser?.email || 'User',
        status: res.status || lc.status,
        startedAt: res.startedAt ?? null,
        endsAt: res.endsAt ?? null,
        durationMinutes: res.durationMinutes ?? lc.durationMinutes ?? 60,
        title: res.title || lc.title,
        subject: res.subject || lc.subject,
        teacher: res.teacher || lc.teacher,
        academicUnit: res.academicUnit || lc.academicUnit,
      });
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Cannot join live class yet.'));
    }
  }

  async onLiveRoomClosed(_event: { ended?: boolean }): Promise<void> {
    this.activeLiveRoom.set(null);
    await this.loadAll();
  }

  async watchRecording(lc: LiveClassItem): Promise<void> {
    try {
      const blob = await firstValueFrom(
        this.http.get(`${API_BASE_URL}/education/live-classes/${lc.id}/recording`, { responseType: 'blob' }),
      );
      const url = URL.createObjectURL(blob);
      this.recordingPlayer.set({
        title: lc.title,
        subject: lc.subject,
        teacherName: lc.teacher.fullName,
        url,
      });
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Recorded video is not available yet.'));
    }
  }

  closeRecordingPlayer(): void {
    const current = this.recordingPlayer();
    if (current?.url) {
      URL.revokeObjectURL(current.url);
    }
    this.recordingPlayer.set(null);
  }

  async createLiveClass(): Promise<void> {
    if (!this.lcUnitId || !this.lcTitle.trim() || !this.lcSubject.trim()) {
      this.toast.error('Please fill class, title, and subject.');
      return;
    }
    if (!this.lcDate || this.lcDate < this.todayDate) {
      this.toast.error('Live class date cannot be a previous date.');
      return;
    }
    const start = new Date(`${this.lcDate}T${this.lcStartTime}:00`);
    if (!Number.isNaN(start.getTime()) && start.getTime() < Date.now() - 60_000) {
      this.toast.error('Live class start time cannot be in the past.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/live-classes`, {
          academicUnitId: this.lcUnitId,
          title: this.lcTitle.trim(),
          subject: this.lcSubject.trim(),
          provider: 'WEBRTC',
          meetingUrl: 'in-app://managezio-classroom',
          scheduledDate: this.lcDate,
          startTime: this.lcStartTime,
          durationMinutes: Number(this.lcDuration) || 60,
          timezoneOffsetMinutes: new Date().getTimezoneOffset(),
        }),
      );
      this.toast.success('In-app live class scheduled.');
      this.lcTitle = '';
      this.lcSubject = '';
      this.lcDuration = 60;
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to schedule live class.'));
    }
  }

  async setLiveClassStatus(id: string, status: 'LIVE' | 'ENDED' | 'CANCELLED'): Promise<void> {
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/education/live-classes/${id}/status`, {
          status,
          timezoneOffsetMinutes: new Date().getTimezoneOffset(),
        }),
      );
      this.toast.success(`Live class marked ${status}.`);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update live class.'));
    }
  }

  async deleteLiveClass(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/education/live-classes/${id}`));
      this.toast.info('Live class removed.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete live class.'));
    }
  }

  async openLiveAttendance(liveClassId: string): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get(`${API_BASE_URL}/education/live-classes/${liveClassId}/attendance`),
      );
      this.liveAttendanceModal.set(res);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load live class attendance.'));
    }
  }

  async submitDoubt(): Promise<void> {
    if (!this.doubtSubject.trim() || !this.doubtQuestion.trim()) {
      this.toast.error('Please enter both subject and question.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/doubts`, {
          subject: this.doubtSubject.trim(),
          question: this.doubtQuestion.trim(),
        }),
      );
      this.doubtSubject = '';
      this.doubtQuestion = '';
      this.toast.success('Doubt submitted.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to submit doubt.'));
    }
  }

  async answerDoubt(id: string): Promise<void> {
    const answer = (this.doubtAnswerDrafts[id] || '').trim();
    if (!answer) {
      this.toast.error('Please enter an answer.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/education/doubts/${id}/answer`, { answer }),
      );
      this.doubtAnswerDrafts[id] = '';
      this.toast.success('Doubt answered.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to reply to doubt.'));
    }
  }

  async markStaffAttendance(): Promise<void> {
    if (!this.staffAttUserId || !this.staffAttDate) {
      this.toast.error('Select a staff/teacher and date.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/staff-attendance`, {
          memberId: this.staffAttUserId,
          date: this.staffAttDate,
          status: this.staffAttStatus,
        }),
      );
      this.toast.success('Staff attendance recorded.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to save staff attendance.'));
    }
  }

  async addExpense(): Promise<void> {
    if (!this.expTitle.trim() || !this.expAmount) {
      this.toast.error('Enter expense title and amount.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/expenses`, {
          title: this.expTitle.trim(),
          category: this.expCategory.trim() || 'OPERATIONAL',
          amount: Number(this.expAmount),
          expenseDate: this.expDate,
        }),
      );
      this.expTitle = '';
      this.expAmount = 0;
      this.toast.success('Expense recorded.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to record expense.'));
    }
  }

  async addTransportRoute(): Promise<void> {
    if (!this.trName.trim() || !this.trVehicle.trim()) {
      this.toast.error('Enter route name and vehicle number.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/transport`, {
          routeName: this.trName.trim(),
          vehicleNumber: this.trVehicle.trim(),
          driverName: this.trDriver.trim() || 'Assigned Driver',
          capacity: Number(this.trCapacity) || 40,
        }),
      );
      this.trName = '';
      this.trVehicle = '';
      this.trDriver = '';
      this.toast.success('Transport route added.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to add transport route.'));
    }
  }

  async addHostelRoom(): Promise<void> {
    if (!this.hrBlock.trim() || !this.hrRoom.trim()) {
      this.toast.error('Enter block name and room number.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/hostel`, {
          blockName: this.hrBlock.trim(),
          roomNumber: this.hrRoom.trim(),
          capacity: Number(this.hrCapacity) || 2,
        }),
      );
      this.hrBlock = '';
      this.hrRoom = '';
      this.toast.success('Hostel room added.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to add hostel room.'));
    }
  }

  async createTask(): Promise<void> {
    if (!this.tkAssignedToId || !this.tkTitle.trim()) {
      this.toast.error('Select assignee and enter task title.');
      return;
    }
    if (!this.tkDueDate || this.tkDueDate < this.todayDate) {
      this.toast.error('Task due date cannot be a previous date.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/tasks`, {
          assignedToId: this.tkAssignedToId,
          category: this.tkCategory,
          priority: this.tkPriority,
          dueDate: this.tkDueDate,
          title: this.tkTitle.trim(),
          ...(this.tkDesc.trim() ? { description: this.tkDesc.trim() } : {}),
        }),
      );
      this.toast.success('Task assigned.');
      this.tkTitle = '';
      this.tkDesc = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to assign task.'));
    }
  }

  async updateTaskStatus(id: string, status: string, progress: number): Promise<void> {
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/education/tasks/${id}/status`, { status, progress }),
      );
      this.toast.success(`Task updated to ${status}.`);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update task.'));
    }
  }

  async createAdmission(): Promise<void> {
    if (!this.admName.trim() || !this.admMobile.trim() || !this.admClass.trim()) {
      this.toast.error('Please fill applicant name, mobile, and applied class.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/admissions`, {
          applicantName: this.admName.trim(),
          mobile: this.admMobile.trim(),
          appliedClass: this.admClass.trim(),
          ...(this.admEmail.trim() ? { email: this.admEmail.trim() } : {}),
        }),
      );
      this.toast.success('Admission enquiry saved.');
      this.admName = '';
      this.admMobile = '';
      this.admEmail = '';
      this.admClass = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to save enquiry.'));
    }
  }

  async setAdmissionStatus(id: string, status: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/education/admissions/${id}/status`, { status }),
      );
      this.toast.success(`Admission marked ${status}.`);
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update admission status.'));
    }
  }

  async createBook(): Promise<void> {
    if (!this.bkTitle.trim() || !this.bkAuthor.trim()) {
      this.toast.error('Enter book title and author.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/library/books`, {
          title: this.bkTitle.trim(),
          author: this.bkAuthor.trim(),
          ...(this.bkIsbn.trim() ? { isbn: this.bkIsbn.trim() } : {}),
          totalCopies: Number(this.bkCopies) || 1,
        }),
      );
      this.toast.success('Book registered in library.');
      this.bkTitle = '';
      this.bkAuthor = '';
      this.bkIsbn = '';
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to add book.'));
    }
  }

  async issueBook(): Promise<void> {
    if (!this.ibBookId || !this.ibBorrowerId) {
      this.toast.error('Select both a book and a borrower.');
      return;
    }
    if (!this.ibDueDate || this.ibDueDate < this.todayDate) {
      this.toast.error('Return due date cannot be a previous date.');
      return;
    }
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/education/library/issue`, {
          bookId: this.ibBookId,
          borrowerId: this.ibBorrowerId,
          dueDate: this.ibDueDate,
        }),
      );
      this.toast.success('Book issued.');
      this.closeModal();
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to issue book.'));
    }
  }

  async returnBook(txId: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/education/library/transactions/${txId}/return`, {}),
      );
      this.toast.success('Book returned.');
      await this.loadAll();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to return book.'));
    }
  }
}
