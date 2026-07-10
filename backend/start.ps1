param([Parameter(Position=0)][ValidateSet("admin","student","all","kill")][string]$Action="all")

$env:JWT_SECRET = "waseet-jwt-secret-change-in-production"
$env:DATABASE_URL = "postgresql://neondb_owner:npg_L9aS7CFndBuP@ep-withered-butterfly-aofv8sib-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

switch ($Action) {
  "kill" {
    @(5000, 5001) | ForEach-Object {
      $p = (Get-NetTCPConnection -LocalPort $_ -ErrorAction SilentlyContinue).OwningProcess
      if ($p) { Stop-Process -Id $p -Force; Write-Output "Killed port $_" }
    }
  }
  "admin" {
    $env:ADMIN_PORT = 5000; $env:CORS_ORIGINS = "http://localhost:4200,http://localhost:2000,http://localhost:2001"
    node dist/apps/admin/main
  }
  "student" {
    $env:STUDENT_PORT = 5001; $env:CORS_ORIGINS = "http://localhost:4200,http://localhost:2000,http://localhost:2001"
    node dist/apps/student/main
  }
  "all" {
    npm run start:dev
  }
}
