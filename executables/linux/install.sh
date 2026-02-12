#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
cd "$PROJECT_ROOT"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

DEFAULT_DOMAIN="strastaroute.local"
DEFAULT_API_URL="http://localhost:3000"

print_header() {
    echo -e "${BLUE}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║           StrasTaRoute Web - Installation Script             ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

check_prerequisites() {
    echo ""
    print_info "Vérification des prérequis..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker n'est pas installé."
        echo "Veuillez installer Docker : https://docs.docker.com/get-docker/"
        exit 1
    fi
    print_success "Docker est installé"
    
    if ! docker compose version &> /dev/null && ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose n'est pas installé."
        echo "Veuillez installer Docker Compose : https://docs.docker.com/compose/install/"
        exit 1
    fi
    print_success "Docker Compose est installé"
    
    if ! docker info &> /dev/null; then
        print_error "Le service Docker n'est pas en cours d'exécution."
        echo "Veuillez démarrer Docker et relancer ce script."
        exit 1
    fi
    print_success "Le service Docker est actif"
}

configure_hosts() {
    local domain=$1
    local hosts_entry="127.0.0.1 $domain"
    
    echo ""
    print_info "Configuration du nom de domaine local..."
    
    if grep -q "$domain" /etc/hosts; then
        print_warning "Le domaine $domain existe déjà dans /etc/hosts"
    else
        print_info "Ajout de $domain dans /etc/hosts (nécessite les droits sudo)"
        echo "$hosts_entry" | sudo tee -a /etc/hosts > /dev/null
        print_success "Domaine $domain ajouté à /etc/hosts"
    fi
}

build_and_start() {
    echo ""
    print_info "Construction de l'image Docker..."
    
    if docker compose version &> /dev/null; then
        docker compose -f docker-compose.prod.yml build
        print_success "Image Docker construite"
        
        print_info "Démarrage du conteneur..."
        docker compose -f docker-compose.prod.yml up -d
    else
        docker-compose -f docker-compose.prod.yml build
        print_success "Image Docker construite"
        
        print_info "Démarrage du conteneur..."
        docker-compose -f docker-compose.prod.yml up -d
    fi
    
    print_success "Conteneur démarré"
}

configure_autostart() {
    local project_dir=$(pwd)
    local service_name="strastaroute-web"
    
    echo ""
    read -p "Voulez-vous configurer le démarrage automatique au boot ? (o/N) " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Oo]$ ]]; then
        print_info "Configuration du service systemd..."
        
        sudo tee /etc/systemd/system/${service_name}.service > /dev/null << EOF
[Unit]
Description=StrasTaRoute Web Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=${project_dir}
ExecStart=/usr/bin/docker compose -f docker-compose.prod.yml up -d
ExecStop=/usr/bin/docker compose -f docker-compose.prod.yml down

[Install]
WantedBy=multi-user.target
EOF
        
        sudo systemctl daemon-reload
        sudo systemctl enable ${service_name}.service
        print_success "Service systemd configuré et activé"
    fi
}

print_final_info() {
    local domain=$1
    
    echo ""
    echo -e "${GREEN}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                 Installation terminée !                      ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    echo ""
    echo "Le site web est maintenant accessible à l'adresse :"
    echo -e "  ${BLUE}http://${domain}${NC}"
    echo ""
    echo "Commandes utiles :"
    echo "  - Arrêter le site    : docker compose -f docker-compose.prod.yml down"
    echo "  - Redémarrer le site : docker compose -f docker-compose.prod.yml restart"
    echo "  - Voir les logs      : docker compose -f docker-compose.prod.yml logs -f"
    echo ""
}

uninstall() {
    print_header
    print_info "Répertoire du projet : $PROJECT_ROOT"
    print_warning "Désinstallation de StrasTaRoute Web..."
    
    if docker compose version &> /dev/null; then
        docker compose -f docker-compose.prod.yml down --rmi all 2>/dev/null || true
    else
        docker-compose -f docker-compose.prod.yml down --rmi all 2>/dev/null || true
    fi

    if [ -f /etc/systemd/system/strastaroute-web.service ]; then
        sudo systemctl stop strastaroute-web.service 2>/dev/null || true
        sudo systemctl disable strastaroute-web.service 2>/dev/null || true
        sudo rm /etc/systemd/system/strastaroute-web.service
        sudo systemctl daemon-reload
        print_success "Service systemd supprimé"
    fi

    rm -f .env
    
    print_success "Désinstallation terminée"
    print_warning "Note: L'entrée dans /etc/hosts doit être supprimée manuellement si nécessaire"
}

main() {
    print_header
    
    print_info "Répertoire du projet : $PROJECT_ROOT"
    
    if [ ! -f "docker-compose.prod.yml" ]; then
        print_error "Fichier docker-compose.prod.yml introuvable dans $PROJECT_ROOT"
        exit 1
    fi

    check_prerequisites

    echo ""
    echo -e "${BLUE}Configuration de l'installation${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    read -p "Nom de domaine local [$DEFAULT_DOMAIN]: " domain
    domain=${domain:-$DEFAULT_DOMAIN}
    
    read -p "URL de l'API backend [$DEFAULT_API_URL]: " api_url
    api_url=${api_url:-$DEFAULT_API_URL}
    
    echo ""
    echo -e "${YELLOW}Récapitulatif de la configuration :${NC}"
    echo "  - Domaine local : $domain"
    echo "  - URL API       : $api_url"
    echo ""
    
    read -p "Confirmer l'installation ? (O/n) " -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        configure_hosts "$domain"
        
        echo ""
        print_info "Création du fichier de configuration .env..."
        echo "API_URL=$api_url" > .env
        print_success "Fichier .env créé"
        
        build_and_start
        
        configure_autostart
        
        print_final_info "$domain"
    else
        print_warning "Installation annulée"
    fi
}

case "${1:-}" in
    --uninstall|-u)
        uninstall
        ;;
    --help|-h)
        print_header
        echo "Usage: $0 [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  --help, -h        Afficher cette aide"
        echo "  --uninstall, -u   Désinstaller le site web"
        echo ""
        echo "Sans option, lance l'installation interactive."
        ;;
    *)
        main
        ;;
esac
