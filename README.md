
How to Run

Step 1: Setup Database

1. Open **SQL Server Management Studio (SSMS)
2. Connect to your SQL Server (usually "localhost" or `.\SQLEXPRESS")
3. Click New Query
4. Open and copy contents of `Database/CreateDatabase.sql`
5. Paste and click Execute (or press F5)

Step 2: Update Connection String

1. Open "PatientAPI/appsettings.json"
2. Update the connection string:

```json
"ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=PatientDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

For SQL Server Express, use:
```json
"Server=.\SQLEXPRESS;Database=PatientDB;Trusted_Connection=True;TrustServerCertificate=True;"
```

Step 3: Run the API

Open Command Prompt or PowerShell:
cd PatientAPI
dotnet restore
dotnet run


API will run at: **http://localhost:5001**

### Step 4: Run the Angular App

Open another Command Prompt or PowerShell:

cd PatientApp
npm install
ng serve


ALTERNATIVE - If `ng` is not recognized, run:
```
npm install -g @angular/cli
ng serve
```

Angular will run at: **http://localhost:4200**

### Step 5: Open the App

Open your browser and go to: **http://localhost:4200**



NOTE - I DID THIS IN MACOS NATIVE MSSQL IS NOT SUPPORTED I USED DOCKER + AZURE DATA STUDIO