#!/bin/bash
# ============================================================================
# School Verify Docker - Quick Command Reference
# ============================================================================

# COLOR CODES
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}School Verify Docker - Quick Commands${NC}"
echo -e "${BLUE}======================================${NC}"
echo

echo -e "${YELLOW}📌 IMPORTANT: Use 'docker compose' (not 'docker-compose')${NC}"
echo

echo -e "${GREEN}🚀 START APPLICATION:${NC}"
echo "   docker compose up -d"
echo

echo -e "${GREEN}📊 CHECK STATUS:${NC}"
echo "   docker compose ps"
echo

echo -e "${GREEN}🔍 VIEW SERVICES:${NC}"
echo "   docker compose exec school-verify supervisorctl status"
echo

echo -e "${GREEN}📋 VIEW LOGS:${NC}"
echo "   docker compose logs -f school-verify"
echo "   docker compose logs -f school-verify | grep -i error"
echo

echo -e "${GREEN}💻 ACCESS SHELL:${NC}"
echo "   docker compose exec school-verify /bin/sh"
echo

echo -e "${GREEN}🛑 STOP APPLICATION:${NC}"
echo "   docker compose down"
echo

echo -e "${GREEN}🔄 RESTART:${NC}"
echo "   docker compose restart"
echo

echo -e "${GREEN}🌐 ACCESS YOUR APPLICATION:${NC}"
echo "   Frontend:  http://localhost:8085"
echo "   API:       http://localhost:8085/api/schools"
echo "   Backend:   http://localhost:8084/api/schools"
echo "   Health:    http://localhost:8085/health"
echo

echo -e "${GREEN}📝 DOCUMENTATION:${NC}"
echo "   QUICK_START.md - Quick reference"
echo "   DOCKER_SETUP_FIXED.md - What was fixed"
echo "   DOCKER_SETUP.md - Complete guide (70+ sections)"
echo "   TROUBLESHOOTING.md - Problem solving"
echo

echo -e "${BLUE}======================================${NC}"
echo -e "${GREEN}✅ Your Docker setup is complete!${NC}"
echo -e "${BLUE}======================================${NC}"

