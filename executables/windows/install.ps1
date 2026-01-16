param(
    [switch]$Uninstall,
    [switch]$Help
)

$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$PROJECT_ROOT = (Resolve-Path (Join-Path $SCRIPT_DIR "..\..")).Path
Set-Location $PROJECT_ROOT

$DEFAULT_DOMAIN = "strastaroute.local"
$DEFAULT_API_URL = "http://localhost:3000"
$SERVICE_NAME = "StrasTaRouteWeb"

function Test-Administrator {
    $currentUser = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($currentUser)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Show-Header {
    Write-Host ""
    Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║           StrasTaRoute Web - Installation Script             ║" -ForegroundColor Cyan
    Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

function Write-Warning-Custom {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ $Message" -ForegroundColor Cyan
}

function Test-Prerequisites {
    Write-Host ""
    Write-Info "Vérification des prérequis..."
    
    try {
        $dockerVersion = docker --version 2>$null
        if ($dockerVersion) {
            Write-Success "Docker est installé: $dockerVersion"
        }
    }
    catch {
        Write-Error-Custom "Docker n'est pas installé."
        Write-Host "Veuillez installer Docker Desktop : https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
        return $false
    }

    try {
        $composeVersion = docker compose version 2>$null
        if ($composeVersion) {
            Write-Success "Docker Compose est disponible"
        }
    }
    catch {
        Write-Error-Custom "Docker Compose n'est pas disponible."
        return $false
    }

    try {
        docker info 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Le service Docker est actif"
        }
        else {
            throw "Docker not running"
        }
    }
    catch {
        Write-Error-Custom "Le service Docker n'est pas en cours d'exécution."
        Write-Host "Veuillez démarrer Docker Desktop et relancer ce script." -ForegroundColor Yellow
        return $false
    }
    
    return $true
}

function Set-HostsEntry {
    param([string]$Domain)
    
    Write-Host ""
    Write-Info "Configuration du nom de domaine local..."
    
    $hostsPath = "$env:SystemRoot\System32\drivers\etc\hosts"
    $hostsEntry = "127.0.0.1 $Domain"

    $hostsContent = Get-Content $hostsPath -Raw -ErrorAction SilentlyContinue
    
    if ($hostsContent -match [regex]::Escape($Domain)) {
        Write-Warning-Custom "Le domaine $Domain existe déjà dans le fichier hosts"
    }
    else {
        try {
            Add-Content -Path $hostsPath -Value "`n$hostsEntry" -Force
            Write-Success "Domaine $Domain ajouté au fichier hosts"
        }
        catch {
            Write-Error-Custom "Impossible de modifier le fichier hosts. Exécutez en tant qu'administrateur."
            return $false
        }
    }
    return $true
}

function Start-Application {
    Write-Host ""
    Write-Info "Construction de l'image Docker (cela peut prendre quelques minutes)..."
    
    try {
        docker compose -f docker-compose.prod.yml build
        if ($LASTEXITCODE -ne 0) { throw "Build failed" }
        Write-Success "Image Docker construite"
        
        Write-Info "Démarrage du conteneur..."
        docker compose -f docker-compose.prod.yml up -d
        if ($LASTEXITCODE -ne 0) { throw "Start failed" }
        Write-Success "Conteneur démarré"
        return $true
    }
    catch {
        Write-Error-Custom "Erreur lors du démarrage: $_"
        return $false
    }
}

function Set-AutoStart {
    param([string]$ProjectDir)
    
    Write-Host ""
    $response = Read-Host "Voulez-vous configurer le démarrage automatique au boot ? (O/n)"
    
    if ($response -eq "" -or $response.ToLower() -eq "o") {
        Write-Info "Configuration de la tâche planifiée..."
        
        try {
            Unregister-ScheduledTask -TaskName $SERVICE_NAME -Confirm:$false -ErrorAction SilentlyContinue

            $action = New-ScheduledTaskAction -Execute "docker" -Argument "compose -f docker-compose.prod.yml up -d" -WorkingDirectory $ProjectDir
            $trigger = New-ScheduledTaskTrigger -AtStartup
            $principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
            $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
            
            Register-ScheduledTask -TaskName $SERVICE_NAME -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "Démarre StrasTaRoute Web au démarrage de Windows" | Out-Null
            
            Write-Success "Tâche planifiée configurée et activée"
        }
        catch {
            Write-Warning-Custom "Impossible de créer la tâche planifiée: $_"
            Write-Host "Vous pouvez lancer manuellement: docker compose -f docker-compose.prod.yml up -d" -ForegroundColor Yellow
        }
    }
}

function Show-FinalInfo {
    param([string]$Domain)
    
    Write-Host ""
    Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║                 Installation terminée !                      ║" -ForegroundColor Green
    Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "Le site web est maintenant accessible à l'adresse :"
    Write-Host "  http://$Domain" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Commandes utiles :" -ForegroundColor Yellow
    Write-Host "  - Arrêter le site    : docker compose -f docker-compose.prod.yml down"
    Write-Host "  - Redémarrer le site : docker compose -f docker-compose.prod.yml restart"
    Write-Host "  - Voir les logs      : docker compose -f docker-compose.prod.yml logs -f"
    Write-Host ""
}

function Invoke-Uninstall {
    Show-Header
    Write-Info "Répertoire du projet : $PROJECT_ROOT"
    Write-Warning-Custom "Désinstallation de StrasTaRoute Web..."
    
    try {
        docker compose -f docker-compose.prod.yml down --rmi all 2>$null
        Write-Success "Conteneurs et images supprimés"
    }
    catch {
        Write-Warning-Custom "Impossible de supprimer les conteneurs"
    }

    try {
        Unregister-ScheduledTask -TaskName $SERVICE_NAME -Confirm:$false -ErrorAction SilentlyContinue
        Write-Success "Tâche planifiée supprimée"
    }
    catch {
    }
    
    if (Test-Path ".env") {
        Remove-Item ".env" -Force
        Write-Success "Fichier .env supprimé"
    }
    
    Write-Success "Désinstallation terminée"
    Write-Warning-Custom "Note: L'entrée dans le fichier hosts doit être supprimée manuellement si nécessaire"
    Write-Host "Fichier hosts: $env:SystemRoot\System32\drivers\etc\hosts" -ForegroundColor Yellow
}

function Show-Help {
    Show-Header
    Write-Host "Usage: .\install.ps1 [OPTIONS]"
    Write-Host ""
    Write-Host "Options:"
    Write-Host "  -Help        Afficher cette aide"
    Write-Host "  -Uninstall   Désinstaller le site web"
    Write-Host ""
    Write-Host "Sans option, lance l'installation interactive."
    Write-Host ""
    Write-Host "Exemple:"
    Write-Host "  .\install.ps1              # Installation interactive"
    Write-Host "  .\install.ps1 -Uninstall   # Désinstallation"
}

function Invoke-Main {
    Show-Header
    
    Write-Info "Répertoire du projet : $PROJECT_ROOT"

    if (-not (Test-Administrator)) {
        Write-Error-Custom "Ce script doit être exécuté en tant qu'administrateur."
        Write-Host ""
        Write-Host "Clic droit sur PowerShell -> 'Exécuter en tant qu'administrateur'" -ForegroundColor Yellow
        Write-Host "Puis naviguez vers ce répertoire et relancez le script." -ForegroundColor Yellow
        Read-Host "Appuyez sur Entrée pour quitter"
        exit 1
    }
    
    if (-not (Test-Path "docker-compose.prod.yml")) {
        Write-Error-Custom "Fichier docker-compose.prod.yml introuvable dans $PROJECT_ROOT"
        Read-Host "Appuyez sur Entrée pour quitter"
        exit 1
    }

    if (-not (Test-Prerequisites)) {
        Read-Host "Appuyez sur Entrée pour quitter"
        exit 1
    }

    Write-Host ""
    Write-Host "Configuration de l'installation" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    
    $domain = Read-Host "Nom de domaine local [$DEFAULT_DOMAIN]"
    if ([string]::IsNullOrWhiteSpace($domain)) { $domain = $DEFAULT_DOMAIN }
    
    $apiUrl = Read-Host "URL de l'API backend [$DEFAULT_API_URL]"
    if ([string]::IsNullOrWhiteSpace($apiUrl)) { $apiUrl = $DEFAULT_API_URL }

    Write-Host ""
    Write-Host "Récapitulatif de la configuration :" -ForegroundColor Yellow
    Write-Host "  - Domaine local : $domain"
    Write-Host "  - URL API       : $apiUrl"
    Write-Host ""
    
    $confirm = Read-Host "Confirmer l'installation ? (O/n)"
    
    if ($confirm -eq "" -or $confirm.ToLower() -eq "o") {
        if (-not (Set-HostsEntry -Domain $domain)) {
            Write-Warning-Custom "Problème lors de la configuration du fichier hosts"
        }
        
        Write-Host ""
        Write-Info "Création du fichier de configuration .env..."
        "API_URL=$apiUrl" | Out-File -FilePath ".env" -Encoding UTF8 -Force
        Write-Success "Fichier .env créé"
        
        if (Start-Application) {
            Set-AutoStart -ProjectDir (Get-Location).Path
            
            Show-FinalInfo -Domain $domain
        }
    }
    else {
        Write-Warning-Custom "Installation annulée"
    }
    
    Read-Host "Appuyez sur Entrée pour quitter"
}

if ($Help) {
    Show-Help
}
elseif ($Uninstall) {
    if (-not (Test-Administrator)) {
        Write-Error-Custom "La désinstallation nécessite les droits administrateur."
        exit 1
    }
    Invoke-Uninstall
}
else {
    Invoke-Main
}
