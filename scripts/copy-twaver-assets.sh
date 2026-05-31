#!/bin/bash
# RouteGuard Twaver 资源文件复制脚本
# 执行此脚本将原项目的 Twaver 资源复制到前端 public 目录

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROUTE_GUARD_SRC="/Users/fuyingfei/Documents/work_projects/routeguard/assets/routeguard-twaver"
ROUTE_GUARD_VIEW="$(dirname "$SCRIPT_DIR")/routeguard-view"
TARGET_DIR="$ROUTE_GUARD_VIEW/public/assets/routeguard-twaver"

echo "=========================================="
echo "RouteGuard Twaver 资源复制脚本"
echo "=========================================="

# 检查源目录
if [ ! -d "$ROUTE_GUARD_SRC" ]; then
    echo "❌ 源目录不存在: $ROUTE_GUARD_SRC"
    exit 1
fi

# 创建目标目录
echo "📁 创建目标目录..."
mkdir -p "$TARGET_DIR/vendor"
mkdir -p "$TARGET_DIR/img"

# 复制 vendor 文件
echo "📦 复制 vendor 文件..."
if [ -f "$ROUTE_GUARD_SRC/vendor/twaver.js" ]; then
    cp "$ROUTE_GUARD_SRC/vendor/twaver.js" "$TARGET_DIR/vendor/"
    echo "   ✓ twaver.js"
else
    echo "   ⚠ twaver.js 不存在"
fi

if [ -f "$ROUTE_GUARD_SRC/vendor/routeguard-logictopo.twaver.js" ]; then
    cp "$ROUTE_GUARD_SRC/vendor/routeguard-logictopo.twaver.js" "$TARGET_DIR/vendor/"
    echo "   ✓ routeguard-logictopo.twaver.js"
else
    echo "   ⚠ routeguard-logictopo.twaver.js 不存在"
fi

# 复制主要拓扑脚本
if [ -f "$ROUTE_GUARD_SRC/routeguard-twaver-topology.js" ]; then
    cp "$ROUTE_GUARD_SRC/routeguard-twaver-topology.js" "$TARGET_DIR/"
    echo "✓ routeguard-twaver-topology.js"
else
    echo "⚠ routeguard-twaver-topology.js 不存在"
fi

# 复制样式文件
if [ -f "$ROUTE_GUARD_SRC/routeguard-twaver-topology.css" ]; then
    cp "$ROUTE_GUARD_SRC/routeguard-twaver-topology.css" "$TARGET_DIR/"
    echo "✓ routeguard-twaver-topology.css"
fi

# 复制图片资源（如果存在）
if [ -d "$ROUTE_GUARD_SRC/img" ]; then
    echo "📷 复制图片资源..."
    cp -r "$ROUTE_GUARD_SRC/img/"* "$TARGET_DIR/img/" 2>/dev/null || true
    echo "✓ 图片资源"
fi

echo ""
echo "=========================================="
echo "✅ 复制完成！"
echo ""
echo "目标路径: $TARGET_DIR"
echo ""
echo "前端项目路径: $ROUTE_GUARD_VIEW"
echo "=========================================="