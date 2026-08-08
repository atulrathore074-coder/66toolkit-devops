# Enterprise Production Database Backup Script
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFolder = "..\backups"

# Create backups directory if it doesn't exist
if (-not (Test-Path $backupFolder)) {
    New-Item -ItemType Directory -Path $backupFolder
}

$backupFile = "$backupFolder\66toolkit_backup_$timestamp.sql"

# Run mysqldump from MariaDB container
docker exec db mysqldump -u root -proot app > $backupFile

Write-Host "✅ Backup created successfully: $backupFile"
