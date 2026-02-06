import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Patient } from '../../models/patient.model';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="form-section">
      <h2>{{ isEditing ? 'Edit Patient' : 'Add New Patient' }}</h2>
      
      <!-- Success/Error Messages -->
      <div *ngIf="message" [class]="'alert ' + (isError ? 'alert-error' : 'alert-success')">
        {{ message }}
      </div>

      <form (ngSubmit)="onSubmit()">
        <div class="form-row">
          <div class="form-group">
            <label for="firstName">First Name</label>
            <input type="text" id="firstName" [(ngModel)]="patient.firstName" name="firstName" maxlength="50">
          </div>
          <div class="form-group">
            <label for="middleName">Middle Name</label>
            <input type="text" id="middleName" [(ngModel)]="patient.middleName" name="middleName" maxlength="50">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="lastName">Last Name *</label>
            <input type="text" id="lastName" [(ngModel)]="patient.lastName" name="lastName" maxlength="50" required>
          </div>
          <div class="form-group">
            <label for="suffixName">Suffix</label>
            <input type="text" id="suffixName" [(ngModel)]="patient.suffixName" name="suffixName" maxlength="10" placeholder="Jr., Sr., III">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="birthDate">Birth Date</label>
            <input type="date" id="birthDate" [(ngModel)]="birthDateString" name="birthDate">
          </div>
          <div class="form-group">
            <label for="gender">Gender</label>
            <select id="gender" [(ngModel)]="patient.gender" name="gender">
              <option value="">Select...</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div class="form-group full-width">
          <label for="initialDiagnosis">Initial Diagnosis *</label>
          <textarea id="initialDiagnosis" [(ngModel)]="patient.initialDiagnosis" name="initialDiagnosis" maxlength="500" required></textarea>
        </div>

        <div class="form-buttons">
          <button type="submit" class="btn-primary">{{ isEditing ? 'Update Patient' : 'Save Patient' }}</button>
          <button type="button" class="btn-secondary" *ngIf="isEditing" (click)="onCancel()">Cancel</button>
        </div>
      </form>
    </div>
  `
})
export class PatientFormComponent implements OnChanges {
  @Input() patientToEdit: Patient | null = null;
  @Output() patientSaved = new EventEmitter<void>();
  @Output() cancelEdit = new EventEmitter<void>();

  patient: Patient = this.getEmptyPatient();
  birthDateString = '';
  isEditing = false;
  message = '';
  isError = false;

  constructor(private patientService: PatientService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['patientToEdit'] && this.patientToEdit) {
      this.patient = { ...this.patientToEdit };
      this.isEditing = true;
      
      if (this.patient.birthDate) {
        const date = new Date(this.patient.birthDate);
        this.birthDateString = date.toISOString().split('T')[0];
      } else {
        this.birthDateString = '';
      }
    }
  }

  onSubmit(): void {
    if (!this.patient.lastName || !this.patient.initialDiagnosis) {
      this.showMessage('Please fill in required fields (Last Name and Initial Diagnosis)', true);
      return;
    }

    this.patient.birthDate = this.birthDateString ? new Date(this.birthDateString) : null;

    if (this.isEditing) {
      this.patientService.updatePatient(this.patient.id, this.patient).subscribe({
        next: () => {
          this.showMessage('Patient updated successfully!', false);
          this.resetForm();
          this.patientSaved.emit();
        },
        error: () => {
          this.showMessage('Error updating patient', true);
        }
      });
    } else {

      this.patientService.createPatient(this.patient).subscribe({
        next: () => {
          this.showMessage('Patient created successfully!', false);
          this.resetForm();
          this.patientSaved.emit();
        },
        error: () => {
          this.showMessage('Error creating patient', true);
        }
      });
    }
  }

  onCancel(): void {
    this.resetForm();
    this.cancelEdit.emit();
  }

  private resetForm(): void {
    this.patient = this.getEmptyPatient();
    this.birthDateString = '';
    this.isEditing = false;
  }

  private getEmptyPatient(): Patient {
    return {
      id: 0,
      patientNo: '',
      firstName: '',
      middleName: '',
      lastName: '',
      suffixName: '',
      birthDate: null,
      gender: '',
      initialDiagnosis: ''
    };
  }

  private showMessage(msg: string, isError: boolean): void {
    this.message = msg;
    this.isError = isError;
    
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}
