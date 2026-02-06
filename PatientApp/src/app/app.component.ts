import { Component } from '@angular/core';
import { PatientFormComponent } from './components/patient-form/patient-form.component';
import { PatientListComponent } from './components/patient-list/patient-list.component';
import { Patient } from './models/patient.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PatientFormComponent, PatientListComponent],
  template: `
    <div class="container">
      <h1>Patient Registration System</h1>
      
      <!-- Patient Form Component -->
      <app-patient-form 
        [patientToEdit]="selectedPatient"
        (patientSaved)="onPatientSaved()"
        (cancelEdit)="onCancelEdit()">
      </app-patient-form>
      
      <!-- Patient List Component -->
      <app-patient-list 
        [refreshTrigger]="refreshList"
        (editPatient)="onEditPatient($event)">
      </app-patient-list>
    </div>
  `
})
export class AppComponent {
  selectedPatient: Patient | null = null;
  refreshList = 0;

  onPatientSaved(): void {
    this.selectedPatient = null;
    this.refreshList++;
  }

  onCancelEdit(): void {
    this.selectedPatient = null;
  }

  onEditPatient(patient: Patient): void {
    this.selectedPatient = patient;
  }
}
