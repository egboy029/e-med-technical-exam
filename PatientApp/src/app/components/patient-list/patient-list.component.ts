import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Patient } from '../../models/patient.model';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="list-section">
      <h2>Patient List</h2>
      
      <!-- Loading indicator -->
      <div *ngIf="isLoading" class="loading">Loading patients...</div>
      
      <!-- Patient table -->
      <table *ngIf="!isLoading">
        <thead>
          <tr>
            <th>Patient No</th>
            <th>Name</th>
            <th>Birth Date</th>
            <th>Gender</th>
            <th>Initial Diagnosis</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngIf="patients.length === 0">
            <td colspan="6" style="text-align: center;">No patients found</td>
          </tr>
          <tr *ngFor="let patient of patients">
            <td>{{ patient.patientNo || '-' }}</td>
            <td>{{ getFullName(patient) }}</td>
            <td>{{ formatDate(patient.birthDate) }}</td>
            <td>{{ patient.gender || '-' }}</td>
            <td>{{ patient.initialDiagnosis }}</td>
            <td class="action-buttons">
              <button class="btn-success" (click)="onEdit(patient)">Edit</button>
              <button class="btn-danger" (click)="onDelete(patient)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class PatientListComponent implements OnInit, OnChanges {
  @Input() refreshTrigger = 0;
  @Output() editPatient = new EventEmitter<Patient>();

  patients: Patient[] = [];
  isLoading = false;

  constructor(private patientService: PatientService) { }

  ngOnInit(): void {
    this.loadPatients();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['refreshTrigger'] && !changes['refreshTrigger'].firstChange) {
      this.loadPatients();
    }
  }

  loadPatients(): void {
    this.isLoading = true;
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading patients:', error);
        this.isLoading = false;
        alert('Error loading patients. Make sure the API is running.');
      }
    });
  }

  onEdit(patient: Patient): void {
    this.editPatient.emit(patient);
  }

  onDelete(patient: Patient): void {
    if (confirm(`Are you sure you want to delete ${this.getFullName(patient)}?`)) {
      this.patientService.deletePatient(patient.id).subscribe({
        next: () => {
          alert('Patient deleted successfully!');
          this.loadPatients();
        },
        error: () => {
          alert('Error deleting patient');
        }
      });
    }
  }

  getFullName(patient: Patient): string {
    let name = '';
    if (patient.firstName) name += patient.firstName + ' ';
    if (patient.middleName) name += patient.middleName + ' ';
    name += patient.lastName;
    if (patient.suffixName) name += ' ' + patient.suffixName;
    return name;
  }

  formatDate(date: Date | null): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  }
}
