namespace PatientAPI.Models
{
    public class Patient
    {
        public int Id { get; set; }
        public string PatientNo { get; set; }
        public string FirstName { get; set; }
        public string MiddleName { get; set; }
        public string LastName { get; set; }
        public string SuffixName { get; set; }
        public DateTime? BirthDate { get; set; }
        public string Gender { get; set; }
        public string InitialDiagnosis { get; set; }
    }
}
