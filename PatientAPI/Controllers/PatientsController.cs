using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Data;
using PatientAPI.Models;

namespace PatientAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PatientsController : ControllerBase
    {
        private readonly string _connectionString;

        public PatientsController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Patient>>> GetPatients()
        {
            var patients = new List<Patient>();

            using (var connection = new SqlConnection(_connectionString))
            {
                await connection.OpenAsync();

                using (var command = new SqlCommand("sp_GetAllPatients", connection))
                {
                    command.CommandType = CommandType.StoredProcedure;

                    using (var reader = await command.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            patients.Add(MapPatient(reader));
                        }
                    }
                }
            }

            return Ok(patients);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Patient>> GetPatient(int id)
        {
            Patient patient = null;

            using (var connection = new SqlConnection(_connectionString))
            {
                await connection.OpenAsync();

                using (var command = new SqlCommand("sp_GetPatientById", connection))
                {
                    command.CommandType = CommandType.StoredProcedure;
                    command.Parameters.AddWithValue("@Id", id);

                    using (var reader = await command.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            patient = MapPatient(reader);
                        }
                    }
                }
            }

            if (patient == null)
            {
                return NotFound();
            }

            return Ok(patient);
        }

        [HttpPost]
        public async Task<ActionResult<Patient>> CreatePatient(Patient patient)
        {
            Patient createdPatient = null;

            using (var connection = new SqlConnection(_connectionString))
            {
                await connection.OpenAsync();

                using (var command = new SqlCommand("sp_CreatePatient", connection))
                {
                    command.CommandType = CommandType.StoredProcedure;

                    command.Parameters.AddWithValue("@FirstName", (object)patient.FirstName ?? DBNull.Value);
                    command.Parameters.AddWithValue("@MiddleName", (object)patient.MiddleName ?? DBNull.Value);
                    command.Parameters.AddWithValue("@LastName", patient.LastName);
                    command.Parameters.AddWithValue("@SuffixName", (object)patient.SuffixName ?? DBNull.Value);
                    command.Parameters.AddWithValue("@BirthDate", (object)patient.BirthDate ?? DBNull.Value);
                    command.Parameters.AddWithValue("@Gender", (object)patient.Gender ?? DBNull.Value);
                    command.Parameters.AddWithValue("@InitialDiagnosis", patient.InitialDiagnosis);

                    using (var reader = await command.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            createdPatient = MapPatient(reader);
                        }
                    }
                }
            }

            return CreatedAtAction(nameof(GetPatient), new { id = createdPatient.Id }, createdPatient);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePatient(int id, Patient patient)
        {
            if (id != patient.Id)
            {
                return BadRequest();
            }

            int rowsAffected = 0;

            using (var connection = new SqlConnection(_connectionString))
            {
                await connection.OpenAsync();

                using (var command = new SqlCommand("sp_UpdatePatient", connection))
                {
                    command.CommandType = CommandType.StoredProcedure;

                    command.Parameters.AddWithValue("@Id", id);
                    command.Parameters.AddWithValue("@FirstName", (object)patient.FirstName ?? DBNull.Value);
                    command.Parameters.AddWithValue("@MiddleName", (object)patient.MiddleName ?? DBNull.Value);
                    command.Parameters.AddWithValue("@LastName", patient.LastName);
                    command.Parameters.AddWithValue("@SuffixName", (object)patient.SuffixName ?? DBNull.Value);
                    command.Parameters.AddWithValue("@BirthDate", (object)patient.BirthDate ?? DBNull.Value);
                    command.Parameters.AddWithValue("@Gender", (object)patient.Gender ?? DBNull.Value);
                    command.Parameters.AddWithValue("@InitialDiagnosis", patient.InitialDiagnosis);

                    using (var reader = await command.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            rowsAffected = reader.GetInt32(0);
                        }
                    }
                }
            }

            if (rowsAffected == 0)
            {
                return NotFound();
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePatient(int id)
        {
            int rowsAffected = 0;

            using (var connection = new SqlConnection(_connectionString))
            {
                await connection.OpenAsync();

                using (var command = new SqlCommand("sp_DeletePatient", connection))
                {
                    command.CommandType = CommandType.StoredProcedure;
                    command.Parameters.AddWithValue("@Id", id);

                    using (var reader = await command.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            rowsAffected = reader.GetInt32(0);
                        }
                    }
                }
            }

            if (rowsAffected == 0)
            {
                return NotFound();
            }

            return NoContent();
        }

        private Patient MapPatient(SqlDataReader reader)
        {
            return new Patient
            {
                Id = reader.GetInt32(reader.GetOrdinal("Id")),
                PatientNo = reader.IsDBNull(reader.GetOrdinal("PatientNo")) ? null : reader.GetString(reader.GetOrdinal("PatientNo")),
                FirstName = reader.IsDBNull(reader.GetOrdinal("FirstName")) ? null : reader.GetString(reader.GetOrdinal("FirstName")),
                MiddleName = reader.IsDBNull(reader.GetOrdinal("MiddleName")) ? null : reader.GetString(reader.GetOrdinal("MiddleName")),
                LastName = reader.GetString(reader.GetOrdinal("LastName")),
                SuffixName = reader.IsDBNull(reader.GetOrdinal("SuffixName")) ? null : reader.GetString(reader.GetOrdinal("SuffixName")),
                BirthDate = reader.IsDBNull(reader.GetOrdinal("BirthDate")) ? null : reader.GetDateTime(reader.GetOrdinal("BirthDate")),
                Gender = reader.IsDBNull(reader.GetOrdinal("Gender")) ? null : reader.GetString(reader.GetOrdinal("Gender")),
                InitialDiagnosis = reader.GetString(reader.GetOrdinal("InitialDiagnosis"))
            };
        }
    }
}
