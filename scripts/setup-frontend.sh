#!/bin/bash
# RouteGuard 前端依赖设置脚本
# 1. 复制 Twaver 资源
# 2. 安装 npm 依赖
# 3. 验证环境

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
FRONTEND_DIR="$PROJECT_ROOT/routeguard-view"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

echo "=========================================="
echo "RouteGuard 前端环境设置"
echo "=========================================="
echo ""

# 1. 检查 Node.js
log_info "检查 Node.js 环境..."
if ! command -v node &> /dev/null; then
    log_error "Node.js 未安装"
    echo "请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
log_info "Node.js 版本: $NODE_VERSION"

# 2. 检查 npm
if ! command -v npm &> /dev/null; then
    log_error "npm 未安装"
    exit 1
fi

NPM_VERSION=$(npm -v)
log_info "npm 版本: $NPM_VERSION"
echo ""

# 3. 复制 Twaver 资源
log_info "复制 Twaver 资源..."
TWEAVER_SRC="/Users/fuyingfei/Documents/work_projects/routeguard/assets/routeguard-twaver"
TWEAVER_TARGET="$FRONTEND_DIR/public/assets/routeguard-twaver"

if [ -d "$TWEAVER_SRC" ]; then
    mkdir -p "$TWEAVER_TARGET/vendor"
    mkdir -p "$TWEAVER_TARGET/img"

    # 复制核心文件
    [ -f "$TWEAVER_SRC/vendor/twaver.js" ] && cp "$TWEAVER_SRC/vendor/twaver.js" "$TWEAVER_TARGET/vendor/"
    [ -f "$TWEAVER_SRC/vendor/routeguard-logictopo.twaver.js" ] && cp "$TWEAVER_SRC/vendor/routeguard-logictopo.twaver.js" "$TWEAVER_TARGET/vendor/"
    [ -f "$TWEAVER_SRC/routeguard-twaver-topology.js" ] && cp "$TWEAVER_SRC/routeguard-twaver-topology.js" "$TWEAVER_TARGET/"
    [ -f "$TWEAVER_SRC/routeguard-twaver-topology.css" ] && cp "$TWEAVER_SRC/routeguard-twaver-topology.css" "$TWEAVER_TARGET/"

    log_info "✓ Twaver 资源已复制"
else
    log_warn "原项目 Twaver 目录不存在，跳过复制"
fi
echo ""

# 4. 安装 npm 依赖
log_info "安装 npm 依赖..."
cd "$FRONTEND_DIR"

if [ ! -f "package-lock.json" ]; then
    log_info "首次安装，运行 npm install..."
    npm install
else
    log_info "检测到已安装，运行 npm install..."
    npm install
fi

if [ $? -eq 0 ]; then
    log_info "✓ npm 依赖安装成功"
else
    log_error "npm 依赖安装失败"
    exit 1
fi
echo ""

# 5. 验证依赖
log_info "验证关键依赖..."
REQUIRED_PACKAGES=("vue" "vite" "element-plus" "echarts" "axios" "pinia")
for pkg in "${REQUIRED_PACKAGES[@]}"; do
    if [ -d "node_modules/$pkg" ]; then
        echo "   ✓ $pkg"
    else
        log_warn "$pkg 未安装"
    fi
done
echo ""

echo "=========================================="
echo "✅ 环境设置完成！"
echo ""
echo "启动开发服务器:"
echo "   cd $FRONTEND_DIR"
echo "   npm run dev"
echo ""
echo "访问地址: http://localhost:5173"
echo "=========================================="