#!/bin/bash
# ============================================
#  Apiário Tech - Launcher Linux
# ============================================

DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_PORT=3001
FRONTEND_PORT=5173

echo "🐝 Apiário Tech - A iniciar..."
echo ""

# Verificar se node existe
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instale com: sudo apt install nodejs npm"
    exit 1
fi

# Verificar se as dependências estão instaladas
if [ ! -d "$DIR/backend/node_modules" ]; then
    echo "📦 A instalar dependências do backend..."
    cd "$DIR/backend" && npm install
fi

if [ ! -d "$DIR/frontend/node_modules" ]; then
    echo "📦 A instalar dependências do frontend..."
    cd "$DIR/frontend" && npm install
fi

# Iniciar backend
echo "⚙️  A iniciar backend (porta $BACKEND_PORT)..."
cd "$DIR/backend"
npm run dev &
BACKEND_PID=$!

# Esperar backend estar pronto
sleep 3

# Iniciar frontend
echo "🖥️  A iniciar frontend (porta $FRONTEND_PORT)..."
cd "$DIR/frontend"
npm run dev &
FRONTEND_PID=$!

# Esperar frontend estar pronto
sleep 3

# Abrir browser
echo ""
echo "✅ Apiário Tech está a correr!"
echo "   Frontend: http://localhost:$FRONTEND_PORT"
echo "   Backend:  http://localhost:$BACKEND_PORT"
echo ""
echo "   Prima Ctrl+C para parar."
echo ""

if command -v xdg-open &> /dev/null; then
    xdg-open "http://localhost:$FRONTEND_PORT" 2>/dev/null
elif command -v firefox &> /dev/null; then
    firefox "http://localhost:$FRONTEND_PORT" 2>/dev/null
fi

# Esperar por Ctrl+C e terminar processos
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
