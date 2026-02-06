export interface Patient {
  id: number;
  patientNo: string;
  firstName: string;
  middleName: string;
  lastName: string;
  suffixName: string;
  birthDate: Date | null;
  gender: string;
  initialDiagnosis: string;
}
