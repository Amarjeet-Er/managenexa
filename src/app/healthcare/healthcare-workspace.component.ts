import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { AuthService } from '../auth/services/auth.service';

type HealthcareTab =
  | 'overview'
  | 'patients'
  | 'appointments'
  | 'clinical'
  | 'ipd'
  | 'ot'
  | 'pharmacy'
  | 'diagnostics'
  | 'billing'
  | 'support';

@Component({
  selector: 'app-healthcare-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-hw-root">
      <div class="mn-hw-header">
        <div>
          <span class="mn-hw-badge">HEALTHCARE &amp; HOSPITAL ERP</span>
          <h2 class="mn-hw-title">{{ auth.currentUser()?.organizationName || 'Healthcare Facility' }} Operations</h2>
          <p class="mn-hw-sub">
            Unified clinical, OPD/IPD, Emergency, ICU, OT, FEFO Pharmacy, LIS/RIS Diagnostics &amp; Billing suite.
          </p>
        </div>
        <button class="mn-hw-btn mn-hw-btn-ghost" (click)="reloadActive()" [disabled]="loading">
          {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>

      <div class="mn-hw-tabs">
        @for (t of visibleTabs; track t.key) {
          <button
            class="mn-hw-tab"
            [class.active]="activeTab === t.key"
            (click)="selectTab(t.key)"
          >
            {{ t.label }}
          </button>
        }
      </div>

      @if (errorMsg) {
        <div class="mn-hw-alert mn-hw-alert-err">{{ errorMsg }}</div>
      }
      @if (successMsg) {
        <div class="mn-hw-alert mn-hw-alert-ok">{{ successMsg }}</div>
      }

      @if (loading) {
        <div class="mn-hw-loading">Loading {{ activeTabLabel }} data...</div>
      }

      <!-- OVERVIEW: Cards only -->
      @if (activeTab === 'overview' && overview) {
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue">
            <span>Registered Patients</span>
            <strong>{{ overview.stats.totalPatients }}</strong>
            <small class="is-blue">Hospital MRN directory</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>Today Appointments</span>
            <strong>{{ overview.stats.todayAppointments }}</strong>
            <small class="is-green">OPD &amp; online tokens</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Active IPD / ICU Admissions</span>
            <strong>{{ overview.stats.activeAdmissions }}</strong>
            <small class="is-blue">Inpatient care</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>Bed Occupancy</span>
            <strong>{{ overview.stats.occupiedBeds }} / {{ overview.stats.totalBeds }}</strong>
            <small class="is-orange">Occupied / total beds</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Pending Lab / Radiology</span>
            <strong>{{ overview.stats.pendingLabs + overview.stats.pendingRadiology }}</strong>
            <small class="is-blue">Diagnostics queue</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>Pharmacy Alerts</span>
            <strong>{{ overview.stats.lowStockMedicines + overview.stats.expiringMedicines }}</strong>
            <small class="is-orange">Low stock &amp; near-expiry</small>
          </div>
          <div class="mn-sa-kpi is-accent-blue">
            <span>Scheduled OT Surgeries</span>
            <strong>{{ overview.stats.scheduledSurgeries }}</strong>
            <small class="is-blue">Operation theatre</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>Total Revenue Collected</span>
            <strong>₹{{ overview.stats.totalRevenue | number:'1.0-2' }}</strong>
            <small class="is-green">Hospital billing</small>
          </div>
        </div>
      }

      <!-- PATIENTS -->
      @if (activeTab === 'patients') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search MRN, name, phone..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">{{ showForm ? 'Close Form' : '+ Register Patient' }}</button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createPatient()">
            <input class="mn-sa-input" [(ngModel)]="patientForm.fullName" name="fullName" placeholder="Full Name *" required />
            <input class="mn-sa-input" [(ngModel)]="patientForm.phone" name="phone" placeholder="Phone *" required />
            <select class="mn-sa-input" [(ngModel)]="patientForm.gender" name="gender">
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
            <input class="mn-sa-input" [(ngModel)]="patientForm.bloodGroup" name="bloodGroup" placeholder="Blood Group (e.g. O+)" />
            <input class="mn-sa-input" [(ngModel)]="patientForm.allergies" name="allergies" placeholder="Allergies" />
            <input class="mn-sa-input" [(ngModel)]="patientForm.insuranceProvider" name="ins" placeholder="Insurance / TPA" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Patient' }}</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>MRN</th><th>Patient Name</th><th>Gender</th><th>Phone</th><th>Blood</th><th>Type</th><th>Status</th></tr>
            </thead>
            <tbody>
              @for (p of pagedRows(patients); track p.id) {
                <tr>
                  <td><code>{{ p.mrn }}</code></td>
                  <td><strong>{{ p.fullName }}</strong></td>
                  <td>{{ p.gender }}</td>
                  <td>{{ p.phone }}</td>
                  <td>{{ p.bloodGroup || '-' }}</td>
                  <td>{{ p.patientType }}</td>
                  <td><span class="mn-sa-pill">{{ p.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="mn-hw-empty">No patients registered yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- APPOINTMENTS -->
      @if (activeTab === 'appointments') {
        @if (apptSettings) {
          <div class="mn-hw-limit-bar">
            <div>
              <strong>Daily Token Quota ({{ apptSettings.date }}):</strong>
              <span>{{ apptSettings.todayBookedCount }} / {{ apptSettings.dailyTokenLimit }} booked</span>
              &bull;
              <span>{{ apptSettings.todayRemaining }} remaining</span>
              &bull;
              <span>Max {{ apptSettings.maxPatientBookingsPerDay }} token(s)/patient/day</span>
            </div>
            @if (canManageTokenLimits()) {
              <div class="mn-hw-limit-edit">
                <label>Daily Cap:
                  <input class="mn-sa-input mn-hw-num" type="number" min="1" max="2000" [(ngModel)]="limitForm.dailyTokenLimit" />
                </label>
                <label>Per Patient/Day:
                  <input class="mn-sa-input mn-hw-num" type="number" min="1" max="10" [(ngModel)]="limitForm.maxPatientBookingsPerDay" />
                </label>
                <button class="mn-sa-btn mn-sa-btn-ghost" type="button" (click)="saveTokenLimits()">Save Limit</button>
              </div>
            }
          </div>
        }
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search token, patient, doctor..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="openApptForm()">
            {{ isPatientRole() ? '+ Book My Token' : '+ Book Patient Token' }}
          </button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form mn-hw-appt-form" (ngSubmit)="createAppointment()">
            @if (!isPatientRole()) {
              <select class="mn-sa-input" [(ngModel)]="apptForm.patientId" name="patientId" required>
                <option value="">Select Patient *</option>
                @for (p of patients; track p.id) {
                  <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
                }
              </select>
            }
            <select class="mn-sa-input" [(ngModel)]="apptForm.department" name="department">
              @for (dept of departments; track dept) {
                <option [value]="dept">{{ dept }}</option>
              }
            </select>
            @if (doctors.length) {
              <select class="mn-sa-input" [(ngModel)]="apptForm.doctorName" name="doctorName" (ngModelChange)="onDoctorSelect($event)" required>
                <option value="">Select Doctor *</option>
                @for (d of doctors; track d.id) {
                  <option [value]="d.fullName">Dr. {{ d.fullName }} ({{ d.department }}) - ₹{{ d.consultationFee }}</option>
                }
              </select>
            } @else {
              <input class="mn-sa-input" [(ngModel)]="apptForm.doctorName" name="doctorName" (ngModelChange)="loadAvailableSlots()" placeholder="Doctor Name *" required />
            }
            <input class="mn-sa-input" type="date" [(ngModel)]="apptForm.appointmentDate" name="appointmentDate" (ngModelChange)="loadAvailableSlots()" required />
            <input class="mn-sa-input" [(ngModel)]="apptForm.chiefComplaint" name="chiefComplaint" placeholder="Chief Complaint / Symptoms (e.g. Fever)" />
            @if (!isPatientRole()) {
              <select class="mn-sa-input" [(ngModel)]="apptForm.visitType" name="visitType">
                <option value="OPD">OPD Consultation</option>
                <option value="FOLLOW_UP">Follow Up</option>
                <option value="WALK_IN">Walk-in (Direct Queue)</option>
                <option value="ONLINE">Online Booking</option>
              </select>
            }
            <div class="mn-hw-slots-wrap">
              <div class="mn-hw-slots-label">
                Select Time Slot ({{ apptForm.timeSlot || 'None' }}) &bull; Fee: ₹{{ apptForm.consultationFee }}
              </div>
              <div class="mn-hw-slots-grid">
                @for (s of availableSlots; track s.time) {
                  <button
                    type="button"
                    class="mn-hw-slot-chip"
                    [class.selected]="apptForm.timeSlot === s.time"
                    [class.booked]="!s.available"
                    [disabled]="!s.available"
                    (click)="apptForm.timeSlot = s.time"
                  >
                    {{ s.time }} {{ s.available ? '' : '(Booked)' }}
                  </button>
                }
              </div>
            </div>
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit" [disabled]="saving || !apptForm.timeSlot">
              {{ saving ? 'Booking...' : 'Confirm & Generate Token' }}
            </button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>Token #</th><th>Patient</th><th>Doctor &amp; Dept</th><th>Date &amp; Slot</th><th>Complaint</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              @for (a of pagedRows(appointments); track a.id) {
                <tr>
                  <td><strong>#{{ a.tokenNumber }}</strong></td>
                  <td>{{ a.patient?.fullName }} ({{ a.patient?.mrn }})</td>
                  <td>{{ a.doctorName }} <small>{{ a.department }}</small></td>
                  <td>{{ a.appointmentDate }} {{ a.timeSlot }}</td>
                  <td>{{ a.chiefComplaint || '-' }}</td>
                  <td><span class="mn-sa-pill">{{ a.status }}</span></td>
                  <td>
                    @if (!isPatientRole()) {
                      @if (a.status === 'BOOKED') {
                        <button class="mn-sa-btn mn-sa-btn-ghost" (click)="updateApptStatus(a.id, 'CHECKED_IN')">Check In</button>
                      }
                      @if (a.status === 'CHECKED_IN') {
                        <button class="mn-sa-btn mn-sa-btn-ghost" (click)="updateApptStatus(a.id, 'IN_CONSULTATION')">Consult</button>
                      }
                      @if (a.status === 'BOOKED' || a.status === 'CHECKED_IN' || a.status === 'IN_CONSULTATION') {
                        <button class="mn-sa-btn mn-sa-btn-ghost" (click)="updateApptStatus(a.id, 'COMPLETED')">Complete</button>
                      }
                    }
                    @if (a.status === 'BOOKED') {
                      <button class="mn-sa-btn mn-sa-btn-ghost" (click)="updateApptStatus(a.id, 'CANCELLED')">Cancel</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="mn-hw-empty">No appointments found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- CLINICAL / OPD / EMERGENCY / ICU -->
      @if (activeTab === 'clinical') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search encounter, diagnosis, patient..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="openClinicalForm()">+ New Clinical / Emergency Record</button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createClinicalRecord()">
            <select class="mn-sa-input" [(ngModel)]="clinicalForm.patientId" name="patientId" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="clinicalForm.encounterType" name="encounterType">
              <option value="OPD">OPD Consultation</option>
              <option value="EMERGENCY">Emergency / Casualty</option>
              <option value="ICU">ICU Critical Care</option>
              <option value="IPD">IPD Ward Round</option>
            </select>
            <select class="mn-sa-input" [(ngModel)]="clinicalForm.triagePriority" name="triage">
              <option value="">Normal Priority</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="URGENT">URGENT</option>
              <option value="STANDARD">STANDARD</option>
            </select>
            <input class="mn-sa-input" [(ngModel)]="clinicalForm.chiefComplaint" name="cc" placeholder="Chief Complaint" />
            <input class="mn-sa-input" [(ngModel)]="clinicalForm.diagnosis" name="dx" placeholder="Diagnosis" />
            <input class="mn-sa-input" [(ngModel)]="clinicalForm.vitalsText" name="vitals" placeholder="Vitals (BP/HR/SpO2/Temp)" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Encounter' }}</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>Patient</th><th>Encounter</th><th>Triage</th><th>Complaint</th><th>Diagnosis</th><th>Vitals</th></tr>
            </thead>
            <tbody>
              @for (c of pagedRows(clinicalRecords); track c.id) {
                <tr>
                  <td>{{ c.patient?.fullName }} ({{ c.patient?.mrn }})</td>
                  <td><span class="mn-sa-pill">{{ c.visitMode }}</span></td>
                  <td>{{ c.triagePriority || '-' }}</td>
                  <td>{{ c.chiefComplaint || '-' }}</td>
                  <td>{{ c.diagnosis || '-' }}</td>
                  <td>{{ c.vitals?.summary || '-' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No clinical encounters recorded.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- IPD & WARDS -->
      @if (activeTab === 'ipd') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search admission no, ward, patient..." />
          <div class="mn-hw-actions">
            <button class="mn-sa-btn mn-sa-btn-ghost" (click)="openBedModal()">+ Add Bed</button>
            <button class="mn-sa-btn mn-sa-btn-primary" (click)="openAdmitModal()">+ Admit Patient</button>
          </div>
        </div>
        @if (showBedForm) {
          <form class="mn-hw-form" (ngSubmit)="createBed()">
            <input class="mn-sa-input" [(ngModel)]="bedForm.wardName" name="ward" placeholder="Ward Name (e.g. ICU / General) *" required />
            <input class="mn-sa-input" [(ngModel)]="bedForm.roomNumber" name="room" placeholder="Room No" />
            <input class="mn-sa-input" [(ngModel)]="bedForm.bedNumber" name="bed" placeholder="Bed No *" required />
            <select class="mn-sa-input" [(ngModel)]="bedForm.bedType" name="bedType">
              <option value="GENERAL">General</option>
              <option value="ICU">ICU</option>
              <option value="NICU">NICU</option>
              <option value="PRIVATE">Private</option>
            </select>
            <input class="mn-sa-input" type="number" [(ngModel)]="bedForm.dailyCharge" name="charge" placeholder="Daily Charge" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Save Bed</button>
          </form>
        }
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="admitPatient()">
            <select class="mn-sa-input" [(ngModel)]="admitForm.patientId" name="patientId" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="admitForm.bedId" name="bedId">
              <option value="">Select Available Bed</option>
              @for (b of availableBeds(); track b.id) {
                <option [value]="b.id">{{ b.wardName }} - Bed {{ b.bedNumber }} ({{ b.bedType }})</option>
              }
            </select>
            <input class="mn-sa-input" [(ngModel)]="admitForm.attendingDoctor" name="doc" placeholder="Attending Doctor *" required />
            <input class="mn-sa-input" [(ngModel)]="admitForm.reason" name="reason" placeholder="Admission Reason" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Confirm Admission</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>Admission #</th><th>Patient</th><th>Ward / Bed</th><th>Attending Doctor</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              @for (adm of pagedRows(admissions); track adm.id) {
                <tr>
                  <td><code>{{ adm.admissionNumber }}</code></td>
                  <td>{{ adm.patient?.fullName }}</td>
                  <td>{{ adm.bed ? (adm.bed.wardName + ' / ' + adm.bed.bedNumber) : 'Unassigned' }}</td>
                  <td>{{ adm.attendingDoctor }}</td>
                  <td><span class="mn-sa-pill">{{ adm.status }}</span></td>
                  <td>
                    @if (adm.status === 'ADMITTED') {
                      <button class="mn-sa-btn mn-sa-btn-ghost" (click)="discharge(adm.id)">Discharge</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No admissions recorded.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- OT SURGERIES -->
      @if (activeTab === 'ot') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search procedure, OT room, surgeon..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="openOtForm()">+ Schedule Surgery</button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createSurgery()">
            <select class="mn-sa-input" [(ngModel)]="otForm.patientId" name="patientId" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <input class="mn-sa-input" [(ngModel)]="otForm.otRoom" name="otRoom" placeholder="OT Room *" required />
            <input class="mn-sa-input" [(ngModel)]="otForm.procedureName" name="proc" placeholder="Procedure Name *" required />
            <input class="mn-sa-input" [(ngModel)]="otForm.surgeonName" name="surgeon" placeholder="Surgeon *" required />
            <input class="mn-sa-input" type="datetime-local" [(ngModel)]="otForm.scheduledAt" name="scheduledAt" required />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Schedule OT</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>OT Room</th><th>Procedure</th><th>Patient</th><th>Surgeon</th><th>Scheduled</th><th>Status</th></tr></thead>
            <tbody>
              @for (s of pagedRows(surgeries); track s.id) {
                <tr>
                  <td>{{ s.otRoom }}</td>
                  <td><strong>{{ s.procedureName }}</strong></td>
                  <td>{{ s.patient?.fullName }}</td>
                  <td>{{ s.surgeonName }}</td>
                  <td>{{ s.scheduledAt | date:'medium' }}</td>
                  <td><span class="mn-sa-pill">{{ s.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No surgeries scheduled.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- PHARMACY (FEFO) -->
      @if (activeTab === 'pharmacy') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search medicine, generic, batch..." />
          <div class="mn-hw-actions">
            <button class="mn-sa-btn mn-sa-btn-ghost" (click)="openDispenseModal()">Dispense Medicine (FEFO)</button>
            <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">+ Add Medicine Batch</button>
          </div>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createMedicine()">
            <input class="mn-sa-input" [(ngModel)]="medForm.name" name="name" placeholder="Medicine Name *" required />
            <input class="mn-sa-input" [(ngModel)]="medForm.genericName" name="generic" placeholder="Generic Name" />
            <input class="mn-sa-input" [(ngModel)]="medForm.batchNumber" name="batch" placeholder="Batch Number *" required />
            <input class="mn-sa-input" type="date" [(ngModel)]="medForm.expiryDate" name="expiry" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="medForm.sellingPrice" name="price" placeholder="Selling Price *" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="medForm.stockQty" name="qty" placeholder="Stock Qty *" required />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Add Batch</button>
          </form>
        }
        @if (showDispenseForm) {
          <form class="mn-hw-form" (ngSubmit)="dispenseMedicine()">
            <select class="mn-sa-input" [(ngModel)]="dispenseForm.patientId" name="dpPat" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="dispenseForm.medicineId" name="dpMed" required>
              <option value="">Select Batch (FEFO sorted) *</option>
              @for (m of medicines; track m.id) {
                <option [value]="m.id">{{ m.name }} | Batch {{ m.batchNumber }} | Exp {{ m.expiryDate }} | Stock {{ m.stockQty }}</option>
              }
            </select>
            <input class="mn-sa-input" type="number" min="1" [(ngModel)]="dispenseForm.quantity" name="dpQty" placeholder="Qty" required />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Dispense &amp; Bill</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry Date</th><th>Price</th><th>Stock</th></tr></thead>
            <tbody>
              @for (m of pagedRows(medicines); track m.id) {
                <tr>
                  <td><strong>{{ m.name }}</strong> <small>{{ m.genericName }}</small></td>
                  <td><code>{{ m.batchNumber }}</code></td>
                  <td>{{ m.expiryDate }}</td>
                  <td>₹{{ m.sellingPrice }}</td>
                  <td>{{ m.stockQty }}</td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="mn-hw-empty">No medicines in pharmacy inventory.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- LAB & RADIOLOGY -->
      @if (activeTab === 'diagnostics') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search test, modality, patient..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="openLabModal()">+ Order Lab Test</button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createLabOrder()">
            <select class="mn-sa-input" [(ngModel)]="labForm.patientId" name="labPat" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <input class="mn-sa-input" [(ngModel)]="labForm.testName" name="testName" placeholder="Test Name (e.g. CBC, LFT) *" required />
            <input class="mn-sa-input" [(ngModel)]="labForm.sampleType" name="sampleType" placeholder="Sample Type (Blood/Urine)" />
            <input class="mn-sa-input" type="number" [(ngModel)]="labForm.price" name="labPrice" placeholder="Price" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Create Lab Order</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Lab #</th><th>Test</th><th>Patient</th><th>Sample</th><th>Status</th><th>Result</th></tr></thead>
            <tbody>
              @for (l of pagedRows(labOrders); track l.id) {
                <tr>
                  <td><code>{{ l.orderNumber }}</code></td>
                  <td><strong>{{ l.testName }}</strong></td>
                  <td>{{ l.patient?.fullName }}</td>
                  <td>{{ l.sampleType || '-' }}</td>
                  <td><span class="mn-sa-pill">{{ l.status }}</span></td>
                  <td>{{ l.resultText || '-' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No lab orders yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- BILLING & INSURANCE -->
      @if (activeTab === 'billing') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search invoice, patient..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="openBillModal()">+ Generate Hospital Bill</button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createBill()">
            <select class="mn-sa-input" [(ngModel)]="billForm.patientId" name="billPat" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="billForm.billCategory" name="billCat">
              <option value="OPD">OPD</option>
              <option value="IPD">IPD</option>
              <option value="PHARMACY">Pharmacy</option>
              <option value="LAB">Laboratory</option>
              <option value="SURGERY">Surgery</option>
            </select>
            <input class="mn-sa-input" [(ngModel)]="billForm.itemLabel" name="itemLabel" placeholder="Service / Item Description *" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="billForm.amount" name="amount" placeholder="Amount *" required />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Create Invoice</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Invoice #</th><th>Patient</th><th>Category</th><th>Total</th><th>Paid</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (b of pagedRows(bills); track b.id) {
                <tr>
                  <td><code>{{ b.invoiceNo }}</code></td>
                  <td>{{ b.patient?.fullName }}</td>
                  <td>{{ b.billCategory }}</td>
                  <td>₹{{ b.totalAmount }}</td>
                  <td>₹{{ b.paidAmount }}</td>
                  <td><span class="mn-sa-pill">{{ b.status }}</span></td>
                  <td>
                    @if (b.status !== 'PAID') {
                      <button class="mn-sa-btn mn-sa-btn-ghost" (click)="payFullBill(b)">Mark Paid</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="mn-hw-empty">No hospital bills generated yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- BLOOD BANK / AMBULANCE / SUPPORT -->
      @if (activeTab === 'support') {
        <div class="mn-hw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search blood group, ambulance, log..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">+ Add Blood Unit</button>
        </div>
        @if (showForm) {
          <form class="mn-hw-form" (ngSubmit)="createBloodUnit()">
            <input class="mn-sa-input" [(ngModel)]="bloodForm.bloodGroup" name="bg" placeholder="Blood Group (e.g. A+) *" required />
            <input class="mn-sa-input" [(ngModel)]="bloodForm.component" name="comp" placeholder="Component (Whole Blood / RBC)" />
            <input class="mn-sa-input" [(ngModel)]="bloodForm.bagNumber" name="bag" placeholder="Bag Number *" required />
            <input class="mn-sa-input" type="date" [(ngModel)]="bloodForm.expiryDate" name="bexp" required />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Add Blood Unit</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Bag #</th><th>Blood Group</th><th>Component</th><th>Expiry Date</th><th>Status</th></tr></thead>
            <tbody>
              @for (u of pagedRows(bloodUnits); track u.id) {
                <tr>
                  <td><code>{{ u.bagNumber }}</code></td>
                  <td><strong>{{ u.bloodGroup }}</strong></td>
                  <td>{{ u.component }}</td>
                  <td>{{ u.expiryDate }}</td>
                  <td><span class="mn-sa-pill">{{ u.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="mn-hw-empty">No blood bank units logged.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (activeTab !== 'overview' && totalFilteredCount > pageSize) {
        <div class="mn-sa-pagination">
          <button class="mn-sa-btn mn-sa-btn-ghost" (click)="page = page - 1" [disabled]="page <= 1">Prev</button>
          <span>Page {{ page }} of {{ totalPages }}</span>
          <button class="mn-sa-btn mn-sa-btn-ghost" (click)="page = page + 1" [disabled]="page >= totalPages">Next</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .mn-hw-root { display: flex; flex-direction: column; gap: 16px; }
    .mn-hw-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .mn-hw-badge { font-size: 11px; font-weight: 700; letter-spacing: .08em; color: #38bdf8; }
    .mn-hw-title { margin: 4px 0; font-size: 20px; font-weight: 700; color: #f8fafc; }
    .mn-hw-sub { margin: 0; font-size: 13px; color: #94a3b8; }
    .mn-hw-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .mn-hw-tab { padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(148,163,184,.2); background: rgba(15,23,42,.65); color: #cbd5e1; font-size: 13px; cursor: pointer; }
    .mn-hw-tab.active { background: #0284c7; border-color: #38bdf8; color: #fff; font-weight: 600; }
    .mn-hw-toolbar { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .mn-hw-actions { display: flex; gap: 8px; }
    .mn-hw-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; padding: 14px; border-radius: 12px; background: rgba(15,23,42,.75); border: 1px solid rgba(148,163,184,.2); }
    .mn-hw-loading, .mn-hw-empty { padding: 18px; text-align: center; color: #94a3b8; }
    .mn-hw-alert { padding: 10px 14px; border-radius: 10px; font-size: 13px; }
    .mn-hw-alert-err { background: rgba(239,68,68,.15); border: 1px solid rgba(239,68,68,.4); color: #fca5a5; }
    .mn-hw-alert-ok { background: rgba(34,197,94,.15); border: 1px solid rgba(34,197,94,.4); color: #86efac; }
    .mn-hw-limit-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 10px 14px; border-radius: 12px; background: rgba(14,165,233,.12); border: 1px solid rgba(56,189,248,.3); color: #e2e8f0; font-size: 13px; }
    .mn-hw-limit-edit { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .mn-hw-limit-edit label { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #cbd5e1; }
    .mn-hw-num { width: 76px; padding: 5px 8px; }
    .mn-sa-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid rgba(148,163,184,.25); background: rgba(15,23,42,.75); color: #e2e8f0; }
    .mn-sa-btn:disabled { opacity: .55; cursor: not-allowed; }
    .mn-sa-btn-primary { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: #38bdf8; color: #fff; }
    .mn-sa-btn-ghost { background: rgba(30,41,59,.75); color: #cbd5e1; }
    .mn-hw-btn { padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid rgba(148,163,184,.25); }
    .mn-hw-btn-ghost { background: rgba(30,41,59,.75); color: #cbd5e1; }
    .mn-sa-pill { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(56,189,248,.16); color: #38bdf8; border: 1px solid rgba(56,189,248,.3); }
    .mn-sa-pagination { display: flex; align-items: center; justify-content: flex-end; gap: 10px; color: #94a3b8; font-size: 13px; }
    .mn-hw-slots-wrap { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 8px; }
    .mn-hw-slots-label { font-size: 12px; font-weight: 600; color: #cbd5e1; }
    .mn-hw-slots-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .mn-hw-slot-chip { padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1px solid rgba(56,189,248,.35); background: rgba(15,23,42,.85); color: #e2e8f0; }
    .mn-hw-slot-chip.selected { background: #0284c7; border-color: #38bdf8; color: #fff; }
    .mn-hw-slot-chip.booked { opacity: .45; cursor: not-allowed; border-color: rgba(239,68,68,.4); color: #fca5a5; text-decoration: line-through; }
  `],
})
export class HealthcareWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly auth = inject(AuthService);

  readonly tabs: Array<{ key: HealthcareTab; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'patients', label: 'Patients & MRN' },
    { key: 'appointments', label: 'Appointments & Queue' },
    { key: 'clinical', label: 'OPD / Emergency / ICU' },
    { key: 'ipd', label: 'IPD & Wards' },
    { key: 'ot', label: 'Operation Theatre' },
    { key: 'pharmacy', label: 'Pharmacy (FEFO)' },
    { key: 'diagnostics', label: 'Lab & Radiology' },
    { key: 'billing', label: 'Billing & TPA' },
    { key: 'support', label: 'Blood Bank & Ops' },
  ];

  @Output() tabLabelChange = new EventEmitter<string>();
  @Input() set externalTabLabel(label: string) {
    if (!label) return;
    const match = this.visibleTabs.find((t) => t.label === label);
    if (match && match.key !== this.activeTab) {
      this.selectTab(match.key, false);
    }
  }

  activeTab: HealthcareTab = 'overview';
  loading = false;
  saving = false;
  showForm = false;
  showBedForm = false;
  showDispenseForm = false;
  errorMsg = '';
  successMsg = '';
  searchTerm = '';
  page = 1;
  readonly pageSize = 10;
  totalFilteredCount = 0;

  overview: any = null;
  apptSettings: any = null;
  limitForm = { dailyTokenLimit: 50, maxPatientBookingsPerDay: 2 };
  doctors: Array<{ id: string; fullName: string; department: string; consultationFee: number }> = [];
  availableSlots: Array<{ time: string; available: boolean }> = [];
  readonly departments = [
    'General Medicine', 'Cardiology', 'Pediatrics', 'Orthopedics',
    'Gynecology', 'Dermatology', 'ENT', 'Dental', 'Ophthalmology', 'Emergency',
  ];
  patients: any[] = [];
  appointments: any[] = [];
  clinicalRecords: any[] = [];
  beds: any[] = [];
  admissions: any[] = [];
  surgeries: any[] = [];
  medicines: any[] = [];
  labOrders: any[] = [];
  bills: any[] = [];
  bloodUnits: any[] = [];

  patientForm = { fullName: '', phone: '', gender: 'MALE', bloodGroup: '', allergies: '', insuranceProvider: '' };
  apptForm = { patientId: '', doctorName: '', department: 'General Medicine', appointmentDate: new Date().toISOString().slice(0, 10), timeSlot: '10:00', visitType: 'OPD', chiefComplaint: '', consultationFee: 500 };
  clinicalForm = { patientId: '', encounterType: 'OPD', triagePriority: '', chiefComplaint: '', diagnosis: '', vitalsText: '' };
  bedForm = { wardName: '', roomNumber: '', bedNumber: '', bedType: 'GENERAL', dailyCharge: 1500 };
  admitForm = { patientId: '', bedId: '', attendingDoctor: '', reason: '' };
  otForm = { patientId: '', otRoom: '', procedureName: '', surgeonName: '', scheduledAt: '' };
  medForm = { name: '', genericName: '', batchNumber: '', expiryDate: '', sellingPrice: 10, stockQty: 50 };
  dispenseForm = { patientId: '', medicineId: '', quantity: 1 };
  labForm = { patientId: '', testName: '', sampleType: 'Blood', price: 500 };
  billForm = { patientId: '', billCategory: 'OPD', itemLabel: '', amount: 500 };
  bloodForm = { bloodGroup: '', component: 'Whole Blood', bagNumber: '', expiryDate: '' };

  get visibleTabs(): Array<{ key: HealthcareTab; label: string }> {
    if (this.isPatientRole()) {
      return [
        { key: 'appointments', label: 'My Appointments & Token' },
        { key: 'clinical', label: 'My Prescriptions & Visits' },
        { key: 'diagnostics', label: 'My Lab Reports' },
        { key: 'billing', label: 'My Bills' },
      ];
    }
    return this.tabs;
  }

  get activeTabLabel(): string {
    return this.tabs.find((t) => t.key === this.activeTab)?.label || '';
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalFilteredCount / this.pageSize));
  }

  ngOnInit(): void {
    const initialTab: HealthcareTab = this.isPatientRole() ? 'appointments' : 'overview';
    this.activeTab = initialTab;
    this.loadTabData(initialTab);
  }

  selectTab(tab: HealthcareTab, emit = true): void {
    this.activeTab = tab;
    this.showForm = false;
    this.showBedForm = false;
    this.showDispenseForm = false;
    this.errorMsg = '';
    this.successMsg = '';
    this.searchTerm = '';
    this.page = 1;
    if (emit) {
      const label = this.visibleTabs.find((t) => t.key === tab)?.label;
      if (label) this.tabLabelChange.emit(label);
    }
    this.loadTabData(tab);
  }

  reloadActive(): void {
    this.loadTabData(this.activeTab);
  }

  resetPage(): void {
    this.page = 1;
  }

  availableBeds(): any[] {
    return this.beds.filter((b) => b.status === 'AVAILABLE');
  }

  pagedRows(rows: any[]): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    const filtered = q
      ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
      : rows;
    this.totalFilteredCount = filtered.length;
    const start = (this.page - 1) * this.pageSize;
    return filtered.slice(start, start + this.pageSize);
  }

  private ensurePatientsLoaded(): void {
    if (!this.patients.length) {
      this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({
        next: (rows) => (this.patients = rows || []),
      });
    }
  }

  loadTabData(tab: HealthcareTab): void {
    this.loading = true;
    this.errorMsg = '';
    const done = () => (this.loading = false);
    const fail = (err: any) => {
      this.errorMsg = err?.error?.message || 'Failed to load healthcare records.';
      this.loading = false;
    };

    switch (tab) {
      case 'overview':
        this.http.get(API_ENDPOINTS.healthcare.overview).subscribe({ next: (d) => { this.overview = d; done(); }, error: fail });
        break;
      case 'patients':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({ next: (d) => { this.patients = d; done(); }, error: fail });
        break;
      case 'appointments':
        this.http.get<any>(API_ENDPOINTS.healthcare.settings).subscribe({
          next: (s) => {
            this.apptSettings = s;
            this.limitForm = { dailyTokenLimit: s.dailyTokenLimit, maxPatientBookingsPerDay: s.maxPatientBookingsPerDay };
          },
        });
        this.http.get<any[]>(API_ENDPOINTS.healthcare.appointments).subscribe({ next: (d) => { this.appointments = d; done(); }, error: fail });
        break;
      case 'clinical':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.clinicalRecords).subscribe({ next: (d) => { this.clinicalRecords = d; done(); }, error: fail });
        break;
      case 'ipd':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.beds).subscribe({ next: (b) => (this.beds = b) });
        this.http.get<any[]>(API_ENDPOINTS.healthcare.admissions).subscribe({ next: (d) => { this.admissions = d; done(); }, error: fail });
        break;
      case 'ot':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.surgeries).subscribe({ next: (d) => { this.surgeries = d; done(); }, error: fail });
        break;
      case 'pharmacy':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.medicines).subscribe({ next: (d) => { this.medicines = d; done(); }, error: fail });
        break;
      case 'diagnostics':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.labOrders).subscribe({ next: (d) => { this.labOrders = d; done(); }, error: fail });
        break;
      case 'billing':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.bills).subscribe({ next: (d) => { this.bills = d; done(); }, error: fail });
        break;
      case 'support':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.bloodBank).subscribe({ next: (d) => { this.bloodUnits = d; done(); }, error: fail });
        break;
    }
  }

  isPatientRole(): boolean {
    const u = this.auth.currentUser();
    return u?.role === 'customer' || u?.roleLabel?.toUpperCase() === 'PATIENT';
  }

  canManageTokenLimits(): boolean {
    const u = this.auth.currentUser();
    return (
      u?.role === 'owner' ||
      u?.role === 'admin' ||
      u?.role === 'manager' ||
      u?.roleLabel?.toUpperCase() === 'RECEPTIONIST'
    );
  }

  saveTokenLimits(): void {
    this.http.patch<any>(API_ENDPOINTS.healthcare.settings, this.limitForm).subscribe({
      next: (s) => {
        this.apptSettings = s;
        this.successMsg = `Daily limit updated: ${s.dailyTokenLimit} tokens/day (${s.maxPatientBookingsPerDay}/patient/day).`;
      },
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update daily token limit.'),
    });
  }

  openApptForm(): void {
    if (!this.isPatientRole()) this.ensurePatientsLoaded();
    this.showForm = !this.showForm;
    if (this.showForm) {
      this.http.get<any[]>(API_ENDPOINTS.healthcare.doctors).subscribe({
        next: (docs) => {
          this.doctors = docs || [];
          if (this.doctors.length && !this.apptForm.doctorName) {
            this.onDoctorSelect(this.doctors[0].fullName);
          } else {
            this.loadAvailableSlots();
          }
        },
        error: () => this.loadAvailableSlots(),
      });
    }
  }

  onDoctorSelect(doctorName: string): void {
    const doc = this.doctors.find((d) => d.fullName === doctorName);
    if (doc) {
      this.apptForm.doctorName = doc.fullName;
      this.apptForm.department = doc.department || 'General Medicine';
      this.apptForm.consultationFee = doc.consultationFee ?? 500;
    }
    this.loadAvailableSlots();
  }

  loadAvailableSlots(): void {
    const params = new URLSearchParams({
      date: this.apptForm.appointmentDate || new Date().toISOString().slice(0, 10),
      ...(this.apptForm.doctorName ? { doctorName: this.apptForm.doctorName } : {}),
    });
    this.http.get<any>(`${API_ENDPOINTS.healthcare.appointmentSlots}?${params.toString()}`).subscribe({
      next: (res) => {
        this.availableSlots = res?.slots || [];
        const firstOpen = this.availableSlots.find((s) => s.available);
        if (firstOpen && !this.availableSlots.some((s) => s.time === this.apptForm.timeSlot && s.available)) {
          this.apptForm.timeSlot = firstOpen.time;
        }
      },
    });
  }
  openClinicalForm(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openBedModal(): void { this.showBedForm = !this.showBedForm; }
  openAdmitModal(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openOtForm(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openDispenseModal(): void { this.ensurePatientsLoaded(); this.showDispenseForm = !this.showDispenseForm; }
  openLabModal(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openBillModal(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }

  private submitPost(url: string, body: any, onOk: () => void): void {
    this.saving = true;
    this.errorMsg = '';
    this.http.post(url, body).subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.showBedForm = false;
        this.showDispenseForm = false;
        this.successMsg = 'Saved successfully.';
        onOk();
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Action failed.';
      },
    });
  }

  createPatient(): void {
    this.submitPost(API_ENDPOINTS.healthcare.patients, this.patientForm, () => this.loadTabData('patients'));
  }
  createAppointment(): void {
    const payload = this.isPatientRole()
      ? {
          doctorName: this.apptForm.doctorName,
          department: this.apptForm.department,
          appointmentDate: this.apptForm.appointmentDate,
          timeSlot: this.apptForm.timeSlot,
          chiefComplaint: this.apptForm.chiefComplaint,
          consultationFee: this.apptForm.consultationFee,
          visitType: 'ONLINE',
        }
      : this.apptForm;
    this.submitPost(API_ENDPOINTS.healthcare.appointments, payload, () => this.loadTabData('appointments'));
  }
  updateApptStatus(id: string, status: string): void {
    this.http.patch(API_ENDPOINTS.healthcare.appointmentStatus(id), { status }).subscribe({
      next: () => this.loadTabData('appointments'),
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update status'),
    });
  }
  createClinicalRecord(): void {
    const payload = {
      patientId: this.clinicalForm.patientId,
      visitMode: this.clinicalForm.encounterType,
      isEmergency: this.clinicalForm.encounterType === 'EMERGENCY',
      triagePriority: this.clinicalForm.triagePriority || undefined,
      chiefComplaint: this.clinicalForm.chiefComplaint,
      diagnosis: this.clinicalForm.diagnosis,
      vitals: this.clinicalForm.vitalsText ? { summary: this.clinicalForm.vitalsText } : undefined,
    };
    this.submitPost(API_ENDPOINTS.healthcare.clinicalRecords, payload, () => this.loadTabData('clinical'));
  }
  createBed(): void {
    this.submitPost(API_ENDPOINTS.healthcare.beds, this.bedForm, () => this.loadTabData('ipd'));
  }
  admitPatient(): void {
    this.submitPost(API_ENDPOINTS.healthcare.admissions, this.admitForm, () => this.loadTabData('ipd'));
  }
  discharge(id: string): void {
    this.http.patch(API_ENDPOINTS.healthcare.admissionDischarge(id), { dischargeSummary: 'Discharged by clinician' }).subscribe({
      next: () => this.loadTabData('ipd'),
      error: (err) => (this.errorMsg = err?.error?.message || 'Discharge failed'),
    });
  }
  createSurgery(): void {
    this.submitPost(API_ENDPOINTS.healthcare.surgeries, this.otForm, () => this.loadTabData('ot'));
  }
  createMedicine(): void {
    this.submitPost(API_ENDPOINTS.healthcare.medicines, this.medForm, () => this.loadTabData('pharmacy'));
  }
  dispenseMedicine(): void {
    this.submitPost(API_ENDPOINTS.healthcare.dispenseMedicine, this.dispenseForm, () => this.loadTabData('pharmacy'));
  }
  createLabOrder(): void {
    this.submitPost(API_ENDPOINTS.healthcare.labOrders, this.labForm, () => this.loadTabData('diagnostics'));
  }
  createBill(): void {
    const payload = {
      patientId: this.billForm.patientId,
      billCategory: this.billForm.billCategory,
      items: [{ label: this.billForm.itemLabel, amount: Number(this.billForm.amount) }],
    };
    this.submitPost(API_ENDPOINTS.healthcare.bills, payload, () => this.loadTabData('billing'));
  }
  payFullBill(bill: any): void {
    const remaining = Math.max(0, Number(bill.totalAmount) - Number(bill.paidAmount || 0));
    this.http.patch(API_ENDPOINTS.healthcare.billPay(bill.id), { amount: remaining, paymentMode: 'UPI' }).subscribe({
      next: () => this.loadTabData('billing'),
      error: (err) => (this.errorMsg = err?.error?.message || 'Payment failed'),
    });
  }
  createBloodUnit(): void {
    this.submitPost(API_ENDPOINTS.healthcare.bloodBank, this.bloodForm, () => this.loadTabData('support'));
  }
}
