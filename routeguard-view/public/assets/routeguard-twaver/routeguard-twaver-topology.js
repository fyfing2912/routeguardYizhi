(function () {
  window.ROUTEGUARD_TWAVER_RUNTIME_VERSION = '20260526-ops-card-modal-v107';
  // 用户主动缩放（按钮、滚轮）的下限。低于此值标签糊在一起。
  const MIN_TOPO_ZOOM = 0.18;
  // applyInitialViewport 自适应时的下限：与 MIN_TOPO_ZOOM 对齐，避免出现"刷新后比例
  // 比手动 wheel-zoom-out 下限还小、用户无法再缩小"的死锁。代价是当全部展开模式画布
  // 整体远比一屏大时，初始 zoom 不再降到 0.12 把所有内容塞进屏幕，用户可手动滚屏查看
  // 多出的部分（或在"层级"下拉里切到呈现 1/2/3 级压缩画布）。
  const MIN_FIT_ZOOM = 0.18;
  const ASSETS = {
    bgImg: './assets/routeguard-twaver/img/topo/bg/bgW.png',
    routerImg: './assets/routeguard-twaver/img/topo/mcntopoBNC/default.png',
    cityBg: './assets/routeguard-twaver/img/topo/mcntopoBNC/cityBg.svg',
    HU: './assets/routeguard-twaver/img/topo/mcntopoBNC/HU.svg',
    ZT: './assets/routeguard-twaver/img/topo/mcntopoBNC/ZT.svg',
    H3: './assets/routeguard-twaver/img/topo/mcntopoBNC/H3.svg',
    upNodeWhite: './assets/routeguard-twaver/img/topo/mcntopoBNC/upNodeWhite.svg',
    cpMoreBg: './assets/routeguard-twaver/img/topo/mcntopoBNC/cpMoreBg.svg',
    crDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/CR.png',
    cpMaster: './assets/routeguard-twaver/img/topo/mcntopoBNC/cpMaster.png',
    cpSlave: './assets/routeguard-twaver/img/topo/mcntopoBNC/cpSlever.png',
    serverDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/serverDev.svg',
    upDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/upDev.png',
    upDevG: './assets/routeguard-twaver/img/topo/mcntopoBNC/upDevG.png',
    oltDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/OLT.png',
    jhjDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/jhj.png',
    fhqDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/fhq.png',
    oltExpand: './assets/routeguard-twaver/img/topo/mcntopoBNC/oltExpand.png',
    marDev: './assets/routeguard-twaver/img/topo/mcntopoBNC/MAR.png',
    foldImg: './assets/routeguard-twaver/img/topo/menu/down.png',
    unfoldImg: './assets/routeguard-twaver/img/topo/menu/up.png',
    toolbarBack: './assets/routeguard-twaver/img/topo/menu/form-sidebar-icon-fold.png',
    toolbarSave: './assets/routeguard-twaver/img/topo/mcnTopo/icon-action-save.png',
    toolbarRefresh: './assets/routeguard-twaver/img/topo/mcnTopo/icon-action-refresh.png',
    toolbarResetPosition: './assets/routeguard-twaver/img/topo/mcnTopo/form-icon-dev-chosen.png',
    toolbarAutoLayout: './assets/routeguard-twaver/img/topo/mcnTopo/icon-action-auto-layout.svg',
    toolbarExport: './assets/routeguard-twaver/img/topo/mcnTopo/icon-action-output.png',
    toolbarResetRules: './assets/routeguard-twaver/img/topo/mcnTopo/reset2.svg',
    alarm1: './assets/routeguard-twaver/img/topo/mcntopoBNC/alarm1.svg',
    alarm2: './assets/routeguard-twaver/img/topo/mcntopoBNC/alarm2.svg',
    alarm3: './assets/routeguard-twaver/img/topo/mcntopoBNC/alarm3.svg',
    alarm4: './assets/routeguard-twaver/img/topo/mcntopoBNC/alarm4.svg',
    alarm5: './assets/routeguard-twaver/img/topo/mcntopoBNC/alarm5.svg',
    alarmListTitle: './assets/routeguard-twaver/img/topo/mcntopoBNC/alarmList.png',
    filterSelect: './assets/routeguard-twaver/img/topo/mcntopoBNC/filterSelect.png',
    cpMasterSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/cpMaster.svg',
    cpSleverSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/cpSlever.svg',
    cpErrorSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/cpError.svg',
    upNormalSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/upNormal.svg',
    upErrorSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/upError.svg',
    lineMasterSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/lineMaster.svg',
    lineSleverSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/lineSlever.svg',
    lineErrorSvg: './assets/routeguard-twaver/img/topo/mcntopoBNC/lineError.svg',
    // 新版"组合图标"系列：每个图标在 combo/ 下含 5 个文件（基础 + _1..._4 告警变体）
    //   常态 → cpCombo.svg；1重要(紧急) → cpCombo_1.svg；2主要 → _2；3次要 → _3；4警告 → _4
    cpCombo:   './assets/routeguard-twaver/img/topo/mcntopoBNC/combo/cpCombo.svg',
    marCombo:  './assets/routeguard-twaver/img/topo/mcntopoBNC/combo/marCombo.svg',
    merCombo:  './assets/routeguard-twaver/img/topo/mcntopoBNC/combo/merCombo.svg',
    umerCombo: './assets/routeguard-twaver/img/topo/mcntopoBNC/combo/umerCombo.svg',
    upCombo:   './assets/routeguard-twaver/img/topo/mcntopoBNC/combo/upCombo.svg',
    cityCombo: './assets/routeguard-twaver/img/topo/mcntopoBNC/combo/cityCombo.svg'
  };
  const TOPO_DATA_URL = './assets/routeguard-twaver/routeguard-twaver-topology-data.yaml?v=' + window.ROUTEGUARD_TWAVER_RUNTIME_VERSION;
  const GROUP_RULES_URL = './assets/routeguard-twaver/routeguard-twaver-topology-rules.yaml?v=' + window.ROUTEGUARD_TWAVER_RUNTIME_VERSION;

  const VENDOR_BG = {
    HU: ASSETS.HU,
    ZT: ASSETS.ZT,
    H3: ASSETS.H3
  };

  // ─────────────────────────────────────────
  // 图标库（设计规则用）
  // 每条 entry：{key, label, url, group, supportsAlarmVariant?}
  // 内置图标若 supportsAlarmVariant=true，运行时会按告警等级走 variantPath（与 getAlarmPointImg 同源）
  // 自定义图标走 dataURL，不做告警变体替换
  // ─────────────────────────────────────────
  // ─────────────────────────────────────────
  // 分组图标 SVG 程序生成器（5 等级告警变体）
  // 生成结果通过 dataURL 喂给 <img>，避免新增美术资源文件
  // 5 等级 tint 色：0 正常 / 1 致命 / 2 严重 / 3 主要 / 4 次要 / 5 提示
  // ─────────────────────────────────────────
  const GROUP_TINT = {
    0: { primary: '#5b8def', dark: '#2a5b9c', light: '#a4c0f9', accent: '#fbbf24' },
    1: { primary: '#dc2626', dark: '#7f1d1d', light: '#fca5a5', accent: '#fde047' },
    2: { primary: '#ea580c', dark: '#7c2d12', light: '#fdba74', accent: '#fde047' },
    3: { primary: '#d97706', dark: '#78350f', light: '#fcd34d', accent: '#fde047' },
    4: { primary: '#2563eb', dark: '#1e3a8a', light: '#93c5fd', accent: '#fde047' }
  };

  function svgToDataUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // ① 地市云图 ── 4 栋天际线建筑 + 顶部 3 朵云 + 反光底
  function svgGroupCity(level) {
    const t = GROUP_TINT[level || 0] || GROUP_TINT[0];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="cb' + (level||0) + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.light + '"/>' +
          '<stop offset="1" stop-color="' + t.primary + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="cb2' + (level||0) + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.primary + '"/>' +
          '<stop offset="1" stop-color="' + t.dark + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="csh' + (level||0) + '" cx="0.5" cy="0.5">' +
          '<stop offset="0" stop-color="rgba(0,0,0,0.18)"/>' +
          '<stop offset="1" stop-color="rgba(0,0,0,0)"/>' +
        '</radialGradient>' +
      '</defs>' +
      // 阴影
      '<ellipse cx="32" cy="58" rx="22" ry="3" fill="url(#csh' + (level||0) + ')"/>' +
      // 云朵 3 朵
      '<g opacity="0.82">' +
        '<ellipse cx="14" cy="13" rx="6" ry="3.2" fill="#fff"/>' +
        '<ellipse cx="22" cy="11" rx="7" ry="3.6" fill="#fff"/>' +
        '<ellipse cx="44" cy="14" rx="8" ry="3.5" fill="#fff"/>' +
        '<ellipse cx="52" cy="12" rx="6" ry="3" fill="#fff"/>' +
      '</g>' +
      // 4 栋建筑（错落）
      '<rect x="10" y="32" width="9" height="22" rx="0.5" fill="url(#cb2' + (level||0) + ')"/>' +
      '<rect x="20" y="22" width="11" height="32" rx="0.5" fill="url(#cb' + (level||0) + ')"/>' +
      '<rect x="32" y="28" width="10" height="26" rx="0.5" fill="url(#cb2' + (level||0) + ')"/>' +
      '<rect x="43" y="36" width="11" height="18" rx="0.5" fill="url(#cb' + (level||0) + ')"/>' +
      // 主楼窗格（金色暖光）
      '<g fill="' + t.accent + '">' +
        '<rect x="22" y="26" width="1.5" height="1.5"/>' +
        '<rect x="25" y="26" width="1.5" height="1.5"/>' +
        '<rect x="28" y="26" width="1.5" height="1.5"/>' +
        '<rect x="22" y="32" width="1.5" height="1.5"/>' +
        '<rect x="25" y="32" width="1.5" height="1.5"/>' +
        '<rect x="22" y="38" width="1.5" height="1.5"/>' +
        '<rect x="28" y="38" width="1.5" height="1.5"/>' +
        '<rect x="22" y="44" width="1.5" height="1.5"/>' +
        '<rect x="25" y="44" width="1.5" height="1.5"/>' +
      '</g>' +
      // 反光基线
      '<line x1="6" y1="54" x2="58" y2="54" stroke="' + t.dark + '" stroke-width="0.5" opacity="0.5"/>' +
      '<line x1="10" y1="55" x2="54" y2="55" stroke="#fff" stroke-width="0.4" opacity="0.6"/>' +
      '</svg>';
  }

  // ② 机房 ── 外壳 + 3 排机柜 + 顶部 LED + 透视地板
  function svgGroupRoom(level) {
    const t = GROUP_TINT[level || 0] || GROUP_TINT[0];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="rs' + (level||0) + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#cbd5e1"/>' +
          '<stop offset="1" stop-color="#94a3b8"/>' +
        '</linearGradient>' +
        '<linearGradient id="rc' + (level||0) + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.primary + '"/>' +
          '<stop offset="1" stop-color="' + t.dark + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="rsh' + (level||0) + '">' +
          '<stop offset="0" stop-color="rgba(0,0,0,0.22)"/>' +
          '<stop offset="1" stop-color="rgba(0,0,0,0)"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="58" rx="24" ry="3" fill="url(#rsh' + (level||0) + ')"/>' +
      // 房顶
      '<polygon points="6,10 58,10 56,16 8,16" fill="#a8b3c5"/>' +
      // 顶部 LED 行
      (function () {
        const leds = [];
        for (let i = 0; i < 7; i++) {
          // 告警态：更多 LED 变红
          const on = (level >= 1 && i < 4) || (level === 0 && i % 2 === 0);
          const red = level >= 1 && i < 3;
          const color = red ? '#ef4444' : (on ? '#4ade80' : '#475569');
          leds.push('<circle cx="' + (12 + i * 6) + '" cy="13" r="1.3" fill="' + color + '"' + (on ? ' stroke="#fff" stroke-width="0.3"' : '') + '/>');
        }
        return leds.join('');
      })() +
      // 主机房外壳
      '<rect x="6" y="16" width="52" height="32" rx="1.5" fill="url(#rs' + (level||0) + ')" stroke="#64748b" stroke-width="0.5"/>' +
      // 3 排机柜
      '<g>' +
        // 第一排
        '<rect x="11" y="20" width="6" height="20" rx="0.5" fill="url(#rc' + (level||0) + ')" stroke="#1e293b" stroke-width="0.4"/>' +
        '<rect x="11.5" y="21" width="5" height="2" fill="#cbd5e1"/>' +
        '<line x1="11" y1="25" x2="17" y2="25" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="11" y1="29" x2="17" y2="29" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="11" y1="33" x2="17" y2="33" stroke="#1e293b" stroke-width="0.3"/>' +
        // 第二排
        '<rect x="20" y="20" width="6" height="20" rx="0.5" fill="url(#rc' + (level||0) + ')" stroke="#1e293b" stroke-width="0.4"/>' +
        '<rect x="20.5" y="21" width="5" height="2" fill="#cbd5e1"/>' +
        '<line x1="20" y1="25" x2="26" y2="25" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="20" y1="29" x2="26" y2="29" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="20" y1="33" x2="26" y2="33" stroke="#1e293b" stroke-width="0.3"/>' +
        // 第三排
        '<rect x="29" y="20" width="6" height="20" rx="0.5" fill="url(#rc' + (level||0) + ')" stroke="#1e293b" stroke-width="0.4"/>' +
        '<rect x="29.5" y="21" width="5" height="2" fill="#cbd5e1"/>' +
        '<line x1="29" y1="25" x2="35" y2="25" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="29" y1="29" x2="35" y2="29" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="29" y1="33" x2="35" y2="33" stroke="#1e293b" stroke-width="0.3"/>' +
        // 第四排
        '<rect x="38" y="20" width="6" height="20" rx="0.5" fill="url(#rc' + (level||0) + ')" stroke="#1e293b" stroke-width="0.4"/>' +
        '<rect x="38.5" y="21" width="5" height="2" fill="#cbd5e1"/>' +
        '<line x1="38" y1="25" x2="44" y2="25" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="38" y1="29" x2="44" y2="29" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="38" y1="33" x2="44" y2="33" stroke="#1e293b" stroke-width="0.3"/>' +
        // 第五排
        '<rect x="47" y="20" width="6" height="20" rx="0.5" fill="url(#rc' + (level||0) + ')" stroke="#1e293b" stroke-width="0.4"/>' +
        '<rect x="47.5" y="21" width="5" height="2" fill="#cbd5e1"/>' +
        '<line x1="47" y1="25" x2="53" y2="25" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="47" y1="29" x2="53" y2="29" stroke="#1e293b" stroke-width="0.3"/>' +
        '<line x1="47" y1="33" x2="53" y2="33" stroke="#1e293b" stroke-width="0.3"/>' +
      '</g>' +
      // 底部地板（透视）
      '<polygon points="6,48 58,48 54,54 10,54" fill="#475569"/>' +
      '<polygon points="6,48 58,48 54,54 10,54" fill="none" stroke="#64748b" stroke-width="0.4"/>' +
      '<line x1="20" y1="48" x2="22" y2="54" stroke="#64748b" stroke-width="0.3"/>' +
      '<line x1="32" y1="48" x2="32" y2="54" stroke="#64748b" stroke-width="0.3"/>' +
      '<line x1="44" y1="48" x2="42" y2="54" stroke="#64748b" stroke-width="0.3"/>' +
      '</svg>';
  }

  // ③ MAR 环状群组 ── 5 个节点圆周 + 弧线连接
  function svgGroupMar(level) {
    const t = GROUP_TINT[level || 0] || GROUP_TINT[0];
    const cx = 32, cy = 32, R = 20;
    // 5 个节点位置（顶部 0°，顺时针）
    const positions = [];
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (2 * Math.PI / 5) * i;
      positions.push({ x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) });
    }
    // 节点之间的弧线（环）
    const arcs = positions.map(function (p, i) {
      const next = positions[(i + 1) % positions.length];
      return '<path d="M ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) +
        ' Q ' + cx + ' ' + cy + ' ' + next.x.toFixed(1) + ' ' + next.y.toFixed(1) +
        '" fill="none" stroke="' + t.primary + '" stroke-width="0.7" opacity="0.45"/>';
    }).join('');
    // 节点（3D 球）
    const nodes = positions.map(function (p, i) {
      const broken = level >= 1 && i === 0; // 告警态：顶节点变红闪
      const c = broken ? '#dc2626' : t.primary;
      const c2 = broken ? '#7f1d1d' : t.dark;
      const c3 = broken ? '#fca5a5' : t.light;
      return '<g>' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + (p.y + 0.5).toFixed(1) + '" r="5" fill="rgba(0,0,0,0.18)"/>' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="5" fill="' + c2 + '"/>' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.5" fill="' + c + '"/>' +
        '<circle cx="' + (p.x - 1.3).toFixed(1) + '" cy="' + (p.y - 1.3).toFixed(1) + '" r="1.3" fill="' + c3 + '" opacity="0.85"/>' +
        '</g>';
    }).join('');
    // 中心同步符号
    const center = '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="none" stroke="' + t.primary + '" stroke-width="0.6" opacity="0.5"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="1.5" fill="' + t.primary + '" opacity="0.7"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<radialGradient id="msh' + (level||0) + '"><stop offset="0" stop-color="rgba(0,0,0,0.18)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="58" rx="24" ry="3" fill="url(#msh' + (level||0) + ')"/>' +
      arcs + center + nodes +
      '</svg>';
  }

  // ④ 同类设备群组 ── 3 个错位堆叠的小卡片（作为 fallback 静态图）
  function svgGroupCluster(level) {
    const t = GROUP_TINT[level || 0] || GROUP_TINT[0];
    const card = function (x, y, opacity, scale) {
      const w = 26 * (scale || 1);
      const h = 18 * (scale || 1);
      return '<g opacity="' + opacity + '">' +
        '<rect x="' + x + '" y="' + (y + 1) + '" width="' + w + '" height="' + h + '" rx="2" fill="rgba(0,0,0,0.18)"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + t.dark + '"/>' +
        '<rect x="' + (x + 0.5) + '" y="' + (y + 0.5) + '" width="' + (w - 1) + '" height="' + (h - 1) + '" rx="1.8" fill="' + t.primary + '"/>' +
        '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (w - 2) + '" height="3" fill="' + t.light + '" opacity="0.6"/>' +
        '<circle cx="' + (x + 4) + '" cy="' + (y + 9) + '" r="1.2" fill="' + t.accent + '"/>' +
        '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + (w - 10) + '" height="1.5" fill="rgba(255,255,255,0.4)"/>' +
        '<rect x="' + (x + 7) + '" y="' + (y + 11) + '" width="' + (w - 12) + '" height="1.5" fill="rgba(255,255,255,0.3)"/>' +
        '</g>';
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<radialGradient id="ksh' + (level||0) + '"><stop offset="0" stop-color="rgba(0,0,0,0.20)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="58" rx="22" ry="3" fill="url(#ksh' + (level||0) + ')"/>' +
      // 后两层
      card(15, 16, 0.55, 0.85) +
      card(20, 24, 0.78, 0.92) +
      card(18, 32, 1, 1) +
      '</svg>';
  }

  // ─────────────────────────────────────────
  // 路由对象图标 — IGP分组 / IGP进程 / 路由策略 / 路由前缀 / 接口对象
  // 主色按"对象类型"固定（彩色填充风格），告警态在右上角叠加红色徽章
  // ─────────────────────────────────────────
  const ROUTE_OBJ_TINT = {
    igpGroup:     { primary: '#7c3aed', dark: '#4c1d95', light: '#c4b5fd', accent: '#fbbf24' },
    igpProcess:   { primary: '#2563eb', dark: '#1e3a8a', light: '#93c5fd', accent: '#fbbf24' },
    routePolicy:  { primary: '#ea580c', dark: '#7c2d12', light: '#fdba74', accent: '#fde047' },
    routePrefix:  { primary: '#059669', dark: '#064e3b', light: '#6ee7b7', accent: '#fde047' },
    interfaceObj: { primary: '#0891b2', dark: '#155e75', light: '#67e8f9', accent: '#fbbf24' }
  };

  // IGP 进程号 → 颜色调色板 (8 种); 同 process_id 必命中同色, 不同 pid 可能撞色
  const PROC_COLOR_PALETTE = [
    { primary: '#7c3aed', dark: '#4c1d95', light: '#c4b5fd', accent: '#fbbf24' },  // 紫
    { primary: '#2563eb', dark: '#1e3a8a', light: '#93c5fd', accent: '#fbbf24' },  // 蓝
    { primary: '#059669', dark: '#064e3b', light: '#6ee7b7', accent: '#fde047' },  // 绿
    { primary: '#dc2626', dark: '#7f1d1d', light: '#fca5a5', accent: '#fde047' },  // 红
    { primary: '#d97706', dark: '#78350f', light: '#fcd34d', accent: '#fef9c3' },  // 琥珀
    { primary: '#0891b2', dark: '#155e75', light: '#67e8f9', accent: '#fbbf24' },  // 青
    { primary: '#db2777', dark: '#831843', light: '#f9a8d4', accent: '#fde047' },  // 粉
    { primary: '#65a30d', dark: '#3f6212', light: '#bef264', accent: '#fef9c3' }   // 黄绿
  ];
  function pickProcessTint(pid) {
    // djb2 hash → mod 8; 字符串 pid (如 "31") 与数字 pid (31) 必得同一桶
    let h = 5381;
    const s = String(pid == null ? '' : pid);
    for (let i = 0; i < s.length; i++) h = (((h << 5) + h) ^ s.charCodeAt(i)) >>> 0;
    return PROC_COLOR_PALETTE[h % PROC_COLOR_PALETTE.length];
  }

  // 告警徽章 — 右上角红点 + 等级数字 (level >= 1 才出现)
  function alarmBadge(level) {
    if (!level || level < 1) return '';
    return '<g>' +
      '<circle cx="54" cy="10" r="6.5" fill="rgba(0,0,0,0.2)"/>' +
      '<circle cx="54" cy="10" r="6" fill="#dc2626" stroke="#fff" stroke-width="1"/>' +
      '<text x="54" y="13.2" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="Arial">' + level + '</text>' +
      '</g>';
  }

  // ⑤ IGP 分组 — 默认紫色, 也可传 customTint 渲染按进程号区分的颜色
  function svgIgpGroup(level, customTint) {
    const t = customTint || ROUTE_OBJ_TINT.igpGroup;
    const lv = level || 0;
    const node = function (x, y) {
      return '<g>' +
        '<rect x="' + (x + 0.5) + '" y="' + (y + 0.5) + '" width="13" height="9" rx="1.5" fill="rgba(0,0,0,0.18)"/>' +
        '<rect x="' + x + '" y="' + y + '" width="13" height="9" rx="1.5" fill="' + t.dark + '"/>' +
        '<rect x="' + (x + 0.6) + '" y="' + (y + 0.6) + '" width="11.8" height="7.8" rx="1.2" fill="url(#ig' + lv + ')"/>' +
        '<circle cx="' + (x + 3) + '" cy="' + (y + 4.5) + '" r="0.9" fill="' + t.accent + '"/>' +
        '<circle cx="' + (x + 6.5) + '" cy="' + (y + 4.5) + '" r="0.9" fill="' + t.accent + '"/>' +
        '<circle cx="' + (x + 10) + '" cy="' + (y + 4.5) + '" r="0.9" fill="' + t.accent + '"/>' +
        '</g>';
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="ig' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.light + '"/>' +
          '<stop offset="1" stop-color="' + t.primary + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="igs' + lv + '"><stop offset="0" stop-color="rgba(0,0,0,0.18)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="58" rx="22" ry="3" fill="url(#igs' + lv + ')"/>' +
      // 域边界 — 之前画了一圈 dashed 矩形, 但折叠态外层 card 边框也是 dashed, 视觉上变双重虚线;
      // 这里只保留极淡的填充, 去掉 stroke, 避免和外层 card border 重叠
      '<rect x="6" y="14" width="52" height="42" rx="6" fill="' + t.light + '" opacity="0.14"/>' +
      // 顶部标签 IGP
      '<rect x="22" y="4" width="20" height="13" rx="2.5" fill="' + t.primary + '" stroke="' + t.dark + '" stroke-width="0.5"/>' +
      '<text x="32" y="13.5" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="Arial">IGP</text>' +
      // 邻接连线 (三角)
      '<line x1="32" y1="29" x2="18.5" y2="42" stroke="' + t.primary + '" stroke-width="1" opacity="0.6"/>' +
      '<line x1="32" y1="29" x2="45.5" y2="42" stroke="' + t.primary + '" stroke-width="1" opacity="0.6"/>' +
      '<line x1="22" y1="47" x2="42" y2="47" stroke="' + t.primary + '" stroke-width="1" opacity="0.6"/>' +
      // 节点 (顶 / 左下 / 右下)
      node(25, 20) + node(12, 38) + node(39, 38) +
      alarmBadge(lv) +
      '</svg>';
  }

  // ⑥ IGP 进程 — 蓝色: 齿轮 + 中心 PID 数字 + 内外环
  function svgIgpProcess(level) {
    const t = ROUTE_OBJ_TINT.igpProcess;
    const lv = level || 0;
    // 齿轮齿 (12 颗)
    const cx = 32, cy = 32, ri = 16, ro = 22;
    let teeth = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const a1 = a - 0.10, a2 = a + 0.10;
      const x1 = (cx + ri * Math.cos(a1)).toFixed(2);
      const y1 = (cy + ri * Math.sin(a1)).toFixed(2);
      const x2 = (cx + ro * Math.cos(a1)).toFixed(2);
      const y2 = (cy + ro * Math.sin(a1)).toFixed(2);
      const x3 = (cx + ro * Math.cos(a2)).toFixed(2);
      const y3 = (cy + ro * Math.sin(a2)).toFixed(2);
      const x4 = (cx + ri * Math.cos(a2)).toFixed(2);
      const y4 = (cy + ri * Math.sin(a2)).toFixed(2);
      teeth += '<polygon points="' + x1 + ',' + y1 + ' ' + x2 + ',' + y2 + ' ' + x3 + ',' + y3 + ' ' + x4 + ',' + y4 + '" fill="url(#pg' + lv + ')"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="pg' + lv + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + t.light + '"/>' +
          '<stop offset="1" stop-color="' + t.primary + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="pgc' + lv + '" cx="0.5" cy="0.45">' +
          '<stop offset="0" stop-color="' + t.light + '"/>' +
          '<stop offset="0.7" stop-color="' + t.primary + '"/>' +
          '<stop offset="1" stop-color="' + t.dark + '"/>' +
        '</radialGradient>' +
        '<radialGradient id="pgs' + lv + '"><stop offset="0" stop-color="rgba(0,0,0,0.22)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="59" rx="22" ry="2.6" fill="url(#pgs' + lv + ')"/>' +
      teeth +
      // 齿轮主体
      '<circle cx="32" cy="32" r="17" fill="url(#pgc' + lv + ')" stroke="' + t.dark + '" stroke-width="0.6"/>' +
      // 内圈 (中空轴)
      '<circle cx="32" cy="32" r="11.5" fill="' + t.dark + '" opacity="0.18"/>' +
      '<circle cx="32" cy="32" r="11.5" fill="none" stroke="' + t.dark + '" stroke-width="0.5"/>' +
      // 中心字符 "P" (Process)
      '<text x="32" y="38.5" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Arial">P</text>' +
      // 上方装饰流向箭头 (展示 process 流转)
      '<g opacity="0.85">' +
        '<path d="M 12 32 l 3 -3 v 2 h 4 v 2 h -4 v 2 z" fill="' + t.accent + '"/>' +
        '<path d="M 52 32 l -3 -3 v 2 h -4 v 2 h 4 v 2 z" fill="' + t.accent + '"/>' +
      '</g>' +
      alarmBadge(lv) +
      '</svg>';
  }

  // ⑦ 路由策略 — 橙色: 文档 + 过滤漏斗 + 规则行 + 标签
  function svgRoutePolicy(level) {
    const t = ROUTE_OBJ_TINT.routePolicy;
    const lv = level || 0;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="rpg' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#fff7ed"/>' +
          '<stop offset="1" stop-color="' + t.light + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="rpf' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.primary + '"/>' +
          '<stop offset="1" stop-color="' + t.dark + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="rps' + lv + '"><stop offset="0" stop-color="rgba(0,0,0,0.20)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="58" rx="22" ry="3" fill="url(#rps' + lv + ')"/>' +
      // 阴影文档
      '<path d="M 16 8 L 42 8 L 52 18 L 52 54 L 16 54 Z" fill="rgba(0,0,0,0.15)" transform="translate(1,1.5)"/>' +
      // 文档主体
      '<path d="M 14 7 L 40 7 L 50 17 L 50 53 L 14 53 Z" fill="url(#rpg' + lv + ')" stroke="' + t.dark + '" stroke-width="0.8"/>' +
      // 折角
      '<path d="M 40 7 L 50 17 L 40 17 Z" fill="' + t.light + '" stroke="' + t.dark + '" stroke-width="0.6"/>' +
      '<path d="M 40 7 L 50 17 L 40 17 Z" fill="' + t.primary + '" opacity="0.25"/>' +
      // 规则行 (条目)
      '<g fill="' + t.dark + '" opacity="0.75">' +
        '<rect x="18" y="22" width="4" height="2" rx="0.4"/>' +
        '<rect x="23" y="22" width="18" height="2" rx="0.4" opacity="0.5"/>' +
        '<rect x="18" y="27" width="4" height="2" rx="0.4"/>' +
        '<rect x="23" y="27" width="14" height="2" rx="0.4" opacity="0.5"/>' +
      '</g>' +
      // 漏斗过滤器 (中下)
      '<g>' +
        '<path d="M 19 33 L 45 33 L 36 41 L 36 49 L 28 49 L 28 41 Z" fill="url(#rpf' + lv + ')" stroke="' + t.dark + '" stroke-width="0.7"/>' +
        '<line x1="19" y1="33" x2="45" y2="33" stroke="' + t.accent + '" stroke-width="1"/>' +
      '</g>' +
      // 标签 chip (右上)
      '<g>' +
        '<rect x="36" y="20" width="14" height="7" rx="3.5" fill="' + t.accent + '" stroke="' + t.dark + '" stroke-width="0.5"/>' +
        '<text x="43" y="25.5" text-anchor="middle" font-size="5.5" font-weight="700" fill="' + t.dark + '" font-family="Arial">TAG</text>' +
      '</g>' +
      alarmBadge(lv) +
      '</svg>';
  }

  // ⑧ 路由前缀 — 绿色: 同心层叠子网椭圆 + IP/掩码标签
  function svgRoutePrefix(level) {
    const t = ROUTE_OBJ_TINT.routePrefix;
    const lv = level || 0;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="prxg' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.light + '"/>' +
          '<stop offset="1" stop-color="' + t.primary + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="prxg2' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.primary + '"/>' +
          '<stop offset="1" stop-color="' + t.dark + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="prxs' + lv + '"><stop offset="0" stop-color="rgba(0,0,0,0.22)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="59" rx="24" ry="2.6" fill="url(#prxs' + lv + ')"/>' +
      // 同心层叠 — 模拟 supernet -> subnet -> host
      '<ellipse cx="32" cy="36" rx="26" ry="11" fill="url(#prxg' + lv + ')" opacity="0.35" stroke="' + t.primary + '" stroke-width="0.6"/>' +
      '<ellipse cx="32" cy="34" rx="20" ry="9" fill="url(#prxg' + lv + ')" opacity="0.55" stroke="' + t.primary + '" stroke-width="0.6"/>' +
      '<ellipse cx="32" cy="32" rx="14" ry="7" fill="url(#prxg2' + lv + ')" stroke="' + t.dark + '" stroke-width="0.7"/>' +
      // /24 主标签
      '<rect x="20" y="6" width="24" height="13" rx="2.5" fill="' + t.dark + '" stroke="#fff" stroke-width="0.5"/>' +
      '<text x="32" y="15.5" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="ui-monospace,Menlo,monospace">/24</text>' +
      // 中心点 + 三横线 (IP 段)
      '<g fill="#fff">' +
        '<rect x="22" y="30" width="6" height="1.2" rx="0.4" opacity="0.85"/>' +
        '<rect x="22" y="32.5" width="20" height="1.2" rx="0.4" opacity="0.95"/>' +
        '<rect x="22" y="35" width="10" height="1.2" rx="0.4" opacity="0.85"/>' +
      '</g>' +
      // 底部小点 (host)
      '<g fill="' + t.accent + '">' +
        '<circle cx="20" cy="50" r="1.6" stroke="' + t.dark + '" stroke-width="0.4"/>' +
        '<circle cx="28" cy="51.5" r="1.6" stroke="' + t.dark + '" stroke-width="0.4"/>' +
        '<circle cx="36" cy="51.5" r="1.6" stroke="' + t.dark + '" stroke-width="0.4"/>' +
        '<circle cx="44" cy="50" r="1.6" stroke="' + t.dark + '" stroke-width="0.4"/>' +
      '</g>' +
      // host 连线
      '<g stroke="' + t.primary + '" stroke-width="0.5" opacity="0.55" fill="none">' +
        '<line x1="20" y1="48" x2="32" y2="40"/>' +
        '<line x1="28" y1="50" x2="32" y2="40"/>' +
        '<line x1="36" y1="50" x2="32" y2="40"/>' +
        '<line x1="44" y1="48" x2="32" y2="40"/>' +
      '</g>' +
      alarmBadge(lv) +
      '</svg>';
  }

  // ⑨ 接口对象 — 青色: RJ45 / 端口面板 + 网线 + LED 状态指示
  function svgInterfaceObj(level) {
    const t = ROUTE_OBJ_TINT.interfaceObj;
    const lv = level || 0;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' +
      '<defs>' +
        '<linearGradient id="ifg' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + t.dark + '"/>' +
          '<stop offset="0.4" stop-color="' + t.primary + '"/>' +
          '<stop offset="1" stop-color="' + t.dark + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="ifp' + lv + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#475569"/>' +
          '<stop offset="1" stop-color="#1e293b"/>' +
        '</linearGradient>' +
        '<radialGradient id="ifs' + lv + '"><stop offset="0" stop-color="rgba(0,0,0,0.22)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="32" cy="58" rx="22" ry="2.6" fill="url(#ifs' + lv + ')"/>' +
      // 端口面板 (背板)
      '<rect x="9" y="22" width="46" height="28" rx="2.5" fill="url(#ifp' + lv + ')" stroke="#0f172a" stroke-width="0.6"/>' +
      // 端口标签条
      '<rect x="9" y="22" width="46" height="5" fill="' + t.dark + '"/>' +
      '<text x="32" y="26.2" text-anchor="middle" font-size="4.5" font-weight="700" fill="' + t.light + '" font-family="Arial" letter-spacing="0.8">INTERFACE</text>' +
      // 4 个 RJ45 端口
      (function () {
        let out = '';
        const positions = [13, 24, 35, 46];
        positions.forEach(function (x, i) {
          // 第二个端口告警态点亮红色, 其它绿色
          const live = i === 1 || i === 2;
          const ledColor = (lv >= 1 && i === 0) ? '#ef4444' : (live ? '#4ade80' : '#fbbf24');
          out += '<g>' +
            // 端口外框
            '<rect x="' + x + '" y="30" width="9" height="11" rx="0.8" fill="' + t.primary + '" stroke="#000" stroke-width="0.4"/>' +
            // 内部凹槽
            '<rect x="' + (x + 1.2) + '" y="31.2" width="6.6" height="6" fill="#0f172a"/>' +
            // 8 个金属触点
            (function () {
              let pins = '';
              for (let k = 0; k < 8; k++) pins += '<rect x="' + (x + 1.6 + k * 0.78) + '" y="32" width="0.5" height="2.5" fill="' + t.accent + '"/>';
              return pins;
            })() +
            // 凸耳 (RJ45 卡扣)
            '<rect x="' + (x + 3.5) + '" y="29" width="2" height="1.5" rx="0.3" fill="' + t.primary + '" stroke="#000" stroke-width="0.3"/>' +
            // LED 指示灯
            '<circle cx="' + (x + 2) + '" cy="43.2" r="0.9" fill="' + ledColor + '" stroke="#0f172a" stroke-width="0.25"/>' +
            '<circle cx="' + (x + 6.5) + '" cy="43.2" r="0.9" fill="' + (live ? '#fbbf24' : '#475569') + '" stroke="#0f172a" stroke-width="0.25"/>' +
            '</g>';
        });
        return out;
      })() +
      // 网线 (从第 2 端口拽出)
      '<path d="M 30 41 Q 30 50 24 52 T 12 56" fill="none" stroke="url(#ifg' + lv + ')" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M 30 41 Q 30 50 24 52 T 12 56" fill="none" stroke="' + t.light + '" stroke-width="0.6" stroke-linecap="round" opacity="0.65"/>' +
      // 顶部标签 IF
      '<rect x="24" y="8" width="16" height="10" rx="2" fill="' + t.primary + '" stroke="' + t.dark + '" stroke-width="0.5"/>' +
      '<text x="32" y="15.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" font-family="Arial">IF</text>' +
      alarmBadge(lv) +
      '</svg>';
  }

  // 组装 dataURL 表（变体 0=正常，1~4=告警等级）
  function buildIconVariants(svgFn) {
    const v = {};
    for (let lv = 0; lv <= 4; lv++) v[lv] = svgToDataUrl(svgFn(lv));
    return v;
  }
  const GROUP_ICON_VARIANTS = {
    groupCity:    buildIconVariants(svgGroupCity),
    groupRoom:    buildIconVariants(svgGroupRoom),
    groupMar:     buildIconVariants(svgGroupMar),
    groupCluster: buildIconVariants(svgGroupCluster),
    igpGroup:     buildIconVariants(svgIgpGroup),
    igpProcess:   buildIconVariants(svgIgpProcess),
    routePolicy:  buildIconVariants(svgRoutePolicy),
    routePrefix:  buildIconVariants(svgRoutePrefix),
    interfaceObj: buildIconVariants(svgInterfaceObj)
  };

  const ICON_LIBRARY_BUILTIN = [
    { key: 'router', label: '路由器', url: ASSETS.routerImg, group: '通用', supportsAlarmVariant: true },
    { key: 'CR',     label: '核心路由器', url: ASSETS.crDev,    group: '路由器', supportsAlarmVariant: true },
    { key: 'OLT',    label: 'OLT',         url: ASSETS.oltDev,   group: '接入',   supportsAlarmVariant: true },
    { key: 'OLTExp', label: 'OLT 扩展',    url: ASSETS.oltExpand, group: '接入',  supportsAlarmVariant: true },
    { key: 'SW',     label: '交换机',      url: ASSETS.jhjDev,   group: '交换',   supportsAlarmVariant: true },
    { key: 'FW',     label: '防火墙',      url: ASSETS.fhqDev,   group: '安全',   supportsAlarmVariant: true },
    { key: 'MAR',    label: 'MAR',         url: ASSETS.marDev,   group: 'MAR',    supportsAlarmVariant: true },
    { key: 'UP',     label: 'UP',          url: ASSETS.upDev,    group: 'UP',     supportsAlarmVariant: true },
    { key: 'UPGray', label: 'UP-未使用',   url: ASSETS.upDevG,   group: 'UP' },
    { key: 'Server', label: '服务器',      url: ASSETS.serverDev, group: '服务器', supportsAlarmVariant: true },
    { key: 'CPMaster', label: 'CP-主用',  url: ASSETS.cpMaster, group: 'CP' },
    { key: 'CPSlave',  label: 'CP-备用',  url: ASSETS.cpSlave,  group: 'CP' },
    { key: 'HU',     label: 'HU 城市底图',  url: ASSETS.HU,       group: '城市' },
    { key: 'ZT',     label: 'ZT 城市底图',  url: ASSETS.ZT,       group: '城市' },
    { key: 'H3',     label: 'H3 城市底图',  url: ASSETS.H3,       group: '城市' },
    // 分组类专用图标（程序生成 SVG，含 5 等级告警变体）
    { key: 'groupCity',    label: '地市云图',     url: GROUP_ICON_VARIANTS.groupCity[0],    variants: GROUP_ICON_VARIANTS.groupCity,    group: '分组' },
    { key: 'groupRoom',    label: '机房',         url: GROUP_ICON_VARIANTS.groupRoom[0],    variants: GROUP_ICON_VARIANTS.groupRoom,    group: '分组' },
    { key: 'groupMar',     label: 'MAR 环状群组', url: GROUP_ICON_VARIANTS.groupMar[0],     variants: GROUP_ICON_VARIANTS.groupMar,     group: '分组' },
    { key: 'groupCluster', label: '同类设备群',   url: GROUP_ICON_VARIANTS.groupCluster[0], variants: GROUP_ICON_VARIANTS.groupCluster, group: '分组' },
    // 路由对象图标 (程序生成 SVG, 含 5 等级告警变体)
    { key: 'igpGroup',     label: 'IGP 分组',     url: GROUP_ICON_VARIANTS.igpGroup[0],     variants: GROUP_ICON_VARIANTS.igpGroup,     group: '路由对象' },
    { key: 'igpProcess',   label: 'IGP 进程',     url: GROUP_ICON_VARIANTS.igpProcess[0],   variants: GROUP_ICON_VARIANTS.igpProcess,   group: '路由对象' },
    { key: 'routePolicy',  label: '路由策略',     url: GROUP_ICON_VARIANTS.routePolicy[0],  variants: GROUP_ICON_VARIANTS.routePolicy,  group: '路由对象' },
    { key: 'routePrefix',  label: '路由前缀',     url: GROUP_ICON_VARIANTS.routePrefix[0],  variants: GROUP_ICON_VARIANTS.routePrefix,  group: '路由对象' },
    { key: 'interfaceObj', label: '接口对象',     url: GROUP_ICON_VARIANTS.interfaceObj[0], variants: GROUP_ICON_VARIANTS.interfaceObj, group: '路由对象' },
    // 美工新版"组合图标"（每个含常态 + 4 级告警变体的真实 SVG，路径走 _1.._4 后缀）
    { key: 'cityCombo', label: '地市（组合）',    url: ASSETS.cityCombo, group: '组合图标', supportsAlarmVariant: true },
    { key: 'cpCombo',   label: 'CP（组合）',      url: ASSETS.cpCombo,   group: '组合图标', supportsAlarmVariant: true },
    { key: 'upCombo',   label: 'UP（组合）',      url: ASSETS.upCombo,   group: '组合图标', supportsAlarmVariant: true },
    { key: 'marCombo',  label: 'MAR（组合）',     url: ASSETS.marCombo,  group: '组合图标', supportsAlarmVariant: true },
    { key: 'merCombo',  label: 'MER（组合）',     url: ASSETS.merCombo,  group: '组合图标', supportsAlarmVariant: true },
    { key: 'umerCombo', label: 'UMER（组合）',    url: ASSETS.umerCombo, group: '组合图标', supportsAlarmVariant: true },
    // 自定义图标库（"bnc组合图标更新-0515" 目录下美工 0515 版组合图标）。归入"自定义"
    // 组，让用户在图标选择器里能与 listAllIcons() 里 localStorage 上传的自定义图标
    // 一起浏览 / 选用。这里直接通过相对路径引用 PNG，免去 dataURL 内联导致的 JS
    // 体积膨胀（6 张 SVG 合计 6MB，PNG 合计仅 ~100KB 且无浏览器内联兼容问题）。
    { key: 'cp0515',   label: 'CP 组合 0515',   url: './assets/routeguard-twaver/img/topo/legacy-combo/CP组合.png',   group: '自定义' },
    { key: 'mar0515',  label: 'MAR 组合 0515',  url: './assets/routeguard-twaver/img/topo/legacy-combo/MAR组合.png',  group: '自定义' },
    { key: 'mcr0515',  label: 'MCR 组合 0515',  url: './assets/routeguard-twaver/img/topo/legacy-combo/MCR组合.png',  group: '自定义' },
    { key: 'mer0515',  label: 'MER 组合 0515',  url: './assets/routeguard-twaver/img/topo/legacy-combo/MER组合.png',  group: '自定义' },
    { key: 'umer0515', label: 'UMER 组合 0515', url: './assets/routeguard-twaver/img/topo/legacy-combo/UMER组合.png', group: '自定义' },
    { key: 'up0515',   label: 'UP 组合 0515',   url: './assets/routeguard-twaver/img/topo/legacy-combo/UP组合.png',   group: '自定义' }
  ];
  const CUSTOM_ICON_KEY = 'routeguard-twaver-topology::custom-icons';

  function loadCustomIcons() {
    try {
      const raw = window.localStorage.getItem(CUSTOM_ICON_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveCustomIcons(list) {
    try { window.localStorage.setItem(CUSTOM_ICON_KEY, JSON.stringify(list || [])); } catch (e) {}
  }
  function listAllIcons() {
    return ICON_LIBRARY_BUILTIN.concat(loadCustomIcons().map(function (it) {
      return { key: it.key, label: it.label, url: it.url, group: '自定义', custom: true };
    }));
  }
  function findIconEntry(iconKey) {
    if (!iconKey) return null;
    return listAllIcons().find(function (it) { return it.key === iconKey; }) || null;
  }
  /**
   * 根据 iconKey 与告警等级解析最终 URL；找不到返回 null。
   * 内置且 supportsAlarmVariant 时按 variantPath(_<level>.ext) 取告警变体。
   */
  // 动态 igpGroup:<pid> 图标缓存 — key: pid + ':' + lvIdx
  const _perPidIconCache = new Map();
  function resolveIconUrl(iconKey, alarmLevel) {
    // 拦截 "igpGroup:<pid>" — 按进程号染色, 5 个告警等级共享同色组
    if (typeof iconKey === 'string' && iconKey.indexOf('igpGroup:') === 0) {
      const pid = iconKey.slice('igpGroup:'.length) || 'default';
      const n = Number(alarmLevel) || 0;
      const mockToIdx = { 5: 1, 4: 2, 3: 3, 2: 4 };
      const lvIdx = mockToIdx[n] || 0;
      const cacheKey = pid + ':' + lvIdx;
      if (_perPidIconCache.has(cacheKey)) return _perPidIconCache.get(cacheKey);
      // 告警态保留 ROUTE_OBJ 原 tint (红色化告警提示), 正常态用 pid 调色板
      const tint = lvIdx === 0 ? pickProcessTint(pid) : null;
      const url = svgToDataUrl(svgIgpGroup(lvIdx, tint));
      _perPidIconCache.set(cacheKey, url);
      return url;
    }
    const entry = findIconEntry(iconKey);
    if (!entry) return null;
    // ① variants 字段：dataURL 表，index 0 = 常态，index 1..4 = 重要/主要/次要/警告
    //   mock alarmlevel 与 variants index 的映射：5→1, 4→2, 3→3, 2→4, 其它→0
    if (entry.variants) {
      const n = Number(alarmLevel) || 0;
      const mockToIdx = { 5: 1, 4: 2, 3: 3, 2: 4 };
      const idx = mockToIdx[n] || 0;
      if (entry.variants[idx]) return entry.variants[idx];
      if (entry.variants[0]) return entry.variants[0];
    }
    // ② 物理文件命名 _<N>.svg：同样映射 mock alarmlevel → 文件后缀 (1=重要 … 4=警告)
    if (!entry.custom && entry.supportsAlarmVariant && alarmLevel) {
      return variantPath(entry.url, alarmLevel);
    }
    return entry.url;
  }

  // ─────────────────────────────────────────
  // Twaver 图像注册表（启用 setEdgeDetect 必需 —— 节点必须以 setImage(name) 引用注册过的图像）
  // 用 URL 自身作为注册 name，简化生命周期
  // ─────────────────────────────────────────
  // 性能打点工具: 默认开启, 置 window.RG_PERF=false 可关闭。
  const _perfEnabled = () => (typeof window === 'undefined' || window.RG_PERF !== false);
  const _perfNow = () => ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());

  const _registeredImages = new Set();
  // 探测过且 404 的 URL 负缓存：避免每次 initTopo(切地市) 重复探测同一缺失变体, 反复打 404。
  const _missingImages = new Set();

  function isImageRegistered(url) { return !!url && _registeredImages.has(url); }

  /** 给定 URL，若注册过返回 url；否则返回 fallback（通常是 ASSETS.routerImg）*/
  function pickRegisteredIcon(url, fallback) {
    if (isImageRegistered(url)) return url;
    return fallback;
  }

  /** 异步注册一张图像；URL 已注册或为空时直接 resolve */
  function registerOneImage(url) {
    return new Promise(function (resolve) {
      if (!url || _registeredImages.has(url) || _missingImages.has(url)) return resolve();
      const isSvg = /\.svg(\?|$)/i.test(url) || /^data:image\/svg/i.test(url);
      const img = new Image();
      img.onload = function () {
        try {
          twaver.Util.registerImage(url, img,
            img.naturalWidth || img.width || 32,
            img.naturalHeight || img.height || 32,
            isSvg);
          _registeredImages.add(url);
        } catch (e) { /* ignore — fallback path 仍可工作 */ }
        resolve();
      };
      img.onerror = function () { _missingImages.add(url); resolve(); /* 404 等：记入负缓存, 不重复探测, 调用方走 fallback */ };
      img.src = url;
    });
  }

  function preloadIcons(urls) {
    return Promise.all(urls.map(registerOneImage));
  }

  /**
   * 几何：从矩形中心 center(halfW,halfH)，沿指向 towards 的方向求与矩形边界的交点。
   * 用参数化 P = center + t*(dx,dy)，取最先撞到 |x|=halfW 或 |y|=halfH 的 t。
   * 用于 setLinkPathFunction 让链路停在节点外接矩形边缘。
   */
  function rectEdgePoint(center, halfW, halfH, towards) {
    const dx = towards.x - center.x;
    const dy = towards.y - center.y;
    if (dx === 0 && dy === 0) return { x: center.x, y: center.y };
    const tx = dx === 0 ? Infinity : halfW / Math.abs(dx);
    const ty = dy === 0 ? Infinity : halfH / Math.abs(dy);
    const t = Math.min(tx, ty);
    return { x: center.x + dx * t, y: center.y + dy * t };
  }

  /**
   * 收集启动时要预注册的 URL —— 仅包含确定存在的基础图标
   * 告警变体（_1.svg / _2.png 等）不在启动时预注册，理由：
   *   1) 部分图标基础图与变体扩展名不一致（如 serverDev.svg vs serverDev_1.png），
   *      盲目预注册必产生一批 404；
   *   2) 变体图按需被 applyNodeVisualState 调用时由 setImageUrl 兜底加载，
   *      browser 处理 404 是浏览器原生行为，与未预注册前一致；
   *   3) 自定义上传图标在 popover 上传时单独同步注册，不在此处批量。
   */
  function collectIconUrls() {
    const set = new Set();
    const addBase = function (v) {
      if (typeof v !== 'string' || !/^(\.\/|https?:|data:)/.test(v)) return;
      set.add(v);
    };
    // 仅对“确实存在告警变体”的图标探测 _1.._4；普通图标只注册基础图。
    // 之前对所有 ASSETS / 图标库条目盲目探测变体, 对 bg / 城市底图 / 工具栏 / 旧版组合图等
    // 无变体图标产生整批 404, 且每次 initTopo(切地市) 重复打——既污染控制台又拖慢切换。
    const addWithVariants = function (v) {
      addBase(v);
      if (typeof v !== 'string' || !/^(\.\/|https?:)/.test(v)) return; // dataURL 不做后缀变体探测
      for (let lv = 1; lv <= 4; lv++) {
        set.add(v.replace(/(\.[^.]+)$/, '_' + lv + '$1'));
      }
    };
    Object.keys(ASSETS).forEach(function (k) { addBase(ASSETS[k]); });
    // supportsAlarmVariant 标记的库条目才有 _1.._4 变体文件(设备图标 + combo 系列);
    // 其余(旧版“组合”0515 / 城市底图 / 灰显等)无变体, 只注册基础图。
    ICON_LIBRARY_BUILTIN.forEach(function (it) {
      if (!it.url) return;
      if (it.supportsAlarmVariant) addWithVariants(it.url);
      else addBase(it.url);
    });
    loadCustomIcons().forEach(function (it) { if (it.url) addBase(it.url); });
    return Array.from(set);
  }

  // 安全设置 node icon：变体 URL 若未注册（图片实际 404），自动回退到基础 URL，
  // 避免设备出现"只有 label 没有图标"的现象（CT-HOST/CALC 等）
  function setNodeIconSafely(node, url) {
    if (!node || !url) return;
    const registered = pickRegisteredIcon(url, null);
    if (registered && node.setImage) {
      node.setImage(registered);
      return;
    }
    // 未注册：判断是否为告警变体路径，若变体不存在则降级到去后缀的基础路径
    const variantMatch = url.match(/^(.+?)_[1-4](\.[^.]+)$/);
    if (variantMatch) {
      const baseUrl = variantMatch[1] + variantMatch[2];
      if (isImageRegistered(baseUrl)) {
        if (node.setImage) { node.setImage(baseUrl); return; }
        if (node.setImageUrl) { node.setImageUrl(baseUrl); return; }
      }
    }
    if (node.setImageUrl) node.setImageUrl(url);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 带宽人类可读：1000000 → 1 Gbps；输入可能是字符串数字 / 已带单位字符串
  function formatBandwidth(bw) {
    if (bw == null || bw === '') return '';
    const raw = String(bw).trim();
    if (/[KMGT]bps$/i.test(raw) || /[KMGT]?B$/i.test(raw)) return raw;
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return raw;
    if (n >= 1e9) return (n / 1e9).toFixed(n % 1e9 === 0 ? 0 : 1) + ' Tbps';
    if (n >= 1e6) return (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1) + ' Gbps';
    if (n >= 1e3) return (n / 1e3).toFixed(n % 1e3 === 0 ? 0 : 1) + ' Mbps';
    return n + ' Kbps';
  }

  function getGroupShortName(name) {
    if (!name) return name;
    const s = String(name);
    if (s.indexOf('BNC-') >= 0) {
      const parts = s.split('-');
      const last = parts[parts.length - 1];
      if (/CP\d+$/i.test(last)) return last;
    }
    return s;
  }

  function parseQueryObject() {
    const params = new URLSearchParams(window.location.search || '');
    const result = {};
    params.forEach(function (value, key) {
      result[key] = value;
    });
    return result;
  }

  function createEventBus() {
    const listeners = new Map();
    return {
      $on: function (name, handler) {
        if (!listeners.has(name)) listeners.set(name, new Set());
        listeners.get(name).add(handler);
      },
      $off: function (name, handler) {
        if (!listeners.has(name)) return;
        listeners.get(name).delete(handler);
      },
      $emit: function (name, payload) {
        if (!listeners.has(name)) return;
        listeners.get(name).forEach(function (handler) {
          try {
            handler(payload);
          } catch (error) {
            console.error(error);
          }
        });
      }
    };
  }

  function createStore() {
    const state = {
      topo: {
        city: '',
        dmapTopoType: '',
        servtype: '',
        ruleName: '',
        vgId: '',
        curVgId: '',
        topoId: '',
        nodeId: '',
        handleXY: 1,
        historyVgIds: [],
        fluxLevels: [
          { color: '4DA492', ratioscope: '0-30' },
          { color: '56C271', ratioscope: '30-50' },
          { color: 'F5C542', ratioscope: '50-70' },
          { color: 'FF8C42', ratioscope: '70-90' },
          { color: 'E63946', ratioscope: '90-100' }
        ],
        canvasStyle: {
          showLegend: true,
          legends: []
        },
        alarm: {
          alarmStat: [],
          alarmIdList: []
        },
        devPropConfigInfo: [
          {
            cfgitemcode: 'pupDevProp',
            cfgitemvalue: 'MCN.VBRAS.pUP'
          }
        ]
      },
      mcn: {
        authInfo: {},
        nodeId: '',
        cpDevList: [],
        upDevList: [],
        chanStatusList: [],
        alarmData: {
          nodeData: [],
          alarmList: []
        },
        devOffAlarmType: 'offline',
        devlineshowValue: true,
        devnameShowValue: true,
        devViewUrlConfig: '',
        cirViewUrlConfig: '',
        ruleIdCP: ''
      }
    };
    return {
      state: state,
      commit: function (type, payload) {
        if (type === 'updateNodeId') {
          state.topo.nodeId = payload || '';
          state.mcn.nodeId = payload || '';
        }
      }
    };
  }

  // ─────────────────────────────────────────
  // 浮窗弹窗公共原语
  // ─────────────────────────────────────────

  /**
   * 统一定位原语：把浮层放在 anchor 旁边，并自动做边界翻转/贴边。
   * @param {{x:number,y:number,w?:number,h?:number}} anchor — 触发点位置
   * @param {{w:number,h:number}} popoverSize — 浮层尺寸
   * @param {{placement?:'auto'|'bottom-start'|'right-start'|'top-start',offset?:number,viewport?:{w:number,h:number}}} options
   * @returns {{left:number, top:number, placement:string}}
   */
  function placeFloating(anchor, popoverSize, options) {
    const opts = options || {};
    const offset = typeof opts.offset === 'number' ? opts.offset : 8;
    const vw = (opts.viewport && opts.viewport.w) || window.innerWidth;
    const vh = (opts.viewport && opts.viewport.h) || window.innerHeight;
    const aw = anchor.w || 0;
    const ah = anchor.h || 0;
    const pw = popoverSize.w;
    const ph = popoverSize.h;
    let left = anchor.x + offset;
    let top = anchor.y + offset;
    let placement = opts.placement || 'bottom-start';
    // 默认贴鼠标右下；如果撞右边，翻到左侧
    if (left + pw > vw - 8) {
      left = Math.max(8, anchor.x - pw - offset);
      placement = 'left';
    }
    // 撞底，翻到上方
    if (top + ph > vh - 8) {
      top = Math.max(8, anchor.y - ph - offset);
      placement = (placement === 'left' ? 'left-up' : 'top');
    }
    // 最终再贴边
    if (left < 8) left = 8;
    if (top < 8) top = 8;
    if (left + pw > vw - 8) left = Math.max(8, vw - pw - 8);
    if (top + ph > vh - 8) top = Math.max(8, vh - ph - 8);
    return { left: Math.round(left), top: Math.round(top), placement: placement };
  }

  /**
   * 简易 Sparkline SVG 生成。返回内联 SVG 字符串。
   * @param {number[]} values — 数据点数组
   * @param {{color?:string, width?:number, height?:number, fill?:boolean}} opts
   */
  function buildSparkline(values, opts) {
    const o = opts || {};
    const W = o.width || 100;
    const H = o.height || 16;
    const color = o.color || '#2563eb';
    const fill = o.fill !== false;
    if (!values || values.length === 0) {
      return '<svg width="' + W + '" height="' + H + '"></svg>';
    }
    const max = Math.max.apply(null, values.map(function (v) { return Number(v) || 0; }));
    const min = Math.min.apply(null, values.map(function (v) { return Number(v) || 0; }));
    const range = Math.max(1, max - min);
    const pad = 1;
    const step = values.length > 1 ? (W - pad * 2) / (values.length - 1) : 0;
    const pts = values.map(function (v, i) {
      const x = pad + i * step;
      const y = H - pad - ((Number(v) || 0) - min) / range * (H - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    let svg = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">';
    if (fill) {
      svg += '<polygon points="' + pad + ',' + H + ' ' + pts + ' ' + (W - pad) + ',' + H + '" fill="' + color + '" fill-opacity="0.12"/>';
    }
    svg += '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>';
    svg += '</svg>';
    return svg;
  }

  /**
   * 带 X/Y 轴的 Chart：用于 Hover Card 趋势图
   * - X 轴显示 4 个时间点（仅时:分，不含日期），从 (now - len*5min) 到 now
   * - Y 轴显示 min/mid/max 三个刻度
   * - 内部填充 + 折线 + 关键点
   */
  function buildAxisChart(values, opts) {
    const o = opts || {};
    const W = o.width || 200;
    const H = o.height || 60;
    const color = o.color || '#2563eb';
    // 矮版（H<=40）压缩 padding；fontSize 也减小
    const compact = H <= 42;
    const padL = compact ? 22 : 28;
    const padR = compact ? 4 : 6;
    const padT = compact ? 3 : 6;
    const padB = compact ? 11 : 14;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    if (!values || !values.length) {
      return '<svg width="' + W + '" height="' + H + '" class="bnc-axis-chart"></svg>';
    }
    const numbers = values.map(function (v) { return Number(v) || 0; });
    const max = Math.max.apply(null, numbers);
    const min = Math.min.apply(null, numbers);
    const range = Math.max(1, max - min);
    const step = numbers.length > 1 ? plotW / (numbers.length - 1) : 0;
    const xy = numbers.map(function (v, i) {
      const x = padL + i * step;
      const y = padT + plotH - ((v - min) / range) * plotH;
      return { x: x, y: y, v: v };
    });
    const polyline = xy.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
    const fillPoly = padL + ',' + (padT + plotH) + ' ' + polyline + ' ' + (padL + plotW) + ',' + (padT + plotH);
    // X 轴时间标签：4 个等距点，从 -1.5h 到 now（每个数据点假设 5 分钟）
    const totalMin = (numbers.length - 1) * 5;
    const now = new Date();
    const fmtHM = function (d) { const p = function (n) { return String(n).padStart(2, '0'); }; return p(d.getHours()) + ':' + p(d.getMinutes()); };
    const tickIdx = [0, Math.floor(numbers.length / 3), Math.floor(numbers.length * 2 / 3), numbers.length - 1];
    const xLabels = tickIdx.map(function (i) {
      const t = new Date(now.getTime() - (totalMin - i * 5) * 60 * 1000);
      return { x: padL + i * step, label: fmtHM(t) };
    });
    // Y 轴刻度：min / mid / max
    const yTicks = [
      { v: max, y: padT },
      { v: (max + min) / 2, y: padT + plotH / 2 },
      { v: min, y: padT + plotH }
    ];
    const fmtVal = function (v) {
      const abs = Math.abs(v);
      if (abs >= 100) return Math.round(v).toString();
      if (abs >= 10) return v.toFixed(0);
      return v.toFixed(1);
    };

    let svg = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" class="bnc-axis-chart">';
    // 横向虚线网格
    svg += yTicks.map(function (t) {
      return '<line x1="' + padL + '" y1="' + t.y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + t.y.toFixed(1) + '" stroke="#e5e7eb" stroke-width="0.6" stroke-dasharray="2 3" />';
    }).join('');
    // Y 轴
    svg += '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#cbd5e1" stroke-width="0.8" />';
    // X 轴
    svg += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (padL + plotW) + '" y2="' + (padT + plotH) + '" stroke="#cbd5e1" stroke-width="0.8" />';
    // Y 轴标签
    const fSize = compact ? 7 : 8;
    svg += yTicks.map(function (t) {
      return '<text x="' + (padL - 3) + '" y="' + (t.y + 2.5) + '" text-anchor="end" font-size="' + fSize + '" fill="#9ca3af" font-family="monospace">' + escapeHtml(fmtVal(t.v)) + '</text>';
    }).join('');
    // X 轴标签：矮版只显示首/尾两个，避免拥挤
    const labelsToShow = compact ? [xLabels[0], xLabels[xLabels.length - 1]] : xLabels;
    svg += labelsToShow.map(function (lb) {
      const anchor = lb === xLabels[0] ? 'start' : (lb === xLabels[xLabels.length - 1] ? 'end' : 'middle');
      return '<text x="' + lb.x.toFixed(1) + '" y="' + (H - 2) + '" text-anchor="' + anchor + '" font-size="' + fSize + '" fill="#9ca3af" font-family="monospace">' + escapeHtml(lb.label) + '</text>';
    }).join('');
    // 填充
    svg += '<polygon points="' + fillPoly + '" fill="' + color + '" fill-opacity="0.12"/>';
    // 折线
    svg += '<polyline points="' + polyline + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>';
    // 末尾 dot
    const last = xy[xy.length - 1];
    svg += '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="2" fill="' + color + '"/>';
    svg += '</svg>';
    return svg;
  }

  /**
   * 基于 pointId 生成稳定的 mock 趋势数据（CPU/MEM 用），范围 [0,100]。
   * 接真实数据时只需替换此函数实现。
   */
  function mockMetricSeries(pointId, baseValue, points) {
    const len = points || 20;
    const base = Number(baseValue) || 30;
    const seed = pointId ? pointId.charCodeAt(0) + (pointId.charCodeAt(pointId.length - 1) || 0) : 17;
    const out = [];
    for (let i = 0; i < len; i++) {
      const drift = Math.sin((seed + i) * 0.7) * 12;
      const jitter = ((seed * (i + 3) * 13) % 9) - 4;
      out.push(Math.max(0, Math.min(100, base + drift + jitter)));
    }
    return out;
  }

  /**
   * 通用三态视图 HTML：loading / empty / error
   */
  function buildEmptyState(type, title, desc, action) {
    const iconMap = { loading: '', empty: '∅', error: '!' };
    const icon = iconMap[type] || '·';
    return '<div class="bnc-state ' + type + '">' +
      '<div class="bnc-state-icon">' + icon + '</div>' +
      (title ? '<div class="bnc-state-title">' + title + '</div>' : '') +
      (desc ? '<div class="bnc-state-desc">' + desc + '</div>' : '') +
      (action ? '<button class="bnc-state-action" data-action="' + action.action + '"' + (action.value ? ' data-value="' + action.value + '"' : '') + '>' + action.label + '</button>' : '') +
      '</div>';
  }

  /**
   * 把数字告警等级映射为 hover-card data-level 属性值。
   * 1=致命(critical) 2=严重(major) 3=主要(minor) 4=次要(warning) 5=提示(info)
   */
  // 告警级别对照（与 mock 数据 alarmlevel / alarmlevelname 一致）：
  //   5 = 紧急 (critical / 红)
  //   4 = 主要 (major / 橙)
  //   3 = 次要 (minor / 黄)
  //   2 = 警告 (warning / 蓝)
  //   1 = 不重要 (info / 灰)
  function alarmLevelTone(level) {
    const n = Number(level) || 0;
    if (n === 5) return 'critical';
    if (n === 4) return 'major';
    if (n === 3) return 'minor';
    if (n === 2) return 'warning';
    if (n === 1) return 'info';
    return 'neutral';
  }

  function createMessage() {
    let stack = document.querySelector('.bnc-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'bnc-toast-stack';
      document.body.appendChild(stack);
    }
    const ICONS = { info: 'ⓘ', success: '✓', warning: '⚠', error: '✕' };
    const MAX_VISIBLE = 4;
    const DURATION = 2600;

    function dismiss(item) {
      if (!item || item._dismissing) return;
      item._dismissing = true;
      item.classList.remove('is-visible');
      item.classList.add('is-leaving');
      window.setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 220);
    }

    function show(type, text) {
      // 超出最大数量时自动出栈
      while (stack.children.length >= MAX_VISIBLE) {
        dismiss(stack.firstElementChild);
      }
      const item = document.createElement('div');
      item.className = 'bnc-toast ' + type;
      item.innerHTML =
        '<span class="bnc-toast-icon">' + (ICONS[type] || 'ⓘ') + '</span>' +
        '<span class="bnc-toast-text"></span>' +
        '<button class="bnc-toast-close" type="button" aria-label="关闭">×</button>' +
        '<div class="bnc-toast-progress"></div>';
      item.querySelector('.bnc-toast-text').textContent = text;
      stack.appendChild(item);
      requestAnimationFrame(function () { item.classList.add('is-visible'); });
      const timer = window.setTimeout(function () { dismiss(item); }, DURATION);
      item.querySelector('.bnc-toast-close').addEventListener('click', function () {
        window.clearTimeout(timer);
        dismiss(item);
      });
    }

    return {
      info: function (text) { show('info', text); },
      success: function (text) { show('success', text); },
      warning: function (text) { show('warning', text); },
      error: function (text) { show('error', text); }
    };
  }

  function alarmLevelColor(levelOrName) {
    const levelMap = {
      1: '#999999',
      2: '#3498DB',
      3: '#F39C12',
      4: '#FA7634',
      5: '#E63946',
      不重要: '#999999',
      警告: '#3498DB',
      次要: '#F39C12',
      主要: '#FA7634',
      紧急: '#E63946',
      重要: '#E63946'
    };
    return levelMap[levelOrName] || '#4DA492';
  }

  function alarmLevelName(level) {
    return {
      1: '不重要',
      2: '警告',
      3: '次要',
      4: '主要',
      5: '紧急'
    }[level] || '未知';
  }

  function alarmLevelIcon(level) {
    return {
      1: ASSETS.alarm1,
      2: ASSETS.alarm2,
      3: ASSETS.alarm3,
      4: ASSETS.alarm4,
      5: ASSETS.alarm5
    }[level] || ASSETS.alarm1;
  }

  // 告警变体路径：把基础图标 xxx.svg 换成 xxx_N.svg
  //   美工资源文件命名 _1..._4 对应"重要(紧急) / 主要 / 次要 / 警告"四档告警，
  //   而 mock 数据里 alarmlevel 5=紧急, 4=主要, 3=次要, 2=警告, 1=不重要。
  //   因此把 mock 等级映射到文件后缀：
  //     5 → _1   4 → _2   3 → _3   2 → _4   1/0/其它 → 无后缀（基础常态图）
  function variantPath(path, level) {
    if (!path) return path;
    const n = Number(level);
    const mockToSuffix = { 5: 1, 4: 2, 3: 3, 2: 4 };
    const suffix = mockToSuffix[n];
    if (!suffix) return path;
    return path.replace(/(\.[^.]+)$/, '_' + suffix + '$1');
  }

  async function fetchYamlData(url) {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('加载数据失败：' + url);
    }
    try {
      return JSON.parse(await response.text());
    } catch (error) {
      throw new Error('YAML 数据解析失败：' + url + '。当前数据文件使用 JSON-compatible YAML 格式。');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // File System Access API：用来在用户点"应用"时把规则直接写到本机 routeguard-twaver-topology-rules.yaml。
  // 浏览器不允许网页静默写本地文件，需要用户首次授权选定一次目标文件，之后 handle 缓存
  // 到 IndexedDB（'routeguard-twaver-topology-fs' / 'handles'），后续 apply 全自动写。Chrome / Edge /
  // Opera 支持；Firefox / Safari 没实现这个 API，写入会失败、对话框给出明确提示。
  // ─────────────────────────────────────────────────────────────────────────────
  const RULES_HANDLE_KEY = 'rules-yaml';
  function openRulesHandleDb() {
    return new Promise(function (resolve, reject) {
      const req = indexedDB.open('routeguard-twaver-topology-fs', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('handles'); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  async function getStoredFileHandle(key) {
    try {
      const db = await openRulesHandleDb();
      return await new Promise(function (resolve, reject) {
        const tx = db.transaction('handles', 'readonly');
        const r = tx.objectStore('handles').get(key);
        r.onsuccess = function () { resolve(r.result || null); };
        r.onerror = function () { reject(r.error); };
      });
    } catch (e) { return null; }
  }
  async function setStoredFileHandle(key, handle) {
    try {
      const db = await openRulesHandleDb();
      await new Promise(function (resolve, reject) {
        const tx = db.transaction('handles', 'readwrite');
        tx.objectStore('handles').put(handle, key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    } catch (e) {}
  }
  async function clearStoredFileHandle(key) {
    try {
      const db = await openRulesHandleDb();
      await new Promise(function (resolve, reject) {
        const tx = db.transaction('handles', 'readwrite');
        tx.objectStore('handles').delete(key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    } catch (e) {}
  }
  async function ensureRulesFileHandle() {
    // 已经缓存了 handle？先校验权限
    let handle = await getStoredFileHandle(RULES_HANDLE_KEY);
    if (handle) {
      try {
        let perm = await handle.queryPermission({ mode: 'readwrite' });
        if (perm !== 'granted') perm = await handle.requestPermission({ mode: 'readwrite' });
        if (perm === 'granted') return handle;
      } catch (e) {}
      // 失效或被拒，清掉重新让用户选
      await clearStoredFileHandle(RULES_HANDLE_KEY);
      handle = null;
    }
    // 让用户挑选目标文件（首次或权限失效）
    if (typeof window.showSaveFilePicker !== 'function') {
      throw new Error('当前浏览器不支持 File System Access API，无法直接写入本机 YAML 文件。请使用 Chrome / Edge / Opera 打开，或部署后端写入接口。');
    }
    handle = await window.showSaveFilePicker({
      suggestedName: 'routeguard-twaver-topology-rules.yaml',
      types: [{ description: 'YAML 规则文件', accept: { 'application/yaml': ['.yaml', '.yml'] } }]
    });
    await setStoredFileHandle(RULES_HANDLE_KEY, handle);
    return handle;
  }
  async function writeRulesYamlFile(yamlText) {
    const handle = await ensureRulesFileHandle();
    const writable = await handle.createWritable();
    await writable.write(yamlText);
    await writable.close();
  }

  function stringHash(value) {
    const text = String(value || '');
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
  }

  function normalizeVendorCode(value) {
    const vendor = String(value || '');
    if (vendor === '华为' || vendor.toUpperCase() === 'HUAWEI' || vendor.toUpperCase() === 'HU') return 'HU';
    if (vendor === '中兴' || vendor.toUpperCase() === 'ZTE' || vendor.toUpperCase() === 'ZT') return 'ZT';
    if (vendor === '华三' || vendor.toUpperCase() === 'H3C' || vendor.toUpperCase() === 'H3') return 'H3';
    return vendor.toUpperCase() || 'HU';
  }

  function downloadUri(filename, uri) {
    const anchor = document.createElement('a');
    anchor.href = uri;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function StandaloneBncTwaverTopo(root) {
    this.root = root;
    this.$store = createStore();
    this.$eventbus = createEventBus();
    this.$message = createMessage();
    this.$refs = {};
    this._watchers = [];
    this.dialogCP = false;
    this.dialogLoop = false;
    this.provinceList = [];
    this.topoBtn = [
      { name: '省综合视图', url: '/views/mcnres/bncDmap.html' },
      { name: '网络拓扑图', url: '/mogp-mcn-topo/mcntopoBNC/show' }
    ];
    this.isActive = 1;
    this.isActiveP = 0;
    this.cpLinks = {};
    this.loading = false;
    this.cityOptions = [];
    this.activeCityIndex = 0;
    this.authInfo = { auth: '', showCity: [] };
    this.topoId = '';
    this.topoRule = null;
    this.vgId = '';
    this.positions = [];
    this.topoData = null;
    this.renderer = null;
    this.devlineshowValue = true;
    this.devnameShowValue = true;
    this.defaultLinkColor = '#4DA492';
    this.zoom = 1;
    this.positionsPercent = {};
    this.savedZoom = null;
    this.box = null;
    this.network = null;
    this.contextMenu = { visible: false, x: 0, y: 0, menu: [] };
    this.groupRuleDialogVisible = false;
    this.groupRuleStorageKey = 'routeguard-twaver-topology::group-rules';
    this.groupRuleConfig = this.loadGroupRuleConfig();
    this.groupRuleSelection = { cardPath: '0' };
    this.groupRuleDrag = null;
    this.alarmDialogVisible = false;
    this.alarmDialogMinimized = false;
    this.alarmDialogView = 'device'; // device | time | rootcause
    this.alarmList = [];
    this.allColumns = [
      { uiCode: 'alarmlevelname', uiName: '告警级别' },
      { uiCode: 'alarmtitle', uiName: '告警标题' },
      { uiCode: 'nodename', uiName: '所属节点' },
      { uiCode: 'resname', uiName: '资源名称' },
      { uiCode: 'sourceType', uiName: '资源类型' },
      { uiCode: 'lasttime', uiName: '最新时间' }
    ];
    this.selectedColumns = this.allColumns.slice();
    this.filterMap = {};
    this.total = 0;
    this.currentPage = 1;
    this.pageSize = 12;
    this.selectedLevel = null;
    this.sortField = '';
    this.sortOrder = '';
    this.filterResId = [];
    this.filterCircuitId = [];
    this.legendVisible = false;
    this.devPropList = [];
    this.originalPointLocations = {};
    this.collapsedGroups = {};
    this.collapsedGroupCards = {};
    this.storageKey = 'routeguard-twaver-topology::positions';
    this.mockSourceData = null;
    this.mockPositionMap = {};
    this.mockPositionScale = null;
    this._perfHeatmapVisible = false;
    this._minimapVisible = true;
    this._resTreeVisible = true;
    this._resTreeExpanded = {};
    this._resTreeFilter = '';
    this._resTreeTab = 'city';            // city | group | node | link
    // 网元 tab 的"分组短名"过滤（点击「分组」看板某行设备属性时设置；空=不过滤）
    this._resTreeNodeGroupFilter = '';
    this._dashboardSection = 'resource';  // resource | alarm | perf | vendor
    this._dashboardCollapsed = false;
    // null=全部展开；N=只展开 0..N-1 层。从 localStorage 还原上次选择
    this._displayLevel = (function () {
      try {
        const raw = window.localStorage && window.localStorage.getItem('routeguard-twaver-topology::display-level');
        if (raw == null || raw === '' || raw === 'null') return null;
        const n = Number(raw);
        return Number.isFinite(n) && n > 0 ? n : null;
      } catch (e) { return null; }
    })();
    this._isFullscreen = false;
    this._searchMatches = [];
    this._searchMatchIndex = -1;
    // ── 方案C 6项 ──
    this._activeView = 'all'; // 'all' | 'alarm' | 'perf' | 'traffic' | 'user'
    // 每个视图各自的阈值（"只看高于此阈值的元素"）：
    //   - alarm: 显示告警等级 >= 此值的元素（5=紧急, 4=主要, 3=次要, 2=警告, 1=不重要, 0=全部）
    //   - perf:  显示 CPU/MEM 利用率 >= 此值（%）的节点
    //   - traffic: 显示入向 OR 出向利用率 >= 此值（%）的链路
    //   - user:  显示在线用户数 >= 此值的节点
    this._viewThresholds = { alarm: 0, perf: 0, traffic: 0, user: 0 };
    // 首次进入每种视图时弹一次"手指"提示，提示用户使用下方阈值条
    this._viewHintShown = {};
    try {
      const raw = window.localStorage && window.localStorage.getItem('routeguard-twaver-topology::view-hints');
      if (raw) this._viewHintShown = JSON.parse(raw) || {};
    } catch (e) {}
    // 拓扑数据 chip：可选字段在节点 / 链路上叠 chip 显示真实数据
    // 默认只显示"设备名称"（即原本的 label）；devName 是必选项，永远在集合里
    this._dataChipFields = (function () {
      const baseline = new Set(['devName']);
      try {
        const raw = window.localStorage && window.localStorage.getItem('routeguard-twaver-topology::data-chips');
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            arr.forEach(function (k) { baseline.add(k); });
          }
        }
      } catch (e) {}
      return baseline;
    })();
    this._dataChipDropdownOpen = false;
    this._alarmPathHighlightId = null;
    this._rubberBandMode = false;
    this._rbRect = null; // {x,y,w,h} in screen px during rubber-band drag
    this._rbSelectedIds = new Set();
    this._pathTraceMode = false;
    this._pathTraceSource = null;
    this._pathTraceDest = null;
    // ── /方案C ──
    this.hoverCard = {
      visible: false,
      pinned: false,
      type: '',
      targetId: '',
      x: 0,
      y: 0,
      title: '',
      bodyHtml: ''
    };
  }

  StandaloneBncTwaverTopo.prototype.$watch = function (getter, callback) {
    const watcher = {
      getter: getter,
      callback: callback,
      value: getter()
    };
    this._watchers.push(watcher);
    return () => {
      this._watchers = this._watchers.filter(function (item) {
        return item !== watcher;
      });
    };
  };

  StandaloneBncTwaverTopo.prototype.notifyWatchers = function () {
    this._watchers.forEach(function (watcher) {
      let nextValue;
      try {
        nextValue = watcher.getter();
      } catch (error) {
        return;
      }
      if (nextValue !== watcher.value) {
        const prevValue = watcher.value;
        watcher.value = nextValue;
        watcher.callback(nextValue, prevValue);
      }
    });
    if (this.$refs.topTabs) this.renderTopTabs();
    if (this.$refs.citySelectHost) this.renderCitySelect();
    if (this.$refs.alarmModule) this.renderAlarmModule();
  };

  StandaloneBncTwaverTopo.prototype.mountShell = function () {
    this.root.innerHTML = '' +
      '<div class="bnc-standalone-page">' +
      '  <div class="bnc-top-header">' +
      '    <div class="bnc-header-context" id="top-tabs"></div>' +
      '    <div class="bnc-toolbar" id="toolbar"></div>' +
      '  </div>' +
      // 视图阈值条 + 数据 chip 选择器（贴在工具栏下方；告警/性能/流量/用户视图启用时显示）
      '  <div class="bnc-view-threshold-strip" id="view-threshold-strip" style="display:none"></div>' +
      // 首次切到某种视图弹一次"手指"提示（指向阈值条）
      '  <div class="bnc-view-hint-tip" id="view-hint-tip" style="display:none"></div>' +
      // 数据字段下拉（独立于 alarm-module，避免 z-index 受限 + 被 innerHTML 重置）
      '  <div class="bnc-data-chip-dropdown" id="bnc-data-chip-dropdown" style="display:none"></div>' +
      '  <div class="bnc-canvas-overlay">' +
      // 左上角：地市、层级、告警（顺序按用户要求）
      '    <div class="bnc-overlay-controls" id="overlay-controls">' +
      '      <span class="bnc-overlay-ctl" id="city-select-host"></span>' +
      '      <span class="bnc-overlay-ctl" id="level-select-host"></span>' +
      '      <div class="alarm-module-wrapper" id="alarm-module"></div>' +
      '    </div>' +
      // 右上角：一键搜索（"展示属性"按钮已按需求移除）
      '    <div class="bnc-overlay-controls bnc-overlay-controls-right" id="overlay-controls-right">' +
      '      <span class="bnc-overlay-ctl bnc-search-box" id="search-box">' +
      '        <span class="bnc-search-icon">🔍</span>' +
      '        <input class="bnc-search-input" id="search-input" type="text" placeholder="搜索节点 / 链路…" autocomplete="off" />' +
      '        <span class="bnc-search-nav" id="search-prev" data-action="search-prev" style="display:none">‹</span>' +
      '        <span class="bnc-search-nav" id="search-next" data-action="search-next" style="display:none">›</span>' +
      '        <span class="bnc-search-count" id="search-count" style="display:none"></span>' +
      '        <span class="bnc-search-clear" id="search-clear" data-action="search-clear" style="display:none">✕</span>' +
      '        <div class="bnc-search-results" id="search-results"></div>' +
      '      </span>' +
      '    </div>' +
      '  </div>' +
      '  <div id="group-rule-host"></div>' +
      '  <div id="legend-panel"></div>' +
      '  <div class="bnc-res-tree-panel" id="res-tree-panel">' +
      // 收缩按钮挂在面板"右侧中部"的把手位置，由 CSS 绝对定位
      '    <span class="bnc-res-tree-collapse" data-action="res-tree-toggle" title="收起">◀</span>' +
      '    <div class="bnc-res-dashboard" id="res-dashboard"></div>' +
      '    <div class="bnc-res-tree-tabs" id="res-tree-tabs"></div>' +
      '    <div class="bnc-res-tree-search">' +
      '      <span class="bnc-res-tree-search-wrap">' +
      '        <svg class="bnc-res-tree-search-icon" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="5"/><path d="m11 11 3 3"/></svg>' +
      '        <input class="bnc-res-tree-filter" id="res-tree-filter" type="text" placeholder="过滤设备 / 链路 / 分组…" autocomplete="off" />' +
      '      </span>' +
      '    </div>' +
      '    <div class="bnc-res-tree-body" id="res-tree-body"></div>' +
      '  </div>' +
      '  <div class="bnc-res-tree-tab" id="res-tree-tab" data-action="res-tree-toggle" title="展开资源树" style="display:none">▶</div>' +
      '  <div class="bnc-twaver-canvas" id="canvas"></div>' +
      '  <canvas class="bnc-perf-heatmap-canvas" id="perf-heatmap-canvas" style="display:none"></canvas>' +
      '  <div class="bnc-minimap-container" id="minimap-container">' +
      '    <div class="bnc-minimap-header">' +
      '      <span class="bnc-minimap-title">缩略图</span>' +
      '      <span class="bnc-minimap-toggle" data-action="minimap-toggle" title="折叠/展开">▾</span>' +
      '    </div>' +
      '    <canvas class="bnc-minimap-canvas" id="minimap-canvas" width="200" height="130"></canvas>' +
      '  </div>' +
      '  <div class="bnc-hover-card-host" id="hover-card-host"></div>' +
      '  <div id="context-menu-host"></div>' +
      '  <div id="loading-host"></div>' +
      '  <div id="display-level-host"></div>' +
      '  <div class="bnc-status-bar" id="status-bar"></div>' +
      '  <div id="device-modal-host"></div>' +
      // 资源树 hover 缩略预览（pointer-events:none，由 JS 定位 + 填充）
      '  <div class="bnc-rtree-hover-preview" id="rtree-hover-preview" style="display:none"></div>' +
      // 定位高亮动画 overlay（pointer-events:none，10s 后自动隐藏）
      '  <div class="bnc-locate-pulse-overlay" id="locate-pulse-overlay" style="display:none"></div>' +
      // 分组定位边框闪动 overlay（pointer-events:none；rAF 跟随分组卡片位置）
      '  <div class="bnc-group-flash-overlay" id="group-flash-overlay" style="display:none"></div>' +
      // 节点定位"聚光"高亮 overlay（替代脉冲，更直观）
      '  <div class="bnc-node-spotlight-overlay" id="node-spotlight-overlay" style="display:none"></div>' +
      '</div>';
    this.$refs.topTabs = this.root.querySelector('#top-tabs');
    this.$refs.citySelectHost = this.root.querySelector('#city-select-host');
    this.$refs.levelSelectHost = this.root.querySelector('#level-select-host');
    this.$refs.provinceTabs = null; // 已移除，由 city dropdown 替代
    this.$refs.toolbar = this.root.querySelector('#toolbar');
    this.$refs.viewThresholdStrip = this.root.querySelector('#view-threshold-strip');
    this.$refs.viewHintTip = this.root.querySelector('#view-hint-tip');
    this.$refs.alarmModule = this.root.querySelector('#alarm-module');
    this.$refs.dataChipTriggerHost = this.root.querySelector('#data-chip-trigger-host');
    this.$refs.searchBox = this.root.querySelector('#search-box');
    this.$refs.searchInput = this.root.querySelector('#search-input');
    this.$refs.searchClear = this.root.querySelector('#search-clear');
    this.$refs.searchResults = this.root.querySelector('#search-results');
    this.$refs.searchPrev = this.root.querySelector('#search-prev');
    this.$refs.searchNext = this.root.querySelector('#search-next');
    this.$refs.searchCount = this.root.querySelector('#search-count');
    this.$refs.groupRuleHost = this.root.querySelector('#group-rule-host');
    this.$refs.legendPanel = this.root.querySelector('#legend-panel');
    this.$refs.canvas = this.root.querySelector('#canvas');
    this.$refs.perfHeatmapCanvas = this.root.querySelector('#perf-heatmap-canvas');
    this.$refs.resTreePanel = this.root.querySelector('#res-tree-panel');
    this.$refs.resTreeTab = this.root.querySelector('#res-tree-tab');
    this.$refs.resTreeBody = this.root.querySelector('#res-tree-body');
    this.$refs.resTreeFilter = this.root.querySelector('#res-tree-filter');
    this.$refs.resDashboard = this.root.querySelector('#res-dashboard');
    this.$refs.resTreeTabs = this.root.querySelector('#res-tree-tabs');
    this.$refs.minimapContainer = this.root.querySelector('#minimap-container');
    this.$refs.minimapCanvas = this.root.querySelector('#minimap-canvas');
    this.$refs.hoverCardHost = this.root.querySelector('#hover-card-host');
    this.$refs.contextMenuHost = this.root.querySelector('#context-menu-host');
    this.$refs.loadingHost = this.root.querySelector('#loading-host');
    this.$refs.displayLevelHost = this.root.querySelector('#display-level-host');
    this.$refs.statusBar = this.root.querySelector('#status-bar');
    this.$refs.deviceModalHost = this.root.querySelector('#device-modal-host');
    this.$refs.rtreeHoverPreview = this.root.querySelector('#rtree-hover-preview');
    this.$refs.locatePulseOverlay = this.root.querySelector('#locate-pulse-overlay');
    this.$refs.groupFlashOverlay = this.root.querySelector('#group-flash-overlay');
    this.$refs.nodeSpotlightOverlay = this.root.querySelector('#node-spotlight-overlay');
    this.bindShellEvents();
    this.bindResTreeHoverPreview();
    this.render();
  };

  // ──────────────────────────────────────────────────────────
  // 资源树 hover 缩略预览：网元 / 链路 行 hover 时在右侧浮窗显示关键信息
  // ──────────────────────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.bindResTreeHoverPreview = function () {
    if (!this.$refs.resTreeBody) return;
    const body = this.$refs.resTreeBody;
    const findRow = (target) => {
      if (!target || !target.closest) return null;
      const node = target.closest('[data-action="res-tree-locate"]');
      if (!node) return null;
      const id = node.getAttribute('data-value');
      const type = node.getAttribute('data-node-type');
      // 仅对网元 / 链路 显示预览（地市 / 分组太宽泛，hover 噪声大）
      if (type !== 'node' && type !== 'link') return null;
      return { id: id, type: type, el: node };
    };
    body.addEventListener('mouseover', (event) => {
      const row = findRow(event.target);
      if (!row) return this._hideResTreeHoverPreview();
      this._showResTreeHoverPreview(row.id, row.type, row.el);
    });
    body.addEventListener('mouseleave', () => this._hideResTreeHoverPreview());
    // 滚动 / 切 tab 时隐藏
    body.addEventListener('scroll', () => this._hideResTreeHoverPreview());
  };

  StandaloneBncTwaverTopo.prototype._hideResTreeHoverPreview = function () {
    if (this.$refs.rtreeHoverPreview) this.$refs.rtreeHoverPreview.style.display = 'none';
  };

  StandaloneBncTwaverTopo.prototype._showResTreeHoverPreview = function (id, type, rowEl) {
    if (!this.$refs.rtreeHoverPreview || !rowEl) return;
    let html = '';
    if (type === 'node') {
      const point = (this.topoData && this.topoData.points || []).find(function (p) { return p.pointId === id; });
      if (!point) return this._hideResTreeHoverPreview();
      const dev = point.device || {};
      const alarmEntry = (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).find(function (a) { return a.pointId === id; });
      const alarmLevel = alarmEntry ? Number(alarmEntry.alarmlevel) || 0 : 0;
      const alarmTone = alarmLevel === 1 ? 'critical' : alarmLevel === 2 ? 'major' : alarmLevel === 3 ? 'minor' : alarmLevel === 4 ? 'warning' : alarmLevel === 5 ? 'info' : 'ok';
      const alarmName = alarmLevel ? alarmLevelName(alarmLevel) : '正常';
      const perf = (this._tooltipCache && this._tooltipCache.devPerf && this._tooltipCache.devPerf.get(id)) || null;
      const cpu = perf && perf.cpuRatio !== undefined ? Math.round(Number(perf.cpuRatio)) : null;
      const mem = perf && perf.memRatio !== undefined ? Math.round(Number(perf.memRatio)) : null;
      html = '<div class="bnc-rtree-prev-head" data-tone="' + alarmTone + '">' +
        '<div class="bnc-rtree-prev-tag">网元</div>' +
        '<div class="bnc-rtree-prev-status">' + escapeHtml(alarmName) + '</div>' +
        '</div>' +
        '<div class="bnc-rtree-prev-name">' + escapeHtml(point.pointName || id) + '</div>' +
        '<div class="bnc-rtree-prev-rows">' +
          this._previewRow('IP', dev.mgmtIp || dev.ip || '-') +
          this._previewRow('厂商', dev.vendorName || dev.vendor || '-') +
          this._previewRow('型号', dev.devModel || '-') +
          this._previewRow('机房', dev.dcLocationName || '-') +
          this._previewRow('CPU', cpu != null ? cpu + ' %' : '—') +
          this._previewRow('内存', mem != null ? mem + ' %' : '—') +
        '</div>';
    } else if (type === 'link') {
      const link = (this.topoData && this.topoData.links || []).find(function (l) { return (l.linkId || (l.circuit && l.circuit.circuitId)) === id; });
      if (!link) return this._hideResTreeHoverPreview();
      const c = link.circuit || {};
      const p = link.performance || {};
      const lv = Number(link.alarmlevel) || 0;
      const tone = lv === 1 ? 'critical' : lv === 2 ? 'major' : lv === 3 ? 'minor' : lv === 4 ? 'warning' : lv === 5 ? 'info' : 'ok';
      const name = lv ? alarmLevelName(lv) : '正常';
      // 双向链路无方向区分；bundle 数量从 box 同 endpoint 实际 Link 算
      const bundleCount = this._countBundledLinksForLinkData(link);
      const util = p.utilization !== undefined ? Number(p.utilization) : Math.max(Number(p.inUtilization) || 0, Number(p.outUtilization) || 0);
      html = '<div class="bnc-rtree-prev-head" data-tone="' + tone + '">' +
        '<div class="bnc-rtree-prev-tag">' + (bundleCount > 1 ? '聚合链路' : '链路') + '</div>' +
        '<div class="bnc-rtree-prev-status">' + escapeHtml(name) + '</div>' +
        '</div>' +
        '<div class="bnc-rtree-prev-name">' + escapeHtml((c.aDevName || '') + ' ⇄ ' + (c.bDevName || '')) + '</div>' +
        '<div class="bnc-rtree-prev-rows">' +
          this._previewRow('带宽', formatBandwidth(c.bandwidth || p.bandwidth) || '-') +
          this._previewRow('利用率', Number.isFinite(util) && util > 0 ? Math.round(util) + ' %' : '—') +
          this._previewRow('时延', p.latency != null ? p.latency + ' ms' : '—') +
          this._previewRow('丢包', p.loss != null ? p.loss + ' %' : '—') +
          (bundleCount > 1 ? this._previewRow('聚合', bundleCount + ' 条（双向）') : '') +
        '</div>';
    }
    if (!html) return this._hideResTreeHoverPreview();
    const host = this.$refs.rtreeHoverPreview;
    host.innerHTML = html;
    host.style.display = 'block';
    // 定位在行右侧，避免遮挡资源树本身
    const rect = rowEl.getBoundingClientRect();
    host.style.top = Math.max(8, rect.top) + 'px';
    host.style.left = (rect.right + 8) + 'px';
    // 防越界：如果超出视口右侧，改为放在 panel 之上
    const hostRect = host.getBoundingClientRect();
    if (hostRect.right > window.innerWidth - 8) {
      host.style.left = Math.max(8, window.innerWidth - hostRect.width - 8) + 'px';
    }
  };

  StandaloneBncTwaverTopo.prototype._previewRow = function (label, value) {
    return '<div class="bnc-rtree-prev-row"><em>' + escapeHtml(label) + '</em><span>' + escapeHtml(String(value)) + '</span></div>';
  };

  // 给定 link 数据，统计 box 中两端 endpoint 之间所有 twaver.Link 数量（双向）
  StandaloneBncTwaverTopo.prototype._countBundledLinksForLinkData = function (link) {
    if (!link || !this.box) return 1;
    const fromId = link.fId || link.fromId || link.sourceId || link.aPointId;
    const toId = link.tId || link.toId || link.targetId || link.zPointId;
    if (!fromId || !toId) return 1;
    let count = 0;
    this.box.getDatas().forEach(function (data) {
      if (!(data instanceof twaver.Link)) return;
      const f = data.getFromNode && data.getFromNode();
      const t = data.getToNode && data.getToNode();
      if (!f || !t) return;
      const fId = f.getId && f.getId();
      const tId = t.getId && t.getId();
      if ((fId === fromId && tId === toId) || (fId === toId && tId === fromId)) count += 1;
    });
    return count || 1;
  };

  // ──────────────────────────────────────────────────────────
  // 定位动效"健康色"映射：节点 / 链路 / 分组 → CSS 颜色
  //   - 节点：用 nodeAlarmMap[pointId].alarmlevel → alarmLevelColor
  //   - 链路：用 link raw.alarmlevel → alarmLevelColor
  //   - 分组：用 computeGroupMaxAlarmLevel(gid) → alarmLevelColor
  //   - 无告警/健康：返回绿色（#10b981）
  // 返回 { color: rgb, shadow: rgba(...), tone: 'critical'|'major'|... }
  // ──────────────────────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype._healthColorOfNode = function (pointId) {
    const lv = this.getPointAlarmLevel ? Number(this.getPointAlarmLevel(pointId)) || 0 : 0;
    return this._healthColorForLevel(lv);
  };
  StandaloneBncTwaverTopo.prototype._healthColorOfLink = function (linkRaw) {
    const rg = (linkRaw && linkRaw.routeguard) || {};
    const lv = Math.max(Number(linkRaw && linkRaw.alarmlevel) || 0, Number(rg.riskLevel) || 0);
    return this._healthColorForLevel(lv);
  };
  StandaloneBncTwaverTopo.prototype._healthColorOfGroup = function (groupId) {
    const lv = this.computeGroupMaxAlarmLevel ? Number(this.computeGroupMaxAlarmLevel(groupId)) || 0 : 0;
    return this._healthColorForLevel(lv);
  };
  StandaloneBncTwaverTopo.prototype._healthColorForLevel = function (lv) {
    // mock 约定：5=紧急/红, 4=主要/橙, 3=次要/黄, 2=警告/蓝, 1=不重要/灰, 0=健康/绿
    let color, shadow, tone;
    if (lv === 5)      { color = '#dc2626'; shadow = 'rgba(220, 38, 38, 0.55)';  tone = 'critical'; }
    else if (lv === 4) { color = '#ea580c'; shadow = 'rgba(234, 88, 12, 0.50)';  tone = 'major'; }
    else if (lv === 3) { color = '#d97706'; shadow = 'rgba(217, 119, 6, 0.50)';  tone = 'minor'; }
    else if (lv === 2) { color = '#2563eb'; shadow = 'rgba(37, 99, 235, 0.50)';  tone = 'warning'; }
    else if (lv === 1) { color = '#64748b'; shadow = 'rgba(100, 116, 139, 0.45)'; tone = 'info'; }
    else               { color = '#10b981'; shadow = 'rgba(16, 185, 129, 0.55)'; tone = 'ok'; }
    return { color: color, shadow: shadow, tone: tone };
  };

  // ──────────────────────────────────────────────────────────
  // P1: 拓扑元素 (node/link) 引用缓存
  //   17 处 box.forEach 是热路径主要消耗源；缓存后只在拓扑数据变更时重建，
  //   状态切换 / 阈值变化 / 视图切换都直接读缓存
  // ──────────────────────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype._invalidateElCache = function () {
    this._nodeElCache = null;
    this._linkElCache = null;
    this._topoVersion = (this._topoVersion || 0) + 1;
    // 拓扑变更 → state hash 缓存全部失效
    this._applyViewModeLastKey = null;
    this._dataChipLastStateKey = null;
  };
  StandaloneBncTwaverTopo.prototype._ensureElCache = function () {
    if (this._nodeElCache && this._linkElCache) return;
    this._nodeElCache = new Map();
    this._linkElCache = new Map();
    if (!this.box || !this.box.forEach) return;
    const nodeMap = this._nodeElCache;
    const linkMap = this._linkElCache;
    this.box.forEach(function (el) {
      if (!el || !el.getId) return;
      const id = el.getId();
      if (!id) return;
      if (el instanceof twaver.Link) {
        linkMap.set(id, el);
      } else if (el instanceof twaver.Node && (!el.getClient || !el.getClient('isGroupCard'))) {
        nodeMap.set(id, el);
      }
    });
  };
  StandaloneBncTwaverTopo.prototype._getNodeElMap = function () { this._ensureElCache(); return this._nodeElCache; };
  StandaloneBncTwaverTopo.prototype._getLinkElMap = function () { this._ensureElCache(); return this._linkElCache; };

  // ──────────────────────────────────────────────────────────
  // 共享 rAF Ticker：所有 overlay (spotlight / flashGroup / zoomWatch /
  //   dataChip / flowLabel / alarmCard) 注册回调，由单一 rAF 调度，
  //   并在 30 fps 节流；同一帧只算一次 zoom / viewRect / linkById / nodeById
  //   并通过 _frameSnap 提供给所有回调（避免每个 rAF 各自 forEach 整个 box）
  // 回调返回 false → 自动取消订阅
  // ──────────────────────────────────────────────────────────
  // 第二个参数 panMode:
  //   'skip'  → 订阅者的 DOM 位于 _panLayers 上，纯平移帧由层级 transform 一次性翻译，
  //             订阅者本身跳过（覆盖 data chip / flow label / alarm card）
  //   'fire'（默认） → 每帧都触发（如 spotlight / 群组闪烁 / 缩放监听）
  StandaloneBncTwaverTopo.prototype._tickerSubscribe = function (fn, panMode) {
    if (typeof fn !== 'function') return function () {};
    if (!this._overlayTickers) this._overlayTickers = [];
    fn.__panMode = panMode === 'skip' ? 'skip' : 'fire';
    this._overlayTickers.push(fn);
    this._ensureTickerRunning();
    const self = this;
    return function () { self._tickerUnsubscribe(fn); };
  };
  StandaloneBncTwaverTopo.prototype._tickerUnsubscribe = function (fn) {
    if (!this._overlayTickers) return;
    const i = this._overlayTickers.indexOf(fn);
    if (i >= 0) this._overlayTickers.splice(i, 1);
  };
  StandaloneBncTwaverTopo.prototype._ensureTickerRunning = function () {
    if (this._tickerRaf != null) return;
    if (!this._overlayTickers || !this._overlayTickers.length) return;
    // 原本 30fps 节流，但拖动 / 缩放时观感明显跟手不够，改成 native rAF（60fps），
    // 通过 (zoom, viewRect, topoVersion, alarmVersion) 状态等比对：
    //   - 完全相同 → 跳过订阅者
    //   - 仅 viewRect 平移 → 走"层级 transform 平移"快通道（替代每个 chip 单独 setLeft/Top）
    //   - 其它（缩放 / 拓扑 / 告警变更）→ 清掉层 transform，触发订阅者全量重排
    const self = this;
    // alarmCardLayer 不放进 pan layers：它的订阅者每帧用 getBoundingClientRect 读取
    // group card 视觉位置（包含 group layer 的 transform），并按 left/top 绝对写入；
    // 如果 alarm card 自己再被层级 transform，会出现"绝对位置 + transform"双重平移错位。
    const getPanLayers = function () {
      const refs = self.$refs || {};
      const out = [];
      if (refs.dataChipLayer)     out.push(refs.dataChipLayer);
      if (refs.flowLabelLayer)    out.push(refs.flowLabelLayer);
      if (refs.groupOverlayLayer) out.push(refs.groupOverlayLayer);
      return out;
    };
    // 每个层独立维护 baseline（renderHtmlGroupOverlays 可能在 pan 中途单独
    // 改写 group overlay 的绝对位置；其它层 baseline 不变）
    if (!self._panLayerBaselines) self._panLayerBaselines = new Map();
    const loop = () => {
      self._tickerRaf = null;
      if (!self._overlayTickers || !self._overlayTickers.length) return;
      const snap = { zoom: 1, viewRect: { x: 0, y: 0 }, linkById: null, nodeById: null };
      try {
        if (self.network) {
          if (self.network.getZoom) snap.zoom = self.network.getZoom() || 1;
          if (self.network.getViewRect) snap.viewRect = self.network.getViewRect() || { x: 0, y: 0 };
        }
      } catch (e) {}
      const topoV  = self._topoVersion  || 0;
      const alarmV = self._alarmVersion || 0;
      const vx = snap.viewRect.x || 0;
      const vy = snap.viewRect.y || 0;
      const last = self._tickerLastSnap;
      const sameZoom    = last && last.zoom    === snap.zoom;
      const sameTopoV   = last && last.topoV   === topoV;
      const sameAlarmV  = last && last.alarmV  === alarmV;
      const samePan     = last && last.vx === vx && last.vy === vy;

      if (last && sameZoom && sameTopoV && sameAlarmV && samePan) {
        // 完全静止：'skip' 订阅者免触发；'fire' 订阅者（带时间动画，如 spotlight）仍需逐帧
        const buildMapsS = () => {
          if (snap.linkById && snap.nodeById) return;
          self._ensureElCache();
          snap.linkById = self._linkElCache || new Map();
          snap.nodeById = self._nodeElCache || new Map();
        };
        snap.ensureMaps = buildMapsS;
        self._frameSnap = snap;
        const cbsS = self._overlayTickers.slice();
        let hasFire = false;
        for (let i = 0; i < cbsS.length; i++) {
          if (cbsS[i].__panMode === 'skip') continue;
          hasFire = true;
          try {
            const ret = cbsS[i].call(self, snap);
            if (ret === false) self._tickerUnsubscribe(cbsS[i]);
          } catch (e) {}
        }
        self._frameSnap = null;
        // 如果没有任何 'fire' 订阅者，rAF 可以暂停，等待下一次 zoom/viewRect 变化的"唤醒"
        // 唤醒由 _wakeTicker() 触发；由调用方在用户交互入口处调用
        if (!hasFire) {
          // 静止帧无任何时序订阅者；让 rAF 继续低成本空转——native rAF 一次比对仅几个属性读
          self._tickerRaf = window.requestAnimationFrame(loop);
        } else {
          self._tickerRaf = window.requestAnimationFrame(loop);
        }
        return;
      }

      if (last && sameZoom && sameTopoV && sameAlarmV && !samePan) {
        // —— 平移快通道 —— chip 在层内的相对坐标不变，整个层用 transform 翻译就够了
        const layers = getPanLayers();
        for (let i = 0; i < layers.length; i++) {
          const layer = layers[i];
          let baseline = self._panLayerBaselines.get(layer);
          if (!baseline) {
            // 该层尚未基准化（首次 pan 帧）—— 用上一帧 viewport 作为基准
            baseline = { baseVx: last.vx, baseVy: last.vy };
            self._panLayerBaselines.set(layer, baseline);
          }
          const dx = baseline.baseVx - vx;
          const dy = baseline.baseVy - vy;
          // translate3d 走合成器，几乎免费
          layer.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
        }
        // panMode='fire' 的订阅者（spotlight / 群组闪烁 / 缩放监听）仍需逐帧
        const buildMapsP = () => {
          if (snap.linkById && snap.nodeById) return;
          self._ensureElCache();
          snap.linkById = self._linkElCache || new Map();
          snap.nodeById = self._nodeElCache || new Map();
        };
        snap.ensureMaps = buildMapsP;
        self._frameSnap = snap;
        const cbsP = self._overlayTickers.slice();
        for (let i = 0; i < cbsP.length; i++) {
          if (cbsP[i].__panMode === 'skip') continue;
          try {
            const ret = cbsP[i].call(self, snap);
            if (ret === false) self._tickerUnsubscribe(cbsP[i]);
          } catch (e) {}
        }
        self._frameSnap = null;
        self._tickerLastSnap = {
          zoom: snap.zoom, vx: vx, vy: vy, topoV: topoV, alarmV: alarmV
        };
        self._tickerRaf = window.requestAnimationFrame(loop);
        return;
      }

      // —— 全量路径 —— 缩放 / 拓扑 / 告警变化：清掉层 transform，所有层重新基准化为当前 viewport
      const layers = getPanLayers();
      for (let i = 0; i < layers.length; i++) {
        layers[i].style.transform = '';
        self._panLayerBaselines.set(layers[i], { baseVx: vx, baseVy: vy });
      }

      const buildMaps = () => {
        if (snap.linkById && snap.nodeById) return;
        self._ensureElCache();
        snap.linkById = self._linkElCache || new Map();
        snap.nodeById = self._nodeElCache || new Map();
      };
      snap.ensureMaps = buildMaps;
      self._frameSnap = snap;
      const cbs = self._overlayTickers.slice();
      for (let i = 0; i < cbs.length; i++) {
        try {
          const ret = cbs[i].call(self, snap);
          if (ret === false) self._tickerUnsubscribe(cbs[i]);
        } catch (e) {}
      }
      self._frameSnap = null;

      self._tickerLastSnap = {
        zoom: snap.zoom, vx: vx, vy: vy, topoV: topoV, alarmV: alarmV
      };
      if (self._overlayTickers && self._overlayTickers.length) {
        self._tickerRaf = window.requestAnimationFrame(loop);
      }
    };
    self._tickerRaf = window.requestAnimationFrame(loop);
  };

  // 把某个 pan layer 重新对齐到当前 viewport：清掉 transform + 记录当前 viewport 为 baseline。
  // 用于外部代码（比如 renderHtmlGroupOverlays）直接改写了层内子元素绝对位置之后，
  // 让 ticker 的平移快通道从新的 baseline 计算 delta，避免"绝对位置 + 累积 transform"叠加错位。
  StandaloneBncTwaverTopo.prototype._resetPanLayerBaseline = function (layer) {
    if (!layer) return;
    try { layer.style.transform = ''; } catch (e) {}
    let vx = 0, vy = 0;
    try {
      if (this.network && this.network.getViewRect) {
        const r = this.network.getViewRect() || { x: 0, y: 0 };
        vx = r.x || 0; vy = r.y || 0;
      }
    } catch (e) {}
    if (!this._panLayerBaselines) this._panLayerBaselines = new Map();
    this._panLayerBaselines.set(layer, { baseVx: vx, baseVy: vy });
  };

  // ──────────────────────────────────────────────────────────
  // 定位高亮动画：在拓扑上的目标位置叠 10s 多重呼吸环 + 跟随平移缩放
  // ──────────────────────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype._stopLocatePulse = function () {
    if (this._locatePulseRaf) {
      try { cancelAnimationFrame(this._locatePulseRaf); } catch (e) {}
      this._locatePulseRaf = null;
    }
    if (this.$refs.locatePulseOverlay) {
      this.$refs.locatePulseOverlay.style.display = 'none';
      this.$refs.locatePulseOverlay.innerHTML = '';
    }
  };

  StandaloneBncTwaverTopo.prototype._startLocatePulse = function (getLogicalCenter, options) {
    options = options || {};
    if (!this.$refs.locatePulseOverlay || !this.network || !this.$refs.canvas) return;
    const overlay = this.$refs.locatePulseOverlay;
    if (this._locatePulseRaf) cancelAnimationFrame(this._locatePulseRaf);
    overlay.innerHTML = '<div class="bnc-locate-pulse-ring"></div><div class="bnc-locate-pulse-ring"></div><div class="bnc-locate-pulse-ring"></div>';
    overlay.style.display = 'block';
    overlay.style.opacity = '1';
    // 通过 CSS 变量把"健康色"传给 ring 元素（默认橙色）
    const color = (options.color) || '#f59e0b';
    overlay.style.setProperty('--locate-pulse-color', color);
    // 第一次启动时挂一次性"画布点击 = 立即结束动画"监听，避免残留视觉干扰
    if (!this._locatePulseDismissBound) {
      this._locatePulseDismissBound = true;
      const dismiss = () => this._stopLocatePulse();
      try {
        if (this.$refs.canvas) this.$refs.canvas.addEventListener('mousedown', dismiss, true);
      } catch (e) {}
    }
    const start = performance.now();
    const dur = options.durationMs || 10000;
    const baseSize = options.baseSize || 80;
    const tick = () => {
      const elapsed = performance.now() - start;
      if (elapsed >= dur) {
        overlay.style.display = 'none';
        overlay.innerHTML = '';
        this._locatePulseRaf = null;
        return;
      }
      const center = (typeof getLogicalCenter === 'function') ? getLogicalCenter() : null;
      if (!center) {
        this._locatePulseRaf = requestAnimationFrame(tick);
        return;
      }
      const zoom = this.network.getZoom ? (this.network.getZoom() || 1) : 1;
      const viewRect = this.network.getViewRect ? this.network.getViewRect() : { x: 0, y: 0 };
      const canvasRect = this.$refs.canvas.getBoundingClientRect();
      // overlay 是 position:absolute, style.left 相对 offsetParent. 必须减掉 offsetParent 的 viewport 偏移.
      const overlayParent = overlay.offsetParent || this.root || document.body;
      const parentRect = overlayParent.getBoundingClientRect ? overlayParent.getBoundingClientRect() : { left: 0, top: 0 };
      const sx = (canvasRect.left - parentRect.left) + center.x * zoom - (viewRect.x || 0);
      const sy = (canvasRect.top  - parentRect.top)  + center.y * zoom - (viewRect.y || 0);
      const size = Math.max(60, baseSize * zoom);
      overlay.style.left = (sx - size / 2) + 'px';
      overlay.style.top = (sy - size / 2) + 'px';
      overlay.style.width = size + 'px';
      overlay.style.height = size + 'px';
      // 最后 1s 渐隐
      const fadeRemain = dur - elapsed;
      overlay.style.opacity = fadeRemain < 1000 ? (fadeRemain / 1000).toFixed(2) : '1';
      this._locatePulseRaf = requestAnimationFrame(tick);
    };
    this._locatePulseRaf = requestAnimationFrame(tick);
  };

  StandaloneBncTwaverTopo.prototype._startLocatePulseForPoint = function (pointId) {
    if (!this.box) return;
    const element = this.box.getDataById(pointId);
    if (!element) return;
    const health = this._healthColorOfNode ? this._healthColorOfNode(pointId) : { color: '#f59e0b', shadow: 'rgba(245,158,11,0.5)' };
    // 双保险：① 老的 ring overlay；② 新的"聚光"overlay，每次定位都强制重启动画，确保多次点击都能看见
    this._startLocatePulse(() => element.getCenterLocation && element.getCenterLocation(), { baseSize: 100, color: health.color });
    this._spotlightNode(pointId, health);
  };

  // 在目标节点位置上叠加一个独立 DOM"聚光"overlay；每次调用都强制重启 CSS animation，
  // 解决"setZoom/setViewRect 在同一位置二次调用无视觉差异"导致的"看不到定位反馈"问题
  StandaloneBncTwaverTopo.prototype._spotlightNode = function (pointId, health) {
    if (!pointId || !this.box || !this.network || !this.$refs.nodeSpotlightOverlay || !this.$refs.canvas) return;
    const overlay = this.$refs.nodeSpotlightOverlay;
    const element = this.box.getDataById(pointId);
    if (!element) return;
    health = health || (this._healthColorOfNode ? this._healthColorOfNode(pointId) : { color: '#f59e0b', shadow: 'rgba(245,158,11,0.5)' });
    overlay.style.display = 'block';
    overlay.style.setProperty('--spotlight-color', health.color);
    overlay.style.setProperty('--spotlight-shadow', health.shadow);
    overlay.classList.remove('is-active');
    void overlay.offsetWidth; // 强制重排，重启 animation
    overlay.classList.add('is-active');
    const DUR = 3500;
    const start = performance.now();
    const self = this;
    if (this._spotlightUnsub) this._spotlightUnsub();
    this._spotlightUnsub = this._tickerSubscribe(function (snap) {
      if (performance.now() - start >= DUR) {
        overlay.style.display = 'none';
        overlay.classList.remove('is-active');
        return false; // 自动取消订阅
      }
      const center = element.getCenterLocation && element.getCenterLocation();
      if (!center) return true;
      // 每帧重算 canvas / host rect — 之前缓存版会在 setZoom/setViewRect 调用后给出错误坐标,
      // 用户报告"对象高亮的光环漂到错位置"就是这导致的。
      // 用 overlay.offsetParent 而不是 this.root，确保跟 overlay 的 position:absolute 同坐标系
      const canvasRect = self.$refs.canvas.getBoundingClientRect();
      const overlayParent = overlay.offsetParent || self.root || document.body;
      const hostRect = overlayParent.getBoundingClientRect
        ? overlayParent.getBoundingClientRect() : { left: 0, top: 0 };
      const offsetX = canvasRect.left - hostRect.left;
      const offsetY = canvasRect.top - hostRect.top;
      const sx = offsetX + center.x * snap.zoom - (snap.viewRect.x || 0);
      const sy = offsetY + center.y * snap.zoom - (snap.viewRect.y || 0);
      const sz = element.getSize ? element.getSize() : null;
      const baseW = (sz && sz.width ? sz.width : 60) * snap.zoom;
      const baseH = (sz && sz.height ? sz.height : 60) * snap.zoom;
      const size = Math.max(64, Math.max(baseW, baseH) * 1.6);
      overlay.style.left = (sx - size / 2) + 'px';
      overlay.style.top = (sy - size / 2) + 'px';
      overlay.style.width = size + 'px';
      overlay.style.height = size + 'px';
      return true;
    });
  };

  StandaloneBncTwaverTopo.prototype._startLocatePulseForLink = function (linkElement) {
    if (!linkElement) return;
    const raw = linkElement.getClient && linkElement.getClient('raw');
    const health = this._healthColorOfLink ? this._healthColorOfLink(raw || {}) : { color: '#f59e0b' };
    this._startLocatePulse(() => {
      const from = linkElement.getFromNode && linkElement.getFromNode();
      const to = linkElement.getToNode && linkElement.getToNode();
      const a = from && from.getCenterLocation && from.getCenterLocation();
      const b = to && to.getCenterLocation && to.getCenterLocation();
      if (!a || !b) return null;
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }, { baseSize: 80, color: health.color });
  };

  StandaloneBncTwaverTopo.prototype._startLocatePulseForGroup = function (groupId) {
    if (!groupId) return;
    // 改用独立 overlay 元素的"边框闪动"动画——脱离 renderHtmlGroupOverlays 的 innerHTML 替换循环
    this._stopLocatePulse && this._stopLocatePulse();
    const health = this._healthColorOfGroup ? this._healthColorOfGroup(groupId) : { color: '#f59e0b', shadow: 'rgba(245,158,11,0.5)' };
    this._flashGroupOverlay(groupId, health);
  };

  // 用独立 overlay 元素跟随目标分组的"分组卡片"位置进行边框闪动 3 秒。
  // 关键点：overlay 是 #group-flash-overlay 独立 div，不会被 renderHtmlGroupOverlays 替换；
  //         rAF 每帧根据目标 card 的 getBoundingClientRect 重新定位 overlay。
  StandaloneBncTwaverTopo.prototype._flashGroupOverlay = function (groupId, health) {
    if (!groupId || !this.$refs.groupFlashOverlay) return;
    const overlay = this.$refs.groupFlashOverlay;
    const DUR = 3000;
    health = health || { color: '#f59e0b', shadow: 'rgba(245,158,11,0.5)' };
    // 立刻显示并重置 CSS animation（remove → reflow → add）
    overlay.style.display = 'block';
    overlay.style.setProperty('--flash-color', health.color);
    overlay.style.setProperty('--flash-shadow', health.shadow);
    overlay.classList.remove('is-active');
    void overlay.offsetWidth; // 强制重排，重置 animation
    overlay.classList.add('is-active');
    this._flashingGroupId = groupId;
    this._flashingGroupDeadline = performance.now() + DUR;

    const sel = '.bnc-group-overlay-card[data-group-id="' + (window.CSS ? CSS.escape(groupId) : groupId) + '"]';
    if (this._flashGroupUnsub) this._flashGroupUnsub();
    const self = this;
    this._flashGroupUnsub = this._tickerSubscribe(function () {
      if (!self._flashingGroupId || performance.now() > self._flashingGroupDeadline) {
        overlay.style.display = 'none';
        overlay.classList.remove('is-active');
        self._flashingGroupId = null;
        return false;
      }
      if (!self.$refs.groupOverlayLayer) return true;
      const card = self.$refs.groupOverlayLayer.querySelector(sel);
      if (!card) return true;
      // hostRect 每帧重算 — 之前缓存在 flash 开始时, locateGroupCenter 后续 setViewRect
      // 会让 card 在屏幕上的位置变, 缓存的 hostRect 跟新 card 位置不在一个坐标系, 导致
      // 红框漂到错误位置。每帧重算保证 overlay 永远贴住 card 当前可视坐标。
      const overlayParent = overlay.offsetParent || self.root || document.body;
      const hostRect = overlayParent && overlayParent.getBoundingClientRect
        ? overlayParent.getBoundingClientRect()
        : { left: 0, top: 0 };
      const r = card.getBoundingClientRect();
      overlay.style.left = Math.round(r.left - hostRect.left - 6) + 'px';
      overlay.style.top  = Math.round(r.top  - hostRect.top  - 6) + 'px';
      overlay.style.width  = Math.max(40, Math.round(r.width  + 12)) + 'px';
      overlay.style.height = Math.max(40, Math.round(r.height + 12)) + 'px';
      return true;
    });
  };

  // 多选高亮一组分组卡片 (进程 Tab: 点击进程号分组 → 点亮所有同进程号的进程卡)。
  //   groupIds: 要点亮的 (主) 进程 group.pointId 数组 — 蓝色高亮
  //   附带:
  //     ① 找出与这些进程组相连的链路 → 蓝色加粗 + 流动动画
  //     ② 链路另一端的进程组若不在主集合内 → 橙色高亮 (关联进程)
  //   先把涉及的折叠祖先链展开 + 重新布局, 再点亮 + 缩放视野。
  StandaloneBncTwaverTopo.prototype.highlightProcessGroups = function (groupIds) {
    if (!Array.isArray(groupIds) || !groupIds.length) return;
    const primary = new Set(groupIds);
    this._highlightedGroupIds = primary;

    // 点 → 所属进程组 (pPointId 即进程组 id)
    const points = (this.topoData && this.topoData.points) || [];
    const links = (this.topoData && this.topoData.links) || [];
    const pointToGroup = new Map();
    points.forEach(function (p) { if (p.pPointId) pointToGroup.set(p.pointId, p.pPointId); });

    // 找连通链路 + 另一端进程组
    const connectedLinkIds = new Set();
    const linkedGroups = new Set();
    links.forEach(function (l) {
      const ga = pointToGroup.get(l.fId);
      const gb = pointToGroup.get(l.tId);
      const aIn = ga && primary.has(ga);
      const bIn = gb && primary.has(gb);
      if (!aIn && !bIn) return;
      connectedLinkIds.add(l.linkId);
      if (aIn && gb && !primary.has(gb)) linkedGroups.add(gb);
      if (bIn && ga && !primary.has(ga)) linkedGroups.add(ga);
    });
    this._linkedGroupIds = linkedGroups;       // 橙色关联组 (renderHtmlGroupOverlays 读取)
    this._highlightedLinkIds = connectedLinkIds;

    const allGroups = groupIds.concat(Array.from(linkedGroups));
    let needLayout = false;
    allGroups.forEach((gid) => {
      if (this.expandCollapsedAncestors && this.expandCollapsedAncestors(gid)) needLayout = true;
    });
    const finish = () => {
      this.renderHtmlGroupOverlays && this.renderHtmlGroupOverlays();
      this._applyProcessHighlightLinkStyles();
      if (this.fitGroupsIntoView) this.fitGroupsIntoView(allGroups);
    };
    if (needLayout && this.animateLayoutTransition && this.autoLayoutTopology) {
      this.animateLayoutTransition(() => { this.autoLayoutTopology({ silent: true }); });
      window.setTimeout(finish, 340);
    } else {
      finish();
    }
  };

  // 给"连通链路"加粗 + 明显的流动动画 (twaver link.flow)。
  //   关键: 底色用加粗实线, 再叠一条高对比的"白色流动虚线"沿线移动, 动效一眼可见。
  //   底色仍按健康度 (高风险红 / 中风险橙 / 健康蓝), 流动段用白色, 与任何底色都拉得开。
  StandaloneBncTwaverTopo.prototype._applyProcessHighlightLinkStyles = function () {
    if (!this.box || !this.box.forEach) return;
    const linkIds = this._highlightedLinkIds;
    if (!linkIds || !linkIds.size) return;
    this.box.forEach((el) => {
      if (!(el instanceof twaver.Link)) return;
      const raw = el.getClient && el.getClient('raw');
      const lid = raw && raw.linkId;
      if (!lid || !linkIds.has(lid)) return;
      // 底色按健康度选取, 让"流动 + 健康着色"同时成立
      const vs = this.getLinkVisualState ? this.getLinkVisualState(raw || {}) : { color: '#2563eb' };
      const baseColor = vs.healthTone === 'high' ? '#E63946' : vs.healthTone === 'medium' ? '#FA7634' : '#2563eb';
      try {
        el.setStyle('link.color', baseColor);
        el.setStyle('link.width', 3.6);
        el.setStyle('link.alpha', 1);
        el.setStyle('link.pattern', [12, 9]);       // 虚线 — 流动才看得出移动
        el.setStyle('link.flow', true);
        el.setStyle('link.flow.color', '#ffffff');  // 高对比白色流动段
        el.setStyle('link.flow.stepping', 7);       // 步进大 = 流速明显
        el.setStyle('link.flow.offset', 0);
      } catch (e) {}
    });
    try { if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
  };

  // 清除多选高亮 (卡片 + 链路 + 流动动画)
  StandaloneBncTwaverTopo.prototype.clearProcessGroupHighlight = function () {
    const hadGroups = this._highlightedGroupIds && this._highlightedGroupIds.size;
    const hadLinks = this._highlightedLinkIds && this._highlightedLinkIds.size;
    if (!hadGroups && !hadLinks) return;
    const linkIds = this._highlightedLinkIds;
    this._highlightedGroupIds = null;
    this._linkedGroupIds = null;
    this._highlightedLinkIds = null;
    this._highlightedProcId = null;
    // 还原链路样式 + 关闭流动
    if (linkIds && linkIds.size && this.box && this.box.forEach) {
      this.box.forEach((el) => {
        if (!(el instanceof twaver.Link)) return;
        const raw = el.getClient && el.getClient('raw');
        const lid = raw && raw.linkId;
        if (!lid || !linkIds.has(lid)) return;
        try {
          el.setStyle('link.flow', false);
          el.setStyle('link.flow.offset', 0);
          el.setStyle('link.pattern', null);   // 清掉高亮时加的流动虚线
          this.applyLinkVisualState(el, raw);
        } catch (e) {}
      });
      try { if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
    }
    this.renderHtmlGroupOverlays && this.renderHtmlGroupOverlays();
  };

  // 把 NET-REDIST-LOOP (跨设备多点双向重分发) 的环路在图上高亮:
  //   highlight 该环涉及的所有进程组 (两个域 × 各重分发设备) + 其间连通链路 (含重分发边/邻接),
  //   复用 highlightProcessGroups 的"流动动画"高亮, 一眼看出环路路径。
  StandaloneBncTwaverTopo.prototype.highlightRedistLoop = function (finding) {
    const ev = finding && finding.evidence;
    if (!ev || !Array.isArray(ev.domains)) return false;
    const devList = (Array.isArray(ev.devices) && ev.devices.length) ? ev.devices
      : (finding.device_id ? [finding.device_id] : []);
    if (!devList.length) return false;
    const normDom = function (d) { return String(d).toLowerCase().replace('ospfv3', 'ospf'); };
    const devs = new Set(devList);
    const doms = new Set(ev.domains.map(normDom));   // 形如 'ospf-90' = kind-pid (归一 ospfv3→ospf)
    const points = (this.topoData && this.topoData.points) || [];
    const groupIds = [];
    points.forEach(function (p) {
      if (!p || !p.deviceId || !p.processKind || p.processId == null) return;  // 仅进程组节点带这些字段
      const dom = normDom(p.processKind + '-' + p.processId);
      if (devs.has(p.deviceId) && doms.has(dom)) groupIds.push(p.pointId);
    });
    if (!groupIds.length) return false;
    if (this.clearProcessGroupHighlight) this.clearProcessGroupHighlight();
    this.highlightProcessGroups(groupIds);
    return true;
  };

  // 把若干 group 的并集 bounds (logical) 缩放进可视区 (带 padding)。
  // setViewRect 签名是 (x, y, width, height) 屏幕坐标 = logical × zoom。
  StandaloneBncTwaverTopo.prototype.fitGroupsIntoView = function (groupIds) {
    if (!this.network || !this.box) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let found = 0;
    groupIds.forEach((gid) => {
      const gel = this.box.getDataById && this.box.getDataById('__group__' + gid);
      let rect = null;
      if (gel && gel.getRect) { try { rect = gel.getRect(); } catch (e) {} }
      if ((!rect || !rect.width) && this._collapsedCenters && this._collapsedCenters.has(gid)) {
        const c = this._collapsedCenters.get(gid);
        rect = { x: c.cx - (c.width || 80) / 2, y: c.cy - (c.height || 80) / 2, width: c.width || 80, height: c.height || 80 };
      }
      if (!rect) return;
      found++;
      minX = Math.min(minX, rect.x);
      minY = Math.min(minY, rect.y);
      maxX = Math.max(maxX, rect.x + rect.width);
      maxY = Math.max(maxY, rect.y + rect.height);
    });
    if (!found || !isFinite(minX)) return;
    const view = this.network.getView && this.network.getView();
    const cw = view && view.clientWidth ? view.clientWidth : (this.$refs.canvas ? this.$refs.canvas.clientWidth : 900);
    const ch = view && view.clientHeight ? view.clientHeight : (this.$refs.canvas ? this.$refs.canvas.clientHeight : 600);
    const pad = 80;
    const gW = (maxX - minX) + pad * 2;
    const gH = (maxY - minY) + pad * 2;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    let zoom = Math.min(cw / gW, ch / gH);
    zoom = Math.max(0.12, Math.min(0.55, zoom));   // 不要放得太大或太小
    if (this.network.setZoom) {
      // 同值二次调用无视觉差异 — 先抖一下再设目标 zoom
      const cur = this.network.getZoom ? (this.network.getZoom() || 1) : 1;
      if (Math.abs(cur - zoom) < 0.001 && this.network.setZoom) this.network.setZoom(zoom - 0.03, false);
      this.network.setZoom(zoom, false);
    }
    if (this.network.setViewRect) {
      this.network.setViewRect(cx * zoom - cw / 2, cy * zoom - ch / 2, cw, ch);
    }
    try { if (this.network.validate) this.network.validate(); } catch (e) {}
    this.scheduleTwaverGroupCardUpdate && this.scheduleTwaverGroupCardUpdate();
  };

  StandaloneBncTwaverTopo.prototype.bindShellEvents = function () {
    this.root.addEventListener('click', (event) => {
      const actionEl = event.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.getAttribute('data-action');
      const value = actionEl.getAttribute('data-value');
      if (action === 'top-tab') {
        const item = this.topoBtn[Number(value)];
        if (item) this.goView(item);
      } else if (action === 'province-tab') {
        const index = Number(value);
        const item = this.provinceList[index];
        if (item) this.btnProClick(index, item);
      } else if (action === 'toolbar') {
        const handlerName = actionEl.getAttribute('data-handler');
        if (handlerName && typeof this[handlerName] === 'function') this[handlerName]();
      } else if (action === 'legend-toggle') {
        this.legendVisible = !this.legendVisible;
        this.renderLegend();
      } else if (action === 'alarm-open') {
        const level = value ? Number(value) : null;
        this.openAlarmDialog(level);
      } else if (action === 'audit-cat-open') {
        // 拓扑中间「稽核 N」分类统计 click → 弹出稽核明细弹窗 (定位到指定分类 tab)
        this._auditDialogCategory = value || 'all';
        this.alarmDialogVisible = true;
        this.renderAlarmModule();
      } else if (action === 'audit-cat-tree') {
        // 左侧看板「单机/互联/域内」卡片 click → 不弹窗, 改成切到「问题」资源树并展开对应分类
        const cat = value || 'all';
        this._resTreeTab = 'link';
        if (this.$refs.resTreeFilter) this.$refs.resTreeFilter.value = '';
        this._resTreeFilter = '';
        // 展开点击的分类, 折叠其余 (all 则全部展开)
        this._resTreeExpanded = this._resTreeExpanded || {};
        ['single', 'link', 'domain'].forEach((k) => {
          this._resTreeExpanded['__audit_cat__::' + k] = (cat === 'all' || cat === k);
        });
        this.renderResTree();
        // 滚动到被展开的分类标题
        if (cat !== 'all' && this.$refs.resTreeBody) {
          const sel = '.audit-cat-' + cat;
          window.setTimeout(() => {
            const el = this.$refs.resTreeBody.querySelector(sel);
            if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
          }, 60);
        }
      } else if (action === 'audit-cat-tab') {
        // 弹窗内 tab 切换 (保留 fallback - 比如有别的入口仍调弹窗)
        this._auditDialogCategory = value || 'all';
        this.renderAlarmModule();
      } else if (action === 'audit-finding-locate') {
        // 点击稽核条目 → 定位到 node/link/device 并弹出包含该 finding 详情的浮窗
        if (value) {
          if (this.alarmDialogVisible) {
            this.alarmDialogVisible = false;
            this.renderAlarmModule();
          }
          const kind = (actionEl && actionEl.getAttribute('data-locate-kind')) || 'node';
          const findingIdx = actionEl && actionEl.getAttribute('data-finding-idx');
          if (kind === 'link' && this.locateLink) {
            this.locateLink(value);
            // 链路定位后展示该链路的 finding 详情
            if (findingIdx != null && this._showFindingDetailPopup) {
              setTimeout(() => this._showFindingDetailPopup(findingIdx, { kind: 'link', id: value }), 200);
            }
          } else {
            this.searchAndCenterNode && this.searchAndCenterNode(null, value);
            // 节点定位后弹出该点的 obj-modal 浮窗, 高亮当前 finding
            if (this._showFindingDetailPopup) {
              setTimeout(() => this._showFindingDetailPopup(findingIdx, { kind: 'node', id: value }), 200);
            }
          }
        }
      } else if (action === 'hover-card-close') {
        this.hideHoverCard(true);
      } else if (action === 'hover-card-jump-detail') {
        if (value) {
          // 跳转到 detail.html 的配置文件视图, from=topology 让 detail 显示返回拓扑按钮
          window.location.href = 'detail.html?id=' + encodeURIComponent(value) + '&from=topology';
        }
      } else if (action === 'hover-card-toggle-pin') {
        this.toggleHoverCardPin();
      } else if (action === 'device-modal-close') {
        this.closeDeviceModal && this.closeDeviceModal();
      } else if (action === 'hover-card-detail') {
        this.$message.info('详情面板入口已保留，待接业务系统。ID: ' + (value || '-'));
      } else if (action === 'hover-card-trace') {
        this.togglePathTrace && this.togglePathTrace();
        this.hideHoverCard(true);
      } else if (action === 'hover-card-locate') {
        if (value) {
          this.locateGroupCenter && this.locateGroupCenter(value);
          this.hideHoverCard(true);
        }
      } else if (action === 'hover-card-open-alarm') {
        if (value) {
          // 网元/链路 ID 都走 openAlarmForTarget；分组 ID 暂走全告警
          const isGroup = !!(this.topoData && (this.topoData.nodes || []).find(function (g) { return g.pointId === value; }));
          if (isGroup) {
            this.openAlarmDialog && this.openAlarmDialog();
          } else {
            this.openAlarmForTarget && this.openAlarmForTarget({ resId: [value], circuitId: [value] });
          }
        }
      } else if (action === 'alarm-close') {
        this.alarmDialogVisible = false;
        this.alarmDialogMinimized = false;
        this.renderAlarmModule();
      } else if (action === 'alarm-toggle-min') {
        this.alarmDialogMinimized = !this.alarmDialogMinimized;
        this.renderAlarmModule();
      } else if (action === 'alarm-view') {
        this.alarmDialogView = value || 'device';
        this.renderAlarmModule();
      } else if (action === 'group-rule-close') {
        this.closeGroupRuleDialog();
      } else if (action === 'group-rule-tab') {
        this._groupRuleActiveTab = (value === 'propIcons') ? 'propIcons' : 'groups';
        this.renderGroupRuleDialog();
      } else if (action === 'group-rule-toggle-hide-orphans') {
        // 设计规则里的"隐藏孤立网元"开关：立即生效、立即持久化
        if (!this.groupRuleConfig) this.groupRuleConfig = this.getDefaultGroupRuleConfig();
        this.groupRuleConfig.hideOrphans = !!(actionEl && actionEl.checked);
        this._hideOrphans = this.groupRuleConfig.hideOrphans;
        this.saveGroupRuleConfig();
        this.applyHideOrphans();
        this.renderGroupRuleDialog();
      } else if (action === 'group-rule-canvas-zoom') {
        const cur = this._getGroupRuleCanvasZoom();
        let next = cur;
        if (value === 'in')        next = Math.min(2.0, +(cur + 0.1).toFixed(2));
        else if (value === 'out')  next = Math.max(0.4, +(cur - 0.1).toFixed(2));
        else if (value === 'reset') next = 1;
        this._setGroupRuleCanvasZoom(next);
        this.renderGroupRuleDialog();
      } else if (action === 'group-rule-apply') {
        this.applyGroupRuleDialog();
      } else if (action === 'group-rule-reset') {
        this.resetGroupRuleDialog();
      } else if (action === 'group-rule-select-card') {
        this.selectGroupRuleCard(value);
      } else if (action === 'group-rule-add-root-card') {
        this.addGroupRuleCard(null);
      } else if (action === 'group-rule-add-child-card') {
        this.addGroupRuleCard(value);
      } else if (action === 'group-rule-remove-card') {
        this.removeGroupRuleCard(value);
      } else if (action === 'group-rule-add-match') {
        this.addGroupRuleMatch(actionEl);
      } else if (action === 'group-rule-remove-match') {
        this.removeGroupRuleMatch(actionEl);
      } else if (action === 'icon-picker-open') {
        const targetAction = actionEl.getAttribute('data-target-action');
        const targetValue = actionEl.getAttribute('data-target-value') || '';
        this.openIconPicker(actionEl, targetAction, targetValue);
      } else if (action === 'icon-picker-close') {
        this.closeIconPicker();
      } else if (action === 'group-rule-pick-icon') {
        const cardPath = value;
        const iconKey = actionEl.getAttribute('data-icon-key') || '';
        const card = this.getCardAtPath(cardPath);
        if (card) {
          card.iconKey = iconKey;
          this.saveGroupRuleConfig();
          this.closeIconPicker();
          this.renderGroupRuleDialog();
          this.applyDesignRulesAndRefresh();
        }
      } else if (action === 'group-rule-pick-prop-icon') {
        const idx = Number(value);
        const iconKey = actionEl.getAttribute('data-icon-key') || '';
        const rules = (this.groupRuleConfig.propertyIconRules = this.groupRuleConfig.propertyIconRules || []);
        if (rules[idx]) {
          rules[idx].iconKey = iconKey;
          this.saveGroupRuleConfig();
          this.closeIconPicker();
          this.renderGroupRuleDialog();
          this.applyDesignRulesAndRefresh();
        }
      } else if (action === 'group-rule-prop-icon-add') {
        const rules = (this.groupRuleConfig.propertyIconRules = this.groupRuleConfig.propertyIconRules || []);
        rules.push({ property: 'devProp', value: '', iconKey: '' });
        this.saveGroupRuleConfig();
        this.renderGroupRuleDialog();
      } else if (action === 'group-rule-prop-icon-remove') {
        const idx = Number(value);
        const rules = this.groupRuleConfig.propertyIconRules || [];
        if (rules[idx] !== undefined) {
          rules.splice(idx, 1);
          this.saveGroupRuleConfig();
          this.renderGroupRuleDialog();
          this.applyDesignRulesAndRefresh();
        }
      } else if (action === 'display-level-set') {
        this._displayLevel = value === '' ? null : Number(value);
        this._persistDisplayLevel();
        this.applyDisplayLevel();
        this.renderDisplayLevelControl();
      } else if (action === 'alarm-sort') {
        this.toggleSort(value);
      } else if (action === 'page-change') {
        this.changePage(Number(value));
      } else if (action === 'context-menu') {
        const index = Number(value);
        const menu = this.contextMenu.menu[index];
        this.runContextMenuAction(menu);
      } else if (action === 'search-result') {
        const t = actionEl.getAttribute('data-type');
        if (t === 'link')        this.locateLink(value);
        else if (t === 'group')  this.locateGroupCenter && this.locateGroupCenter(value);
        else                     this.searchAndCenterNode(null, value);
        // 下拉框不在选中后自动关闭——保留以便继续切换其它结果（用户明确要求）
      } else if (action === 'search-results-close') {
        this.clearSearchResults();
      } else if (action === 'search-clear') {
        if (this.$refs.searchInput) this.$refs.searchInput.value = '';
        this.onSearchInput('');
      } else if (action === 'search-prev') {
        this.cycleSearchMatch(-1);
      } else if (action === 'search-next') {
        this.cycleSearchMatch(1);
      } else if (action === 'minimap-toggle') {
        this.toggleMinimap();
      } else if (action === 'res-tree-toggle') {
        this.toggleResTree();
      } else if (action === 'res-tree-tab') {
        this._resTreeTab = value || 'city';
        // 切换 tab 时清空过滤词避免误判
        if (this.$refs.resTreeFilter) this.$refs.resTreeFilter.value = '';
        this._resTreeFilter = '';
        this.renderResTree();
      } else if (action === 'dashboard-toggle') {
        this._dashboardCollapsed = !this._dashboardCollapsed;
        this.renderResDashboard();
      } else if (action === 'dashboard-section') {
        this._dashboardSection = value || 'resource';
        this.renderResDashboard();
      } else if (action === 'dashboard-open-alarm') {
        const lv = value ? Number(value) : null;
        this.openAlarmDialog && this.openAlarmDialog(lv);
      } else if (action === 'res-tree-locate') {
        const nodeType = actionEl.getAttribute('data-node-type');
        this.locateResTreeItem(value, nodeType);
      } else if (action === 'proc-id-highlight') {
        // 进程 Tab: 点击进程号分组 → 拓扑上点亮所有同进程号的进程卡片 (再次点击同号取消)
        const ids = (value || '').split(',').filter(Boolean);
        const procid = actionEl.getAttribute('data-procid') || '';
        if (ids.length) {
          if (this._highlightedProcId === procid) {
            this._highlightedProcId = null;
            this.clearProcessGroupHighlight && this.clearProcessGroupHighlight();
          } else {
            this._highlightedProcId = procid;
            this.highlightProcessGroups && this.highlightProcessGroups(ids);
          }
        }
        if (this.$refs.resTreeBody) {
          this.$refs.resTreeBody.querySelectorAll('.bnc-rtree-procid.is-selected').forEach((el) => el.classList.remove('is-selected'));
          if (this._highlightedProcId) actionEl.classList.add('is-selected');
        }
      } else if (action === 'res-tree-expand') {
        this._resTreeExpanded[value] = !this._resTreeExpanded[value];
        this.renderResTree();
      } else if (action === 'vendor-filter-nodes') {
        // 点击「分组」看板设备属性行：切到「网元」tab + 按分组短名过滤
        // 再次点击相同行 = 取消过滤
        const sameAsActive = this._resTreeNodeGroupFilter === value && this._resTreeTab === 'node';
        this._resTreeNodeGroupFilter = sameAsActive ? '' : (value || '');
        this._resTreeTab = 'node';
        if (this.$refs.resTreeFilter) this.$refs.resTreeFilter.value = '';
        this._resTreeFilter = '';
        this.renderResTree();
      } else if (action === 'vendor-filter-clear') {
        this._resTreeNodeGroupFilter = '';
        this.renderResTree();
      } else if (action === 'view-threshold') {
        // 点击视图阈值条
        this.setViewThreshold(this._activeView, value);
      } else if (action === 'view-hint-close') {
        if (this.$refs.viewHintTip) this.$refs.viewHintTip.style.display = 'none';
        if (this._viewHintTimer) { window.clearTimeout(this._viewHintTimer); this._viewHintTimer = null; }
      } else if (action === 'data-chip-toggle') {
        this._dataChipDropdownOpen = !this._dataChipDropdownOpen;
        this.renderDataChipDropdown && this.renderDataChipDropdown();
      } else if (action === 'data-chip-select') {
        // 多选切换：选 / 取消；devName 是必选，不允许移除
        if (value === 'devName') return;
        if (!this._dataChipFields) this._dataChipFields = new Set();
        if (this._dataChipFields.has(value)) this._dataChipFields.delete(value);
        else this._dataChipFields.add(value);
        // 保险：始终保留 devName
        this._dataChipFields.add('devName');
        try { window.localStorage && window.localStorage.setItem('routeguard-twaver-topology::data-chips', JSON.stringify(Array.from(this._dataChipFields))); } catch (e) {}
        this.renderDataChipDropdown && this.renderDataChipDropdown();
        this.renderDataChipOverlay && this.renderDataChipOverlay();
      } else if (action === 'data-chip-close') {
        this._dataChipDropdownOpen = false;
        this.renderDataChipDropdown && this.renderDataChipDropdown();
      } else if (action === 'dashboard-perf-cpu') {
        this._switchView('perf');
        this.setViewThreshold('perf', 80);
      } else if (action === 'dashboard-perf-mem') {
        this._switchView('perf');
        this.setViewThreshold('perf', 80);
      } else if (action === 'dashboard-perf-util') {
        this._switchView('traffic');
        this.setViewThreshold('traffic', 80);
      } else if (action === 'dashboard-perf-users') {
        this._switchView('user');
      } else if (action === 'link-agg-expand') {
        this.showLinkAggDetail && this.showLinkAggDetail(value, actionEl);
      } else if (action === 'link-detail-close') {
        const pop = this.root.querySelector('#bnc-link-detail-pop');
        if (pop) pop.remove();
      }
    });

    // 输入防抖：树过滤 / 告警列筛选 / 顶部搜索 都做 200ms debounce，避免高频重渲
    if (!this._inputDebounce) this._inputDebounce = {};
    const debounce = (key, fn, ms) => {
      if (this._inputDebounce[key]) window.clearTimeout(this._inputDebounce[key]);
      this._inputDebounce[key] = window.setTimeout(() => {
        this._inputDebounce[key] = null;
        fn();
      }, ms || 200);
    };
    this.root.addEventListener('input', (event) => {
      const searchInput = event.target.closest('.bnc-search-input');
      if (searchInput) {
        const v = searchInput.value;
        debounce('search', () => this.onSearchInput(v), 180);
        return;
      }
      const resFilter = event.target.closest('.bnc-res-tree-filter');
      if (resFilter) {
        const v = resFilter.value;
        debounce('resTree', () => { this._resTreeFilter = v; this.renderResTree(); }, 200);
        return;
      }
      const input = event.target.closest('.col-filter-input');
      if (!input) {
        const ruleInput = event.target.closest('.group-rule-input');
        if (ruleInput) this.updateGroupRuleFromInput(ruleInput);
        return;
      }
      const field = input.getAttribute('data-field');
      if (!field) return;
      const v = input.value;
      debounce('alarmCol:' + field, () => {
        this.filterMap[field] = v;
        this.currentPage = 1;
        this.renderAlarmModule();
      }, 220);
    });

    this.root.addEventListener('change', (event) => {
      const ruleInput = event.target.closest('.group-rule-input');
      if (ruleInput) {
        this.updateGroupRuleFromInput(ruleInput);
        this.renderGroupRuleDialog();
      }
    });

    this.root.addEventListener('dragstart', (event) => {
      const card = event.target.closest('[data-drag-type]');
      if (!card) return;
      this.startGroupRuleDrag(event, card);
    });

    this.root.addEventListener('dragover', (event) => {
      if (!this.groupRuleDrag) return;
      const target = event.target.closest('[data-drop-type]');
      if (!target) return;
      event.preventDefault();
    });

    this.root.addEventListener('dragenter', (event) => {
      if (!this.groupRuleDrag) return;
      const target = event.target.closest('[data-drop-type]');
      if (!target) return;
      event.preventDefault();
      // Clear all existing highlights then highlight only the innermost drop zone
      if (this.$refs.groupRuleHost) {
        this.$refs.groupRuleHost.querySelectorAll('.drag-over').forEach(function (el) { el.classList.remove('drag-over'); });
      }
      target.classList.add('drag-over');
    });

    this.root.addEventListener('dragleave', (event) => {
      // Only clear highlight if truly leaving (not moving to child element)
      if (!event.relatedTarget || (this.$refs.groupRuleHost && !this.$refs.groupRuleHost.contains(event.relatedTarget))) {
        if (this.$refs.groupRuleHost) {
          this.$refs.groupRuleHost.querySelectorAll('.drag-over').forEach(function (el) { el.classList.remove('drag-over'); });
        }
      }
    });

    this.root.addEventListener('drop', (event) => {
      if (!this.groupRuleDrag) return;
      const target = event.target.closest('[data-drop-type]');
      if (!target) return;
      event.preventDefault();
      target.classList.remove('drag-over');
      this.dropGroupRuleCard(event, target);
    });

    this.root.addEventListener('dragend', () => {
      this.groupRuleDrag = null;
      this.clearGroupRuleDragState();
    });

    this.root.addEventListener('mousedown', (event) => {
      const handle = event.target.closest('.group-rule-resize-handle');
      if (handle) {
        this.startGroupRuleResize(event, handle);
        return;
      }
      const moveHandle = event.target.closest('.group-rule-card-header');
      if (!moveHandle || event.target.closest('button,input,select,textarea')) return;
      this.startGroupRuleMove(event, moveHandle);
    });

    this.root.addEventListener('dblclick', (event) => {
      const row = event.target.closest('tr[data-alarm-index]');
      if (!row) return;
      const index = Number(row.getAttribute('data-alarm-index'));
      const item = this.getPagedAlarmList()[index];
      if (item) {
        this.$message.info((item.resname || item.cirname || '目标资源') + ' 的详情能力保留为静态演示。');
      }
    });

    document.addEventListener('click', (event) => {
      if (!this.contextMenu.visible) return;
      const insideMenu = event.target && event.target.closest && event.target.closest('.bnc-context-menu');
      if (!insideMenu) this.hideContextMenu();
    }, true);

    // 搜索结果下拉框：常驻，只由右上角 × 按钮 / ESC / 清空输入框 关闭，
    // 点击拓扑空白处不再自动关闭——便于在多个搜索结果之间切换跳转。
    // （历史行为是 "点击搜索框外" 即关闭，这里去掉）

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.clearSearchResults();
        this.clearSearchHighlight();
        if (this.$refs.searchInput) {
          this.$refs.searchInput.value = '';
          if (this.$refs.searchClear) this.$refs.searchClear.style.display = 'none';
        }
        this._searchMatches = [];
        this._searchMatchIndex = -1;
        this.updateSearchNavUI();
        this.hideHoverCard(true);
        this.clearAlarmPathHighlight();
        this.clearPathTrace();
        if (this._rubberBandMode) { this._rubberBandMode = false; this.renderToolbar(); this._cleanRbOverlay(); }
      } else if (event.key === 'f' || event.key === 'F') {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
        event.preventDefault();
        this.fitAllNodes();
      } else if (event.key === 'Enter') {
        const active = document.activeElement;
        if (active && active.classList.contains('bnc-search-input')) {
          this.cycleSearchMatch(1);
          event.preventDefault();
        }
      } else if (event.key === '+' || event.key === '=') {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
        this.zoomIn();
      } else if (event.key === '-') {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
        this.zoomOut();
      }
    });
    // 全屏状态同步
    document.addEventListener('fullscreenchange', () => {
      this._isFullscreen = !!document.fullscreenElement;
      this.renderToolbar();
    });
    document.addEventListener('webkitfullscreenchange', () => {
      this._isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
      this.renderToolbar();
    });
  };

  StandaloneBncTwaverTopo.prototype.render = function () {
    this.renderTopTabs();
    this.renderCitySelect();
    this.renderToolbar();
    this.renderAlarmModule();
    if (this.renderDisplayLevelControl) this.renderDisplayLevelControl();
    this.renderHoverCard();
    this.renderGroupRuleDialog();
    this.renderLegend();
    this.renderContextMenu();
    this.renderLoading();
  };

  StandaloneBncTwaverTopo.prototype.renderTopTabs = function () {
    if (!this.$refs.topTabs) return;
    const crumbs = ['全省'];
    const activeProvince = this.provinceList && this.provinceList[this.isActiveP];
    if (activeProvince && activeProvince.city && activeProvince.city !== '全省') crumbs.push(activeProvince.city);
    if (this.topoData && this.topoData.currentGroupName) crumbs.push(this.topoData.currentGroupName);
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const links  = this.filterVisibleLinks((this.topoData && this.topoData.links)  || []);
    const orphanIdSet = this.getHiddenOrphanPointIds();
    const perfMap = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
    // —— 健康度评分：100 - max(avg(CPU), avg(MEM)) / 2 + 告警扣分 ——
    let cpuSum = 0, memSum = 0, perfCount = 0;
    points.forEach(function (p) {
      const real = perfMap.get(p.pointId);
      const perf = (real && Object.keys(real).length ? real : p.mockPerf) || {};
      if (perf.cpuRatio != null) { cpuSum += Number(perf.cpuRatio); perfCount += 1; }
      if (perf.memRatio != null) { memSum += Number(perf.memRatio); }
    });
    const cpuAvg = perfCount ? Math.round(cpuSum / perfCount) : 0;
    const memAvg = perfCount ? Math.round(memSum / perfCount) : 0;
    const rawAlarmList = ((this.$store.state.mcn.alarmData && this.$store.state.mcn.alarmData.alarmList) || []);
    const alarmList = orphanIdSet.size
      ? rawAlarmList.filter(function (a) { return !a || !orphanIdSet.has(a.pointId); })
      : rawAlarmList;
    const criticalAlarms = alarmList.filter(function (a) { return Number(a.alarmlevel) === 5; }).length;
    const majorAlarms    = alarmList.filter(function (a) { return Number(a.alarmlevel) === 4; }).length;
    const health = Math.max(0, 100 - Math.round((cpuAvg + memAvg) / 2) - criticalAlarms * 6 - majorAlarms * 3);
    const healthTone = health >= 80 ? 'teal' : health >= 60 ? 'amber' : 'critical';
    // —— 链路平均利用率 ——
    let utilSum = 0, utilCnt = 0;
    links.forEach(function (l) {
      const p = l.performance || {};
      const u = Math.max(Number(p.inUtilization) || 0, Number(p.outUtilization) || 0, Number(p.utilization) || 0);
      if (u > 0) { utilSum += u; utilCnt += 1; }
    });
    const utilAvg = utilCnt ? Math.round(utilSum / utilCnt) : 0;
    const utilTone = utilAvg >= 80 ? 'critical' : utilAvg >= 60 ? 'amber' : 'teal';
    // —— 在线用户总数（OLT/UP 全计入，DCGW/FW/SW/HOST 同资源池只算一次）——
    let userTotal = 0;
    const seenPools = new Set();
    const _selfRef = this;
    points.forEach(function (p) {
      const u = p && _selfRef._userCountForPoint ? _selfRef._userCountForPoint(p) : null;
      if (u == null) return;
      const c = p.userCarrying || {};
      if (c.isOLT || c.isUP) { userTotal += u; return; }
      const poolKey = (p.pPointId || 'x') + '|' + (c.isDCGW ? 'DCGW' : c.isFW ? 'FW' : c.isSW ? 'SW' : 'HOST');
      if (seenPools.has(poolKey)) return;
      seenPools.add(poolKey);
      userTotal += u;
    });
    const userLabel = userTotal >= 1e4 ? (userTotal / 1e4).toFixed(1) + '万' : String(userTotal);

    const currentScope = crumbs[crumbs.length - 1] || '全省';
    const eyebrowText = crumbs.length > 1 ? crumbs.slice(0, -1).join(' / ') : '资源拓扑';
    // 原"健康度 / 链路负载 / 在线用户"三件套隐藏，换成红色渐变状态条
    void health; void healthTone; void utilAvg; void utilTone; void userLabel;
    this.$refs.topTabs.innerHTML = '' +
      '<div class="bnc-header-context-stack">' +
        '<div class="bnc-header-eyebrow">' + escapeHtml(eyebrowText) + '</div>' +
        '<div class="bnc-header-title">' + escapeHtml(currentScope) + '</div>' +
      '</div>' +
      '<div class="bnc-header-redbar" title="资源拓扑总览">' +
        '<span class="bnc-header-redbar-glow"></span>' +
        '<span class="bnc-header-redbar-pulse"></span>' +
        '<span class="bnc-header-redbar-label">' + escapeHtml(currentScope) + ' · 路由对象拓扑</span>' +
      '</div>';
  };

  /** 城市选择下拉（替换原 provinceTabs） */
  StandaloneBncTwaverTopo.prototype.renderCitySelect = function () {
    if (!this.$refs.citySelectHost) return;
    const list = this.provinceList || [];
    if (!list.length) { this.$refs.citySelectHost.innerHTML = ''; return; }
    const active = this.isActiveP || 0;
    const opts = list.map(function (it, i) {
      return '<option value="' + i + '"' + (i === active ? ' selected' : '') + '>' + escapeHtml(it.city) + '</option>';
    }).join('');
    this.$refs.citySelectHost.innerHTML =
      '<label class="bnc-overlay-label">地市</label>' +
      '<select class="bnc-overlay-select" id="city-select">' + opts + '</select>';
    const sel = this.$refs.citySelectHost.querySelector('#city-select');
    if (sel) {
      sel.addEventListener('change', (e) => {
        const idx = Number(e.target.value);
        const item = this.provinceList[idx];
        if (item) this.btnProClick(idx, item);
      });
    }
  };

  /** 旧函数保留兼容 —— 全部改 renderCitySelect */
  StandaloneBncTwaverTopo.prototype.renderProvinceTabs = function () {
    return this.renderCitySelect();
  };

  StandaloneBncTwaverTopo.prototype.renderToolbar = function () {
    const buttons = [];
    if (this.$store.state.topo.historyVgIds.length > 1) {
      buttons.push({ handler: 'toPrevTopo', title: '上一级', icon: ASSETS.toolbarBack, width: 14, height: 12 });
    }
    // 内联 SVG 图标（统一线性风格，跟随当前文字色）
    const svgRule    = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="3" width="6" height="4" rx="1"/><rect x="8" y="9" width="6" height="4" rx="1"/><path d="M5 7v3h6"/></svg>';
    const svgPerf    = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 12h2v-3h2v6h2v-9h2v9h2v-5h2"/></svg>';
    const svgAlarm   = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 1l1 6h-2zM4 14h8M5 12l3-6 3 6"/></svg>';
    const svgAll     = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="2.5"/><circle cx="8" cy="8" r="6"/></svg>';
    const svgTrace   = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="3" cy="13" r="1.5"/><circle cx="13" cy="3" r="1.5"/><path d="M4.5 11.5l2-2.5h3l-1-3 4-3" stroke-dasharray="1.5 1.5"/></svg>';
    // 流量视图图标：纵向 3 条带宽条 + 流向箭头，区别于性能（折线图）
    const svgTraffic = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 13h12M3 11v2M6 8v5M9 5v8M12 9v4" stroke-linecap="round"/><path d="M13.5 4l1.5 1.5L13.5 7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    // 用户视图图标：两个小人 + 圆肩
    const svgUser   = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="6" cy="5" r="2"/><path d="M2.5 13c0-2 1.5-3.2 3.5-3.2s3.5 1.2 3.5 3.2"/><circle cx="11.5" cy="6" r="1.6"/><path d="M9.8 13c0-1.7 1.1-2.7 2.7-2.7s2.7 1 2.7 2.7"/></svg>';
    buttons.push(
      { handler: 'getAllNodePositionsPercent', title: '保存布局', icon: ASSETS.toolbarSave, width: 32, height: 32 },
      { handler: 'refreshTopoData', title: '刷新', icon: ASSETS.toolbarRefresh, width: 32, height: 32 },
      // 已隐藏：重置节点位置 / 路径追踪 / 导出 / 重置规则（按需可通过 console 调用对应方法）
      // 隐藏孤立网元的开关已搬到 "设计规则" 弹窗里（全局选项条第一项）
      { handler: 'autoLayoutTopology', title: '自动布局', icon: ASSETS.toolbarAutoLayout, width: 32, height: 32 },
      { handler: 'openGroupRuleDialog', title: '设计规则', html: svgRule },
      { handler: 'switchViewAll',     title: '全部视图', html: svgAll, active: this._activeView === 'all' }
      // 告警视图按钮按需求隐藏 — 稽核明细已经在看板卡片点击后弹出, 不再需要"告警视图"独立入口
      // { handler: 'switchViewAlarm',   title: '告警视图 - 突出告警节点', html: svgAlarm, active: this._activeView === 'alarm' }
      // 性能视图按钮按需求隐藏（功能仍保留，可通过 console 调用 switchViewPerf 切换）
      // 流量视图按钮按需求隐藏（功能仍保留，可通过 console 调用 switchViewTraffic 切换）
      // { handler: 'switchViewTraffic', title: '流量视图 - 按链路利用率着色', html: svgTraffic, active: this._activeView === 'traffic' },
      // 用户视图按钮按需求隐藏（功能仍保留，可通过 console 调用 switchViewUser 切换）
      // { handler: 'switchViewUser',    title: '用户视图 - 按节点在线用户数着色', html: svgUser, active: this._activeView === 'user' }
    );
    this.$refs.toolbar.innerHTML = buttons.map(function (item) {
      const activeClass = item.active ? ' bnc-toolbar-active' : '';
      let btnContent;
      let extraCls = '';
      if (item.html) {
        btnContent = item.html;
        extraCls = ' bnc-toolbar-svg';
      } else if (item.text) {
        btnContent = escapeHtml(item.text);
        extraCls = ' bnc-toolbar-text';
      } else {
        btnContent = '<img src="' + item.icon + '" width="' + item.width + '" height="' + item.height + '" alt="' + escapeHtml(item.title) + '" />';
      }
      return '<button class="bnc-toolbar-item' + extraCls + activeClass + '" data-action="toolbar" data-handler="' + item.handler + '" title="' + escapeHtml(item.title) + '">' +
        btnContent + '</button>';
    }).join('');
  };

  // 设计规则画布缩放：默认 1，范围 0.4~2.0，持久化到 localStorage
  StandaloneBncTwaverTopo.prototype._getGroupRuleCanvasZoom = function () {
    if (this._groupRuleCanvasZoomCache != null) return this._groupRuleCanvasZoomCache;
    let v = 1;
    try {
      const raw = window.localStorage && window.localStorage.getItem('routeguard-twaver-topology::group-rule-canvas-zoom');
      if (raw) {
        const n = Number(raw);
        if (Number.isFinite(n) && n >= 0.4 && n <= 2.0) v = n;
      }
    } catch (e) {}
    this._groupRuleCanvasZoomCache = v;
    return v;
  };
  StandaloneBncTwaverTopo.prototype._setGroupRuleCanvasZoom = function (v) {
    const next = Math.max(0.4, Math.min(2.0, Number(v) || 1));
    this._groupRuleCanvasZoomCache = next;
    try {
      if (window.localStorage) {
        if (Math.abs(next - 1) < 0.001) window.localStorage.removeItem('routeguard-twaver-topology::group-rule-canvas-zoom');
        else window.localStorage.setItem('routeguard-twaver-topology::group-rule-canvas-zoom', String(next));
      }
    } catch (e) {}
  };

  StandaloneBncTwaverTopo.prototype.renderGroupRuleDialog = function () {
    if (!this.$refs.groupRuleHost) return;
    if (!this.groupRuleDialogVisible) {
      this.$refs.groupRuleHost.innerHTML = '';
      return;
    }
    const config = this.groupRuleConfig || this.getDefaultGroupRuleConfig();
    const groups = config.groups || [];
    this.normalizeGroupRuleCardLayouts(groups, 0, '');
    this.normalizeGroupRuleSelection();
    // 两个 tab：分组层级（canvas + inspector）与 网元属性图标（独立全宽面板）
    const activeTab = this._groupRuleActiveTab || 'groups';
    const tabsHtml =
      '<div class="group-rule-tabs">' +
        '<button class="group-rule-tab' + (activeTab === 'groups' ? ' is-active' : '') + '" data-action="group-rule-tab" data-value="groups" type="button">分组层级</button>' +
        '<button class="group-rule-tab' + (activeTab === 'propIcons' ? ' is-active' : '') + '" data-action="group-rule-tab" data-value="propIcons" type="button">网元属性图标</button>' +
      '</div>';
    // 全局选项条：把"隐藏孤立网元"作为一个 design rule 级别的开关
    const hideOrphansChecked = config.hideOrphans !== false ? ' checked' : '';
    const globalOptsHtml =
      '<div class="group-rule-global-opts">' +
        '<label class="group-rule-global-opt">' +
          '<input type="checkbox" data-action="group-rule-toggle-hide-orphans"' + hideOrphansChecked + '/>' +
          '<span>隐藏孤立网元</span>' +
          '<small>拓扑里没有任何链路的设备不在主画面显示</small>' +
        '</label>' +
      '</div>';
    const canvasZoom = this._getGroupRuleCanvasZoom();
    const zoomPct = Math.round(canvasZoom * 100) + '%';
    // 缩放控制条 + 画布层级（cards 包一层 zoom-wrapper，应用 transform:scale）
    const groupsBodyHtml =
      '    <div class="group-rule-workbench">' +
      '      <div class="group-rule-canvas">' +
      '        <div class="group-rule-canvas-title">' +
      '          <strong>分组层级画布</strong>' +
      '          <small>点击卡片配置规则；拖拽卡片标题栏变更层级</small>' +
      '          <div class="group-rule-canvas-zoom" title="画布缩放">' +
      '            <button class="gr-zoom-btn" data-action="group-rule-canvas-zoom" data-value="out" type="button" title="缩小">−</button>' +
      '            <span class="gr-zoom-pct" data-action="group-rule-canvas-zoom" data-value="reset" title="点击恢复 100%">' + zoomPct + '</span>' +
      '            <button class="gr-zoom-btn" data-action="group-rule-canvas-zoom" data-value="in" type="button" title="放大">+</button>' +
      '          </div>' +
      '          <button data-action="group-rule-add-root-card">＋新增分组</button>' +
      '        </div>' +
      '        <div class="group-rule-nest-stage" data-drop-type="card-into" data-card-path="" data-canvas-zoom="' + canvasZoom + '">' +
      '          <div class="group-rule-stage-zoom-wrapper" style="transform:scale(' + canvasZoom + ');transform-origin:0 0;width:' + (100 / canvasZoom).toFixed(2) + '%;height:' + (100 / canvasZoom).toFixed(2) + '%">' +
      (groups.length ? groups.map((group, i) => this.renderGroupRuleCard(group, 0, String(i))).join('') : '<div class="group-rule-empty">请点击"新增分组"添加第一个分组规则</div>') +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '      <aside class="group-rule-inspector">' +
      this.renderGroupRuleInspector() +
      '      </aside>' +
      '    </div>';
    const propIconsBodyHtml =
      '    <div class="group-rule-prop-page">' +
           this.renderPropertyIconRulesPanel() +
      '    </div>';
    const bodyHtml = activeTab === 'propIcons' ? propIconsBodyHtml : groupsBodyHtml;
    this.$refs.groupRuleHost.innerHTML = '' +
      '<div class="group-rule-overlay" data-action="group-rule-close"></div>' +
      '<div class="group-rule-panel">' +
      '  <div class="group-rule-header">' +
      '    <div><strong>设计规则</strong><small>卡片即分组；嵌套卡片代表层级关系；可为分组与网元属性指定图标与告警变体</small></div>' +
      '    <button class="group-rule-close" data-action="group-rule-close">×</button>' +
      '  </div>' +
           globalOptsHtml +
           tabsHtml +
      '  <div class="group-rule-body">' +
           bodyHtml +
      '  </div>' +
      '  <div class="group-rule-footer">' +
      '    <button data-action="group-rule-reset">恢复默认</button>' +
      '    <button class="primary" data-action="group-rule-apply" title="点击后自动写回 routeguard-twaver-topology-rules.yaml（首次需选定目标文件），同时刷新 localStorage 并按新层级重新布局">应用并自动布局</button>' +
      '  </div>' +
      '</div>';
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleFieldOptions = function () {
    return [
      { value: 'city', label: '地市' },
      { value: 'devProp', label: '设备属性' },
      { value: 'dcLocationName', label: '机房名称' },
      { value: 'ipPoolGroup', label: '资源池名称' },
      { value: 'devName', label: '设备名称' },
      { value: 'loopNum', label: '环号' }
    ];
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleFieldLabel = function (field) {
    const option = this.getGroupRuleFieldOptions().find(function (item) {
      return item.value === field;
    });
    return option ? option.label : (field || '字段');
  };

  StandaloneBncTwaverTopo.prototype.renderGroupRuleSelect = function (path, value, options) {
    return '<select class="group-rule-input" data-path="' + escapeHtml(path) + '">' +
      options.map(function (option) {
        return '<option value="' + escapeHtml(option.value) + '"' + (String(value || '') === String(option.value) ? ' selected' : '') + '>' + escapeHtml(option.label) + '</option>';
      }).join('') +
      '</select>';
  };

  StandaloneBncTwaverTopo.prototype.cardPathToConfigPath = function (cardPath) {
    if (!cardPath && cardPath !== 0) return 'groups';
    const parts = String(cardPath).split('.');
    let configPath = 'groups.' + parts[0];
    for (let i = 1; i < parts.length; i += 1) {
      configPath += '.children.' + parts[i];
    }
    return configPath;
  };

  StandaloneBncTwaverTopo.prototype.getCardAtPath = function (cardPath) {
    if (!this.groupRuleConfig || !Array.isArray(this.groupRuleConfig.groups)) return null;
    if (cardPath === null || cardPath === undefined || cardPath === '') return null;
    const parts = String(cardPath).split('.');
    let current = this.groupRuleConfig.groups;
    let card = null;
    for (let i = 0; i < parts.length; i += 1) {
      const idx = Number(parts[i]);
      if (!Array.isArray(current) || idx < 0 || idx >= current.length) return null;
      card = current[idx];
      if (i < parts.length - 1) current = card.children || [];
    }
    return card;
  };

  StandaloneBncTwaverTopo.prototype.getParentArrayAtPath = function (cardPath) {
    if (!this.groupRuleConfig || !Array.isArray(this.groupRuleConfig.groups)) return null;
    const parts = String(cardPath).split('.');
    const index = Number(parts[parts.length - 1]);
    if (parts.length === 1) return { array: this.groupRuleConfig.groups, index: index };
    const parentPath = parts.slice(0, -1).join('.');
    const parent = this.getCardAtPath(parentPath);
    if (!parent) return null;
    if (!Array.isArray(parent.children)) parent.children = [];
    return { array: parent.children, index: index };
  };

  StandaloneBncTwaverTopo.prototype.findGroupRuleCardPath = function (targetCard) {
    const walk = function (cards, prefix) {
      for (let i = 0; i < cards.length; i += 1) {
        const path = prefix ? prefix + '.' + i : String(i);
        if (cards[i] === targetCard) return path;
        const childPath = walk(cards[i].children || [], path);
        if (childPath) return childPath;
      }
      return null;
    };
    return walk(this.groupRuleConfig && this.groupRuleConfig.groups || [], '');
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleCardLayout = function (group, depth, pathStr) {
    const pathParts = String(pathStr || '0').split('.');
    const siblingIndex = Number(pathParts[pathParts.length - 1]) || 0;
    const defaults = depth === 0
      ? {
        x: 18 + (siblingIndex % 4) * 340,
        y: 18 + Math.floor(siblingIndex / 4) * 560,
        width: 320,
        height: 520
      }
      : {
        x: 12,
        y: 12 + siblingIndex * Math.max(98, 164 - depth * 18),
        width: Math.max(190, 270 - depth * 18),
        height: Math.max(86, 150 - depth * 16)
      };
    const layout = group.layout || {};
    const normalized = {
      x: Number.isFinite(Number(layout.x)) ? Number(layout.x) : defaults.x,
      y: Number.isFinite(Number(layout.y)) ? Number(layout.y) : defaults.y,
      width: Number.isFinite(Number(layout.width)) ? Number(layout.width) : defaults.width,
      height: Number.isFinite(Number(layout.height)) ? Number(layout.height) : defaults.height
    };
    normalized.width = Math.max(170, normalized.width);
    normalized.height = Math.max(88, normalized.height);
    group.layout = normalized;
    return normalized;
  };

  StandaloneBncTwaverTopo.prototype.normalizeGroupRuleCardLayouts = function (cards, depth, prefix) {
    if (!Array.isArray(cards)) return;
    cards.forEach((card, index) => {
      const path = prefix ? prefix + '.' + index : String(index);
      this.getGroupRuleCardLayout(card, depth, path);
      this.normalizeGroupRuleCardLayouts(card.children || [], depth + 1, path);
      this.expandGroupRuleCardToChildren(card);
    });
  };

  StandaloneBncTwaverTopo.prototype.expandGroupRuleCardToChildren = function (card) {
    if (!card || !card.layout || !Array.isArray(card.children) || !card.children.length) return;
    const margin = 24;
    const childrenLeft = 10;
    const childrenTop = 42;
    let maxRight = 0;
    let maxBottom = 0;
    card.children.forEach(function (child) {
      if (!child.layout) return;
      maxRight = Math.max(maxRight, Number(child.layout.x || 0) + Number(child.layout.width || 0));
      maxBottom = Math.max(maxBottom, Number(child.layout.y || 0) + Number(child.layout.height || 0));
    });
    card.layout.width = Math.max(Number(card.layout.width || 0), childrenLeft + maxRight + margin);
    card.layout.height = Math.max(Number(card.layout.height || 0), childrenTop + maxBottom + margin);
  };

  StandaloneBncTwaverTopo.prototype.expandGroupRuleAncestors = function (cardPath) {
    const parts = String(cardPath || '').split('.');
    for (let i = parts.length - 1; i > 0; i -= 1) {
      const parentPath = parts.slice(0, i).join('.');
      const parent = this.getCardAtPath(parentPath);
      if (!parent) continue;
      this.expandGroupRuleCardToChildren(parent);
      const parentEl = this.$refs.groupRuleHost && this.$refs.groupRuleHost.querySelector('.group-rule-card[data-card-path="' + parentPath + '"]');
      if (parentEl && parent.layout) {
        parentEl.style.width = parent.layout.width + 'px';
        parentEl.style.height = parent.layout.height + 'px';
      }
    }
  };

  StandaloneBncTwaverTopo.prototype.renderGroupRuleCard = function (group, depth, pathStr) {
    const selected = this.groupRuleSelection || {};
    const active = selected.cardPath === pathStr;
    const children = Array.isArray(group.children) ? group.children : [];
    const ruleCount = Array.isArray(group.matchRules) ? group.matchRules.length : 0;
    const isAutoGroup = this.shouldAutoGroupCard(group);
    const fieldLabel = isAutoGroup && group.field ? '自动/' + this.getGroupRuleFieldLabel(group.field) : (ruleCount + '条规则');
    const adjacentBadge = group.includeAdjacent && group.includeAdjacent.enabled ? '·相邻' : '';
    const subGroupBadge = group.subGroup && group.subGroup.enabled && group.subGroup.field
      ? '·二级:' + this.getGroupRuleFieldLabel(group.subGroup.field) : '';
    const depthLabel = depth + 1;
    const childHtml = children.map((child, i) => this.renderGroupRuleCard(child, depth + 1, pathStr + '.' + i)).join('');
    const layout = this.getGroupRuleCardLayout(group, depth, pathStr);
    const style = 'left:' + layout.x + 'px;top:' + layout.y + 'px;width:' + layout.width + 'px;height:' + layout.height + 'px;';
    return '' +
      '<div class="group-rule-card depth-' + Math.min(depth, 5) + (active ? ' active' : '') + '" style="' + style + '" data-card-path="' + escapeHtml(pathStr) + '" data-drop-type="card-into">' +
      '<div class="group-rule-card-header" data-card-path="' + escapeHtml(pathStr) + '" data-action="group-rule-select-card" data-value="' + escapeHtml(pathStr) + '">' +
      '<span class="group-rule-depth-badge">L' + depthLabel + '</span>' +
      '<span class="group-rule-card-name">' + escapeHtml(group.name || '未命名分组') + '</span>' +
      '<span class="group-rule-card-meta">' + escapeHtml(fieldLabel + adjacentBadge + subGroupBadge) + '</span>' +
      '<button class="group-rule-card-btn" data-action="group-rule-add-child-card" data-value="' + escapeHtml(pathStr) + '" title="添加子分组">+</button>' +
      '<button class="group-rule-card-btn danger" data-action="group-rule-remove-card" data-value="' + escapeHtml(pathStr) + '" title="删除">×</button>' +
      '</div>' +
      '<div class="group-rule-card-children" data-drop-type="card-into" data-card-path="' + escapeHtml(pathStr) + '">' +
      childHtml +
      (children.length === 0 ? '<div class="group-rule-card-drop-hint" data-drop-type="card-into" data-card-path="' + escapeHtml(pathStr) + '">拖入此处成为子分组</div>' : '') +
      '</div>' +
      '<span class="group-rule-resize-handle" data-card-path="' + escapeHtml(pathStr) + '" title="拖动调整大小"></span>' +
      '</div>';
  };

  StandaloneBncTwaverTopo.prototype.renderGroupRuleInspector = function () {
    const selection = this.groupRuleSelection || {};
    const cardPath = selection.cardPath;
    const card = this.getCardAtPath(cardPath);
    if (!card) {
      // 网元属性图标已迁到独立 tab，inspector 仅做卡片选中提示
      return '<div class="group-rule-empty" style="padding:24px 14px;color:#94a3b8;text-align:center;font-size:13px;">← 点击左侧分组卡片进行配置<br><span style="font-size:11px;color:#cbd5e1;margin-top:8px;display:block">网元属性图标 → 切到顶部「网元属性图标」tab 管理</span></div>';
    }
    return this.renderGroupRuleCardInspector(card, cardPath);
  };

  StandaloneBncTwaverTopo.prototype.renderGroupRuleCardInspector = function (card, cardPath) {
    const configPath = this.cardPathToConfigPath(cardPath);
    const rules = Array.isArray(card.matchRules) ? card.matchRules : [];
    const adjacent = card.includeAdjacent || {};
    const subGroup = card.subGroup || {};
    const isAutoGroup = this.shouldAutoGroupCard(card);
    const depth = String(cardPath || '').split('.').length;
    return '' +
      '<div class="group-rule-inspector-head">' +
      '<strong>第 ' + depth + ' 层分组</strong>' +
      '<span class="group-rule-inspector-name">' + escapeHtml(card.name || '未命名') + '</span>' +
      '</div>' +
      '<div class="group-rule-card-inspector" data-card-path="' + escapeHtml(cardPath) + '">' +
      '<div class="group-rule-inspector-form">' +
      '<label>分组名称<input class="group-rule-input" data-path="' + configPath + '.name" value="' + escapeHtml(card.name || '') + '" /></label>' +
      '<label class="group-rule-check"><input class="group-rule-input" type="checkbox" data-type="boolean" data-path="' + configPath + '.autoGroup"' + (isAutoGroup ? ' checked' : '') + ' />按字段自动分组/按分组名匹配字段值</label>' +
      (isAutoGroup ? '' +
        '<label>分组字段' + this.renderGroupRuleSelect(configPath + '.field', card.field, this.getGroupRuleFieldOptions()) + '</label>' +
        '<label>兜底组名<input class="group-rule-input" data-path="' + configPath + '.fallbackGroup" value="' + escapeHtml(card.fallbackGroup || '') + '" placeholder="字段空时的分组名" /></label>' : '') +
      '<label>包含名称正则<input class="group-rule-input" data-path="' + configPath + '.includeNameRegex" value="' + escapeHtml(card.includeNameRegex || '') + '" placeholder="可选，仅含此正则的设备" /></label>' +
      '<label>排除名称正则<input class="group-rule-input" data-path="' + configPath + '.excludeNameRegex" value="' + escapeHtml(card.excludeNameRegex || '') + '" placeholder="可选，排除匹配的设备" /></label>' +
      '</div>' +
      (!isAutoGroup ? '' +
        '<div class="group-rule-section-title">命名匹配规则<small>（满足任一即命入此组）</small></div>' +
        '<div class="group-rule-matches">' +
        (rules.length ? rules.map((rule, ruleIndex) => this.renderGroupRuleMatch(rule, cardPath, configPath, ruleIndex)).join('') : '<div style="padding:8px;color:#94a3b8;font-size:12px;">暂无规则——设备不会加入此分组</div>') +
        '</div>' +
        '<button data-action="group-rule-add-match">＋新增匹配规则</button>' : '') +
      '<div class="group-rule-section-title">分组图标<small>（折叠态分组卡片显示该图标；告警时使用对应等级变体）</small></div>' +
      this.renderIconPickerInline({
        currentKey: card.iconKey || '',
        action: 'group-rule-pick-icon',
        actionValue: cardPath,
        emptyLabel: '默认（路由器）'
      }) +
      '<div class="group-rule-section-title">链路相邻合入<small>（优先级高于普通分组规则——命中后相邻设备直接归入此组，不再被同级其他卡片认领）</small></div>' +
      '<div class="group-rule-adjacent">' +
      '<label class="group-rule-check"><input class="group-rule-input" type="checkbox" data-type="boolean" data-path="' + configPath + '.includeAdjacent.enabled"' + (adjacent.enabled ? ' checked' : '') + ' />将相邻设备合入此组</label>' +
      '<label>相邻设备属性<input class="group-rule-input" data-type="csv" data-path="' + configPath + '.includeAdjacent.devProps" value="' + escapeHtml((adjacent.devProps || adjacent.deviceProps || []).join(',')) + '" placeholder="如 OLT,SW" /></label>' +
      '<label>相邻设备名正则<input class="group-rule-input" data-path="' + configPath + '.includeAdjacent.nameRegex" value="' + escapeHtml(adjacent.nameRegex || '') + '" placeholder="可选" /></label>' +
      '</div>' +
      '<div class="group-rule-section-title">二级分组<small>（命中本卡的设备会再按所选字段分桶，每个值形成一个子分组，例：MAR 按"环号"拆为 1048681 / 1048682）</small></div>' +
      '<div class="group-rule-adjacent">' +
      '<label class="group-rule-check"><input class="group-rule-input" type="checkbox" data-type="boolean" data-path="' + configPath + '.subGroup.enabled"' + (subGroup.enabled ? ' checked' : '') + ' />启用二级分组</label>' +
      '<label>分组字段' + this.renderGroupRuleSelect(configPath + '.subGroup.field', subGroup.field, this.getGroupRuleFieldOptions()) + '</label>' +
      '<label>兜底组名<input class="group-rule-input" data-path="' + configPath + '.subGroup.fallbackGroup" value="' + escapeHtml(subGroup.fallbackGroup || '') + '" placeholder="字段空时的二级分组名，如 未编环" /></label>' +
      '</div>' +
      '<div class="group-rule-inspector-actions">' +
      '<button data-action="group-rule-add-child-card" data-value="' + escapeHtml(cardPath) + '">＋添加子分组</button>' +
      '<button class="danger" data-action="group-rule-remove-card" data-value="' + escapeHtml(cardPath) + '">删除此分组</button>' +
      '</div>' +
      '</div>';
  };

  /**
   * 行内图标"选择器触发"——展示当前已选图标缩略图 + 文案，点击打开 popover；带"清除"按钮
   * options: { currentKey, action, actionValue, emptyLabel }
   */
  StandaloneBncTwaverTopo.prototype.renderIconPickerInline = function (options) {
    const o = options || {};
    const entry = findIconEntry(o.currentKey);
    const thumb = entry
      ? '<img class="bnc-icon-picker-thumb-img" src="' + escapeHtml(entry.url) + '" alt="" />'
      : '<span class="bnc-icon-picker-thumb-empty">∅</span>';
    const label = entry ? entry.label : (o.emptyLabel || '未设置');
    const clearBtn = entry
      ? '<button class="bnc-icon-picker-clear" data-action="' + o.action + '" data-value="' + escapeHtml(o.actionValue) + '" data-icon-key="" type="button" title="清除">✕</button>'
      : '';
    return '<div class="bnc-icon-picker-inline">' +
      '<button class="bnc-icon-picker-thumb" data-action="icon-picker-open" data-target-action="' + o.action + '" data-target-value="' + escapeHtml(o.actionValue || '') + '" type="button" title="点击选择图标">' +
        thumb +
        '<span class="bnc-icon-picker-label">' + escapeHtml(label) + '</span>' +
      '</button>' +
      clearBtn +
      '</div>';
  };

  /**
   * 全局"网元属性图标"面板：列出 propertyIconRules、新增按钮
   */
  StandaloneBncTwaverTopo.prototype.renderPropertyIconRulesPanel = function () {
    const rules = (this.groupRuleConfig && this.groupRuleConfig.propertyIconRules) || [];
    const fieldOptions = this.getGroupRuleFieldOptions();
    const rowsHtml = rules.length ? rules.map((rule, idx) => {
      const entry = findIconEntry(rule.iconKey);
      const path = 'propertyIconRules.' + idx;
      return '<div class="bnc-prop-icon-row">' +
        '<label>属性<select class="group-rule-input" data-path="' + path + '.property">' +
          fieldOptions.map(function (op) {
            return '<option value="' + escapeHtml(op.value) + '"' + (rule.property === op.value ? ' selected' : '') + '>' + escapeHtml(op.label) + '</option>';
          }).join('') +
        '</select></label>' +
        '<label>值<input class="group-rule-input" data-path="' + path + '.value" value="' + escapeHtml(rule.value || '') + '" placeholder="如 OLT" /></label>' +
        '<label>图标' +
          this.renderIconPickerInline({
            currentKey: rule.iconKey || '',
            action: 'group-rule-pick-prop-icon',
            actionValue: String(idx),
            emptyLabel: '请选择'
          }) +
        '</label>' +
        '<button class="danger bnc-prop-icon-del" data-action="group-rule-prop-icon-remove" data-value="' + idx + '" type="button" title="删除规则">✕</button>' +
        '</div>';
    }).join('') : '<div class="bnc-prop-icon-empty">暂无属性图标规则——点下方"新增"添加</div>';

    return '<div class="bnc-prop-icon-panel">' +
      '<div class="group-rule-section-title">网元属性图标<small>（按属性=值匹配；先到先得；全局生效）</small></div>' +
      '<div class="bnc-prop-icon-list">' + rowsHtml + '</div>' +
      '<button class="bnc-prop-icon-add" data-action="group-rule-prop-icon-add" type="button">＋新增属性图标</button>' +
      '</div>';
  };

  /**
   * 图标选择器 popover —— 网格 + 自定义上传
   */
  StandaloneBncTwaverTopo.prototype.openIconPicker = function (anchor, targetAction, targetValue) {
    this.closeIconPicker();
    const all = listAllIcons();
    const groups = {};
    all.forEach(function (it) {
      const g = it.group || '其他';
      if (!groups[g]) groups[g] = [];
      groups[g].push(it);
    });
    // 新增"组合图标"分组（美工新版多状态图标）放在前列，让运维优先看到
    const groupOrder = ['组合图标', '通用', '路由器', '交换', '接入', '安全', 'MAR', 'UP', 'CP', '服务器', '城市', '分组', '自定义', '其他'];
    const sortedGroups = Object.keys(groups).sort(function (a, b) {
      const ai = groupOrder.indexOf(a); const bi = groupOrder.indexOf(b);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });
    let html = '<div class="bnc-icon-picker-pop">' +
      '<div class="bnc-icon-picker-pop-head">' +
      '  <span>选择图标</span>' +
      '  <button class="bnc-icon-picker-pop-close" data-action="icon-picker-close" type="button">×</button>' +
      '</div>' +
      '<div class="bnc-icon-picker-pop-body">';
    sortedGroups.forEach(function (gName) {
      html += '<div class="bnc-icon-picker-group">' +
        '<div class="bnc-icon-picker-group-title">' + escapeHtml(gName) + '</div>' +
        '<div class="bnc-icon-picker-grid">' +
        groups[gName].map(function (it) {
          return '<button class="bnc-icon-picker-cell" data-action="' + targetAction + '" data-value="' + escapeHtml(targetValue) + '" data-icon-key="' + escapeHtml(it.key) + '" type="button" title="' + escapeHtml(it.label) + '">' +
            '<img src="' + escapeHtml(it.url) + '" alt="" />' +
            '<span>' + escapeHtml(it.label) + '</span>' +
            '</button>';
        }).join('') +
        '</div>' +
        '</div>';
    });
    html += '<div class="bnc-icon-picker-upload">' +
      '<label class="bnc-icon-picker-upload-label">' +
        '<span>📤 上传自定义图标（PNG/SVG，&lt;200KB）</span>' +
        '<input type="file" accept="image/svg+xml,image/png" id="bnc-icon-upload-input" />' +
      '</label>' +
      '</div>';
    html += '</div></div>';

    const host = document.createElement('div');
    host.id = 'bnc-icon-picker-host';
    host.innerHTML = html;
    document.body.appendChild(host);
    // 简单定位：覆盖在 anchor 下方
    const pop = host.querySelector('.bnc-icon-picker-pop');
    if (pop && anchor) {
      const rect = anchor.getBoundingClientRect();
      const placed = placeFloating(
        { x: rect.left, y: rect.bottom + 4, w: rect.width, h: rect.height },
        { w: 360, h: 420 },
        { offset: 0 }
      );
      pop.style.left = placed.left + 'px';
      pop.style.top = placed.top + 'px';
    }
    // popover 内部的 click 转发到 root 的 action 路由（popover 不在 this.root 下，无法被原 listener 捕获）
    const self = this;
    host.addEventListener('click', function (e) {
      const actionEl = e.target.closest && e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.getAttribute('data-action');
      const value = actionEl.getAttribute('data-value');
      if (action === 'icon-picker-close') { self.closeIconPicker(); return; }
      // 走主路由：把同名 action 在 root 上"伪触发"
      if (action === 'group-rule-pick-icon' || action === 'group-rule-pick-prop-icon') {
        const iconKey = actionEl.getAttribute('data-icon-key') || '';
        if (action === 'group-rule-pick-icon') {
          const card = self.getCardAtPath(value);
          if (card) {
            card.iconKey = iconKey;
            self.saveGroupRuleConfig();
            self.closeIconPicker();
            self.renderGroupRuleDialog();
            self.applyDesignRulesAndRefresh();
          }
        } else {
          const idx = Number(value);
          const rules = (self.groupRuleConfig.propertyIconRules = self.groupRuleConfig.propertyIconRules || []);
          if (rules[idx]) {
            rules[idx].iconKey = iconKey;
            self.saveGroupRuleConfig();
            self.closeIconPicker();
            self.renderGroupRuleDialog();
            self.applyDesignRulesAndRefresh();
          }
        }
      }
    });
    // 文件上传 listener
    const fileInput = host.querySelector('#bnc-icon-upload-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 200 * 1024) { this.$message.error('图标文件过大（>200KB）'); return; }
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target.result;
          const label = file.name.replace(/\.[^.]+$/, '');
          const key = 'custom-' + Date.now();
          const list = loadCustomIcons();
          list.push({ key: key, label: label, url: dataUrl });
          saveCustomIcons(list);
          // 同步注册到 Twaver，让画布也能用 setImage 引用并参与 edgeDetect
          registerOneImage(dataUrl).then(() => {
            this.$message.success('图标已添加：' + label);
            this.refreshIconPickerContents(host, targetAction, targetValue);
          });
        };
        reader.readAsDataURL(file);
      });
    }
    // 外部点击关闭
    setTimeout(function () {
      document.addEventListener('mousedown', this._iconPickerOuterClickHandler = function (e) {
        if (!host.contains(e.target)) {
          if (this._iconPickerOuterClickHandler) document.removeEventListener('mousedown', this._iconPickerOuterClickHandler);
          host.remove();
        }
      }.bind(this));
    }.bind(this), 0);
    this._iconPickerHost = host;
  };

  StandaloneBncTwaverTopo.prototype.closeIconPicker = function () {
    if (this._iconPickerHost && this._iconPickerHost.parentNode) {
      this._iconPickerHost.parentNode.removeChild(this._iconPickerHost);
    }
    this._iconPickerHost = null;
    if (this._iconPickerOuterClickHandler) {
      document.removeEventListener('mousedown', this._iconPickerOuterClickHandler);
      this._iconPickerOuterClickHandler = null;
    }
  };

  // ─────────────────────────────────────────
  // 设备详情 / 链路详情 / 设备面板 Modal —— 科技感弹窗
  // 由右键菜单触发；统一通过 #device-modal-host 渲染；ESC / mask click 可关
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype._renderModal = function (titleHtml, bodyHtml, opts) {
    if (!this.$refs.deviceModalHost) return;
    const o = opts || {};
    const wide = o.wide ? ' is-wide' : '';
    this.$refs.deviceModalHost.innerHTML =
      '<div class="bnc-tech-modal-mask" data-action="device-modal-close"></div>' +
      '<div class="bnc-tech-modal' + wide + '">' +
        '<div class="bnc-tech-modal-corners">' +
          '<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>' +
        '</div>' +
        '<div class="bnc-tech-modal-header">' +
          '<div class="bnc-tech-modal-title">' + titleHtml + '</div>' +
          '<button class="bnc-tech-modal-close" data-action="device-modal-close" type="button">×</button>' +
        '</div>' +
        '<div class="bnc-tech-modal-body">' + bodyHtml + '</div>' +
      '</div>';
    if (!this._modalEscHandler) {
      this._modalEscHandler = (e) => {
        if (e.key === 'Escape') this.closeDeviceModal();
      };
      document.addEventListener('keydown', this._modalEscHandler);
    }
  };
  StandaloneBncTwaverTopo.prototype.closeDeviceModal = function () {
    if (this.$refs.deviceModalHost) this.$refs.deviceModalHost.innerHTML = '';
    if (this._modalEscHandler) {
      document.removeEventListener('keydown', this._modalEscHandler);
      this._modalEscHandler = null;
    }
  };

  StandaloneBncTwaverTopo.prototype.openDeviceDetail = function (point) {
    if (!point) return;
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const rg = point.routeguard || {};
      const kindName = rg.objectKindName || ({ process: 'IGP进程', interface: '接口对象', policy: '路由策略', prefix: '地址前缀' })[point.objectKind] || '拓扑对象';
      const auditHtml = this.getRouteGuardPointAudits(point.pointId, 12) || '<div class="bnc-tech-kv"><span>稽核问题</span><strong>当前对象暂无问题</strong></div>';
      const sectionA = '<div class="bnc-tech-modal-section">' +
        '<div class="bnc-tech-modal-section-title">对象信息</div>' +
        '<div class="bnc-tech-modal-grid">' +
          this._techKv('对象类型', kindName) +
          this._techKv('对象名称', point.pointName || point.pointId) +
          this._techKv('所属设备', rg.deviceName || '-') +
          this._techKv('地市', point.city || '-') +
          this._techKv('协议', rg.processKind ? String(rg.processKind).toUpperCase() : '-') +
          this._techKv('进程号', rg.processId || '-') +
        '</div>' +
        '</div>';
      const sectionB = '<div class="bnc-tech-modal-section">' +
        '<div class="bnc-tech-modal-section-title">配置语义</div>' +
        '<div class="bnc-tech-modal-grid">' +
          this._techKv('接口', rg.interfaceName || '-') +
          this._techKv('IP地址', rg.ipAddress || '-') +
          this._techKv('route-policy', rg.policyName || '-') +
          this._techKv('prefix-list', rg.prefixName || '-') +
          this._techKv('来源策略', rg.policyName || '-') +
          this._techKv('对象ID', point.pointId) +
        '</div>' +
        '</div>';
      const sectionC = '<div class="bnc-tech-modal-section">' +
        '<div class="bnc-tech-modal-section-title">稽核问题</div>' +
        '<div class="bnc-tech-modal-list">' + auditHtml + '</div>' +
        '</div>';
      const titleHtml = '<span class="bnc-tech-modal-title-tag">' + escapeHtml(String(point.objectKind || 'OBJ').toUpperCase()) + '</span><span class="bnc-tech-modal-title-name">' + escapeHtml(point.pointName || point.pointId) + '</span>';
      this._renderModal(titleHtml, sectionA + sectionB + sectionC, { wide: true });
      return;
    }
    const dev = point.device || {};
    const ip = point.ip || dev.ip || dev.loopbackIp || dev.manageIp || dev.mgmtIp || '-';
    const sectionA = '<div class="bnc-tech-modal-section">' +
      '<div class="bnc-tech-modal-section-title">基础信息</div>' +
      '<div class="bnc-tech-modal-grid">' +
        this._techKv('设备名称', point.pointName || point.pointId) +
        this._techKv('设备 ID', dev.devId || point.pointId) +
        this._techKv('厂商', dev.vendorName || dev.vendor || '-') +
        this._techKv('型号', dev.devModel || '-') +
        this._techKv('设备属性', dev.devProp || point.devProp || '-') +
        this._techKv('管理 IP', ip) +
        this._techKv('OS 版本', dev.osVersion || '-') +
        this._techKv('SN', dev.devSn || '-') +
        this._techKv('硬件状态', dev.hwStatus || '-') +
        this._techKv('机房', dev.dcLocationName || '-') +
        this._techKv('地市', dev.city || point.city || '-') +
        this._techKv('节点', dev.nodeId || '-') +
      '</div>' +
      '</div>';
    const perf = (this._tooltipCache && this._tooltipCache.devPerf && this._tooltipCache.devPerf.get(point.pointId)) || {};
    const sectionB = '<div class="bnc-tech-modal-section">' +
      '<div class="bnc-tech-modal-section-title">运行快照</div>' +
      '<div class="bnc-tech-modal-grid">' +
        this._techKv('CPU', perf.cpuRatio !== undefined ? perf.cpuRatio + '%' : '-') +
        this._techKv('内存', perf.memRatio !== undefined ? perf.memRatio + '%' : '-') +
        this._techKv('端口利用', perf.portRatio !== undefined ? perf.portRatio + '%' : '-') +
        this._techKv('采集时间', perf.cTime || '-') +
      '</div>' +
      '</div>';
    const titleHtml = '<span class="bnc-tech-modal-title-tag">DEVICE</span><span class="bnc-tech-modal-title-name">' + escapeHtml(point.pointName || point.pointId) + '</span>';
    this._renderModal(titleHtml, sectionA + sectionB, { wide: true });
  };

  StandaloneBncTwaverTopo.prototype.openLinkDetail = function (linkData) {
    if (!linkData) return;
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const c = linkData.circuit || {};
      const source = linkData.routeguard && linkData.routeguard.source || {};
      const linkId = linkData.linkId || c.circuitId || '-';
      const sectionA = '<div class="bnc-tech-modal-section">' +
        '<div class="bnc-tech-modal-section-title">关系信息</div>' +
        '<div class="bnc-tech-modal-grid">' +
          this._techKv('关系类型', linkData.linkType || linkData.nodeServType || '-') +
          this._techKv('关系名称', linkData.linkName || linkData.pointName || '-') +
          this._techKv('关系ID', linkId) +
          this._techKv('风险等级', linkData.alarmlevel ? alarmLevelName(linkData.alarmlevel) : '正常') +
        '</div>' +
        '</div>';
      const sectionB = '<div class="bnc-tech-modal-section">' +
        '<div class="bnc-tech-modal-section-title">端点与配置</div>' +
        '<div class="bnc-tech-modal-grid">' +
          this._techKv('A端设备', source.a_device || c.aDevName || '-') +
          this._techKv('A端接口', source.a_port || c.aIntfDescr || '-') +
          this._techKv('A端进程', source.a_kind ? String(source.a_kind).toUpperCase() + ' ' + (source.a_process_id || '') : '-') +
          this._techKv('A端地址', source.a_address || c.aIntfIp || '-') +
          this._techKv('Z端设备', source.z_device || c.bDevName || '-') +
          this._techKv('Z端接口', source.z_port || c.bIntfDescr || '-') +
          this._techKv('Z端进程', source.z_kind ? String(source.z_kind).toUpperCase() + ' ' + (source.z_process_id || '') : '-') +
          this._techKv('Z端地址', source.z_address || c.bIntfIp || '-') +
          this._techKv('配置证据', source.text || '-') +
          this._techKv('引用策略', source.policy || '-') +
        '</div>' +
        '</div>';
      const reasons = Array.isArray(source.risk_reasons) && source.risk_reasons.length
        ? source.risk_reasons.map(function (r) { return '<div class="bnc-tech-kv"><span>问题</span><strong>' + escapeHtml(r) + '</strong></div>'; }).join('')
        : '<div class="bnc-tech-kv"><span>链路稽核</span><strong>当前关系暂无链路侧差异</strong></div>';
      const sectionC = '<div class="bnc-tech-modal-section">' +
        '<div class="bnc-tech-modal-section-title">稽核问题</div>' +
        '<div class="bnc-tech-modal-grid">' + reasons + '</div>' +
        '</div>';
      const titleHtml = '<span class="bnc-tech-modal-title-tag">REL</span><span class="bnc-tech-modal-title-name">' + escapeHtml(linkData.linkName || linkData.pointName || linkId) + '</span>';
      this._renderModal(titleHtml, sectionA + sectionB + sectionC, { wide: true });
      return;
    }
    const c = linkData.circuit || {};
    const perf = linkData.performance || {};
    const linkId = linkData.linkId || c.circuitId || '-';
    const sectionA = '<div class="bnc-tech-modal-section">' +
      '<div class="bnc-tech-modal-section-title">链路信息</div>' +
      '<div class="bnc-tech-modal-grid">' +
        this._techKv('链路名称', linkData.linkName || c.circuitName || '-') +
        this._techKv('链路 ID', linkId) +
        this._techKv('A 端', c.aDevName || '-') +
        this._techKv('Z 端', c.bDevName || '-') +
        this._techKv('A 端口', c.aIntfDescr || '-') +
        this._techKv('Z 端口', c.bIntfDescr || '-') +
        this._techKv('带宽', c.bandwidth || perf.bandwidth || '-') +
        this._techKv('链路类型', linkData.linkType || '-') +
      '</div>' +
      '</div>';
    const sectionB = '<div class="bnc-tech-modal-section">' +
      '<div class="bnc-tech-modal-section-title">运行指标</div>' +
      '<div class="bnc-tech-modal-grid">' +
        this._techKv('利用率', perf.utilization !== undefined ? perf.utilization + '%' : '-') +
        this._techKv('入向利用', perf.inUtilization !== undefined ? perf.inUtilization + '%' : '-') +
        this._techKv('出向利用', perf.outUtilization !== undefined ? perf.outUtilization + '%' : '-') +
        this._techKv('时延', perf.latency !== undefined ? perf.latency + ' ms' : '-') +
        this._techKv('丢包', perf.loss !== undefined ? perf.loss + '%' : '-') +
        this._techKv('告警', alarmLevelName(linkData.alarmlevel || 0)) +
      '</div>' +
      '</div>';
    const titleHtml = '<span class="bnc-tech-modal-title-tag">LINK</span><span class="bnc-tech-modal-title-name">' + escapeHtml(linkData.linkName || c.circuitName || linkId) + '</span>';
    this._renderModal(titleHtml, sectionA + sectionB, { wide: true });
  };

  /**
   * 设备面板 modal —— 仿真机箱（v2）
   * - 顶部：机型/槽位数/总端口数/状态聚合
   * - 主体：金属灰机架，14 个插槽（前 11 RJ45 业务卡 + 2 SFP 光卡 + 1 控制卡）
   *   每个插槽可点击高亮；空插槽用封板样式
   * - 中段：风扇散热孔栅
   * - 底部：电源插座 + 散热孔 + 状态 LED + 电源开关
   * - 真实接入：替换 buildSlotsMock 为后端拉取的卡架数据即可
   */
  StandaloneBncTwaverTopo.prototype.openDevicePanel = function (point) {
    if (!point) return;
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      this.openDeviceDetail(point);
      return;
    }
    const seed = stringHash(point.pointId);
    const SLOT_COUNT = 14;
    const slots = [];
    // 端口状态简化为 3 档：UP（在用） / DOWN（故障停用） / 空闲（admin down）
    let totalPorts = 0, upCnt = 0, downCnt = 0, adminCnt = 0;
    const devModel = (point.device && point.device.devModel) ||
                     (point.device && point.device.osVersion ? point.device.osVersion.split(' ')[0] : 'Generic');
    const devName = point.pointName || point.pointId;
    const hexSeed = (seed >>> 0).toString(16).padStart(8, '0').toUpperCase();
    for (let i = 0; i < SLOT_COUNT; i++) {
      const r = (seed + i * 31) % 100;
      let type;
      if (i === SLOT_COUNT - 1) type = 'sfp';
      else if (i === SLOT_COUNT - 2) type = 'sfp';
      else if (i === SLOT_COUNT - 3) type = 'control';
      else if (r < 18) type = 'empty';
      else if (r < 80) type = 'rj45';
      else type = 'sfp';

      if (type === 'empty') {
        slots.push({ slot: i + 1, type: 'empty', label: 'Slot ' + (i + 1), ports: [] });
        continue;
      }
      if (type === 'control') {
        slots.push({ slot: i + 1, type: 'control', label: 'MPU', ports: [] });
        continue;
      }
      const portCount = type === 'sfp' ? 4 + ((seed + i) % 5) : 8;
      const ports = [];
      for (let pi = 0; pi < portCount; pi++) {
        const pr = ((seed + i * 13 + pi * 17) % 100);
        // 60% up / 10% down(故障) / 30% 空闲（admin down）
        let state;
        if (pr < 60) state = 'up';
        else if (pr < 70) state = 'down';
        else state = 'admindown';
        ports.push({ idx: pi + 1, state: state });
        totalPorts++;
        if (state === 'up') upCnt++;
        else if (state === 'down') downCnt++;
        else adminCnt++;
      }
      slots.push({ slot: i + 1, type: type, label: type === 'sfp' ? '10G' : 'GE', ports: ports });
    }

    // ── 端口/板卡/电源/风扇 hover 详情 mock ──
    // attrCtx: 把 hover 上下文以 URI-encoded JSON 形式写到 data-hwctx，
    // 由 _attachModalHoverDelegation 在 mouseover 时解码 → showHoverCard
    const attrCtx = (obj) => 'data-hwctx="' + encodeURIComponent(JSON.stringify(obj)) + '"';
    const portName = (slotNum, idx, isSfp) => (isSfp ? '10GE ' : 'GE ') + slotNum + '/0/' + idx;
    const buildPortCtx = (s, p) => {
      const isSfp = s.type === 'sfp';
      const speed = isSfp ? '10 Gbps' : '1 Gbps';
      const bw = isSfp ? 10000 : 1000;
      // 利用率 / 收发速率：mock 出 in/out
      const utilRx = p.state === 'up' ? (((seed + s.slot * 7 + p.idx * 3) % 80) + 5) : 0;
      const utilTx = p.state === 'up' ? (((seed + s.slot * 11 + p.idx * 5) % 70) + 3) : 0;
      const rxMbps = (bw * utilRx / 100).toFixed(0);
      const txMbps = (bw * utilTx / 100).toFixed(0);
      // 近 24 小时趋势：24 点，按 sin 波 + 噪声、围绕当前实时值波动；DOWN/空闲口为全 0
      const trend24 = (baseMbps, salt) => {
        const out = [];
        for (let h = 0; h < 24; h++) {
          if (p.state !== 'up') { out.push(0); continue; }
          const wave = Math.sin((h + (seed + salt) * 0.13) * 0.27) * 0.25;
          const jit  = (((seed + s.slot * 5 + p.idx * 3 + h * 7 + salt) % 17) - 8) / 100;
          const factor = 1 + wave + jit;
          out.push(Math.max(0, Math.round(baseMbps * factor)));
        }
        // 最后一点对齐到当前实时值
        out[23] = Number(baseMbps) || 0;
        return out;
      };
      const rxTrend = trend24(Number(rxMbps), 1);
      const txTrend = trend24(Number(txMbps), 2);
      // 光功率（仅 SFP）
      const opt = isSfp && p.state === 'up' ? ((-((seed + p.idx) % 15) * 0.1 - 1.0).toFixed(2) + ' dBm') : '-';
      // 邻居（仅 up 时）
      const peerSeed = (seed + s.slot * 41 + p.idx * 17) & 0xffff;
      const peerMac = ['00:1B', '94:5C', '70:E2', 'B4:0E', '00:25'][peerSeed % 5] + ':' +
                      (peerSeed.toString(16).padStart(4, '0').slice(0,2).toUpperCase()) + ':' +
                      ((peerSeed * 7).toString(16).padStart(4, '0').slice(-2).toUpperCase()) + ':' +
                      (((peerSeed * 31) & 0xff).toString(16).padStart(2,'0').toUpperCase()) + ':' +
                      (((peerSeed * 13) & 0xff).toString(16).padStart(2,'0').toUpperCase());
      // 状态文案 + 调度
      let stateLabel, tone, statusText, adminBy = '', shutdownAt = '';
      if (p.state === 'up') { stateLabel = 'UP（在用）';   tone = 'success';   statusText = 'UP';   }
      else if (p.state === 'down') { stateLabel = 'DOWN（链路故障）'; tone = 'critical'; statusText = 'DOWN'; }
      else { stateLabel = '空闲（admin down）'; tone = 'neutral'; statusText = '空闲'; adminBy = 'netops@bnc';
             const days = ((seed + s.slot * 3 + p.idx) % 90) + 2;
             shutdownAt = '约 ' + days + ' 天前'; }
      return {
        kind: 'port',
        name: portName(s.slot, p.idx, isSfp),
        slot: s.slot, idx: p.idx, type: isSfp ? 'SFP' : 'RJ45',
        speed: speed,
        state: p.state, stateLabel: stateLabel, tone: tone, statusText: statusText,
        rx: p.state === 'up' ? (rxMbps + ' Mbps · ' + utilRx + '%') : '-',
        tx: p.state === 'up' ? (txMbps + ' Mbps · ' + utilTx + '%') : '-',
        rxMbps: Number(rxMbps), txMbps: Number(txMbps),
        rxUtil: utilRx, txUtil: utilTx,
        rxTrend: rxTrend, txTrend: txTrend,
        bwMbps: bw,
        opt: opt,
        peerMac: p.state === 'up' ? peerMac : '-',
        descr: p.state === 'up' ? '上联 / 业务承载' : (p.state === 'down' ? '链路 DOWN，待运维' : '保留口 / 未启用'),
        adminBy: adminBy, shutdownAt: shutdownAt,
        bw: speed
      };
    };
    const buildBoardCtx = (s, portsArr) => {
      const isSfp = s.type === 'sfp', isControl = s.type === 'control';
      const m = isControl ? 'MPU-EX-A' : isSfp ? 'LPU-X12-10G' : 'LPU-X8-GE';
      const temp = 38 + ((seed + s.slot * 19) % 22);
      const upN = portsArr.filter(function (p) { return p.state === 'up'; }).length;
      return {
        kind: 'board',
        slot: s.slot,
        type: isControl ? '主控板' : isSfp ? 'SFP/SFP+ 光口业务卡' : 'GE 电口业务卡',
        model: m,
        hwVersion: 'V2.' + (seed % 5),
        swVersion: '8.220.' + ((seed >> 5) % 64),
        serial: 'SN-' + hexSeed.slice(0, 6) + '-' + s.slot,
        temperature: temp + ' ℃',
        portCount: portsArr.length || (isControl ? 3 : 0),
        portUp: isControl ? 2 : upN,
        status: '在线',
        inService: ((seed + s.slot * 23) % 900 + 30) + ' 天'
      };
    };
    const buildPsuCtx = (idx) => {
      const watt = 380 + ((seed + idx * 53) % 200);
      const ampInput = ((watt / 220) + 0.05).toFixed(2);
      return {
        kind: 'psu',
        idx: idx,
        model: 'PWR-650W-AC',
        status: '在线',
        statusText: '在线',
        tone: 'success',
        inputV: '220 V / 50Hz',
        inputI: ampInput + ' A',
        outputV: '12.0 V',
        outputI: ((watt / 12).toFixed(1)) + ' A',
        power: watt + ' W',
        runtimeDays: 200 + ((seed + idx) % 400),
        redundancy: '1+1 主备'
      };
    };
    const buildFanCtx = () => {
      const intakeT = 28 + (seed % 10);
      return {
        kind: 'fan',
        layout: '前 → 后',
        fanCount: 4,
        rpm: (5400 + (seed % 800)) + ' RPM',
        rated: '8000 RPM (max)',
        status: '正常',
        statusText: '正常',
        tone: 'success',
        intakeT: intakeT + ' ℃',
        exhaustT: (intakeT + 12) + ' ℃',
        speedMode: '智能调速'
      };
    };

    // 头部摘要：UP / DOWN / 空闲（admin down）
    const headerHtml = '<div class="bnc-chassis-header">' +
      '<div class="bnc-chassis-info">' +
        '<span>机型: <b>' + escapeHtml(devModel) + '</b></span>' +
        '<span>槽位: <b>' + SLOT_COUNT + '</b></span>' +
        '<span>端口: <b>' + totalPorts + '</b></span>' +
      '</div>' +
      '<div>' +
        '<span class="bnc-chassis-stat-tag up">UP ' + upCnt + '</span> ' +
        '<span class="bnc-chassis-stat-tag down">DOWN ' + downCnt + '</span> ' +
        '<span class="bnc-chassis-stat-tag admindown">空闲 ' + adminCnt + '</span>' +
      '</div>' +
      '</div>';

    // 主插槽行
    const slotsHtml = slots.map(function (s) {
      if (s.type === 'empty') {
        return '<div class="bnc-chassis-slot is-empty"><span class="bnc-chassis-slot-label">EMPTY</span></div>';
      }
      if (s.type === 'control') {
        const ctx = buildBoardCtx(s, [{state:'up'},{state:'admindown'},{state:'up'}]);
        const mpuPorts = [
          { state: 'up', name: 'MGMT', kind: 'port-min', descr: '管理端口' },
          { state: 'admindown', name: 'CONSOLE', kind: 'port-min', descr: '控制台' },
          { state: 'up', name: 'OOB-SFP', kind: 'port-min', descr: '带外管理' }
        ];
        const ctrlPortsHtml = mpuPorts.map(function (mp, idx) {
          const cls = idx === 2 ? 'bnc-port-sfp' : 'bnc-port-rj45';
          const portC = { kind: 'port', name: mp.name, slot: s.slot, idx: idx + 1, type: idx === 2 ? 'SFP' : 'RJ45',
            speed: idx === 2 ? '1 Gbps' : '管理面', state: mp.state,
            stateLabel: mp.state === 'up' ? 'UP（在用）' : '空闲（admin down）',
            tone: mp.state === 'up' ? 'success' : 'neutral',
            statusText: mp.state === 'up' ? 'UP' : '空闲',
            descr: mp.descr, rx: '-', tx: '-', opt: '-', peerMac: '-', bw: idx === 2 ? '1 Gbps' : '-' };
          return '<div class="' + cls + ' ' + mp.state + '" ' + attrCtx(portC) + '></div>';
        }).join('');
        return '<div class="bnc-chassis-slot" ' + attrCtx(ctx) + '>' +
          '<div class="bnc-chassis-slot-content">' + ctrlPortsHtml + '</div>' +
          '<span class="bnc-chassis-slot-label">MPU</span>' +
        '</div>';
      }
      const boardCtx = buildBoardCtx(s, s.ports);
      const portsHtml = s.type === 'rj45'
        ? '<div class="bnc-chassis-slot-ports-rj45">' + s.ports.map(function (p) {
            return '<div class="bnc-port-rj45 ' + p.state + '" ' + attrCtx(buildPortCtx(s, p)) + '></div>';
          }).join('') + '</div>'
        : '<div class="bnc-chassis-slot-ports-sfp">' + s.ports.map(function (p) {
            return '<div class="bnc-port-sfp ' + p.state + '" ' + attrCtx(buildPortCtx(s, p)) + '></div>';
          }).join('') + '</div>';
      return '<div class="bnc-chassis-slot" ' + attrCtx(boardCtx) + '>' +
        '<div class="bnc-chassis-slot-content">' + portsHtml + '</div>' +
        '<span class="bnc-chassis-slot-label">' + escapeHtml(s.label) + '</span>' +
      '</div>';
    }).join('');

    // 底部电源行（电源 LED / 插座可 hover）
    const psu1 = buildPsuCtx(1), psu2 = buildPsuCtx(2);
    const fanCtx = buildFanCtx();
    const powerHtml = '<div class="bnc-chassis-power-row">' +
      '<div class="bnc-chassis-power-grille"></div>' +
      '<div class="bnc-chassis-power-block">' +
        '<span class="bnc-chassis-power-led on" ' + attrCtx(psu1) + '></span>' +
        '<span class="bnc-chassis-power-led on" ' + attrCtx(psu2) + '></span>' +
        '<span class="bnc-chassis-power-led"></span>' +
      '</div>' +
      '<div class="bnc-chassis-power-block">' +
        '<div class="bnc-chassis-power-socket" ' + attrCtx(Object.assign({}, psu1, { kind: 'psu-socket' })) + '></div>' +
        '<div class="bnc-chassis-power-socket" ' + attrCtx(Object.assign({}, psu2, { kind: 'psu-socket' })) + '></div>' +
      '</div>' +
      '<div class="bnc-chassis-power-switch">' +
        '<div class="bnc-chassis-power-switch-btn"></div>' +
        '<span>PWR</span>' +
      '</div>' +
      '</div>';

    const frameHtml = '<div class="bnc-chassis-frame">' +
      '<i class="bnc-screw-tl"></i><i class="bnc-screw-tr"></i><i class="bnc-screw-bl"></i><i class="bnc-screw-br"></i>' +
      '<div class="bnc-chassis-slots">' + slotsHtml + '</div>' +
      '<div class="bnc-chassis-divider"></div>' +
      '<div class="bnc-chassis-vent" ' + attrCtx(fanCtx) + '></div>' +
      powerHtml +
    '</div>';

    const legendHtml = '<div class="bnc-chassis-legend">' +
      '<span class="bnc-chassis-legend-item"><i class="led-sample up"></i>UP</span>' +
      '<span class="bnc-chassis-legend-item"><i class="led-sample down"></i>DOWN</span>' +
      '<span class="bnc-chassis-legend-item"><i class="led-sample admindown"></i>空闲（admin down）</span>' +
      '<span class="bnc-chassis-legend-mock">⚙ 当前为 mock 卡架，对接 NMS/Netconf 后实时呈现</span>' +
      '</div>';

    const body = '<div class="bnc-chassis">' + headerHtml + frameHtml + legendHtml + '</div>';
    const titleHtml = '<span class="bnc-tech-modal-title-tag">PANEL</span><span class="bnc-tech-modal-title-name">' + escapeHtml(devName) + '</span>';
    this._renderModal(titleHtml, body, { wide: true });
    this._attachModalHoverDelegation();
  };

  // ── 设备面板内 板卡 / 端口 / 电源 / 风扇 hover 详情委托 ──
  // 在 deviceModalHost 上装一次性 mousemove/mouseleave，解析最近的 data-hwctx，
  // 复用 showHoverCard / hideHoverCard。
  StandaloneBncTwaverTopo.prototype._attachModalHoverDelegation = function () {
    if (this._modalHoverAttached || !this.$refs.deviceModalHost) return;
    this._modalHoverAttached = true;
    const host = this.$refs.deviceModalHost;
    let pendingTimer = null;
    let pendingKey = null;
    const cancelPending = () => {
      if (pendingTimer) { window.clearTimeout(pendingTimer); pendingTimer = null; }
      pendingKey = null;
    };
    const HOVER_DELAY = 280;
    const hostMouseMove = (event) => {
      if (this.hoverCard.pinned) return;
      const target = event.target && event.target.closest && event.target.closest('[data-hwctx]');
      if (!target) {
        cancelPending();
        this.hideHoverCard();
        return;
      }
      let ctx;
      try { ctx = JSON.parse(decodeURIComponent(target.getAttribute('data-hwctx'))); }
      catch (e) { return; }
      const key = ctx.kind + ':' + (ctx.slot || '') + '/' + (ctx.idx || '') + '/' + (ctx.name || '');
      const x = (event.clientX || 0) + 16;
      const y = (event.clientY || 0) + 16;
      const builder = () => this._buildHardwareHoverCard(ctx);
      if (this.hoverCard.visible && this.hoverCard.targetId === key) {
        cancelPending();
        this.showHoverCard(builder(), { x: x, y: y });
        return;
      }
      if (pendingKey === key && pendingTimer) return;
      cancelPending();
      pendingKey = key;
      pendingTimer = window.setTimeout(() => {
        pendingTimer = null;
        pendingKey = null;
        const card = builder();
        card.targetId = key;
        this.showHoverCard(card, { x: x, y: y });
      }, HOVER_DELAY);
    };
    const hostMouseLeave = () => {
      cancelPending();
      this.hideHoverCard();
    };
    host.addEventListener('mousemove', hostMouseMove);
    host.addEventListener('mouseleave', hostMouseLeave);
  };

  // ctx → hover card payload（{ type/title/subtitle/tone/statusText/bodyHtml/targetId }）
  StandaloneBncTwaverTopo.prototype._buildHardwareHoverCard = function (ctx) {
    const row = this.buildHoverCardRow.bind(this);
    const section = this.buildHoverCardSection.bind(this);
    if (ctx.kind === 'port') {
      const base =
        row('端口名称', ctx.name) +
        row('所在槽位', 'Slot ' + ctx.slot + ' · Port ' + ctx.idx) +
        row('端口类型', ctx.type + ' / ' + ctx.speed) +
        row('管理状态', ctx.stateLabel) +
        row('端口描述', ctx.descr);
      const sideInfo =
        row('光功率',   ctx.opt) +
        row('对端 MAC', ctx.peerMac);
      // 近 24 小时 RX/TX 趋势 + 实时值（沿用网元/链路的 sparkline 风格）
      const bw = ctx.bwMbps || (ctx.speed && ctx.speed.indexOf('10') === 0 ? 10000 : 1000);
      const warnAt = bw * 0.7;     // 70% 利用率 → warn
      const criticalAt = bw * 0.9; // 90% 利用率 → critical
      const rxTrend = (ctx.rxTrend && ctx.rxTrend.length) ? ctx.rxTrend : null;
      const txTrend = (ctx.txTrend && ctx.txTrend.length) ? ctx.txTrend : null;
      const rxM = this.buildHoverCardMetric('近 24h · 入向 RX',
        ctx.state === 'up' ? ctx.rxMbps : null, ' Mbps', rxTrend, { warnAt: warnAt, criticalAt: criticalAt, color: '#10b981' });
      const txM = this.buildHoverCardMetric('近 24h · 出向 TX',
        ctx.state === 'up' ? ctx.txMbps : null, ' Mbps', txTrend, { warnAt: warnAt, criticalAt: criticalAt, color: '#3b82f6' });
      const utilHtml =
        row('入向利用率', ctx.state === 'up' ? (ctx.rxUtil + '%') : '-') +
        row('出向利用率', ctx.state === 'up' ? (ctx.txUtil + '%') : '-') +
        row('端口带宽', ctx.speed);
      const adminBlock = ctx.state === 'admindown'
        ? section('管理操作', row('Shutdown By', ctx.adminBy) + row('停用时间', ctx.shutdownAt), '2col')
        : '';
      return {
        type: '端口',
        title: ctx.name,
        subtitle: ctx.type + ' / ' + ctx.speed,
        tone: ctx.tone,
        statusText: ctx.statusText,
        bodyHtml:
          section('基本信息', base, '2col') +
          section('运行指标', rxM.html + txM.html) +
          section('实时利用率', utilHtml + sideInfo, '2col') +
          adminBlock
      };
    }
    if (ctx.kind === 'board') {
      return {
        type: '板卡',
        title: 'Slot ' + ctx.slot,
        subtitle: ctx.type,
        tone: 'success',
        statusText: ctx.status,
        bodyHtml:
          section('基本信息',
            row('设备型号', ctx.model) +
            row('硬件版本', ctx.hwVersion) +
            row('软件版本', ctx.swVersion) +
            row('序列号',  ctx.serial), '2col') +
          section('运行状态',
            row('在线时长', ctx.inService) +
            row('板卡温度', ctx.temperature) +
            row('端口总数', String(ctx.portCount)) +
            row('UP 端口', String(ctx.portUp)), '2col')
      };
    }
    if (ctx.kind === 'psu' || ctx.kind === 'psu-socket') {
      return {
        type: '电源',
        title: 'PSU ' + ctx.idx,
        subtitle: ctx.model,
        tone: ctx.tone,
        statusText: ctx.statusText,
        bodyHtml:
          section('基本信息',
            row('设备型号', ctx.model) +
            row('冗余配置', ctx.redundancy) +
            row('在线时长', ctx.runtimeDays + ' 天'), '2col') +
          section('电气参数',
            row('输入电压', ctx.inputV) +
            row('输入电流', ctx.inputI) +
            row('输出电压', ctx.outputV) +
            row('输出电流', ctx.outputI) +
            row('实时功率', ctx.power), '2col')
      };
    }
    if (ctx.kind === 'fan') {
      return {
        type: '风扇',
        title: '风扇模组',
        subtitle: ctx.layout + ' · ' + ctx.fanCount + ' 风扇',
        tone: ctx.tone,
        statusText: ctx.statusText,
        bodyHtml:
          section('转速 · 温度',
            row('当前转速', ctx.rpm) +
            row('额定转速', ctx.rated) +
            row('调速模式', ctx.speedMode) +
            row('进风温度', ctx.intakeT) +
            row('排风温度', ctx.exhaustT), '2col')
      };
    }
    return { type: '硬件', title: '-', tone: 'neutral', bodyHtml: '' };
  };

  StandaloneBncTwaverTopo.prototype._techKv = function (k, v) {
    return '<div class="bnc-tech-modal-kv"><span class="k">' + escapeHtml(k) + '</span><span class="v">' + escapeHtml(v == null || v === '' ? '-' : String(v)) + '</span></div>';
  };

  /**
   * 上传后原地重渲 popover 内部的图标列表 + 上传区，保留 popover 位置与外部点击监听
   * 避免依赖已可能失效的 anchor 元素
   */
  StandaloneBncTwaverTopo.prototype.refreshIconPickerContents = function (host, targetAction, targetValue) {
    if (!host) return;
    const all = listAllIcons();
    const groups = {};
    all.forEach(function (it) {
      const g = it.group || '其他';
      if (!groups[g]) groups[g] = [];
      groups[g].push(it);
    });
    // 新增"组合图标"分组（美工新版多状态图标）放在前列，让运维优先看到
    const groupOrder = ['组合图标', '通用', '路由器', '交换', '接入', '安全', 'MAR', 'UP', 'CP', '服务器', '城市', '分组', '自定义', '其他'];
    const sortedGroups = Object.keys(groups).sort(function (a, b) {
      const ai = groupOrder.indexOf(a); const bi = groupOrder.indexOf(b);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });
    let bodyHtml = '';
    sortedGroups.forEach(function (gName) {
      bodyHtml += '<div class="bnc-icon-picker-group">' +
        '<div class="bnc-icon-picker-group-title">' + escapeHtml(gName) + '</div>' +
        '<div class="bnc-icon-picker-grid">' +
        groups[gName].map(function (it) {
          return '<button class="bnc-icon-picker-cell" data-action="' + targetAction + '" data-value="' + escapeHtml(targetValue) + '" data-icon-key="' + escapeHtml(it.key) + '" type="button" title="' + escapeHtml(it.label) + '">' +
            '<img src="' + escapeHtml(it.url) + '" alt="" />' +
            '<span>' + escapeHtml(it.label) + '</span>' +
            '</button>';
        }).join('') +
        '</div>' +
        '</div>';
    });
    bodyHtml += '<div class="bnc-icon-picker-upload">' +
      '<label class="bnc-icon-picker-upload-label">' +
        '<span>📤 上传自定义图标（PNG/SVG，&lt;200KB）</span>' +
        '<input type="file" accept="image/svg+xml,image/png" id="bnc-icon-upload-input" />' +
      '</label>' +
      '</div>';
    const bodyEl = host.querySelector('.bnc-icon-picker-pop-body');
    if (bodyEl) bodyEl.innerHTML = bodyHtml;
    // 重新绑文件上传 listener
    const fileInput = host.querySelector('#bnc-icon-upload-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 200 * 1024) { this.$message.error('图标文件过大（>200KB）'); return; }
        const reader = new FileReader();
        reader.onload = (ev) => {
          const list = loadCustomIcons();
          list.push({ key: 'custom-' + Date.now(), label: file.name.replace(/\.[^.]+$/, ''), url: ev.target.result });
          saveCustomIcons(list);
          // 同步注册到 Twaver，让画布也能用 setImage 引用并参与 edgeDetect
          registerOneImage(ev.target.result).then(() => {
            this.$message.success('图标已添加');
            this.refreshIconPickerContents(host, targetAction, targetValue);
          });
        };
        reader.readAsDataURL(file);
      });
    }
  };

  StandaloneBncTwaverTopo.prototype.renderGroupRuleMatch = function (rule, cardPath, configPath, ruleIndex) {
    const typeOptions = [
      { value: 'equals', label: '等于' },
      { value: 'contains', label: '包含' },
      { value: 'regex', label: '正则' }
    ];
    return '' +
      '<div class="group-rule-match" data-card-path="' + escapeHtml(cardPath) + '" data-rule-index="' + ruleIndex + '">' +
      '<label>字段' + this.renderGroupRuleSelect(configPath + '.matchRules.' + ruleIndex + '.field', rule.field, this.getGroupRuleFieldOptions()) + '</label>' +
      '<label>方式' + this.renderGroupRuleSelect(configPath + '.matchRules.' + ruleIndex + '.type', rule.type || 'equals', typeOptions) + '</label>' +
      '<label>匹配值<input class="group-rule-input" data-path="' + configPath + '.matchRules.' + ruleIndex + '.value" value="' + escapeHtml(rule.value || '') + '" /></label>' +
      '<button class="danger" data-action="group-rule-remove-match">删除</button>' +
      '</div>';
  };

  StandaloneBncTwaverTopo.prototype.onSearchInput = function (keyword) {
    if (this.$refs.searchClear) {
      this.$refs.searchClear.style.display = keyword ? 'flex' : 'none';
    }
    if (!keyword || !keyword.trim()) {
      this._searchMatches = [];
      this._searchMatchIndex = -1;
      this.clearSearchResults();
      this.clearSearchHighlight();
      this.updateSearchNavUI();
      return;
    }
    const kw = keyword.trim().toLowerCase();
    const matches = [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const pointMap = new Map(points.map(function (p) { return [p.pointId, p]; }));
    const groups = (this.topoData && this.topoData.nodes) || [];

    // ── 网元：按设备名称 / 管理地址（含 loopback / 管理 IP）匹配 ──
    points.forEach(function (p) {
      const dev = p.device || {};
      const name = String(p.pointName || dev.devName || p.pointId || '').toLowerCase();
      const mgmtIp = String(dev.mgmtIp || dev.loopbackIp || dev.manageIp || dev.ip || '').toLowerCase();
      if (name.indexOf(kw) >= 0 || mgmtIp.indexOf(kw) >= 0) {
        // 归属地市 / 资源池
        const city = dev.city || p.city || '';
        const pool = dev.ipPoolGroup || p.ipPoolGroup || dev.ippoolinfo || '';
        matches.push({
          type: 'node',
          id: p.pointId,
          name: p.pointName || dev.devName || p.pointId,
          mgmtIp: dev.mgmtIp || dev.loopbackIp || dev.manageIp || dev.ip || '',
          city: city,
          pool: pool
        });
      }
    });

    // ── 链路：按链路名 / A 端口 IP / Z 端口 IP 匹配 ──
    const links = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    links.forEach(function (l) {
      const c = l.circuit || {};
      const linkName = String(l.linkName || c.circuitName || '').toLowerCase();
      const aIp = String(c.aIfIp || c.aIp || '').toLowerCase();
      const bIp = String(c.bIfIp || c.bIp || '').toLowerCase();
      if (linkName.indexOf(kw) >= 0 || aIp.indexOf(kw) >= 0 || bIp.indexOf(kw) >= 0) {
        const aPoint = pointMap.get(l.fId);
        const bPoint = pointMap.get(l.tId);
        const aDev = (aPoint && aPoint.device) || {};
        const bDev = (bPoint && bPoint.device) || {};
        matches.push({
          type: 'link',
          id: l.linkId || (c.circuitId) || (l.fId + '|' + l.tId),
          name: l.linkName || c.circuitName || ((c.aDevName || aDev.devName || l.fId) + ' ↔ ' + (c.bDevName || bDev.devName || l.tId)),
          aDevName: c.aDevName || aDev.devName || (aPoint && aPoint.pointName) || l.fId,
          aPort: c.aIntfDescr || c.aPortName || '-',
          aIp: c.aIfIp || c.aIp || '-',
          bDevName: c.bDevName || bDev.devName || (bPoint && bPoint.pointName) || l.tId,
          bPort: c.bIntfDescr || c.bPortName || '-',
          bIp: c.bIfIp || c.bIp || '-'
        });
      }
    });

    // ── 分组：按分组名称匹配 ──
    const pointChildrenByParent = new Map();
    points.forEach(function (p) {
      if (!pointChildrenByParent.has(p.pPointId)) pointChildrenByParent.set(p.pPointId, []);
      pointChildrenByParent.get(p.pPointId).push(p);
    });
    const groupChildrenByParent = new Map();
    groups.forEach(function (g) {
      if (!groupChildrenByParent.has(g.pPointId)) groupChildrenByParent.set(g.pPointId, []);
      groupChildrenByParent.get(g.pPointId).push(g);
    });
    const countGroupDevices = function (gid) {
      const groupIds = new Set();
      const collect = function (id) {
        groupIds.add(id);
        (groupChildrenByParent.get(id) || []).forEach(function (c) { collect(c.pointId); });
      };
      collect(gid);
      let n = 0;
      groupIds.forEach(function (id) { n += (pointChildrenByParent.get(id) || []).length; });
      return n;
    };
    groups.forEach(function (g) {
      const displayName = getGroupShortName(g.pointName || g.pointId || '');
      const fullName = (g.pointName || g.pointId || '').toLowerCase();
      const shortName = displayName.toLowerCase();
      if (fullName.indexOf(kw) >= 0 || shortName.indexOf(kw) >= 0) {
        matches.push({
          type: 'group',
          id: g.pointId,
          name: displayName,
          deviceCount: countGroupDevices(g.pointId),
          city: g.city || (g.device && g.device.city) || ''
        });
      }
    });

    // 排序：分组 > 网元 > 链路；同类按名称
    const typeOrder = { group: 0, node: 1, link: 2 };
    matches.sort(function (a, b) {
      if (a.type !== b.type) return typeOrder[a.type] - typeOrder[b.type];
      return String(a.name).localeCompare(String(b.name));
    });
    this._searchMatches = matches;
    this._searchMatchIndex = matches.length > 0 ? 0 : -1;
    this.renderSearchResults(matches);
    this.updateSearchNavUI();
    if (matches.length >= 1) this._jumpToSearchMatch(matches[0]);
  };

  StandaloneBncTwaverTopo.prototype._jumpToSearchMatch = function (m) {
    if (!m) return;
    if (m.type === 'link') this.locateLink(m.id);
    else this.searchAndCenterNode(null, m.id);
  };

  StandaloneBncTwaverTopo.prototype.cycleSearchMatch = function (dir) {
    const matches = this._searchMatches || [];
    if (!matches.length) return;
    this._searchMatchIndex = ((this._searchMatchIndex || 0) + dir + matches.length) % matches.length;
    this.updateSearchNavUI();
    this._jumpToSearchMatch(matches[this._searchMatchIndex]);
  };

  StandaloneBncTwaverTopo.prototype.updateSearchNavUI = function () {
    const matches = this._searchMatches || [];
    const idx = this._searchMatchIndex;
    const show = matches.length > 1;
    if (this.$refs.searchPrev) this.$refs.searchPrev.style.display = show ? 'flex' : 'none';
    if (this.$refs.searchNext) this.$refs.searchNext.style.display = show ? 'flex' : 'none';
    if (this.$refs.searchCount) {
      this.$refs.searchCount.style.display = matches.length > 0 ? 'flex' : 'none';
      this.$refs.searchCount.textContent = matches.length > 1 ? (idx + 1) + '/' + matches.length : matches.length + '个';
    }
  };

  StandaloneBncTwaverTopo.prototype.renderSearchResults = function (matches) {
    if (!this.$refs.searchResults) return;
    if (!matches || !matches.length) {
      this.$refs.searchResults.innerHTML = '';
      this.$refs.searchResults.style.display = 'none';
      return;
    }
    this.$refs.searchResults.style.display = 'block';
    const groupedNode  = matches.filter(function (m) { return m.type === 'node'; });
    const groupedLink  = matches.filter(function (m) { return m.type === 'link'; });
    const groupedGroup = matches.filter(function (m) { return m.type === 'group'; });
    const cell = function (label, value) {
      return '<span class="bnc-search-cell"><em>' + escapeHtml(label) + '</em>' + escapeHtml(value || '-') + '</span>';
    };
    // 网元：设备名称 / 管理地址 / 归属地市 / 资源池
    const renderNode = function (m) {
      return '<div class="bnc-search-result-item" data-action="search-result" data-value="' + escapeHtml(m.id) + '" data-type="node">' +
        '<div class="bnc-search-result-head">' +
          '<span class="bnc-search-result-tag node">网元</span>' +
          '<strong class="bnc-search-result-title">' + escapeHtml(m.name) + '</strong>' +
        '</div>' +
        '<div class="bnc-search-result-body">' +
          cell('管理地址', m.mgmtIp) +
          cell('归属地市', m.city) +
          (m.pool ? cell('资源池', m.pool) : '') +
        '</div>' +
      '</div>';
    };
    // 链路：链路名 / A 端 / Z 端
    const renderLink = function (m) {
      return '<div class="bnc-search-result-item" data-action="search-result" data-value="' + escapeHtml(m.id) + '" data-type="link">' +
        '<div class="bnc-search-result-head">' +
          '<span class="bnc-search-result-tag link">链路</span>' +
          '<strong class="bnc-search-result-title">' + escapeHtml(m.name) + '</strong>' +
        '</div>' +
        '<div class="bnc-search-result-body">' +
          cell('A 端设备', m.aDevName) +
          cell('A 端端口', m.aPort) +
          cell('A 端 IP', m.aIp) +
          cell('Z 端设备', m.bDevName) +
          cell('Z 端端口', m.bPort) +
          cell('Z 端 IP', m.bIp) +
        '</div>' +
      '</div>';
    };
    // 分组：名称 / 网元数 / 归属地市
    const renderGroup = function (m) {
      return '<div class="bnc-search-result-item" data-action="search-result" data-value="' + escapeHtml(m.id) + '" data-type="group">' +
        '<div class="bnc-search-result-head">' +
          '<span class="bnc-search-result-tag group">分组</span>' +
          '<strong class="bnc-search-result-title">' + escapeHtml(m.name) + '</strong>' +
        '</div>' +
        '<div class="bnc-search-result-body">' +
          cell('网元数', String(m.deviceCount || 0) + ' 个') +
          (m.city ? cell('归属地市', m.city) : '') +
        '</div>' +
      '</div>';
    };
    const section = function (title, count, html) {
      if (!html) return '';
      return '<div class="bnc-search-section">' +
        '<div class="bnc-search-section-head">' + escapeHtml(title) + '<em>' + count + '</em></div>' +
        html + '</div>';
    };
    const limit = 30; // 每类至多 30 条
    const headerHtml =
      '<div class="bnc-search-results-head">' +
        '<span>共 ' + matches.length + ' 个结果</span>' +
        '<button class="bnc-search-results-close" data-action="search-results-close" type="button" title="关闭">×</button>' +
      '</div>';
    this.$refs.searchResults.innerHTML =
      headerHtml +
      section('分组', groupedGroup.length, groupedGroup.slice(0, limit).map(renderGroup).join('')) +
      section('网元', groupedNode.length, groupedNode.slice(0, limit).map(renderNode).join('')) +
      section('链路', groupedLink.length, groupedLink.slice(0, limit).map(renderLink).join(''));
  };

  StandaloneBncTwaverTopo.prototype.clearSearchResults = function () {
    if (this.$refs.searchResults) {
      this.$refs.searchResults.innerHTML = '';
      this.$refs.searchResults.style.display = 'none';
    }
  };

  StandaloneBncTwaverTopo.prototype.clearSearchHighlight = function () {
    if (this._pulseTimer) { window.clearInterval(this._pulseTimer); this._pulseTimer = null; }
    if (this._pulseTarget) {
      try {
        this._pulseTarget.setStyle('outer.color', null);
        this._pulseTarget.setStyle('outer.width', null);
        this._pulseTarget.setStyle('outer.alpha', null);
        this._pulseTarget.setStyle('shadow.color', null);
        this._pulseTarget.setStyle('shadow.blur', null);
        // 恢复 alpha 到 1（防止视图模式残留）
        this._pulseTarget.setStyle('alpha', 1);
        this._pulseTarget.setStyle('body.alpha', 1);
      } catch (e) {}
      this._pulseTarget = null;
    }
    if (!this.box || !this._searchHighlightId) return;
    const el = this.box.getDatas().find((d) => d.getId() === this._searchHighlightId);
    if (el) {
      try {
        el.setStyle('outer.color', null);
        el.setStyle('outer.width', null);
      } catch (error) {}
    }
    this._searchHighlightId = null;
  };

  /**
   * 强视觉高亮：3 秒脉冲外圈 + 强制 alpha=1（避免被告警/性能视图淡化覆盖）
   */
  StandaloneBncTwaverTopo.prototype._highlightTargetWithPulse = function (target) {
    if (!target) return;
    this._pulseTarget = target;
    try {
      // 强制完全不透明 + 醒目橙色外圈 + 黄色阴影
      target.setStyle('alpha', 1);
      target.setStyle('body.alpha', 1);
      target.setStyle('outer.alpha', 1);
      target.setStyle('outer.style', 'round');
      target.setStyle('outer.color', '#f59e0b');
      target.setStyle('shadow.color', 'rgba(245, 158, 11, 0.55)');
      target.setStyle('shadow.blur', 14);
    } catch (e) {}
    let phase = 0;
    if (this._pulseTimer) window.clearInterval(this._pulseTimer);
    this._pulseTimer = window.setInterval(() => {
      phase += 1;
      try {
        // 脉冲：宽度在 6 ~ 12 之间正弦
        const w = 9 + Math.sin(phase * 0.9) * 3;
        target.setStyle('outer.width', w);
      } catch (e) {}
      if (phase >= 18) { // 约 3 秒
        window.clearInterval(this._pulseTimer);
        this._pulseTimer = null;
      }
    }, 160);
  };

  StandaloneBncTwaverTopo.prototype.searchAndCenterNode = function (keyword, nodeId) {
    if (!this.box || !this.network) return;
    let target = null;
    if (nodeId) {
      // 限制为非 Group 的 Node，避免命中了同 id 的 Group / Link
      this.box.getDatas().forEach(function (data) {
        if (target) return;
        if (data && data.getId && data.getId() === nodeId &&
            data instanceof twaver.Node && !(data instanceof twaver.Group)) target = data;
      });
      if (!target) {
        this.box.getDatas().forEach(function (data) {
          if (target) return;
          if (data && data.getId && data.getId() === nodeId) target = data;
        });
      }
    } else if (keyword) {
      const kw = keyword.trim().toLowerCase();
      this.box.getDatas().forEach(function (data) {
        if (target) return;
        if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
        if (String(data.getName() || '').toLowerCase().indexOf(kw) >= 0) target = data;
      });
    }
    if (!target || !target.getCenterLocation) return;
    // === 简化定位流程：与 locateLink 完全平行的最小实现 ===
    // 移除 clearSearchHighlight / _highlightTargetWithPulse 这套状态机（之前的多次点击失效就出在这里），
    // 改用与链路定位一致的"直接 setStyle 高亮 + setTimeout 还原"，配合独立聚光 overlay。
    this.setStatusSelected && this.setStatusSelected(target.getName ? (target.getName() || target.getId()) : target.getId(), '网元 · ' + target.getId());
    const center = target.getCenterLocation();
    if (!center) return;
    const LOCATE_ZOOM = 0.35;
    if (this.network.setZoom) {
      const cur = this.network.getZoom ? (this.network.getZoom() || 1) : 1;
      if (Math.abs(cur - LOCATE_ZOOM) < 0.001) {
        this.network.setZoom(LOCATE_ZOOM - 0.04, false);
      }
      this.network.setZoom(LOCATE_ZOOM, false);
    }
    const zoom = LOCATE_ZOOM;
    const view = this.network.getView && this.network.getView();
    const canvasWidth = view && view.clientWidth ? view.clientWidth : (this.$refs.canvas ? this.$refs.canvas.clientWidth : 800);
    const canvasHeight = view && view.clientHeight ? view.clientHeight : (this.$refs.canvas ? this.$refs.canvas.clientHeight : 600);
    if (this.network.setViewRect) {
      this.network.setViewRect(
        center.x * zoom - canvasWidth / 2,
        center.y * zoom - canvasHeight / 2,
        canvasWidth,
        canvasHeight
      );
    }
    try { if (this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
    try { if (this.network.validate) this.network.validate(); } catch (e) {}
    if (this.renderStatusBar) this.renderStatusBar();
    this.scheduleTwaverGroupCardUpdate();
    // 直接高亮 + 1.6s 后还原（与 locateLink 完全一致；不依赖 _pulseTimer / _pulseTarget 状态机）
    try {
      // 高亮颜色按目标节点的健康度选择——告警→红/橙/黄，健康→绿
      const _health = this._healthColorOfNode ? this._healthColorOfNode(target.getId && target.getId()) : { color: '#f59e0b', shadow: 'rgba(245,158,11,0.65)' };
      const origOuterColor = target.getStyle ? target.getStyle('outer.color') : null;
      const origOuterWidth = target.getStyle ? target.getStyle('outer.width') : null;
      const origShadowColor = target.getStyle ? target.getStyle('shadow.color') : null;
      const origShadowBlur = target.getStyle ? target.getStyle('shadow.blur') : null;
      target.setStyle('outer.style', 'round');
      target.setStyle('outer.color', _health.color);
      target.setStyle('outer.width', 10);
      target.setStyle('outer.alpha', 1);
      target.setStyle('shadow.color', _health.shadow);
      target.setStyle('shadow.blur', 18);
      target.setStyle('alpha', 1);
      target.setStyle('body.alpha', 1);
      window.setTimeout(function () {
        try {
          target.setStyle('outer.color', origOuterColor);
          target.setStyle('outer.width', origOuterWidth);
          target.setStyle('shadow.color', origShadowColor);
          target.setStyle('shadow.blur', origShadowBlur);
        } catch (e) {}
      }, 1600);
    } catch (e) {}
    this.highlightResTreeNode(target.getId());
    // 独立聚光 overlay（强制重启 CSS 动画 → 多次点击都有可见反馈），加 ring overlay 兜底
    if (this._startLocatePulseForPoint) this._startLocatePulseForPoint(target.getId && target.getId());
  };

  StandaloneBncTwaverTopo.prototype.renderLegend = function () {
    // 旧左下角图例已迁入资源看板的"告警/性能/厂商" section；此函数保留兼容性但不再渲染
    if (this.$refs.legendPanel) this.$refs.legendPanel.innerHTML = '';
    return;
    /* eslint-disable */
    const alarmStat = this.$store.state.topo.alarm.alarmStat || [];
    const fluxConf = this.$store.state.topo.fluxLevels || [];
    const legendHeight = this.legendVisible ? 470 : 38;
    const contentHeight = this.legendVisible ? 432 : 0;
    this.$refs.legendPanel.innerHTML = this.$store.state.topo.canvasStyle.showLegend ? '' +
      '<div class="u-topo-legend" style="height:' + legendHeight + 'px">' +
      '  <div class="title">' +
      '    <span class="title-name">图例</span>' +
      '    <span class="title-icon" data-action="legend-toggle"><img src="' + (this.legendVisible ? ASSETS.foldImg : ASSETS.unfoldImg) + '" alt="toggle" style="width:20px" /></span>' +
      '  </div>' +
      '  <div class="legend-content" style="height:' + contentHeight + 'px;' + (this.legendVisible ? '' : 'display:none;') + '">' +
      '    <div><span class="leTitle">带宽利用率(%)</span><div class="brandRatio">' +
      fluxConf.map(function (item) {
        return '<div class="ratio-item"><div class="color-block" style="background-color:#' + escapeHtml(item.color) + '"></div><div class="ratio-text">' + escapeHtml(item.ratioscope) + '</div></div>';
      }).join('') +
      '    </div></div>' +
      '    <div class="alarmTotal">' +
      alarmStat.map(function (item) {
        return '<div class="alarmTotal-item"><img src="' + alarmLevelIcon(item.alarmlevel) + '" alt="alarm" />' + escapeHtml(item.alarmlevelname + '：' + (Number(item.cirnum) + Number(item.devnum))) + '</div>';
      }).join('') +
      '    </div>' +
      '    <div class="devProp">' +
      this.devPropList.map(function (item) {
        return '<div class="alarmTotal-item"><span class="legend-mini-icon">●</span>' + escapeHtml(item.devPropName + '：' + item.devNum + '台') + '</div>';
      }).join('') +
      '    </div>' +
      '    <div class="brandRatio">' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.cpMasterSvg + '" alt="cp" />主用CP</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.cpSleverSvg + '" alt="cp" />备用CP</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.cpErrorSvg + '" alt="cp" />异常CP</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.upNormalSvg + '" alt="up" />正常UP</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.upErrorSvg + '" alt="up" />异常UP</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.lineMasterSvg + '" alt="line" />主用线路</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.lineSleverSvg + '" alt="line" />备用线路</div>' +
      '      <div class="alarmTotal-item"><img src="' + ASSETS.lineErrorSvg + '" alt="line" />异常线路</div>' +
      '    </div>' +
      '  </div>' +
      '</div>' : '';
  };

  StandaloneBncTwaverTopo.prototype.getFilteredAlarmList = function () {
    let list = this.alarmList.slice();
    const orphanIdSet = this.getHiddenOrphanPointIds();
    if (orphanIdSet.size) {
      list = list.filter(function (item) {
        if (!item) return false;
        // 设备告警按 resId == pointId 关联；链路告警跟随链路被过滤（孤立节点没有链路所以链路告警自然不涉及）
        if (item.resId && orphanIdSet.has(item.resId)) return false;
        return true;
      });
    }
    if (this.selectedLevel) {
      list = list.filter((item) => Number(item.alarmlevel) === Number(this.selectedLevel));
    }
    // 告警视图阈值（"只看 ≥ 此级别的告警"）同步作用于弹窗行：低于阈值的告警不展示
    if (this._activeView === 'alarm' && this._viewThresholds && this._viewThresholds.alarm > 0) {
      const thr = Number(this._viewThresholds.alarm);
      list = list.filter((item) => (Number(item.alarmlevel) || 0) >= thr);
    }
    if (this.filterResId.length) {
      list = list.filter((item) => this.filterResId.includes(item.resId));
    }
    if (this.filterCircuitId.length) {
      list = list.filter((item) => this.filterCircuitId.includes(item.circuitId));
    }
    const keys = Object.keys(this.filterMap || {});
    if (keys.length) {
      list = list.filter((row) => {
        return keys.every((key) => {
          const keyword = (this.filterMap[key] || '').trim().toLowerCase();
          if (!keyword) return true;
          return String(row[key] || '').toLowerCase().indexOf(keyword) >= 0;
        });
      });
    }
    if (this.sortField) {
      list.sort((a, b) => {
        const va = String(a[this.sortField] || '');
        const vb = String(b[this.sortField] || '');
        const result = va.localeCompare(vb, 'zh-CN', { numeric: true });
        return this.sortOrder === 'asc' ? result : -result;
      });
    }
    return list;
  };

  StandaloneBncTwaverTopo.prototype.getPagedAlarmList = function () {
    const list = this.getFilteredAlarmList();
    this.total = list.length;
    const start = (this.currentPage - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  };

  StandaloneBncTwaverTopo.prototype.renderAlarmModule = function () {
    const rawAlarmStat = this.$store.state.topo.alarm.alarmStat || [];
    const orphanIdSet = this.getHiddenOrphanPointIds();
    const alarmStat = orphanIdSet.size
      ? (function () {
          const rawList = (((this.$store.state.mcn || {}).alarmData || {}).alarmList) || [];
          const filtered = rawList.filter(function (it) {
            if (!it) return false;
            if (it.resId && orphanIdSet.has(it.resId)) return false;
            return true;
          });
          return [1, 2, 3, 4, 5].map(function (level) {
            const cirnum = filtered.filter(function (item) { return item.sourceType === '链路' && Number(item.alarmlevel) === level; }).length;
            const devnum = filtered.filter(function (item) { return item.sourceType === '设备' && Number(item.alarmlevel) === level; }).length;
            const tmpl = rawAlarmStat.find(function (it) { return Number(it.alarmlevel) === level; }) || {};
            return {
              alarmlevel: level,
              alarmlevelname: tmpl.alarmlevelname || alarmLevelName(level),
              cirnum: cirnum,
              devnum: devnum,
              color: tmpl.color || alarmLevelColor(level).replace('#', '')
            };
          }).filter(function (item) { return item.cirnum || item.devnum; });
        }).call(this)
      : rawAlarmStat;
    const pageRows = this.getPagedAlarmList();
    const totalPages = Math.max(1, Math.ceil(this.total / this.pageSize) || 1);
    if (this.currentPage > totalPages) {
      this.currentPage = totalPages;
    }
    const stableRows = this.getPagedAlarmList();
    const pageList = [];
    const begin = Math.max(1, this.currentPage - 2);
    const end = Math.min(totalPages, begin + 4);
    for (let i = begin; i <= end; i += 1) pageList.push(i);
    const hasOverlay = this.alarmDialogVisible ? 'has-overlay' : '';

    this.$refs.alarmModule.className = 'alarm-module-wrapper alarm-compact ' + hasOverlay;
    // RouteGuard 模式: 按"单机/互联/域内"三类稽核统计;
    // 非 RouteGuard: 保留原 5 级告警视图
    const routeguardMode = this.isRouteGuardTopology && this.isRouteGuardTopology();
    if (routeguardMode) {
      const cats = this.computeFindingCategoryStats();
      const catSpec = [
        { key: 'single', label: '单机', tone: 'critical', count: cats.single },
        { key: 'link',   label: '互联', tone: 'major',    count: cats.link },
        { key: 'domain', label: '域内', tone: 'minor',    count: cats.domain }
      ];
      this.$refs.alarmModule.innerHTML =
        '<button class="alarm-compact-trigger" data-action="audit-cat-open" data-value="all" type="button" title="点击查看稽核问题明细">' +
          '<span class="alarm-compact-label">稽核 ' + cats.total + '</span>' +
          catSpec.map(function (c) {
            if (!c.count) return '';
            return '<span class="alarm-compact-chip ' + c.tone + '" data-action="audit-cat-open" data-value="' + c.key + '" title="' + escapeHtml(AUDIT_CAT_LABEL[c.key] + '：' + c.count + ' 条') + '">' +
              '<span class="alarm-compact-dot"></span>' +
              escapeHtml(c.label) + ' ' + c.count +
            '</span>';
          }).join('') +
        '</button>' +
        (this.alarmDialogVisible ? this.renderAuditFindingDialog() : '');
      return;
    }
    // 紧凑形态：单行 chip 行，每等级 1 个圆点 + 数字；点击进入告警弹窗
    // 5 级映射 tone（与 mock alarmlevel 一致：5=紧急 / 1=不重要）
    const toneMap = { 5: 'critical', 4: 'major', 3: 'minor', 2: 'warning', 1: 'info' };
    const totalNum = alarmStat.reduce(function (s, it) { return s + (Number(it.devnum) || 0) + (Number(it.cirnum) || 0); }, 0);
    this.$refs.alarmModule.innerHTML =
      '<button class="alarm-compact-trigger" data-action="alarm-open" type="button" title="点击查看告警态势">' +
        '<span class="alarm-compact-label">告警 ' + totalNum + '</span>' +
        alarmStat.map(function (item) {
          const lv = Number(item.alarmlevel);
          const tone = toneMap[lv] || 'info';
          const num = (Number(item.devnum) || 0) + (Number(item.cirnum) || 0);
          if (num === 0) return '';
          return '<span class="alarm-compact-chip ' + tone + '" data-action="alarm-open" data-value="' + lv + '" title="' + escapeHtml(item.alarmlevelname + '：设备 ' + item.devnum + ' / 链路 ' + item.cirnum) + '">' +
            '<span class="alarm-compact-dot"></span>' +
            num +
          '</span>';
        }).join('') +
      '</button>' +
      (this.alarmDialogVisible ? this.renderAlarmDialog(stableRows, totalPages, pageList) : '');
  };

  // 稽核问题明细弹窗 — 按 单机/互联/域内 分页显示 RG_FINDINGS
  StandaloneBncTwaverTopo.prototype.renderAuditFindingDialog = function () {
    const cat = this._auditDialogCategory || 'all';
    const all = this.collectAllFindings();
    const sevOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    const filtered = all.filter(function (f) {
      if (cat === 'all') return true;
      return (RULE_CATEGORY[f.rule] || 'single') === cat;
    }).sort(function (a, b) {
      return (sevOrder[a.severity] || 9) - (sevOrder[b.severity] || 9);
    });
    const sevTone = { critical: 'critical', high: 'major', medium: 'minor', low: 'warning', info: 'info' };
    const sevLabel = { critical: '致命', high: '严重', medium: '一般', low: '提示', info: '信息' };
    const cats = this.computeFindingCategoryStats();
    const catTabs = [
      { key: 'all',    label: '全部',     count: cats.total },
      { key: 'single', label: '单机稽核', count: cats.single },
      { key: 'link',   label: '互联稽核', count: cats.link },
      { key: 'domain', label: '域内稽核', count: cats.domain }
    ];
    const tabHtml = catTabs.map(function (t) {
      const cls = 'alarm-panel-tab' + (t.key === cat ? ' is-active' : '');
      return '<button class="' + cls + '" data-action="audit-cat-tab" data-value="' + t.key + '" type="button">' + escapeHtml(t.label) + ' <span class="alarm-panel-tab-count">' + t.count + '</span></button>';
    }).join('');
    const escm = function (s) { return escapeHtml(String(s == null ? '' : s)); };
    let bodyHtml;
    if (!filtered.length) {
      bodyHtml = '<div class="alarm-panel-empty">' + buildEmptyState('empty', '暂无稽核问题', '当前分类下没有任何已发现的问题') + '</div>';
    } else {
      const rows = filtered.slice(0, 500).map(function (f) {
        const tone = sevTone[f.severity] || 'info';
        const c = RULE_CATEGORY[f.rule] || 'single';
        const ruleShort = ruleTitleOf(f.rule);
        return '<tr data-action="audit-finding-locate" data-value="' + escm(f.device_id) + '">' +
          '<td><span class="alarm-level-tag is-' + tone + '">' + escm(sevLabel[f.severity] || f.severity) + '</span></td>' +
          '<td><span class="audit-cat-tag is-' + c + '">' + escm(AUDIT_CAT_LABEL[c]) + '</span></td>' +
          '<td class="audit-rule-cell" title="' + escm(f.rule + (ruleShort ? ' · ' + ruleShort : '')) + '">' + escm(f.rule) +
            (ruleShort ? '<span class="audit-rule-name">' + escm(ruleShort) + '</span>' : '') + '</td>' +
          '<td>' + escm(f.device_name || f.device_id) + '</td>' +
          '<td class="audit-msg-cell" title="' + escm(f.message) + '">' + escm(f.message) + '</td>' +
          '</tr>';
      }).join('');
      const overflowNote = filtered.length > 500 ? '<tr><td colspan="5" class="alarm-table-overflow">显示前 500 条 / 共 ' + filtered.length + ' 条 — 请用顶部分类细化</td></tr>' : '';
      bodyHtml =
        '<table class="alarm-table audit-finding-table">' +
        '<thead><tr><th>严重度</th><th>分类</th><th>规则</th><th>设备</th><th>问题描述</th></tr></thead>' +
        '<tbody>' + rows + overflowNote + '</tbody>' +
        '</table>';
    }
    return '<div class="alarm-overlay" data-action="alarm-close"></div>' +
      '<div class="alarm-panel audit-finding-panel">' +
      '  <div class="alarm-panel-header">' +
      '    <div class="alarm-panel-header-left">' +
      '      <span class="alarm-panel-title">稽核问题明细</span>' +
      '      <span class="alarm-panel-summary">共 ' + filtered.length + ' 条</span>' +
      '    </div>' +
      '    <div class="alarm-panel-header-right">' +
      '      <button class="alarm-panel-icon-btn is-danger" data-action="alarm-close" title="关闭" type="button">×</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="alarm-panel-tabs">' + tabHtml + '</div>' +
      '  <div class="alarm-panel-table">' + bodyHtml + '</div>' +
      '</div>';
  };

  // 右上角的"展示属性"触发按钮（独立 host，方便重新排版）
  StandaloneBncTwaverTopo.prototype.renderDataChipTrigger = function () {
    const host = this.$refs.dataChipTriggerHost;
    if (!host) return;
    const selectedFieldCount = (this._dataChipFields && this._dataChipFields.size) || 0;
    host.innerHTML =
      '<button class="bnc-data-chip-trigger" data-action="data-chip-toggle" type="button" title="选择拓扑上要呈现的展示属性">' +
        '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M5 7h6M5 10h4"/></svg>' +
        '<span class="bnc-data-chip-trigger-label">展示属性</span>' +
        '<span class="bnc-data-chip-trigger-count">' + selectedFieldCount + '</span>' +
        '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6l4 4 4-4"/></svg>' +
      '</button>';
  };

  // 字段多选下拉面板（fixed 定位，锚定到触发按钮的下方）
  StandaloneBncTwaverTopo.prototype.renderDataChipDropdown = function () {
    const host = this.root && this.root.querySelector('#bnc-data-chip-dropdown');
    if (!host) return;
    if (!this._dataChipDropdownOpen) {
      host.style.display = 'none';
      host.innerHTML = '';
      // 解绑外部点击监听
      if (this._dataChipOutsideHandler) {
        document.removeEventListener('mousedown', this._dataChipOutsideHandler, true);
        this._dataChipOutsideHandler = null;
      }
      return;
    }
    const fields = [
      { key: 'devName',  label: '设备名称',     applies: 'node', required: true },
      { key: 'devAddr',  label: '设备地址',     applies: 'node' },
      { key: 'portAddr', label: '端口名称',     applies: 'link' },
      { key: 'cpu',      label: 'CPU 利用率',   applies: 'node' },
      { key: 'mem',      label: '内存利用率',   applies: 'node' },
      { key: 'bw',       label: '链路带宽',     applies: 'link' },
      { key: 'inFlow',   label: '流入流量',     applies: 'link' },
      { key: 'inUtil',   label: '流入利用率',   applies: 'link' },
      { key: 'outFlow',  label: '流出流量',     applies: 'link' },
      { key: 'outUtil',  label: '流出利用率',   applies: 'link' },
      { key: 'users',    label: '在线用户数',   applies: 'node' }
    ];
    const selected = this._dataChipFields || new Set();
    host.style.display = '';
    host.innerHTML =
      '<div class="bnc-data-chip-dropdown-head">' +
        '<span>选择拓扑上呈现的展示属性（可多选）</span>' +
        '<button class="bnc-data-chip-dropdown-close" data-action="data-chip-close" type="button">×</button>' +
      '</div>' +
      '<div class="bnc-data-chip-dropdown-list">' +
        fields.map(function (f) {
          const checked = selected.has(f.key) || !!f.required;  // required 字段强制视为已选
          const cls = 'bnc-data-chip-opt' + (checked ? ' is-checked' : '') + (f.required ? ' is-required' : '');
          // required 字段不挂 data-action，整行不响应点击
          const dataAct = f.required ? '' : 'data-action="data-chip-select" data-value="' + f.key + '"';
          return '<label class="' + cls + '" ' + dataAct + '>' +
            '<input type="checkbox"' + (checked ? ' checked' : '') + (f.required ? ' disabled' : '') + ' tabindex="-1" style="pointer-events:none" />' +
            '<span class="bnc-data-chip-opt-label">' + escapeHtml(f.label) + '</span>' +
            (f.required ? '<span class="bnc-data-chip-opt-required">必选</span>' : '') +
            '<span class="bnc-data-chip-opt-tag">' + (f.applies === 'link' ? '链路' : '网元') + '</span>' +
            '</label>';
        }).join('') +
      '</div>';
    // 基于触发按钮的 boundingRect 计算面板位置
    const trigger = this.root && this.root.querySelector('.bnc-data-chip-trigger');
    if (trigger) {
      const r = trigger.getBoundingClientRect();
      const panelW = 248;
      const left = Math.max(8, Math.min(window.innerWidth - panelW - 8, r.left));
      const top  = Math.min(window.innerHeight - 80, r.bottom + 6);
      host.style.left = left + 'px';
      host.style.top  = top  + 'px';
    }
    // 点击外部关闭
    if (!this._dataChipOutsideHandler) {
      this._dataChipOutsideHandler = (event) => {
        if (!this._dataChipDropdownOpen) return;
        const hostEl = this.root && this.root.querySelector('#bnc-data-chip-dropdown');
        const trig = this.root && this.root.querySelector('.bnc-data-chip-trigger');
        if (hostEl && hostEl.contains(event.target)) return;
        if (trig && trig.contains(event.target)) return;
        this._dataChipDropdownOpen = false;
        this.renderDataChipDropdown();
      };
      document.addEventListener('mousedown', this._dataChipOutsideHandler, true);
    }
  };

  /**
   * 告警弹窗内部渲染：状态色列 + 三视图切换 + 三态 + 最小化
   */
  StandaloneBncTwaverTopo.prototype.renderAlarmDialog = function (stableRows, totalPages, pageList) {
    const minimized = !!this.alarmDialogMinimized;
    const view = this.alarmDialogView || 'device';
    const colCount = this.selectedColumns.length + 1; // +1 状态色列
    const overlayHtml = minimized ? '' : '<div class="alarm-overlay" data-action="alarm-close"></div>';
    const panelCls = 'alarm-panel' + (minimized ? ' is-minimized' : '');
    const minimizeIcon = minimized ? '▢' : '−';
    const minimizeTitle = minimized ? '展开' : '最小化';

    // 视图切换段控件：当前仅"按设备"视图被真实驱动；其他视图未接关联引擎前不放出，避免误导
    const viewSwitch = '';

    // 表头（含左侧状态列占位）
    const tableHead =
      '<thead>' +
      '  <tr>' +
      '    <th class="alarm-level-cell" aria-label="状态"></th>' +
      this.selectedColumns.map((column) => {
        return '<th data-action="alarm-sort" data-value="' + column.uiCode + '">' + escapeHtml(column.uiName) + this.getSortIcon(column.uiCode) + '</th>';
      }).join('') +
      '  </tr>' +
      '  <tr class="filter-row">' +
      '    <th class="alarm-level-cell"></th>' +
      this.selectedColumns.map((column) => {
        return '<th><input class="col-filter-input" data-field="' + column.uiCode + '" value="' + escapeHtml(this.filterMap[column.uiCode] || '') + '" placeholder="筛选" /></th>';
      }).join('') +
      '  </tr>' +
      '</thead>';

    // 表体（rows or 三态）
    let tableBody;
    if (stableRows.length) {
      tableBody = '<tbody>' + stableRows.map((row, index) => {
        // 与 mock 一致：5=紧急 / 4=主要 / 3=次要 / 2=警告 / 1=不重要
        const levelNum = (function () {
          const map = { '紧急': 5, '主要': 4, '次要': 3, '警告': 2, '不重要': 1 };
          return map[row.alarmlevelname] || (Number(row.alarmlevel) || 0);
        })();
        return '<tr data-alarm-index="' + index + '" data-level="' + levelNum + '">' +
          '<td class="alarm-level-cell"></td>' +
          this.selectedColumns.map(function (column) {
            if (column.uiCode === 'alarmlevelname') {
              const color = alarmLevelColor(row.alarmlevelname);
              return '<td><span class="alarm-level-tag" style="color:' + color + ';border-color:' + color + '">' + escapeHtml(row.alarmlevelname) + '</span></td>';
            }
            return '<td>' + escapeHtml(row[column.uiCode] || '——') + '</td>';
          }).join('') +
          '</tr>';
      }).join('') + '</tbody>';
    } else {
      tableBody = '<tbody><tr><td class="empty-cell" colspan="' + colCount + '">' +
        buildEmptyState('empty', '暂无告警', '当前筛选条件下没有匹配的告警记录') +
        '</td></tr></tbody>';
    }

    return overlayHtml +
      '<div class="' + panelCls + '">' +
      '  <div class="alarm-panel-header">' +
      '    <div class="alarm-panel-header-left">' +
      '      <span class="alarm-panel-title">告警态势</span>' +
      '      <span class="alarm-panel-summary">共 ' + this.total + ' 条</span>' +
      (minimized ? '' : viewSwitch) +
      '    </div>' +
      '    <div class="alarm-panel-header-right">' +
      '      <button class="alarm-panel-icon-btn" data-action="alarm-toggle-min" title="' + minimizeTitle + '" type="button">' + minimizeIcon + '</button>' +
      '      <button class="alarm-panel-icon-btn is-danger" data-action="alarm-close" title="关闭" type="button">×</button>' +
      '    </div>' +
      '  </div>' +
      (minimized ? '' :
        '  <div class="alarm-panel-toolbar">' +
        '    <div class="alarm-filter-summary">支持排序 / 列筛选 / 分页</div>' +
        '    <div class="alarm-field-pills">' +
        this.selectedColumns.map(function (column) {
          return '<span class="alarm-field-pill">' + escapeHtml(column.uiName) + '</span>';
        }).join('') +
        '    </div>' +
        '  </div>' +
        '  <div class="alarm-panel-table">' +
        '    <table class="alarm-table">' + tableHead + tableBody + '</table>' +
        '  </div>' +
        '  <div class="alarm-panel-pagination">' +
        '    <span class="page-info">第 ' + this.currentPage + ' / ' + totalPages + ' 页</span>' +
        '    <div class="page-btns">' +
        '      <span class="page-arrow ' + (this.currentPage <= 1 ? 'disabled' : '') + '" data-action="page-change" data-value="' + Math.max(1, this.currentPage - 1) + '">◀</span>' +
        pageList.map((pageNumber) => {
          return '<span class="page-num ' + (pageNumber === this.currentPage ? 'active' : '') + '" data-action="page-change" data-value="' + pageNumber + '">' + pageNumber + '</span>';
        }).join('') +
        '      <span class="page-arrow ' + (this.currentPage >= totalPages ? 'disabled' : '') + '" data-action="page-change" data-value="' + Math.min(totalPages, this.currentPage + 1) + '">▶</span>' +
        '    </div>' +
        '  </div>') +
      '</div>';
  };

  StandaloneBncTwaverTopo.prototype.getPointAlarmLevel = function (pointId) {
    const alarmNode = ((this.$store.state.mcn.alarmData && this.$store.state.mcn.alarmData.nodeData) || []).find(function (item) {
      return item && item.pointId === pointId;
    });
    return Number(alarmNode && alarmNode.alarmlevel) || 0;
  };

  StandaloneBncTwaverTopo.prototype.getPointPerformanceState = function (pointId) {
    const perf = this._tooltipCache && this._tooltipCache.devPerf ? this._tooltipCache.devPerf.get(pointId) : null;
    const cpu = Number(perf && perf.cpuRatio);
    const mem = Number(perf && perf.memRatio);
    const high = [cpu, mem].filter(Number.isFinite).some(function (value) { return value >= 85; });
    const medium = [cpu, mem].filter(Number.isFinite).some(function (value) { return value >= 60; });
    if (high) return 'high';
    if (medium) return 'medium';
    return 'normal';
  };

  StandaloneBncTwaverTopo.prototype.getNodeVisualState = function (pointId) {
    const alarmLevel = this.getPointAlarmLevel(pointId);
    const perfState = this.getPointPerformanceState(pointId);
    // RouteGuard 健康着色 (与链路一致的 2 档): 高风险红 / 中风险橙 / 健康默认。
    //   severity: critical(5)/high(4) → 红;  medium(3)/low(2) → 橙;  info/无 → 蓝默认
    const healthColor = alarmLevel >= 4 ? '#E63946' : (alarmLevel >= 2 ? '#FA7634' : '#2563eb');
    return {
      alarmLevel: alarmLevel,
      alarmColor: healthColor,
      perfState: perfState,
      labelColor: alarmLevel >= 2 ? healthColor : '#1f2937',
      outerColor: alarmLevel >= 2 ? healthColor : (perfState === 'high' ? '#7c3aed' : perfState === 'medium' ? '#6366f1' : 'rgba(37,99,235,0.16)'),
      outerWidth: alarmLevel >= 4 ? 6 : (alarmLevel >= 2 ? 5 : (perfState === 'normal' ? 2 : 4)),
      selectColor: alarmLevel >= 2 ? healthColor : '#2563eb'
    };
  };

  StandaloneBncTwaverTopo.prototype.applyNodeVisualState = function (node, point) {
    if (!node || !point) return;
    const visual = this.getNodeVisualState(point.pointId);
    const bg = this.genPointBg(point);
    // 用 setNodeIconSafely：变体 URL 若 404 会回退到基础 URL，
    // 避免设备出现"只有 label 没有图标"
    if (bg.img) setNodeIconSafely(node, bg.img);
    try {
      node.setStyle('label.color', visual.labelColor);
      node.setStyle('outer.style', 'round');
      node.setStyle('outer.color', visual.outerColor);
      node.setStyle('outer.width', visual.outerWidth);
      node.setStyle('select.color', visual.selectColor);
      node.setStyle('select.width', 2);
      node.setStyle('select.padding', 3);
      node.setStyle('shadow.color', visual.alarmLevel ? 'rgba(230,57,70,0.22)' : 'rgba(37,99,235,0.12)');
    } catch (error) {}
  };

  StandaloneBncTwaverTopo.prototype.getLinkVisualState = function (raw) {
    const rg = (raw && raw.routeguard) || {};
    const alarmLevel = Number(raw && raw.alarmlevel) || 0;
    const riskLevel = Number(rg.riskLevel) || 0;
    // RouteGuard 健康着色: 链路按风险等级直接染色 (互联稽核/进程互引都走这条):
    //   高风险 (>=4: 跨进程/严重不一致/critical 引入问题) → 红
    //   中风险 (2~3: 参数不一致/告警/medium 引入问题)     → 橙
    //   健康   (<2)                                       → 默认绿/性能色
    const effLevel = Math.max(alarmLevel, riskLevel);
    const perf = raw && raw.performance || {};
    const util = Math.max(Number(perf.inUtilization) || 0, Number(perf.outUtilization) || 0, Number(perf.utilization) || 0);
    const defaultWidth = (this._styleTokens && this._styleTokens.link && this._styleTokens.link.defaultWidth) || 1;
    if (effLevel >= 4) {
      return { color: '#E63946', width: 3, alpha: 0.96, hasAlarm: true, healthTone: 'high', pattern: this.genLineDash(raw || {}) };
    }
    if (effLevel >= 2) {
      return { color: '#FA7634', width: 2.6, alpha: 0.92, hasAlarm: true, healthTone: 'medium', pattern: this.genLineDash(raw || {}) };
    }
    return {
      color: this.calcLineAlarm(raw || {}),
      width: util >= 80 ? 2 : defaultWidth,
      alpha: util >= 80 ? 0.6 : 0.4,
      hasAlarm: false,
      healthTone: 'ok',
      pattern: this.genLineDash(raw || {})
    };
  };

  StandaloneBncTwaverTopo.prototype.applyLinkVisualState = function (line, raw) {
    if (!line) return;
    const visual = this.getLinkVisualState(raw || {});
    try {
      line.setStyle('link.width', visual.width);
      line.setStyle('link.color', visual.color);
      line.setStyle('link.alpha', visual.alpha);
      // 链路统一不显示箭头（无向图风格更清爽）
      line.setStyle('arrow.to', false);
      line.setStyle('arrow.from', false);
      line.setStyle('label.color', visual.alpha < 0.5 ? 'rgba(71,85,105,0.45)' : visual.color);
    } catch (error) {}
    if (Array.isArray(visual.pattern) && visual.pattern.length) {
      try { line.setStyle('link.pattern', visual.pattern); } catch (error) {}
    }
  };

  StandaloneBncTwaverTopo.prototype.renderHoverCard = function () {
    if (!this.$refs.hoverCardHost) return;
    if (!this.hoverCard.visible) {
      this.$refs.hoverCardHost.innerHTML = '';
      return;
    }
    // obj-modal 风格 — 与 detail.html "设备配置稽核明细" 页面对象浮窗一致
    if (this.hoverCard.layout === 'obj-modal') {
      const tagCls   = this.hoverCard.tagCls || 'proc';
      const tagLabel = this.hoverCard.tagLabel || 'OBJ';
      const title    = this.hoverCard.title || '';
      const deviceId = this.hoverCard.deviceId || '';
      const jumpHtml = deviceId
        ? '<button class="btn" data-action="hover-card-jump-detail" data-value="' + escapeHtml(deviceId) + '">📄 在配置中定位</button>'
        : '';
      this.$refs.hoverCardHost.innerHTML =
        '<div class="bnc-hover-card is-visible is-obj-modal">' +
          '<div class="obj-head">' +
            '<span class="obj-tag ' + escapeHtml(tagCls) + '">' + escapeHtml(tagLabel) + '</span>' +
            '<span class="obj-title">' + escapeHtml(title) + '</span>' +
            '<button class="obj-close" data-action="hover-card-close" aria-label="关闭" type="button">×</button>' +
          '</div>' +
          '<div class="obj-body">' + (this.hoverCard.bodyHtml || '') + '</div>' +
          (jumpHtml ? '<div class="obj-foot">' + jumpHtml + '<button class="btn" data-action="hover-card-close" type="button">关闭</button></div>' : '') +
        '</div>';
      return;
    }
    // 默认浮窗 (非 RouteGuard 对象时仍用) — 跟随鼠标位置
    const estW = 320;
    const estH = this.hoverCard.bodyHtml ? 280 : 180;
    const placed = placeFloating(
      { x: this.hoverCard.x, y: this.hoverCard.y },
      { w: estW, h: estH },
      { offset: 12 }
    );
    const tone = this.hoverCard.tone || 'neutral';
    const subtitle = this.hoverCard.subtitle || '';
    const statusText = this.hoverCard.statusText || '';
    const cls = 'bnc-hover-card is-visible' + (this.hoverCard.pinned ? ' is-pinned' : '');
    const closeBtn = this.hoverCard.pinned
      ? '<button class="bnc-hover-card-icon-btn" data-action="hover-card-close" type="button" title="关闭">×</button>'
      : '';
    const pinBtn = '<button class="bnc-hover-card-icon-btn' + (this.hoverCard.pinned ? ' is-active' : '') + '" data-action="hover-card-toggle-pin" type="button" title="' + (this.hoverCard.pinned ? '取消固定' : '固定') + '">📌</button>';
    this.$refs.hoverCardHost.innerHTML =
      '<div class="' + cls + '" data-level="' + tone + '" style="left:' + placed.left + 'px;top:' + placed.top + 'px;">' +
      '<div class="bnc-hover-card-status-bar"></div>' +
      '<div class="bnc-hover-card-header">' +
        '<div class="bnc-hover-card-title-wrap">' +
          '<span class="bnc-hover-card-type">' + escapeHtml(this.hoverCard.type) + (statusText ? '  <span class="bnc-hover-card-status-pill ' + tone + '">' + escapeHtml(statusText) + '</span>' : '') + '</span>' +
          '<strong class="bnc-hover-card-title">' + escapeHtml(this.hoverCard.title) + '</strong>' +
          (subtitle ? '<span class="bnc-hover-card-subtitle">' + escapeHtml(subtitle) + '</span>' : '') +
        '</div>' +
        '<div class="bnc-hover-card-actions-top">' + pinBtn + closeBtn + '</div>' +
      '</div>' +
      (this.hoverCard.bodyHtml ? '<div class="bnc-hover-card-body">' + this.hoverCard.bodyHtml + '</div>' : '') +
      '</div>';
  };

  StandaloneBncTwaverTopo.prototype.showHoverCard = function (payload, options) {
    if (!payload || !payload.title) return;
    if (this.hoverCard.pinned && !(options && options.force)) return;
    this.hoverCard.visible = true;
    this.hoverCard.pinned = !!(options && options.pinned);
    this.hoverCard.type = payload.type || '';
    this.hoverCard.targetId = payload.targetId || '';
    this.hoverCard.title = payload.title || '';
    this.hoverCard.subtitle = payload.subtitle || '';
    this.hoverCard.tone = payload.tone || 'neutral';
    this.hoverCard.statusText = payload.statusText || '';
    this.hoverCard.bodyHtml = payload.bodyHtml || '';
    // obj-modal 风格相关字段 (RouteGuard 对象 hover 用)
    this.hoverCard.layout   = payload.layout   || '';
    this.hoverCard.tagCls   = payload.tagCls   || '';
    this.hoverCard.tagLabel = payload.tagLabel || '';
    this.hoverCard.deviceId = payload.deviceId || '';
    this.hoverCard.x = Number(options && options.x) || this.hoverCard.x || 24;
    this.hoverCard.y = Number(options && options.y) || this.hoverCard.y || 72;
    this.renderHoverCard();
  };

  StandaloneBncTwaverTopo.prototype.hideHoverCard = function (force) {
    if (this.hoverCard.pinned && !force) return;
    this.hoverCard.visible = false;
    this.hoverCard.pinned = false;
    this.hoverCard.targetId = '';
    this.hoverCard.title = '';
    this.hoverCard.subtitle = '';
    this.hoverCard.tone = 'neutral';
    this.hoverCard.chipsHtml = '';
    this.hoverCard.metricsHtml = '';
    this.hoverCard.actionsHtml = '';
    this.hoverCard.bodyHtml = '';
    this.renderHoverCard();
  };

  StandaloneBncTwaverTopo.prototype.toggleHoverCardPin = function () {
    if (!this.hoverCard.visible) return;
    this.hoverCard.pinned = !this.hoverCard.pinned;
    this.renderHoverCard();
  };

  StandaloneBncTwaverTopo.prototype.buildHoverCardRow = function (label, value) {
    return '<div class="bnc-hover-card-row"><span>' + escapeHtml(label) + '</span><strong>' + escapeHtml(value === undefined || value === null || value === '' ? '-' : value) + '</strong></div>';
  };

  /** 节区包裹器：标题 + 内容；layout='2col' 时启用 2 列网格 */
  StandaloneBncTwaverTopo.prototype.buildHoverCardSection = function (title, html, layout) {
    if (!html) return '';
    const bodyCls = 'bnc-hover-card-section-body' + (layout === '2col' ? ' is-2col' : '');
    return '<div class="bnc-hover-card-section">' +
      '<div class="bnc-hover-card-section-title">' + escapeHtml(title) + '</div>' +
      '<div class="' + bodyCls + '">' + html + '</div>' +
      '</div>';
  };

  /**
   * 单条指标（label + axis chart + 当前值）
   * 使用带 X/Y 轴的 chart，显示历史趋势 + 末值
   * 返回 { html, severity }
   *   severity: 0 正常 / 1 warn / 2 critical
   */
  StandaloneBncTwaverTopo.prototype.buildHoverCardMetric = function (label, value, suffix, sparkValues, opts) {
    const o = opts || {};
    const numeric = Number(value);
    const hasValue = value !== undefined && value !== null && value !== '' && !isNaN(numeric);
    let severity = 0;
    let valueClass = '';
    if (hasValue && o.criticalAt !== undefined && numeric >= o.criticalAt) { valueClass = ' critical'; severity = 2; }
    else if (hasValue && o.warnAt !== undefined && numeric >= o.warnAt) { valueClass = ' warn'; severity = 1; }
    const color = severity === 2 ? '#dc2626' : severity === 1 ? '#ea580c' : (o.color || '#2563eb');
    const valueText = hasValue ? (Math.round(numeric * 10) / 10 + (suffix || '')) : '—';
    // 紧凑版：chart 高度 36（原 56），可通过 opts.chartH 覆盖
    const chartHtml = sparkValues && sparkValues.length
      ? buildAxisChart(sparkValues, { color: color, width: o.chartW || 230, height: o.chartH || 36 })
      : '<svg width="' + (o.chartW || 230) + '" height="' + (o.chartH || 36) + '"></svg>';
    const html = '<div class="bnc-hover-card-metric-block">' +
      '<div class="bnc-hover-card-metric-head">' +
        '<span class="bnc-hover-card-metric-label">' + escapeHtml(label) + '</span>' +
        '<span class="bnc-hover-card-metric-value' + valueClass + '">' + escapeHtml(valueText) + '</span>' +
      '</div>' +
      '<div class="bnc-hover-card-metric-chart">' + chartHtml + '</div>' +
      '</div>';
    return { html: html, severity: severity };
  };

  /** 告警汇总（总数 + 分级 chip） */
  StandaloneBncTwaverTopo.prototype.buildHoverCardAlarmSummary = function (buckets) {
    const labelMap = { critical: '致命', major: '严重', minor: '主要', warning: '次要', info: '提示' };
    const total = ['critical', 'major', 'minor', 'warning', 'info'].reduce(function (s, k) { return s + (Number(buckets[k]) || 0); }, 0);
    if (total === 0) {
      return '<div class="bnc-hover-card-alarm-summary">' +
        '<div class="bnc-hover-card-alarm-total ok"><span class="num">0</span><span class="lbl">告警</span></div>' +
        '<div class="bnc-hover-card-alarm-chips"><span class="bnc-hover-card-chip normal">✓ 无告警</span></div>' +
        '</div>';
    }
    const chips = ['critical', 'major', 'minor', 'warning', 'info']
      .filter(function (k) { return buckets[k] > 0; })
      .map(function (k) {
        return '<span class="bnc-hover-card-chip ' + k + '">' + labelMap[k] + ' ×' + buckets[k] + '</span>';
      }).join('');
    return '<div class="bnc-hover-card-alarm-summary">' +
      '<div class="bnc-hover-card-alarm-total"><span class="num">' + total + '</span><span class="lbl">告警</span></div>' +
      '<div class="bnc-hover-card-alarm-chips">' + chips + '</div>' +
      '</div>';
  };

  /** 健康状态：综合指标严重度 + 告警等级，给出整体状态文案与 tone */
  StandaloneBncTwaverTopo.prototype.computeHealthState = function (metricSeverity, alarmLevel) {
    // alarmLevel: 0=无 / 1=致命 / 2=严重 / 3=主要 / 4=次要 / 5=提示
    // metricSeverity: 0/1/2
    const alarmTone = alarmLevelTone(alarmLevel);
    if (alarmLevel === 1 || metricSeverity === 2) return { tone: alarmLevel === 1 ? 'critical' : 'critical', label: '异常·紧急', short: '异常' };
    if (alarmLevel === 2) return { tone: 'major', label: '异常·严重', short: '异常' };
    if (alarmLevel === 3 || metricSeverity === 1) return { tone: 'minor', label: '异常·一般', short: '异常' };
    if (alarmLevel === 4) return { tone: 'warning', label: '关注·次要', short: '关注' };
    if (alarmLevel === 5) return { tone: 'info', label: '提示', short: '提示' };
    return { tone: 'normal', label: '正常运行', short: '正常' };
  };
  // tone='normal' 在 status bar 走 success 色（绿）

  StandaloneBncTwaverTopo.prototype.isRouteGuardTopology = function () {
    return !!(this.mockSourceData && this.mockSourceData.__routeguardAdapter) ||
      !!(window.BNCTWAVER_TOPO_DATA && window.BNCTWAVER_TOPO_DATA.__routeguardAdapter);
  };

  StandaloneBncTwaverTopo.prototype.getRouteGuardPointAudits = function (pointId, limit) {
    // RouteGuard 模式: 直接从 RG_FINDINGS 取真实稽核问题, 不再用 alarmList
    // (alarmList 里有 buildAlarmSnapshot 灌的 mock "端口 DOWN" / "板卡复位" 等假告警, 是噪声)
    if (!window.RG_FINDINGS || !window.RG_FINDINGS.by_device) return '';
    const point = (this.topoData && this.topoData.points || []).find(function (p) { return p.pointId === pointId; });
    if (!point) return '';
    const rg = point.routeguard || {};
    const deviceId = rg.deviceId;
    if (!deviceId) return '';
    const objectKind = (rg.objectKind || point.objectKind || '').toLowerCase();
    const findings = (window.RG_FINDINGS.by_device[deviceId] || []);
    const matched = findings.filter(function (f) {
      if (objectKind === 'process') {
        return f.process_key === rg.processKey || (f.process_kind === rg.processKind && String(f.process_id) === String(rg.processId));
      }
      if (objectKind === 'interface') {
        return f.scope === 'interface' && (f.interface === rg.interfaceName);
      }
      if (objectKind === 'policy') {
        return (f.evidence && (f.evidence.policy === rg.policyName)) || (rg.policyName && (f.message || '').indexOf(rg.policyName) >= 0);
      }
      if (objectKind === 'prefix') {
        return (f.evidence && (f.evidence.prefix === rg.prefixName)) || (rg.prefixName && (f.message || '').indexOf(rg.prefixName) >= 0);
      }
      return false;
    });
    if (!matched.length) return '';
    const sevOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    matched.sort(function (a, b) { return (sevOrder[a.severity] || 9) - (sevOrder[b.severity] || 9); });
    const max = limit || 5;
    const sevToneMap = { critical: 'critical', high: 'major', medium: 'minor', low: 'warning', info: 'info' };
    const sevLabel = { critical: '致命', high: '严重', medium: '一般', low: '提示', info: '信息' };
    return matched.slice(0, max).map(function (f) {
      const tone = sevToneMap[f.severity] || 'info';
      return '<div class="bnc-hover-card-alarm-line">' +
        '<span class="bnc-hover-card-chip ' + tone + '">' + escapeHtml(sevLabel[f.severity] || f.severity) + '</span>' +
        '<span title="' + escapeHtml((f.rule || '') + ': ' + (f.message || '')) + '">[' + escapeHtml(f.rule) + '] ' + escapeHtml(f.message || '稽核问题') + '</span>' +
      '</div>';
    }).join('') + (matched.length > max ? '<div class="bnc-hover-card-empty-mini">还有 ' + (matched.length - max) + ' 条问题</div>' : '');
  };

  StandaloneBncTwaverTopo.prototype.getRouteGuardObjectTone = function (point) {
    const lv = this.getPointAlarmLevel(point && point.pointId);
    if (lv >= 5) return 'critical';
    if (lv === 4) return 'major';
    if (lv === 3) return 'minor';
    if (lv === 2) return 'warning';
    return 'normal';
  };

  /**
   * 从 window.RG_CONFIGS[deviceId] 抽出对象 (process/interface/policy/prefix) 对应的配置行片段
   * 返回 [{line, text}] 数组, 失败返回 []
   */
  StandaloneBncTwaverTopo.prototype._buildObjectCodeSnippet = function (rg, objectKind) {
    if (!rg || !objectKind) return [];
    const cfgs = window.RG_CONFIGS || {};
    const cfg = cfgs[rg.deviceId];
    if (!cfg || !cfg.lines) return [];
    const lines = cfg.lines;
    const a = cfg.analysis || {};
    let startLine = 0, endLine = 0;
    if (objectKind === 'process') {
      const list = a[rg.processKind] || a.isis || [];
      const p = list.find(function (x) { return String(x.process_id) === String(rg.processId); });
      if (p) { startLine = p.header_line; endLine = p.end_line; }
    } else if (objectKind === 'interface') {
      const i = (a.interfaces || []).find(function (x) { return x.name === rg.interfaceName; });
      if (i) { startLine = i.header_line; endLine = i.end_line; }
    } else if (objectKind === 'policy') {
      const pol = (a.policies_parsed || {})[rg.policyName];
      if (pol && Array.isArray(pol.nodes) && pol.nodes.length) {
        startLine = Math.min.apply(null, pol.nodes.map(function (n) { return n.line || 0; }).filter(Boolean));
        endLine   = Math.min(lines.length, startLine + 24);  // best-effort: 取前 24 行
      }
    } else if (objectKind === 'prefix') {
      const pfx = (a.prefixes_parsed || {})[rg.prefixName];
      if (pfx) { startLine = pfx.header_line; endLine = pfx.end_line; }
    }
    if (!startLine || !endLine) return [];
    const out = [];
    for (let k = startLine - 1; k < Math.min(lines.length, endLine); k++) {
      out.push({ line: k + 1, text: lines[k] });
    }
    // 安全栏: 最多 60 行, 避免长 policy/process 浮窗体积爆炸
    return out.slice(0, 60);
  };

  StandaloneBncTwaverTopo.prototype.buildPointHoverCard = function (point) {
    if (!point) return null;
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const rg = point.routeguard || {};
      const objectKind = String(point.objectKind || rg.objectKind || '').toLowerCase();
      const kindName = rg.objectKindName || ({ process: 'IGP进程', interface: '接口对象', policy: '路由策略', prefix: '地址前缀' })[objectKind] || '拓扑对象';
      const alarmLevel = this.getPointAlarmLevel(point.pointId);
      const tone = this.getRouteGuardObjectTone(point);

      // obj-modal 风格 ─ 与 detail.html 设备配置稽核明细页保持一致 ─
      // KV 用 .obj-kv 80px+1fr 网格, 类型徽章按对象类型上色
      const objKvRow = function (k, v) {
        return '<div class="k">' + escapeHtml(k) + '</div><div class="v">' + escapeHtml(String(v == null || v === '' ? '—' : v)) + '</div>';
      };
      let kvHtml = '';
      // 通用基本信息
      kvHtml += objKvRow('对象类型', kindName);
      kvHtml += objKvRow('对象名称', point.pointName || '-');
      kvHtml += objKvRow('所属设备', rg.deviceName || (point.device && point.device.hostDevId) || '-');
      kvHtml += objKvRow('地市',     point.city || (point.device && point.device.city) || '-');
      // 类型相关字段
      if (objectKind === 'process') {
        kvHtml += objKvRow('协议',       String(rg.processKind || '').toUpperCase() || '-');
        kvHtml += objKvRow('进程号',     rg.processId || '-');
        kvHtml += objKvRow('关键标识',   rg.summary || '-');
      } else if (objectKind === 'interface') {
        kvHtml += objKvRow('接口名',     rg.interfaceName || point.pointName || '-');
        kvHtml += objKvRow('IP 地址',    rg.ipAddress || '-');
        kvHtml += objKvRow('接口描述',   rg.description || '-');
        kvHtml += objKvRow('所属进程',   rg.processKind ? (String(rg.processKind).toUpperCase() + ' ' + (rg.processId || '')) : '-');
      } else if (objectKind === 'policy') {
        kvHtml += objKvRow('route-policy', rg.policyName || point.pointName || '-');
        kvHtml += objKvRow('被引用进程',   rg.processKind ? String(rg.processKind).toUpperCase() + ' ' + rg.processId : '-');
      } else if (objectKind === 'prefix') {
        kvHtml += objKvRow('prefix-list',  rg.prefixName || point.pointName || '-');
        kvHtml += objKvRow('来源策略',     rg.policyName || '-');
        kvHtml += objKvRow('影响范围',     rg.processKind ? String(rg.processKind).toUpperCase() + ' ' + rg.processId : '-');
      }
      kvHtml += objKvRow('稽核等级', alarmLevel ? alarmLevelName(alarmLevel) : '无问题');

      // 配置片段 — 从 window.RG_CONFIGS[deviceId] 抽出对象对应行范围
      const codeRows = this._buildObjectCodeSnippet ? this._buildObjectCodeSnippet(rg, objectKind) : [];
      const codeHtml = codeRows.length
        ? '<div class="obj-code">' + codeRows.map(function (r) {
            return '<div class="obj-code-row"><span class="lno">' + r.line + '</span><span class="txt">' + escapeHtml(r.text) + '</span></div>';
          }).join('') + '</div>'
        : '';

      // 稽核问题 (复用现有 getRouteGuardPointAudits)
      const auditHtml = this.getRouteGuardPointAudits(point.pointId, 6) || '<div class="muted" style="padding:6px 2px;font-size:11.5px;color:var(--fg-dim)">当前对象暂无稽核问题</div>';

      // tag class 按对象类型上色 (与 detail.html .obj-tag 一致)
      const tagCls = ({ process: 'proc', interface: 'iface', policy: 'policy', prefix: 'prefix' })[objectKind] || 'proc';
      const tagLabel = ({ process: 'IGP', interface: 'IFACE', policy: 'POLICY', prefix: 'PREFIX' })[objectKind] || 'OBJ';

      const bodyHtml =
        '<div class="obj-section">' +
          '<div class="obj-section-title">概要</div>' +
          '<div class="obj-kv">' + kvHtml + '</div>' +
        '</div>' +
        (codeRows.length
          ? '<div class="obj-section">' +
              '<div class="obj-section-title">配置片段 (' + codeRows.length + ' 行)</div>' +
              codeHtml +
            '</div>'
          : '') +
        '<div class="obj-section">' +
          '<div class="obj-section-title">稽核问题</div>' +
          auditHtml +
        '</div>';

      return {
        type: kindName,
        tone: tone,
        layout: 'obj-modal',         // 渲染时用 obj-modal 样式 (与 detail.html 一致)
        tagCls: tagCls,
        tagLabel: tagLabel,
        deviceId: rg.deviceId || '',
        statusText: alarmLevel ? alarmLevelName(alarmLevel) : '正常',
        targetId: point.pointId,
        title: this.getTopoPointDisplayName ? this.getTopoPointDisplayName(point) : (point.pointName || point.pointId),
        subtitle: (rg.deviceName || '') + (rg.processId ? ' · ' + String(rg.processKind || '').toUpperCase() + ' ' + rg.processId : ''),
        bodyHtml: bodyHtml
      };
    }
    const dev = point.device || {};
    const perf = this._tooltipCache && this._tooltipCache.devPerf ? (this._tooltipCache.devPerf.get(point.pointId) || {}) : {};
    const alarmLevel = this.getPointAlarmLevel(point.pointId);
    const ip = point.ip || point.ipAddr || point.loopbackIp || point.manageIp || dev.ip || dev.loopbackIp || dev.manageIp || dev.mgmtIp || '-';
    const vendor = dev.vendorName || dev.vendor || '-';
    const model = dev.devModel || dev.model || dev.osVersion || '-';
    const devProp = dev.devProp || point.devProp || '-';

    // ── 1) 资源基本信息 ──
    const baseHtml =
      this.buildHoverCardRow('设备地址', ip) +
      this.buildHoverCardRow('设备厂商', vendor) +
      this.buildHoverCardRow('设备型号', model) +
      this.buildHoverCardRow('设备属性', devProp);

    // ── 2) 运行指标（CPU/内存/板卡温度），各带 X/Y 轴趋势图 ──
    const cpuVal = perf.cpuRatio;
    const memVal = perf.memRatio;
    // 板卡温度：mock —— 真实接入只需替换数据源
    const tempBase = 38 + (stringHash(point.pointId) % 18); // 38~55°C 基线
    const tempVal = perf.boardTemp !== undefined ? Number(perf.boardTemp) : tempBase;
    const cpuSeries = mockMetricSeries(point.pointId + '_cpu', cpuVal !== undefined ? Number(cpuVal) : 28, 20);
    const memSeries = mockMetricSeries(point.pointId + '_mem', memVal !== undefined ? Number(memVal) : 35, 20);
    const tempSeries = mockMetricSeries(point.pointId + '_temp', tempVal, 20).map(function (v) { return Math.max(20, Math.min(85, v * 0.6 + 20)); });
    const cpuM = this.buildHoverCardMetric('CPU 利用率', cpuVal, '%', cpuSeries, { warnAt: 60, criticalAt: 85 });
    const memM = this.buildHoverCardMetric('内存利用率', memVal, '%', memSeries, { warnAt: 60, criticalAt: 85 });
    const tempM = this.buildHoverCardMetric('板卡温度', tempVal, '℃', tempSeries, { warnAt: 65, criticalAt: 80 });
    // 在线用户数：仅 OLT / UP / DCGW / FW / SW / HOST 6 类网元参与
    let userMetricHtml = '';
    const userCount = this._userCountForPoint ? this._userCountForPoint(point) : null;
    if (userCount != null) {
      // mockMetricSeries 默认会把输出 clamp 到 0~100，对用户数这种"大数"不适用——这里自己构造一条"围绕 userCount ±20% 波动"的趋势
      const trendSeed = (function (s) {
        let h = 0;
        for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
        return Math.abs(h);
      })(point.pointId + '_users');
      const trend = [];
      for (let i = 0; i < 20; i++) {
        const drift = Math.sin((trendSeed + i) * 0.55) * 0.15;
        const jitter = (((trendSeed * (i + 7)) % 11) - 5) * 0.01;
        trend.push(Math.max(0, Math.round(userCount * (1 + drift + jitter))));
      }
      // hover card metric block 期望"百分比"展示——这里改成纯数字展示（suffix="人"）
      const userM = this.buildHoverCardMetric('在线用户数', userCount, '人', trend, { warnAt: Math.max(1, userCount * 1.5), criticalAt: Math.max(2, userCount * 2) });
      userMetricHtml = userM.html;
    }
    const metricsHtml = cpuM.html + memM.html + tempM.html + userMetricHtml;
    const maxMetricSeverity = Math.max(cpuM.severity, memM.severity, tempM.severity);

    // ── 3) 关键告警数据 ──
    const alarmList = ((this.$store.state.mcn.alarmData && this.$store.state.mcn.alarmData.alarmList) || []);
    const devId = dev.devId;
    const myAlarms = alarmList.filter(function (it) { return it && it.k_resid === devId; });
    const buckets = { critical: 0, major: 0, minor: 0, warning: 0, info: 0 };
    myAlarms.forEach(function (a) {
      const t = alarmLevelTone(a.alarmlevel);
      if (buckets[t] !== undefined) buckets[t] += 1;
    });
    // 节点告警 nodeData 也算（与 getPointAlarmLevel 口径一致）
    const nodeAlarmEntry = (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).find(function (n) { return n && n.pointId === point.pointId; });
    if (nodeAlarmEntry && nodeAlarmEntry.alarmlevel) {
      const t = alarmLevelTone(nodeAlarmEntry.alarmlevel);
      if (buckets[t] !== undefined && myAlarms.length === 0) buckets[t] += 1;
    }
    const alarmHtml = this.buildHoverCardAlarmSummary(buckets);

    // ── 4) 健康状态：综合 metric 严重度 + 告警等级 ──
    const health = this.computeHealthState(maxMetricSeverity, alarmLevel);
    const healthDetail = (function () {
      const parts = [];
      if (alarmLevel > 0) parts.push('告警 ' + alarmLevelName(alarmLevel));
      if (cpuM.severity > 0) parts.push('CPU ' + (cpuM.severity === 2 ? '紧急' : '偏高'));
      if (memM.severity > 0) parts.push('内存 ' + (memM.severity === 2 ? '紧急' : '偏高'));
      if (tempM.severity > 0) parts.push('温度 ' + (tempM.severity === 2 ? '过热' : '偏高'));
      return parts.length ? parts.join(' · ') : '指标平稳，无告警';
    })();
    const healthHtml = '<div class="bnc-hover-card-health">' +
      '<span class="bnc-hover-card-health-pill ' + health.tone + '">' + escapeHtml(health.label) + '</span>' +
      '<span class="bnc-hover-card-health-detail">' + escapeHtml(healthDetail) + '</span>' +
      '</div>';

    const bodyHtml =
      this.buildHoverCardSection('基本信息', baseHtml, '2col') +
      this.buildHoverCardSection('运行指标', metricsHtml) +
      this.buildHoverCardSection('告警 · 健康', alarmHtml + healthHtml);

    return {
      type: '网元',
      tone: health.tone,
      statusText: health.short,
      targetId: point.pointId,
      title: this.getTopoPointDisplayName ? this.getTopoPointDisplayName(point) : (point.pointName || point.pointId),
      subtitle: '', // subtitle 已展示在基本信息区，不重复
      bodyHtml: bodyHtml
    };
  };

  StandaloneBncTwaverTopo.prototype.buildLinkHoverCard = function (raw, linkElement) {
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const circuit = raw && raw.circuit || {};
      const source = raw && raw.routeguard && raw.routeguard.source || {};
      const linkId = raw && (raw.linkId || circuit.circuitId) || '';
      const linkType = raw && (raw.linkType || raw.nodeServType) || '拓扑关系';
      const alarmLevel = Number(raw && raw.alarmlevel) || Number(raw && raw.routeguard && raw.routeguard.riskLevel) || 0;
      const tone = alarmLevel >= 5 ? 'critical' : alarmLevel === 4 ? 'major' : alarmLevel === 3 ? 'minor' : alarmLevel === 2 ? 'warning' : 'normal';
      const fromPoint = this.topoData && (this.topoData.points || []).find(function (p) { return p.pointId === (raw && raw.fId); });
      const toPoint = this.topoData && (this.topoData.points || []).find(function (p) { return p.pointId === (raw && raw.tId); });
      const fromName = fromPoint && fromPoint.pointName || circuit.aDevName || raw && raw.fId || '-';
      const toName = toPoint && toPoint.pointName || circuit.bDevName || raw && raw.tId || '-';

      let baseHtml =
        this.buildHoverCardRow('关系类型', linkType) +
        this.buildHoverCardRow('A端对象', fromName) +
        this.buildHoverCardRow('Z端对象', toName) +
        this.buildHoverCardRow('风险等级', alarmLevel ? alarmLevelName(alarmLevel) : '正常');

      let detailHtml = '';
      if (linkType === '邻接端口') {
        detailHtml += this.buildHoverCardRow('A端设备', source.a_device || circuit.aDevName || '-') +
          this.buildHoverCardRow('A端接口', source.a_port || circuit.aIntfDescr || '-') +
          this.buildHoverCardRow('A端进程', source.a_kind ? String(source.a_kind).toUpperCase() + ' ' + (source.a_process_id || '') : '-') +
          this.buildHoverCardRow('A端地址', source.a_address || circuit.aIntfIp || '-') +
          this.buildHoverCardRow('Z端设备', source.z_device || circuit.bDevName || '-') +
          this.buildHoverCardRow('Z端接口', source.z_port || circuit.bIntfDescr || '-') +
          this.buildHoverCardRow('Z端进程', source.z_kind ? String(source.z_kind).toUpperCase() + ' ' + (source.z_process_id || '') : '-') +
          this.buildHoverCardRow('Z端地址', source.z_address || circuit.bIntfIp || '-') +
          this.buildHoverCardRow('Cost一致', source.cost_match === false ? '不一致' : source.cost_match === true ? '一致' : '-') +
          this.buildHoverCardRow('MTU一致', source.mtu_match === false ? '不一致' : source.mtu_match === true ? '一致' : '-') +
          this.buildHoverCardRow('认证一致', source.authentication_match === false ? '不一致' : source.authentication_match === true ? '一致' : '-') +
          this.buildHoverCardRow('BFD一致', source.bfd_match === false ? '不一致' : source.bfd_match === true ? '一致' : '-');
      } else if (linkType === '进程互引') {
        detailHtml += this.buildHoverCardRow('传播方向', (raw && raw.linkName) || (fromName + ' -> ' + toName)) +
          this.buildHoverCardRow('引用策略', source.policy || raw && raw.pointName || '-') +
          this.buildHoverCardRow('配置证据', source.text || '-') +
          this.buildHoverCardRow('业务含义', '同设备内 IGP 进程通过 import-route 产生路由传播');
      } else {
        detailHtml += this.buildHoverCardRow('关系名称', raw && (raw.linkName || raw.pointName) || '-') +
          this.buildHoverCardRow('业务含义', linkType === '对象图谱' ? '对象图谱中的引用关系' : '进程与对象之间的配置关系') +
          this.buildHoverCardRow('来源', 'RouteGuard 配置解析');
      }

      const reasons = Array.isArray(source.risk_reasons) && source.risk_reasons.length
        ? source.risk_reasons.map(function (r) { return '<div class="bnc-hover-card-alarm-line"><span>' + escapeHtml(r) + '</span></div>'; }).join('')
        : '<div class="bnc-hover-card-empty-mini">当前关系暂无链路侧稽核差异</div>';
      const bodyHtml =
        this.buildHoverCardSection('关系摘要', baseHtml, '2col') +
        this.buildHoverCardSection('配置与稽核数据', detailHtml, '2col') +
        this.buildHoverCardSection('问题说明', reasons);
      return {
        type: linkType,
        tone: tone,
        statusText: alarmLevel ? alarmLevelName(alarmLevel) : '正常',
        targetId: linkId,
        title: raw && (raw.linkName || raw.pointName) || (fromName + ' → ' + toName),
        subtitle: fromName + ' → ' + toName,
        bodyHtml: bodyHtml
      };
    }
    const perf = raw && raw.performance || {};
    const circuit = raw && raw.circuit || {};
    const fromName = circuit.aDevName || (linkElement && linkElement.getFromNode && linkElement.getFromNode() && linkElement.getFromNode().getName && linkElement.getFromNode().getName()) || '-';
    const toName = circuit.bDevName || (linkElement && linkElement.getToNode && linkElement.getToNode().getName && linkElement.getToNode().getName()) || '-';
    const linkId = raw && (raw.linkId || circuit.circuitId) || '';
    const alarmLevel = Number(raw && raw.alarmlevel) || 0;

    // 合并状态判定：以 box 中两端 endpoint 之间所有 twaver.Link 的实际数量为准
    // （Twaver 的 link.bundle 把 N 条独立 Link 合并显示，"+(10)" 数字来源于此）；
    // raw.sameLinks/diffLinks 仅是数据层 codes 的同质分组，与画布 bundle 数无关
    const bundledRaws = this._collectBundledLinkRaws(linkElement);
    if (bundledRaws.length > 1) {
      return this._buildAggregateLinkHoverCard(bundledRaws, fromName, toName);
    }

    // ── 1) 基本信息 ──
    const baseHtml =
      this.buildHoverCardRow('A 端', fromName) +
      this.buildHoverCardRow('Z 端', toName) +
      this.buildHoverCardRow('带宽', circuit.bandwidth || perf.bandwidth || '-') +
      this.buildHoverCardRow('链路类型', raw && raw.linkType || '-');

    // ── 2) 运行指标 ──
    const seedKey = linkId || (raw && raw.linkName) || (fromName + '|' + toName);
    const utilVal = perf.utilization !== undefined ? Number(perf.utilization) : (Math.max(Number(perf.inUtilization) || 0, Number(perf.outUtilization) || 0) || undefined);
    const utilSeries = mockMetricSeries(seedKey + '_util', utilVal !== undefined ? utilVal : 38, 20);
    const latencySeries = mockMetricSeries(seedKey + '_lat', perf.latency !== undefined ? Number(perf.latency) : 22, 20);
    const lossSeries = mockMetricSeries(seedKey + '_loss', perf.loss !== undefined ? Number(perf.loss) : 0.4, 20);
    const utilM = this.buildHoverCardMetric('利用率', utilVal, '%', utilSeries, { warnAt: 60, criticalAt: 85 });
    const latencyM = this.buildHoverCardMetric('时延', perf.latency, 'ms', latencySeries, { warnAt: 30, criticalAt: 60 });
    const lossM = this.buildHoverCardMetric('丢包', perf.loss, '%', lossSeries, { warnAt: 1, criticalAt: 5 });
    const metricsHtml = utilM.html + latencyM.html + lossM.html;
    const maxSev = Math.max(utilM.severity, latencyM.severity, lossM.severity);

    // ── 3) 告警 ──
    const buckets = { critical: 0, major: 0, minor: 0, warning: 0, info: 0 };
    if (alarmLevel > 0) {
      const t = alarmLevelTone(alarmLevel);
      if (buckets[t] !== undefined) buckets[t] = 1;
    }
    const alarmHtml = this.buildHoverCardAlarmSummary(buckets);

    // ── 4) 健康状态 ──
    const health = this.computeHealthState(maxSev, alarmLevel);
    const healthDetail = (function () {
      const parts = [];
      if (alarmLevel > 0) parts.push('告警 ' + alarmLevelName(alarmLevel));
      if (utilM.severity > 0) parts.push('利用率' + (utilM.severity === 2 ? '紧急' : '偏高'));
      if (latencyM.severity > 0) parts.push('时延' + (latencyM.severity === 2 ? '过大' : '偏高'));
      if (lossM.severity > 0) parts.push('丢包' + (lossM.severity === 2 ? '严重' : '偏高'));
      return parts.length ? parts.join(' · ') : '链路质量正常';
    })();
    const healthHtml = '<div class="bnc-hover-card-health">' +
      '<span class="bnc-hover-card-health-pill ' + health.tone + '">' + escapeHtml(health.label) + '</span>' +
      '<span class="bnc-hover-card-health-detail">' + escapeHtml(healthDetail) + '</span>' +
      '</div>';

    const bodyHtml =
      this.buildHoverCardSection('基本信息', baseHtml, '2col') +
      this.buildHoverCardSection('运行指标', metricsHtml) +
      this.buildHoverCardSection('告警 · 健康', alarmHtml + healthHtml);

    return {
      type: '链路',
      tone: health.tone,
      statusText: health.short,
      targetId: linkId,
      title: raw && (raw.linkName || circuit.circuitName) || (fromName + ' → ' + toName),
      subtitle: fromName + ' → ' + toName,
      bodyHtml: bodyHtml
    };
  };

  // 收集 box 中 from↔to 两端之间所有 twaver.Link 的 raw（含反向，因为链路是双向的）
  StandaloneBncTwaverTopo.prototype._collectBundledLinkRaws = function (linkElement) {
    if (!linkElement || !this.box) return [];
    // 关键：用 getFromAgent / getToAgent 取"当前可见的端点"
    // 当一端在折叠组里时，getFromNode 还是叶子设备，但 getFromAgent 是折叠组本身。
    // Twaver 的 link.bundle 视觉合并就是按 agent 配对的——多条链路只要 agent 配对相同就被合到 "+(N)"
    const visibleEndpoint = function (lk, side) {
      const agentGetter = side === 'from' ? lk.getFromAgent : lk.getToAgent;
      const nodeGetter  = side === 'from' ? lk.getFromNode  : lk.getToNode;
      const agent = agentGetter && agentGetter.call(lk);
      if (agent && agent.getId) return agent;
      return nodeGetter && nodeGetter.call(lk);
    };
    const fromVis = visibleEndpoint(linkElement, 'from');
    const toVis = visibleEndpoint(linkElement, 'to');
    if (!fromVis || !toVis) return [];
    const fromId = fromVis.getId && fromVis.getId();
    const toId = toVis.getId && toVis.getId();
    if (!fromId || !toId) return [];
    const raws = [];
    this.box.getDatas().forEach(function (data) {
      if (!(data instanceof twaver.Link)) return;
      const f = visibleEndpoint(data, 'from');
      const t = visibleEndpoint(data, 'to');
      if (!f || !t) return;
      const fId = f.getId && f.getId();
      const tId = t.getId && t.getId();
      // 双向链路：两端 id 配对即视为同一聚合（无 A→B vs B→A 之分）
      if ((fId === fromId && tId === toId) || (fId === toId && tId === fromId)) {
        const r = data.getClient && data.getClient('raw');
        if (r) raws.push(r);
      }
    });
    return raws;
  };

  // 合并链路 hover card：聚合 box 中所有 bundle 的 raw，做综合统计
  // 链路无方向（双向），不区分 A→Z / Z→A
  StandaloneBncTwaverTopo.prototype._buildAggregateLinkHoverCard = function (allLinks, fromName, toName) {
    const total = allLinks.length;
    // 性能数据补齐：raw.performance 为空时，从 _tooltipCache.linkPerf 按 circuitId 找；
    // 仍无则用 mockMetricSeries 按 linkId 生成兜底，避免显示成"无数据"
    const linkPerfCache = (this._tooltipCache && this._tooltipCache.linkPerf) || new Map();
    const resolvePerf = function (lk) {
      const raw = (lk && lk.performance) || {};
      const cid = (lk && (lk.circuit && lk.circuit.circuitId)) || (lk && lk.linkId) || '';
      const cached = cid && linkPerfCache.get && linkPerfCache.get(cid);
      const merged = Object.assign({}, cached || {}, raw);
      const seedKey = cid || (lk && lk.linkName) || ('link_' + Math.random());
      // 缺失字段用 mockMetricSeries 第一项填补
      if (merged.utilization == null && merged.inUtilization == null && merged.outUtilization == null) {
        const series = mockMetricSeries(seedKey + '_util', 38, 1);
        merged.utilization = series && series[0];
      }
      if (merged.latency == null) {
        const series = mockMetricSeries(seedKey + '_lat', 22, 1);
        merged.latency = series && series[0];
      }
      if (merged.loss == null) {
        const series = mockMetricSeries(seedKey + '_loss', 0.4, 1);
        merged.loss = series && series[0];
      }
      return merged;
    };

    const buckets = { critical: 0, major: 0, minor: 0, warning: 0, info: 0 };
    let bandwidthSum = 0, bandwidthHits = 0;
    let utilSum = 0, utilHits = 0, utilMax = 0;
    let latSum = 0, latHits = 0, latMax = 0;
    let lossSum = 0, lossHits = 0, lossMax = 0;
    allLinks.forEach(function (lk) {
      const lv = Number(lk && lk.alarmlevel) || 0;
      if (lv > 0) {
        const tone = alarmLevelTone(lv);
        if (buckets[tone] !== undefined) buckets[tone] += 1;
      }
      const c = lk && lk.circuit || {};
      const p = resolvePerf(lk);
      const bw = Number(c.bandwidth || p.bandwidth);
      if (Number.isFinite(bw) && bw > 0) { bandwidthSum += bw; bandwidthHits += 1; }
      const u = p.utilization !== undefined ? Number(p.utilization)
        : Math.max(Number(p.inUtilization) || 0, Number(p.outUtilization) || 0);
      if (Number.isFinite(u) && u >= 0) { utilSum += u; utilHits += 1; if (u > utilMax) utilMax = u; }
      const lat = Number(p.latency);
      if (Number.isFinite(lat) && lat >= 0) { latSum += lat; latHits += 1; if (lat > latMax) latMax = lat; }
      const loss = Number(p.loss);
      if (Number.isFinite(loss) && loss >= 0) { lossSum += loss; lossHits += 1; if (loss > lossMax) lossMax = loss; }
    });
    const utilAvg = utilHits ? Math.round(utilSum / utilHits) : 0;
    const latAvg = latHits ? Math.round(latSum / latHits) : 0;
    const lossAvg = lossHits ? +(lossSum / lossHits).toFixed(2) : 0;
    const totalAlarms = buckets.critical + buckets.major + buckets.minor + buckets.warning + buckets.info;
    const maxAlarmLevel = buckets.critical ? 1 : buckets.major ? 2 : buckets.minor ? 3 : buckets.warning ? 4 : buckets.info ? 5 : 0;
    // 链路类型 / 第一条 circuit 名称（用于摘要展示）
    const firstLink = allLinks[0] || {};
    const firstCircuit = firstLink.circuit || {};
    const linkType = firstLink.linkType || '-';

    // 性能阈值 → 状态色
    const utilState = utilMax >= 85 ? 'critical' : utilMax >= 60 ? 'warning' : 'ok';
    const latState  = latMax >= 60  ? 'critical' : latMax >= 30  ? 'warning' : 'ok';
    const lossState = lossMax >= 5  ? 'critical' : lossMax >= 1  ? 'warning' : 'ok';
    const perfHasCritical = utilState === 'critical' || latState === 'critical' || lossState === 'critical';
    const perfHasWarning  = utilState === 'warning' || latState === 'warning' || lossState === 'warning';

    // ─── 整体健康状态（统一逻辑，避免顶部 tone 与底部告警卡矛盾）───
    let healthLabel, healthTone, healthDetail;
    if (totalAlarms > 0) {
      const sevName = maxAlarmLevel === 1 ? '致命' : maxAlarmLevel === 2 ? '严重' : maxAlarmLevel === 3 ? '主要' : '次要';
      healthLabel = sevName + '告警';
      healthTone = maxAlarmLevel === 1 ? 'critical' : maxAlarmLevel === 2 ? 'major' : maxAlarmLevel === 3 ? 'minor' : 'warning';
      healthDetail = totalAlarms + ' / ' + total + ' 条链路告警';
    } else if (perfHasCritical) {
      healthLabel = '性能告警';
      healthTone = 'critical';
      healthDetail = '阈值超限';
    } else if (perfHasWarning) {
      healthLabel = '性能关注';
      healthTone = 'warning';
      healthDetail = '指标偏高';
    } else {
      healthLabel = '正常';
      healthTone = 'normal';
      healthDetail = total + ' 条链路全部正常';
    }

    // ─── 1) 链路摘要（紧凑 2-col，去掉冗余的 A/Z 端口名，已在 title 里）───
    const summaryHtml =
      this.buildHoverCardRow('链路条数', total + ' 条（双向）') +
      this.buildHoverCardRow('总带宽', bandwidthHits ? formatBandwidth(bandwidthSum) : '-') +
      this.buildHoverCardRow('链路类型', linkType) +
      this.buildHoverCardRow('告警链路', totalAlarms + ' / ' + total + ' 条');

    // ─── 2) 综合性能 —— 双数字（最大 / 均值）显式标注 + 阈值条 + 状态 pill ───
    // 单条卡片结构：
    //   ┌─ 利用率 ──────────────  [关注] ┐
    //   │  最大 39%        均值 31%       │
    //   │  ▓▓▓▓▓░░░░░ (warn 60% · crit 85%) │
    //   └──────────────────────────────┘
    const stateLabel = { ok: '正常', warning: '关注', critical: '紧急' };
    const aggMetric = function (label, maxVal, avgVal, unit, stateClass, warnAt, critAt) {
      const maxNum = Number(maxVal);
      const pctOnBar = critAt > 0 ? Math.max(2, Math.min(100, (maxNum / critAt) * 100)) : 0;
      const warnPos = critAt > 0 ? Math.min(100, (warnAt / critAt) * 100) : 0;
      return '<div class="bnc-hover-agg-metric ' + stateClass + '">' +
        '<div class="bnc-hover-agg-metric-head">' +
          '<span class="bnc-hover-agg-metric-label">' + escapeHtml(label) + '</span>' +
          '<span class="bnc-hover-agg-metric-state ' + stateClass + '">' + stateLabel[stateClass] + '</span>' +
        '</div>' +
        '<div class="bnc-hover-agg-metric-stats">' +
          '<div class="bnc-hover-agg-metric-stat">' +
            '<em>最大</em>' +
            '<strong>' + escapeHtml(String(maxVal)) + '<i>' + escapeHtml(unit) + '</i></strong>' +
          '</div>' +
          '<div class="bnc-hover-agg-metric-stat secondary">' +
            '<em>均值</em>' +
            '<strong>' + escapeHtml(String(avgVal)) + '<i>' + escapeHtml(unit) + '</i></strong>' +
          '</div>' +
        '</div>' +
        '<div class="bnc-hover-agg-metric-bar">' +
          '<div class="bnc-hover-agg-metric-bar-fill" style="width:' + pctOnBar.toFixed(1) + '%"></div>' +
          '<div class="bnc-hover-agg-metric-bar-thresh" style="left:' + warnPos.toFixed(1) + '%" title="阈值 ' + warnAt + unit + '"></div>' +
        '</div>' +
        '<div class="bnc-hover-agg-metric-thresh-text">阈值 ' + warnAt + unit + ' / ' + critAt + unit + '</div>' +
      '</div>';
    };
    const metricsHtml =
      aggMetric('利用率', Math.round(utilMax), utilAvg, '%',  utilState, 60, 85) +
      aggMetric('时延',   Math.round(latMax),  latAvg,  ' ms', latState, 30, 60) +
      aggMetric('丢包',   lossMax.toFixed(2),  lossAvg.toFixed(2), '%', lossState, 1, 5);

    // ─── 3) 健康汇总（一个状态行，不再混合"无告警绿条 + 性能关注橙 pill"造成视觉矛盾）───
    // 统一只用一个 health pill：tone 已综合告警 + 性能两维度
    let detailParts = [];
    if (totalAlarms > 0) {
      const partList = [];
      if (buckets.critical) partList.push(buckets.critical + ' 致命');
      if (buckets.major) partList.push(buckets.major + ' 严重');
      if (buckets.minor) partList.push(buckets.minor + ' 主要');
      if (buckets.warning) partList.push(buckets.warning + ' 次要');
      detailParts.push(partList.join(' · '));
    }
    if (perfHasCritical || perfHasWarning) {
      const perfList = [];
      if (lossState !== 'ok') perfList.push('丢包' + (lossState === 'critical' ? '严重' : '偏高'));
      if (utilState !== 'ok') perfList.push('利用率' + (utilState === 'critical' ? '紧急' : '偏高'));
      if (latState !== 'ok') perfList.push('时延' + (latState === 'critical' ? '过大' : '偏高'));
      if (perfList.length) detailParts.push(perfList.join(' · '));
    }
    if (!detailParts.length) detailParts.push(total + ' 条链路全部正常');

    const healthHtml = '<div class="bnc-hover-card-health" data-tone="' + healthTone + '">' +
      '<span class="bnc-hover-card-health-pill ' + healthTone + '">' + escapeHtml(healthLabel) + '</span>' +
      '<span class="bnc-hover-card-health-detail">' + escapeHtml(detailParts.join(' / ')) + '</span>' +
      '</div>';

    const bodyHtml =
      this.buildHoverCardSection('链路摘要', summaryHtml, '2col') +
      this.buildHoverCardSection('综合性能（均值/最大）', metricsHtml) +
      this.buildHoverCardSection('健康汇总', healthHtml);

    // subtitle 与顶部 tone 一致——不再说"全部正常"当性能告警时
    const subtitleStateText = totalAlarms > 0
      ? (totalAlarms + ' 条告警')
      : (perfHasCritical ? '性能告警' : perfHasWarning ? '性能关注' : '全部正常');

    return {
      type: '聚合链路',
      tone: healthTone,
      statusText: healthLabel,
      targetId: firstLink.linkId || firstCircuit.circuitId || '',
      title: fromName + ' ⇄ ' + toName,
      subtitle: total + ' 条链路 · ' + (bandwidthHits ? formatBandwidth(bandwidthSum) : '带宽未知') + ' · ' + subtitleStateText,
      bodyHtml: bodyHtml
    };
  };

  StandaloneBncTwaverTopo.prototype.buildGroupHoverCard = function (groupId) {
    const allGroups = (this.topoData && this.topoData.nodes) || [];
    const allPoints = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const allLinks = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    const group = allGroups.find(function (item) { return item.pointId === groupId; });
    if (!group) return null;

    // 收集 group 下递归所有 group / point id
    const childGroupsByParent = new Map();
    allGroups.forEach(function (g) {
      if (!childGroupsByParent.has(g.pPointId)) childGroupsByParent.set(g.pPointId, []);
      childGroupsByParent.get(g.pPointId).push(g);
    });
    const myGroupIds = new Set();
    const collect = function (gid) {
      myGroupIds.add(gid);
      (childGroupsByParent.get(gid) || []).forEach(function (cg) { collect(cg.pointId); });
    };
    collect(groupId);
    const myPoints = allPoints.filter(function (p) { return myGroupIds.has(p.pPointId); });
    const myPointIdSet = new Set(myPoints.map(function (p) { return p.pointId; }));

    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const childProcessGroups = allGroups.filter(function (g) { return myGroupIds.has(g.pointId) && (g.hierarchyLevel === 3 || g.processKey); });
      const childDeviceGroups = allGroups.filter(function (g) { return myGroupIds.has(g.pointId) && (g.hierarchyLevel === 2 || (g.deviceId && !g.processKey)); });
      const objectBuckets = myPoints.reduce(function (m, p) {
        const k = p.objectKind || 'object';
        m[k] = (m[k] || 0) + 1;
        return m;
      }, {});
      const relatedLinks = allLinks.filter(function (l) { return myPointIdSet.has(l.fId) || myPointIdSet.has(l.tId); });
      const linkBuckets = relatedLinks.reduce(function (m, l) {
        const k = l.linkType || '关系';
        m[k] = (m[k] || 0) + 1;
        return m;
      }, {});
      const nodeAlarmMapRg = new Map((((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).map(function (item) {
        return [item.pointId, Number(item.alarmlevel) || 0];
      }));
      const riskObjects = myPoints.filter(function (p) { return nodeAlarmMapRg.has(p.pointId); }).length;
      const baseHtml =
        this.buildHoverCardRow('分组层级', group.hierarchyLevel ? '第 ' + group.hierarchyLevel + ' 层' : '地市') +
        this.buildHoverCardRow('设备数', childDeviceGroups.length || '-') +
        this.buildHoverCardRow('进程数', childProcessGroups.length || '-') +
        this.buildHoverCardRow('风险对象', riskObjects);
      const objectHtml =
        this.buildHoverCardRow('进程对象', objectBuckets.process || 0) +
        this.buildHoverCardRow('接口对象', objectBuckets.interface || 0) +
        this.buildHoverCardRow('路由策略', objectBuckets.policy || 0) +
        this.buildHoverCardRow('地址前缀', objectBuckets.prefix || 0);
      const relationHtml =
        this.buildHoverCardRow('邻接端口', linkBuckets['邻接端口'] || 0) +
        this.buildHoverCardRow('进程互引', linkBuckets['进程互引'] || 0) +
        this.buildHoverCardRow('对象引用', linkBuckets['对象图谱'] || 0) +
        this.buildHoverCardRow('进程对象', linkBuckets['进程对象'] || 0);
      return {
        type: 'RouteGuard分组',
        tone: riskObjects ? 'major' : 'normal',
        statusText: riskObjects ? '有风险' : '正常',
        targetId: groupId,
        title: getGroupShortName(group.pointName || group.pointId),
        subtitle: '地市 / 设备 / 进程 / 对象聚合视图',
        bodyHtml:
          this.buildHoverCardSection('分组摘要', baseHtml, '2col') +
          this.buildHoverCardSection('对象构成', objectHtml, '2col') +
          this.buildHoverCardSection('关系构成', relationHtml, '2col')
      };
    }

    // ── 1) 资源统计：按"直接子分组"or"设备属性 devProp"两种维度 ──
    const directChildGroups = childGroupsByParent.get(groupId) || [];
    let resourceRows;
    if (directChildGroups.length > 0) {
      // 有直接子分组：按子分组名分类
      resourceRows = directChildGroups.map(function (cg) {
        const subIds = new Set();
        const collect2 = function (id) { subIds.add(id); (childGroupsByParent.get(id) || []).forEach(function (c) { collect2(c.pointId); }); };
        collect2(cg.pointId);
        const cnt = allPoints.filter(function (p) { return subIds.has(p.pPointId); }).length;
        return { name: getGroupShortName(cg.pointName || cg.pointId), count: cnt };
      }).filter(function (r) { return r.count > 0; });
    } else {
      // 无子分组：按 devProp 聚合
      const propMap = new Map();
      myPoints.forEach(function (p) {
        const dp = (p.device && p.device.devProp) || p.devProp || '其他';
        propMap.set(dp, (propMap.get(dp) || 0) + 1);
      });
      resourceRows = Array.from(propMap.entries()).map(function (e) { return { name: e[0], count: e[1] }; });
    }
    resourceRows.sort(function (a, b) { return b.count - a.count; });
    const resTotal = resourceRows.reduce(function (s, r) { return s + r.count; }, 0);
    const resourceHtml = resourceRows.length
      ? '<div class="bnc-hover-card-stat-grid">' +
          resourceRows.slice(0, 8).map(function (r) {
            return '<div class="bnc-hover-card-stat-item"><span class="lbl">' + escapeHtml(r.name) + '</span><span class="num">' + r.count + '</span></div>';
          }).join('') +
        '</div>' + '<div class="bnc-hover-card-stat-total">合计 <strong>' + resTotal + '</strong> 个设备</div>'
      : '<div class="bnc-hover-card-empty-mini">无下属设备</div>';

    // ── 2) 网元健康状态分布 ──
    const nodeAlarmMap = new Map(((this.$store.state.mcn.alarmData && this.$store.state.mcn.alarmData.nodeData) || []).map(function (item) {
      return [item.pointId, Number(item.alarmlevel) || 0];
    }));
    const perfMap = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
    const nodeHealth = { normal: 0, attention: 0, abnormal: 0 };
    let maxNodeAlarmLevel = 0;
    myPoints.forEach(function (p) {
      const lv = nodeAlarmMap.get(p.pointId) || 0;
      const perf = perfMap.get(p.pointId) || {};
      const cpu = Number(perf.cpuRatio) || 0;
      const mem = Number(perf.memRatio) || 0;
      const metricBad = cpu >= 60 || mem >= 60;
      if (lv === 1 || lv === 2 || cpu >= 85 || mem >= 85) nodeHealth.abnormal += 1;
      else if (lv === 3 || lv === 4 || metricBad) nodeHealth.attention += 1;
      else nodeHealth.normal += 1;
      if (lv > 0 && (maxNodeAlarmLevel === 0 || lv < maxNodeAlarmLevel)) maxNodeAlarmLevel = lv;
    });
    const nodeHealthHtml = '<div class="bnc-hover-card-health-row">' +
      '<span class="bnc-hover-card-health-cell ok"><i class="dot"></i>正常 <strong>' + nodeHealth.normal + '</strong></span>' +
      '<span class="bnc-hover-card-health-cell warning"><i class="dot"></i>关注 <strong>' + nodeHealth.attention + '</strong></span>' +
      '<span class="bnc-hover-card-health-cell critical"><i class="dot"></i>异常 <strong>' + nodeHealth.abnormal + '</strong></span>' +
      '</div>';

    // ── 3) 链路健康分布 ──
    const myLinks = allLinks.filter(function (l) {
      return myPointIdSet.has(l.fId) || myPointIdSet.has(l.tId);
    });
    const linkHealth = { normal: 0, attention: 0, abnormal: 0 };
    let maxLinkAlarmLevel = 0;
    myLinks.forEach(function (l) {
      const lv = Number(l.alarmlevel) || 0;
      const perf = l.performance || {};
      const util = Math.max(Number(perf.utilization) || 0, Number(perf.inUtilization) || 0, Number(perf.outUtilization) || 0);
      const loss = Number(perf.loss) || 0;
      if (lv === 1 || lv === 2 || util >= 85 || loss >= 5) linkHealth.abnormal += 1;
      else if (lv === 3 || lv === 4 || util >= 60) linkHealth.attention += 1;
      else linkHealth.normal += 1;
      if (lv > 0 && (maxLinkAlarmLevel === 0 || lv < maxLinkAlarmLevel)) maxLinkAlarmLevel = lv;
    });
    const linkHealthHtml = myLinks.length === 0
      ? '<div class="bnc-hover-card-empty-mini">该分组暂无链路</div>'
      : '<div class="bnc-hover-card-health-row">' +
        '<span class="bnc-hover-card-health-cell ok"><i class="dot"></i>正常 <strong>' + linkHealth.normal + '</strong></span>' +
        '<span class="bnc-hover-card-health-cell warning"><i class="dot"></i>关注 <strong>' + linkHealth.attention + '</strong></span>' +
        '<span class="bnc-hover-card-health-cell critical"><i class="dot"></i>异常 <strong>' + linkHealth.abnormal + '</strong></span>' +
        '</div>';

    // ── 4) 综合状态：取节点告警 / 链路告警 最严重的等级 ──
    const overallMaxLv = Math.min(maxNodeAlarmLevel || 999, maxLinkAlarmLevel || 999);
    const overallSeverity = (nodeHealth.abnormal > 0 || linkHealth.abnormal > 0) ? 2 : ((nodeHealth.attention > 0 || linkHealth.attention > 0) ? 1 : 0);
    const health = this.computeHealthState(overallSeverity, overallMaxLv === 999 ? 0 : overallMaxLv);

    // ── 5) 在线用户数 ──
    // 分组里若含承载用户的网元（OLT / UP / DCGW / FW / SW / HOST），把"在线用户 + 24h 趋势"
    // 作为第一栏的醒目卡片（云资源池强需求：池内 DCGW/FW/SW/HOST 共享同一份计数，按池去重后总和）
    let userMetricHtml = '';
    let userCountTotal = 0;
    const hasUserCarry = myPoints.some(function (p) { return p.userCarrying && p.userCarrying.eligible; });
    if (hasUserCarry && this.computeGroupUserCount) {
      userCountTotal = this.computeGroupUserCount(groupId) || 0;
      if (userCountTotal > 0) {
        // 24h 趋势：围绕 userCountTotal ±15% 波动，末点对齐当前值
        const seed = (function (s) { let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return Math.abs(h); })(groupId + '_userTrend');
        const trend = [];
        for (let h = 0; h < 24; h++) {
          const drift = Math.sin((seed + h) * 0.27) * 0.12;
          const jit   = (((seed * (h + 5)) % 13) - 6) * 0.01;
          trend.push(Math.max(0, Math.round(userCountTotal * (1 + drift + jit))));
        }
        trend[23] = userCountTotal;
        const userM = this.buildHoverCardMetric('在线用户数 · 近 24h', userCountTotal, ' 人', trend, { color: '#7c3aed' });
        userMetricHtml = userM.html;
      }
    }

    const bodyHtml =
      (userMetricHtml ? this.buildHoverCardSection('用户承载', userMetricHtml) : '') +
      this.buildHoverCardSection('资源统计', resourceHtml) +
      this.buildHoverCardSection('网元健康', nodeHealthHtml) +
      this.buildHoverCardSection('链路健康', linkHealthHtml);

    return {
      type: '分组',
      tone: health.tone,
      statusText: health.short,
      targetId: groupId,
      title: getGroupShortName(group.pointName || group.pointId),
      subtitle: '层级 ' + (this.getGroupLevel(groupId) + 1) + ' · ' + myPoints.length + ' 设备 · ' + myLinks.length + ' 链路' +
                (userCountTotal > 0 ? ' · ' + (userCountTotal >= 1e4 ? (userCountTotal / 1e4).toFixed(1) + '万' : userCountTotal) + ' 用户' : ''),
      bodyHtml: bodyHtml
    };
  };

  StandaloneBncTwaverTopo.prototype.renderContextMenu = function () {
    if (!this.contextMenu.visible || !this.contextMenu.menu.length) {
      this.$refs.contextMenuHost.innerHTML = '';
      return;
    }
    // 估算菜单尺寸（每条 ~28px + section 头 + divider）后边界翻转定位
    const items = this.contextMenu.menu;
    const estW = 220;
    const estH = items.reduce(function (sum, it) {
      if (it && it.divider) return sum + 9;
      if (it && it.section) return sum + 22;
      return sum + 30;
    }, 8);
    const placed = placeFloating(
      { x: this.contextMenu.x, y: this.contextMenu.y },
      { w: estW, h: estH },
      { offset: 0 }
    );
    const lis = items.map(function (item, index) {
      if (item && item.divider) return '<li class="bnc-context-menu-divider"></li>';
      if (item && item.section) return '<li class="bnc-context-menu-section">' + escapeHtml(item.section) + '</li>';
      const cls = ['bnc-context-menu-item'];
      if (item.disabled) cls.push('is-disabled');
      if (item.danger) cls.push('is-danger');
      // iconHtml 优先（用于 SVG 内联）；否则 icon 走 emoji/文本
      const iconInner = item.iconHtml ? item.iconHtml : (item.icon ? escapeHtml(item.icon) : '');
      const icon = '<span class="bnc-context-menu-icon">' + iconInner + '</span>';
      const shortcut = item.shortcut ? '<span class="bnc-context-menu-shortcut">' + escapeHtml(item.shortcut) + '</span>' : '';
      const badge = item.badge ? '<span class="bnc-context-menu-badge">' + escapeHtml(String(item.badge)) + '</span>' : '';
      const dataAction = item.disabled ? '' : 'data-action="context-menu" data-value="' + index + '"';
      return '<li class="' + cls.join(' ') + '" ' + dataAction + '>' +
        icon +
        '<span class="bnc-context-menu-label">' + escapeHtml(item.label) + '</span>' +
        shortcut +
        badge +
        '</li>';
    }).join('');
    this.$refs.contextMenuHost.innerHTML =
      '<ul class="bnc-context-menu is-visible" style="left:' + placed.left + 'px;top:' + placed.top + 'px">' + lis + '</ul>';
  };

  StandaloneBncTwaverTopo.prototype.renderLoading = function () {
    this.$refs.loadingHost.innerHTML = this.loading ? '' +
      '<div class="bnc-loading-mask"><div class="bnc-spinner"></div><span>数据加载中</span></div>' : '';
  };

  StandaloneBncTwaverTopo.prototype.seedWindowGlobals = function () {
    const self = this;
    window.topoLib = {
      exportTopoImg: function () { return self.exportTopoImg(); },
      refreshTopoData: function () { return self.refreshTopoData(); },
      resetTopoPosition: function () { return self.resetTopoPosition(); },
      autoLayoutTopology: function () { return self.autoLayoutTopology(); },
      openGroupRuleDialog: function () { return self.openGroupRuleDialog(); },
      resetTopoRules: function () { return self.resetTopoRules(); },
      restoreDesignRules: function () { return self.restoreDesignRules(); },
      saveCurrentAsDefault: function () { return self.saveCurrentAsDefault(); },
      clearUserDefaultRules: function () { return self.clearUserDefaultRules(); },
      printDesignRules: function () { return self.printDesignRules(); },
      diagnose: function () { return self.diagnose(); },
      toPrevTopo: function () { return self.toPrevTopo(); },
      toggleNodeFold: function (pointId) { return self.toggleNodeFold(pointId); }
    };
    window.$bncTwaverStandalone = this;
  };

  StandaloneBncTwaverTopo.prototype.handleGlobalClick = function (event) {
    try {
      const target = event.target;
      if (!target || !this.network || !this.network.getView) return;
      if (target.closest && target.closest('.alarm-panel,.bnc-context-menu,.group-rule-panel')) return;
      const view = this.network.getView();
      view.tabIndex = 0;
      view.focus();
    } catch (error) {
      console.error(error);
    }
  };

  StandaloneBncTwaverTopo.prototype.created = function () {
    const queryObj = parseQueryObject();
    this.$store.commit('updateNodeId', queryObj.nodeId || '');
    // 默认地市规则与全工程其它页面一致: URL ?city → 共享地市过滤 (RG.getCityFilter, 即
    // localStorage rg.cityFilter) → '' (全部/全省)。不再硬编码 地市DX。
    const _sharedCity = (window.RG && window.RG.getCityFilter) ? (window.RG.getCityFilter() || '') : '';
    this.$store.state.topo.city = queryObj.city || _sharedCity || '';
    this.$store.state.topo.dmapTopoType = queryObj.dmapTopoType || '';
    this.$store.state.topo.servtype = queryObj.servtype || '';
    this.$store.state.topo.ruleName = queryObj.ruleName || '';
    this.$store.state.topo.vgId = queryObj.vgId || '';
  };

  StandaloneBncTwaverTopo.prototype.mounted = async function () {
    const resPer = await this.getPermission();
    if (resPer && resPer.length > 0) {
      const lvList = resPer[0].cityList.map(function (item) { return Number(item.nodelvl); });
      const lvListMin = Math.min.apply(null, lvList);
      const authLv = Number(resPer[0].authNode.nodelvl);
      if (authLv < lvListMin) {
        this.$store.state.mcn.authInfo = {
          auth: '省份',
          showProvince: resPer[0].authNode,
          showCity: resPer[0].cityList
        };
      } else {
        const city = resPer[0].cityList.filter(function (item) {
          return item.city === resPer[0].authNode.city;
        });
        this.$store.state.mcn.authInfo = { auth: '地市', showCity: city };
        this.$store.state.topo.city = city[0] ? city[0].city : '';
      }
    }
    this.authInfo = this.$store.state.mcn.authInfo;
    if (this.$store.state.mcn.authInfo.auth === '省份') {
      this.provinceList = this.$store.state.mcn.authInfo.showCity.slice();
      this.provinceList.unshift({ city: '全省', nodeId: '' });
    } else {
      this.provinceList = this.$store.state.mcn.authInfo.showCity.slice();
    }
    const currentCity = this.$store.state.topo.city;
    const initialIndex = Math.max(0, this.provinceList.findIndex(function (item) {
      return (item.city === currentCity) || (!currentCity && item.city === '全省');
    }));
    this.isActiveP = initialIndex;
    this.activeCityIndex = initialIndex;
    this.seedWindowGlobals();
    this._alarmNodeImageUnwatch = this.$watch(
      () => JSON.stringify(this.$store.state.mcn.alarmData.nodeData || []),
      () => this.updateAlarmNodeImages()
    );
    await this.bootstrap();
  };

  StandaloneBncTwaverTopo.prototype.init = async function () {
    this.mountShell();
    this.created();
    await this.mounted();
  };

  StandaloneBncTwaverTopo.prototype.getNetUserId = function () {
    return window.sessionStorage.getItem('zy-netuser-id') || 'admin';
  };

  StandaloneBncTwaverTopo.prototype.getPermission = async function () {
    const mockSource = await this.fetchMockSourceData();
    const cityList = (mockSource.topoData.nodes || [])
      .filter(function (item) {
        return item.pPointId === mockSource.topoData.fullVgId;
      })
      .map(function (item, index) {
        const nodeId = String(item.pointId || '').split('_').pop() || item.pointId;
        return {
          city: item.pointName,
          citySeq: index + 1,
          isUserAuth: 'Y',
          nodeCode: nodeId,
          nodeId: nodeId,
          nodelvl: '3',
          parentId: 'NOD0004'
        };
      });
    return [
      {
        authNode: { city: '', nodeCode: 'NOD0004', nodeId: 'NOD0004', nodeName: '全省', nodelvl: '1', parentId: '' },
        cityList: cityList
      }
    ];
  };

  StandaloneBncTwaverTopo.prototype.getVbrasDataSimple = async function () {
    const mockSource = await this.fetchMockSourceData();
    const mcnData = mockSource.mcnData || {};
    const cpDevList = Array.isArray(mcnData.cpDevList) ? mcnData.cpDevList.slice() : [];
    const upDevList = Array.isArray(mcnData.upDevList) ? mcnData.upDevList.slice() : [];
    const chanStatusList = Array.isArray(mcnData.chanStatusList) ? mcnData.chanStatusList.slice() : [];
    this.$store.state.mcn.cpDevList = cpDevList;
    this.$store.state.mcn.upDevList = upDevList;
    this.$store.state.mcn.chanStatusList = chanStatusList;
    return { cpDevList: cpDevList, upDevList: upDevList };
  };

  StandaloneBncTwaverTopo.prototype.bootstrap = async function () {
    this.loading = true;
    this.renderLoading();
    // 性能打点 (window.RG_PERF !== false 时输出): 看清切城/首屏各阶段耗时, 便于定向优化。
    const _t0 = _perfNow();
    let _tp = _t0;
    const _t = {};
    const _mk = (k) => { const n = _perfNow(); _t[k] = Math.round(n - _tp); _tp = n; };
    try {
      await this.getVbrasDataSimple();
      await this.loadRuntimeConfig();
      await this.loadJumpUrlConfig();
      await this.loadTopoMeta();
      await this.loadTopoRule();
      _mk('data');
      // 团队基线规则：在 loadTopoData / initTopo 之前异步拉一次 YAML，
      // 让首次打开（无 localStorage）的用户直接应用 routeguard-twaver-topology-rules.yaml。
      await this.loadGroupRulesFromYaml();
      _mk('rulesYaml');
      await this.loadTopoPosition();
      _mk('position');
      await this.loadTopoData();
      _mk('buildData');
      await this.initTopo();
      _mk('initTopo');
    } catch (error) {
      this.$message.error(error && error.message ? error.message : 'BNC 拓扑加载失败');
      console.error(error);
    } finally {
      this.loading = false;
      this.render();
      if (_perfEnabled()) {
        _t.total = Math.round(_perfNow() - _t0);
        const pts = (this.topoData && this.topoData.points || []).length;
        const lnk = (this.topoData && this.topoData.links || []).length;
        try { console.info('[RG perf] bootstrap ms=' + JSON.stringify(_t) + ' points=' + pts + ' links=' + lnk); } catch (e) {}
      }
    }
  };

  StandaloneBncTwaverTopo.prototype.loadRuntimeConfig = async function () {
    this.$store.state.mcn.devOffAlarmType = 'offline';
    this.devlineshowValue = true;
    this.devnameShowValue = true;
    this.$store.state.mcn.devlineshowValue = true;
    this.$store.state.mcn.devnameShowValue = true;
    this.$store.state.topo.canvasStyle.showLegend = true;
  };

  StandaloneBncTwaverTopo.prototype.loadJumpUrlConfig = async function () {
    this.$store.state.mcn.devViewUrlConfig = '';
    this.$store.state.mcn.cirViewUrlConfig = '';
  };

  StandaloneBncTwaverTopo.prototype.loadTopoMeta = async function () {
    this.topoId = 'mcndmap_fight_standalone_2C';
    this.$store.state.topo.topoId = this.topoId;
  };

  StandaloneBncTwaverTopo.prototype.loadTopoRule = async function () {
    const records = [
      { priority: '1', ruleId: '2C_PROV', ruleName: '全省作战地图2C', topoId: this.topoId },
      { priority: '2', ruleId: '2C_QD', ruleName: '青岛作战地图2C', topoId: this.topoId },
      { priority: '2', ruleId: '2C_JN', ruleName: '济南作战地图2C', topoId: this.topoId },
      { priority: '2', ruleId: '2C_ZZ', ruleName: '枣庄作战地图2C', topoId: this.topoId }
    ];
    if (this.$store.state.topo.vgId) {
      this.vgId = this.$store.state.topo.vgId;
      this.topoRule = records.find((item) => item.ruleId === this.vgId) || records[0];
    } else if (this.$store.state.topo.ruleName) {
      this.topoRule = records.find((item) => item.ruleName === this.$store.state.topo.ruleName) || records[0];
      this.vgId = this.topoRule.ruleId;
    } else {
      this.topoRule = records[0];
      this.vgId = this.topoRule.ruleId;
    }
    this.$store.state.topo.curVgId = this.vgId;
    this.$store.state.topo.historyVgIds = [this.vgId];
  };

  StandaloneBncTwaverTopo.prototype.loadTopoPosition = async function () {
    const mockSource = await this.fetchMockSourceData();
    this.mockPositionMap = {};
    (mockSource.positionData || []).forEach((item) => {
      if (item && item.pointId && item.pos) this.mockPositionMap[item.pointId] = item.pos;
    });
    this.mockPositionScale = mockSource.positionData && mockSource.positionData[0] && mockSource.positionData[0].pos
      ? Number(mockSource.positionData[0].pos.scale) || null
      : null;
    this.positions = [];
    this.savedZoom = this.mockPositionScale;
  };

  StandaloneBncTwaverTopo.prototype.fetchMockSourceData = async function () {
    if (this.mockSourceData) return this.mockSourceData;
    let sourceData;
    try {
      if (window.BNCTWAVER_TOPO_DATA && window.BNCTWAVER_TOPO_DATA.__routeguardAdapter) {
        sourceData = window.BNCTWAVER_TOPO_DATA;
      } else {
        sourceData = await fetchYamlData(TOPO_DATA_URL);
      }
    } catch (error) {
      sourceData = window.BNCTWAVER_TOPO_DATA;
      if (!sourceData) throw error;
      console.warn(error);
    }
    if (!sourceData || !sourceData.topoData) {
      throw new Error('拓扑 YAML 数据缺少 topoData 节点');
    }
    this.mockSourceData = sourceData;
    if (sourceData.styleTokens) this._styleTokens = sourceData.styleTokens;
    return this.mockSourceData;
  };

  StandaloneBncTwaverTopo.prototype.getCanvasLogicalSize = function () {
    const rect = this.$refs.canvas ? this.$refs.canvas.getBoundingClientRect() : null;
    const width = rect && rect.width ? rect.width : 1920;
    const height = rect && rect.height ? rect.height : 1080;
    return { width: width, height: height };
  };

  StandaloneBncTwaverTopo.prototype.getMockPointLocation = function (pointId) {
    const pos = this.mockPositionMap[pointId];
    if (!pos) return null;
    const size = this.getCanvasLogicalSize();
    return {
      x: Math.round(Number(pos.posX || 0) * size.width),
      y: Math.round(Number(pos.posY || 0) * size.height)
    };
  };

  StandaloneBncTwaverTopo.prototype.decorateTopoPoint = function (item) {
    const point = Object.assign({}, item);
    const device = point.device || {};
    const pointName = String(point.pointName || '').toUpperCase();
    const devProp = String(device.devProp || '').toUpperCase();
    const devAlias = String(device.devAlias || '').toUpperCase();
    const vendorCode = normalizeVendorCode(device.vendor || device.vendorName || '');

    // 按 pointName 前缀纠正 device.city —— 修脏数据：源数据里部分 SDQD-... 设备的
    // device.city 被错填为"济南"，但 SDQD 前缀属青岛。规则按 city 字段分桶时
    // 会被分错。保留浅 device 副本后再覆写，避免污染原始 mock data。
    const NAME_PREFIX_TO_CITY = { SDJN: '济南', SDQD: '青岛', SDZZ: '枣庄' };
    const namePrefix = (pointName.match(/^([A-Z]{4})/) || [])[1];
    const expectedCity = namePrefix && NAME_PREFIX_TO_CITY[namePrefix];
    if (expectedCity && device.city && device.city !== expectedCity) {
      point.device = Object.assign({}, device, { city: expectedCity });
      // 同步纠正 point 顶层 city（如果有）
      if (point.city && point.city !== expectedCity) point.city = expectedCity;
    } else if (expectedCity && !device.city) {
      point.device = Object.assign({}, device, { city: expectedCity });
    }
    const updatedDevice = point.device || {};
    if (expectedCity && !point.city) point.city = expectedCity;
    // 后续启发式继续用更新后的 device
    void updatedDevice;

    if (device && pointName === 'CR') point.imgFlag = 'CR';
    else if (devProp.indexOf('BNC-UP') >= 0 || /_UP$/i.test(point.pointId)) {
      point.imgFlag = 'UP';
      point.flag = point.flag || ('UP|' + vendorCode);
    } else if (pointName.indexOf('OLT') >= 0) {
      point.imgFlag = 'olt';
      if (pointName === 'OLT') point.flag = 'oltExpand';
    } else if (pointName === 'SW' || devProp.indexOf('交换机') >= 0 || devAlias.indexOf('-SW') >= 0) {
      point.imgFlag = 'sw';
    } else if (devProp.indexOf('CP') >= 0 || devAlias.indexOf('CP') >= 0) {
      point.imgFlag = 'CP';
      point.flag = 'cpDev';
      point.masterSlaveStatus = point.masterSlaveStatus || (/(001|A)$/i.test(device.devAlias || device.devName || point.pointId) ? '主用' : '备用');
    }

    const location = this.getMockPointLocation(point.pointId);
    if (location) {
      point.x = location.x;
      point.y = location.y;
    } else if (typeof point.x !== 'number' || typeof point.y !== 'number') {
      const fallback = stringHash(point.pointId);
      const size = this.getCanvasLogicalSize();
      point.x = 120 + (fallback % Math.max(240, Math.round(size.width * 0.7)));
      point.y = 120 + (Math.floor(fallback / 97) % Math.max(240, Math.round(size.height * 0.7)));
    }

    // —— 在线用户数 mock：识别 OLT / UP / DCGW / FW / SW / HOST 6 类
    //    根据 pPointId 后缀（_olt / _up / _sw / _dcgw / _fw / _host）+ imgFlag + 设备名子串多维识别
    //    OLT 直接接入用户，量级最大（5k~50k）；UP 承载汇聚（1k~20k）；
    //    DCGW/FW/SW/HOST 在资源池里通常承载相同流量，量级中等（300~5k）
    point.userCarrying = (function () {
      const flag = String(point.imgFlag || '').toLowerCase();
      const pid  = String(point.pointId || '');
      const pidLower = pid.toLowerCase();
      const name = String(point.pointName || '').toUpperCase();
      const alias = String(device.devAlias || '').toUpperCase();
      const devProp = String(device.devProp || '').toUpperCase();
      // 多源信号：父分组 id 后缀 / imgFlag / 设备名 / 别名 / 设备属性
      const isOLT  = flag === 'olt' || /_olt(_|$)/i.test(pidLower)  || /OLT/.test(name)  || /OLT/.test(alias);
      const isUP   = flag === 'up'  || /_up(_|$)/i.test(pidLower)   || /BNC-UP|_UP\d?_/i.test(pid) || /-UP\d+/.test(name);
      // 云资源池四件套：DCGW / FW / SW / HOST 检测规则保持同等宽松度，
      // 都允许"pointId / pointName / alias 任一含目标关键字"命中——避免出现 DCGW 有
      // 用户数、FW/SW/HOST 没有的不一致体验。
      const isDCGW = /_dcgw(_|$)/i.test(pidLower) || /DCGW/i.test(name) || /DCGW/i.test(alias) || /DCGW/i.test(pid);
      const isFW   = /_fw(_|$)/i.test(pidLower)   || /\bFW\b/i.test(name) || /FW/i.test(alias) || /_FW(_|$)/i.test(pid);
      const isHOST = /_host(_|$)/i.test(pidLower) || /HOST/i.test(name) || /HOST/i.test(alias) || /HOST/i.test(pid);
      const isSW   = flag === 'sw'  || /_sw(_|$)/i.test(pidLower)   || /\bSW\b/i.test(name) || /SW/i.test(alias) || /_SW(_|$)/i.test(pid) || devProp.indexOf('交换机') >= 0;
      if (!(isOLT || isUP || isSW || isDCGW || isFW || isHOST)) return null;
      return { eligible: true, isOLT: isOLT, isUP: isUP, isSW: isSW, isDCGW: isDCGW, isFW: isFW, isHOST: isHOST };
    })();

    // —— CPU / 内存 mock：mock devPerf 覆盖不全，为每个点 stable 哈希构造 cpuRatio/memRatio
    //    供性能视图阈值过滤、hover card 趋势、看板"CPU>80%/内存>80%"计数共用
    point.mockPerf = (function () {
      const s = String(point.pointId || '');
      let h = 0;
      for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
      h = Math.abs(h);
      // 分布：~10% 高负载 (80~99%)，~20% 中负载 (60~80%)，其余 5~60%
      const bucket = h % 100;
      let cpu, mem;
      if (bucket < 10)      { cpu = 80 + (h % 20);  mem = 75 + ((h >> 4) % 25); }
      else if (bucket < 30) { cpu = 60 + (h % 20);  mem = 55 + ((h >> 4) % 25); }
      else                  { cpu = 5  + (h % 55);  mem = 10 + ((h >> 4) % 50); }
      return { cpuRatio: cpu, memRatio: mem, portRatio: 30 + ((h >> 8) % 50) };
    })();

    return point;
  };

  // 在线用户数样本：基于 pointId 哈希 + 类型规则计算"虚拟稳定"在线数
  //   - OLT: 5,000 ~ 50,000
  //   - UP : 1,000 ~ 20,000
  //   - DCGW/FW/SW/HOST 同资源池内同值——用"父分组 id"作为共享 key
  //   - 其他类型：null（不参与统计 / 不上色）
  function _userCountForPoint(point, pPointIdLookup) {
    if (!point || !point.userCarrying || !point.userCarrying.eligible) return null;
    const seed = String(point.pointId || '');
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
    h = Math.abs(h);
    const carrying = point.userCarrying;
    if (carrying.isOLT) return 5000 + (h % 45001);
    if (carrying.isUP)  return 1000 + (h % 19001);
    // 资源池共享：DCGW/FW/SW/HOST 同 pPointId 共用一份计数
    const poolKey = String(point.pPointId || 'orphan');
    let poolHash = 0;
    for (let i = 0; i < poolKey.length; i++) poolHash = ((poolHash << 5) - poolHash + poolKey.charCodeAt(i)) | 0;
    return 300 + (Math.abs(poolHash) % 4701);
  }
  // 暴露到原型上，便于其它方法访问
  StandaloneBncTwaverTopo.prototype._userCountForPoint = function (point) {
    return _userCountForPoint(point);
  };
  // 分组在线用户总和：
  //   - OLT/UP 各自独立累加；
  //   - DCGW/FW/SW/HOST 同 pPointId 视为同一资源池，只计第一台
  StandaloneBncTwaverTopo.prototype.computeGroupUserCount = function (groupId) {
    if (!groupId || !this.topoData) return 0;
    const groups = this.topoData.nodes || [];
    const points = this.filterVisiblePoints(this.topoData.points || []);
    const groupIds = new Set();
    const collect = function (gid) {
      groupIds.add(gid);
      groups.filter(function (g) { return g.pPointId === gid; }).forEach(function (g) { collect(g.pointId); });
    };
    collect(groupId);
    // 资源池去重 key（DCGW/FW/SW/HOST 同池只计一次）
    const seenPools = new Set();
    let total = 0;
    points.forEach(function (p) {
      if (!groupIds.has(p.pPointId)) return;
      if (!p.userCarrying || !p.userCarrying.eligible) return;
      const u = _userCountForPoint(p);
      if (u == null) return;
      if (p.userCarrying.isOLT || p.userCarrying.isUP) {
        total += u;
      } else {
        const poolKey = String(p.pPointId || 'orphan') + '|' +
          (p.userCarrying.isDCGW ? 'DCGW' : p.userCarrying.isFW ? 'FW' : p.userCarrying.isSW ? 'SW' : 'HOST');
        if (seenPools.has(poolKey)) return;
        seenPools.add(poolKey);
        total += u;
      }
    });
    return total;
  };

  StandaloneBncTwaverTopo.prototype.decorateTopoLink = function (item) {
    const firstCircuit = item.circuit || (item.sameLinks || []).find(function (linkItem) {
      return linkItem && linkItem.circuit;
    });
    const circuit = Object.assign({
      circuitId: item.linkId,
      circuitName: item.linkName,
      aDevName: item.fId,
      bDevName: item.tId,
      aIntfDescr: '',
      bIntfDescr: ''
    }, firstCircuit && firstCircuit.circuit ? firstCircuit.circuit : firstCircuit || {});

    // mock 字段缺失时根据 linkId 哈希生成稳定的"虚拟"性能数据（利用率 / 带宽 / 时延 / 丢包 / 流量）
    const perf = Object.assign({}, item.performance || {});
    const seed = String(item.linkId || (circuit && circuit.circuitId) || item.linkName || (item.fId + '-' + item.tId));
    const h = (function (s) {
      let x = 0;
      for (let i = 0; i < s.length; i++) x = ((x << 5) - x + s.charCodeAt(i)) | 0;
      return Math.abs(x);
    })(seed);
    const lv = Number(item.alarmlevel) || 0;
    // —— 带宽（Mbps）：mock 没值时按 linkType + hash 在 100M / 1G / 10G / 40G / 100G / 400G 中挑一档
    //                  linkType=lg（聚合链路）偏向大带宽，普通链路也保留一定大带宽比例，
    //                  这样在拓扑里能看出明显的"骨干粗 / 接入细"对比
    const BW_TIERS = [100, 1000, 10000, 40000, 100000, 400000];
    const BW_LABELS = ['100Mbps', '1Gbps', '10Gbps', '40Gbps', '100Gbps', '400Gbps'];
    const isLg = item.linkType === 'lg';
    // 偏置：聚合链路偏 3..5 档（10G ~ 400G）；普通链路偏 0..4 档
    const tierIdx = isLg ? (3 + (h % 3)) : (h % 5);
    const bwMbps = BW_TIERS[tierIdx];
    const bwLabel = BW_LABELS[tierIdx];
    const hasRealBW = (circuit && circuit.bandwidth && circuit.bandwidth !== '' && circuit.bandwidth !== '0.0') ||
                      (perf.bandwidth != null && perf.bandwidth !== '');
    if (!hasRealBW) {
      perf.bandwidth = bwLabel;
      if (circuit && (circuit.bandwidth == null || circuit.bandwidth === '' || circuit.bandwidth === '0.0')) {
        circuit.bandwidth = bwLabel;
      }
    }
    // 缓存 Mbps 数值，方便流量视图直接取
    perf.bandwidthMbps = (function () {
      const raw = (circuit && circuit.bandwidth) || perf.bandwidth || bwLabel;
      const m = String(raw).match(/^([\d.]+)\s*([KMGT]?)(bps|B)?$/i);
      if (!m) return bwMbps;
      const n = Number(m[1]) || 0;
      const u = (m[2] || '').toUpperCase();
      if (u === 'T') return n * 1e6;
      if (u === 'G') return n * 1e3;
      if (u === 'M') return n;
      if (u === 'K') return n / 1e3;
      return n / 1e3;
    })();
    // —— 利用率：mock 没值时由 hash 生成；告警链路负载更高
    const hasRealUtil = (perf.utilization != null && perf.utilization !== '') ||
                        (perf.inUtilization != null && perf.inUtilization !== '') ||
                        (perf.outUtilization != null && perf.outUtilization !== '');
    if (!hasRealUtil) {
      const base = 5 + (h % 80);
      const bias = lv >= 4 ? ((h >> 4) % 25) : lv >= 2 ? ((h >> 4) % 12) : 0;
      const util = Math.min(99, base + bias);
      const split = (h >> 8) % 6;
      const inU  = Math.max(1, Math.min(99, util - split));
      const outU = Math.max(1, Math.min(99, util + split));
      perf.utilization = util;
      perf.inUtilization = inU;
      perf.outUtilization = outU;
    }
    // —— 流量绝对值（Mbps）：从利用率 × 带宽计算，便于流量视图标签呈现
    perf.inFlowMbps  = Math.round(perf.bandwidthMbps * (Number(perf.inUtilization) || 0) / 100);
    perf.outFlowMbps = Math.round(perf.bandwidthMbps * (Number(perf.outUtilization) || 0) / 100);
    // 时延 / 丢包
    if (perf.latency == null) perf.latency = lv >= 4 ? (12 + (h % 80)) : lv >= 2 ? (5 + (h % 30)) : (1 + (h % 8));
    if (perf.loss == null)    perf.loss    = lv >= 4 ? +(((h % 50) / 10).toFixed(1)) : 0;

    return Object.assign({}, item, {
      lineWidth: item.linkType === 'lg' ? 4 : 3,
      sameLinks: Array.isArray(item.sameLinks) ? item.sameLinks : [],
      diffLinks: Array.isArray(item.diffLinks) ? item.diffLinks : [],
      circuit: circuit,
      performance: perf,
      alarmlevel: Number(item.alarmlevel) || 0
    });
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleFieldValue = function (point, field) {
    const device = point && point.device || {};
    const fieldName = field || 'devName';
    const values = {
      city: device.city || point.city || point.cityName,
      devProp: device.devProp || point.devProp || point.pointName,
      dcLocationName: device.dcLocationName || point.dcLocationName || device.roomName || device.machineRoom,
      ipPoolGroup: device.ipPoolGroup || point.ipPoolGroup || device.ippoolinfo || device.ipPoolInfo,
      devName: device.devName || point.devName || device.devAlias || point.pointName || point.pointId
    };
    return values[fieldName] !== undefined ? values[fieldName] : (device[fieldName] !== undefined ? device[fieldName] : point[fieldName]);
  };

  StandaloneBncTwaverTopo.prototype.matchesGroupRule = function (point, rule, defaultField) {
    const currentRule = rule || {};
    const fieldValue = String(this.getGroupRuleFieldValue(point, currentRule.field || defaultField || 'devName') || '');
    const ruleValue = String(currentRule.value || '');
    if (!ruleValue) return false;
    if (currentRule.type === 'regex') {
      return new RegExp(ruleValue, 'i').test(fieldValue);
    }
    if (currentRule.type === 'equals') {
      return fieldValue.toLowerCase() === ruleValue.toLowerCase();
    }
    return fieldValue.toLowerCase().indexOf(ruleValue.toLowerCase()) >= 0;
  };

  StandaloneBncTwaverTopo.prototype.isNamedAutoGroupRule = function (card) {
    if (!card || !this.shouldAutoGroupCard(card) || !this.getEffectiveGroupRuleField(card) || !card.name) return false;
    const genericField = this.getGenericAutoGroupField(card);
    const fieldLabel = this.getGroupRuleFieldLabel(this.getEffectiveGroupRuleField(card));
    const genericNames = new Set([fieldLabel, '新分组', '未命名分组', '分组', '地市', '资源池', '设备属性', '机房名称', '设备名称']);
    if (genericField) return false;
    return !genericNames.has(String(card.name).trim());
  };

  StandaloneBncTwaverTopo.prototype.getGenericAutoGroupField = function (card) {
    const name = String(card && card.name || '').trim();
    const genericFieldsByName = {
      '地市': 'city',
      '资源池': 'ipPoolGroup',
      '资源池名称': 'ipPoolGroup',
      '设备属性': 'devProp',
      '机房': 'dcLocationName',
      '机房名称': 'dcLocationName',
      '设备名称': 'devName'
    };
    return genericFieldsByName[name] || '';
  };

  StandaloneBncTwaverTopo.prototype.getEffectiveGroupRuleField = function (card) {
    return this.getGenericAutoGroupField(card) || (card && card.field) || '';
  };

  StandaloneBncTwaverTopo.prototype.isGenericAutoGroupCard = function (card) {
    return !!this.getGenericAutoGroupField(card);
  };

  StandaloneBncTwaverTopo.prototype.shouldAutoGroupCard = function (card) {
    return !!(card && (card.autoGroup !== false || this.isGenericAutoGroupCard(card)));
  };

  StandaloneBncTwaverTopo.prototype.isExcludedByGroupRule = function (point, group) {
    const devName = String(this.getGroupRuleFieldValue(point, 'devName') || '');
    if (group && group.includeNameRegex && !(new RegExp(group.includeNameRegex, 'i').test(devName))) return true;
    if (group && group.excludeNameRegex && new RegExp(group.excludeNameRegex, 'i').test(devName)) return true;
    return false;
  };

  StandaloneBncTwaverTopo.prototype.getAdjacentPointIds = function (topoData) {
    const adjacency = new Map();
    const addEdge = function (fromId, toId) {
      if (!fromId || !toId) return;
      if (!adjacency.has(fromId)) adjacency.set(fromId, []);
      if (!adjacency.has(toId)) adjacency.set(toId, []);
      adjacency.get(fromId).push(toId);
      adjacency.get(toId).push(fromId);
    };
    (topoData && topoData.links || []).forEach(function (link) {
      addEdge(link.fId || link.fromId || link.sourceId || link.aPointId, link.tId || link.toId || link.targetId || link.zPointId);
      (link.sameLinks || []).forEach(function (sameLink) {
        addEdge(sameLink.fId || sameLink.fromId || sameLink.sourceId || sameLink.aPointId || link.fId, sameLink.tId || sameLink.toId || sameLink.targetId || sameLink.zPointId || link.tId);
      });
      (link.diffLinks || []).forEach(function (diffLink) {
        addEdge(diffLink.fId || diffLink.fromId || diffLink.sourceId || diffLink.aPointId || link.fId, diffLink.tId || diffLink.toId || diffLink.targetId || diffLink.zPointId || link.tId);
      });
    });
    return adjacency;
  };

  StandaloneBncTwaverTopo.prototype.getDefaultGroupRuleConfig = function () {
    // 默认规则直接复用 routeguard-twaver-topology-rules.yaml 同一份结构（用户在设计规则
    // 对话框里拖出的当前布局）。YAML 文件丢失 / 解析失败时回落到这份内置硬
    // 编码副本。修改时建议先改 YAML 再回灌到这里，保持两份同步。
    return {
  "version": 3,
  "hideOrphans": true,
  "propertyIconRules": [
    { "property": "objectKind", "value": "process",   "iconKey": "igpProcess" },
    { "property": "objectKind", "value": "interface", "iconKey": "interfaceObj" },
    { "property": "objectKind", "value": "policy",    "iconKey": "routePolicy" },
    { "property": "objectKind", "value": "prefix",    "iconKey": "routePrefix" },
    { "property": "devProp", "value": "OLT",  "iconKey": "OLT" },
    { "property": "devProp", "value": "SW",   "iconKey": "SW" },
    { "property": "devProp", "value": "UP",   "iconKey": "UP" },
    { "property": "devProp", "value": "MAR",  "iconKey": "FW" },
    { "property": "devProp", "value": "FW",   "iconKey": "FW" },
    { "property": "devProp", "value": "HOST", "iconKey": "Server" }
  ],
  "groups": [
    {
      "id": "group-1778786999109",
      "name": "地市",
      "field": "city",
      "autoGroup": false,
      "fallbackGroup": "其他",
      "matchRules": [
        {
          "type": "contains",
          "field": "devProp",
          "value": ""
        }
      ],
      "includeNameRegex": "",
      "excludeNameRegex": "",
      "includeAdjacent": {
        "enabled": false,
        "devProps": [],
        "nameRegex": ""
      },
      "children": [
        {
          "id": "group-1778787025330",
          "name": "资源池",
          "field": "devProp",
          "autoGroup": false,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [
            {
              "id": "group-1778787040106",
              "name": "HOST",
              "field": "devProp",
              "autoGroup": true,
              "fallbackGroup": "其他",
              "matchRules": [
                {
                  "type": "contains",
                  "field": "devProp",
                  "value": ""
                }
              ],
              "includeNameRegex": "",
              "excludeNameRegex": "",
              "includeAdjacent": {
                "enabled": false,
                "devProps": [],
                "nameRegex": ""
              },
              "children": [],
              "layout": {
                "x": 12,
                "y": 12,
                "width": 220,
                "height": 95
              },
              "iconKey": "groupCluster"
            },
            {
              "id": "group-1778787068343",
              "name": "SW",
              "field": "devProp",
              "autoGroup": true,
              "fallbackGroup": "其他",
              "matchRules": [
                {
                  "type": "contains",
                  "field": "devProp",
                  "value": ""
                }
              ],
              "includeNameRegex": "",
              "excludeNameRegex": "",
              "includeAdjacent": {
                "enabled": false,
                "devProps": [],
                "nameRegex": ""
              },
              "children": [],
              "layout": {
                "x": 12,
                "y": 117,
                "width": 220,
                "height": 95
              },
              "iconKey": "groupCluster"
            },
            {
              "id": "group-1778787082646",
              "name": "DCGW",
              "field": "devProp",
              "autoGroup": true,
              "fallbackGroup": "其他",
              "matchRules": [
                {
                  "type": "contains",
                  "field": "devProp",
                  "value": ""
                }
              ],
              "includeNameRegex": "",
              "excludeNameRegex": "",
              "includeAdjacent": {
                "enabled": false,
                "devProps": [],
                "nameRegex": ""
              },
              "children": [],
              "layout": {
                "x": 12,
                "y": 222,
                "width": 219,
                "height": 95
              },
              "iconKey": "groupCluster"
            },
            {
              "id": "group-1778787094104",
              "name": "FW",
              "field": "devProp",
              "autoGroup": true,
              "fallbackGroup": "其他",
              "matchRules": [
                {
                  "type": "contains",
                  "field": "devProp",
                  "value": ""
                }
              ],
              "includeNameRegex": "",
              "excludeNameRegex": "",
              "includeAdjacent": {
                "enabled": false,
                "devProps": [],
                "nameRegex": ""
              },
              "children": [],
              "layout": {
                "x": 249,
                "y": 222,
                "width": 220,
                "height": 95
              },
              "iconKey": "groupCluster"
            }
          ],
          "layout": {
            "x": 12,
            "y": 12,
            "width": 505,
            "height": 385
          },
          "iconKey": "CPMaster"
        },
        {
          "id": "group-1778787133257",
          "name": "CR",
          "field": "devProp",
          "autoGroup": false,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "equals",
              "field": "devProp",
              "value": "CR"
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 36,
            "y": 409,
            "width": 220,
            "height": 95
          },
          "iconKey": "cpCombo"
        },
        {
          "id": "group-1778787177613",
          "name": "MCR",
          "field": "devProp",
          "autoGroup": true,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 278,
            "y": 409,
            "width": 220,
            "height": 95
          },
          "iconKey": "cpCombo"
        },
        {
          "id": "group-1778787194855",
          "name": "UP",
          "field": "devProp",
          "autoGroup": true,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 36,
            "y": 522,
            "width": 220,
            "height": 95
          },
          "iconKey": "upCombo"
        },
        {
          "id": "group-1778787216486",
          "name": "UMER",
          "field": "devProp",
          "autoGroup": true,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 278,
            "y": 521,
            "width": 220,
            "height": 95
          },
          "iconKey": "merCombo"
        },
        {
          "id": "group-1778787232596",
          "name": "MER",
          "field": "devProp",
          "autoGroup": true,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 524,
            "y": 519,
            "width": 220,
            "height": 95
          },
          "iconKey": "merCombo"
        },
        {
          "id": "group-1778787252771",
          "name": "MAR",
          "field": "devProp",
          "autoGroup": true,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": true,
            "devProps": [
              "OLT"
            ],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 37,
            "y": 633,
            "width": 220,
            "height": 95
          },
          "subGroup": {
            "enabled": true,
            "field": "loopNum"
          },
          "iconKey": "marCombo"
        },
        {
          "id": "group-1778787297959",
          "name": "SW",
          "field": "devProp",
          "autoGroup": false,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": "交换机"
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 280,
            "y": 636,
            "width": 220,
            "height": 95
          },
          "iconKey": "marCombo"
        },
        {
          "id": "group-1778787327375",
          "name": "OLT",
          "field": "devProp",
          "autoGroup": true,
          "fallbackGroup": "其他",
          "matchRules": [
            {
              "type": "contains",
              "field": "devProp",
              "value": ""
            }
          ],
          "includeNameRegex": "",
          "excludeNameRegex": "",
          "includeAdjacent": {
            "enabled": false,
            "devProps": [],
            "nameRegex": ""
          },
          "children": [],
          "layout": {
            "x": 36,
            "y": 748,
            "width": 220,
            "height": 95
          },
          "iconKey": "OLTExp"
        }
      ],
      "layout": {
        "x": 24,
        "y": 23,
        "width": 778,
        "height": 1013
      },
      "iconKey": "groupCity"
    }
  ]
};
  };

  /**
   * 同步加载设计规则：构造函数阶段调用。优先级：
   *   1. localStorage（用户本机自定义，最高）
   *   2. getDefaultGroupRuleConfig() 硬编码默认（兜底）
   * 团队级 YAML 基线（routeguard-twaver-topology-rules.yaml）由 loadGroupRulesFromYaml() 异步加载，
   * 在 bootstrap 阶段调用——这是为了让构造期能立刻拿到一份可用的规则，再在异步路径
   * 里用 YAML 覆盖（仅当 localStorage 没值时）。
   */
  StandaloneBncTwaverTopo.prototype.loadGroupRuleConfig = function () {
    try {
      const saved = window.localStorage.getItem(this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules');
      if (saved) {
        const parsed = JSON.parse(saved);
        // v1 → v2 迁移
        if (parsed && parsed.version !== 2 && parsed.version !== 3 && Array.isArray(parsed.levels)) {
          return this.normalizeGroupRuleConfig(this.migrateGroupRuleConfigToV2(parsed));
        }
        return this.normalizeGroupRuleConfig(parsed);
      }
    } catch (error) {
      console.warn('设计规则读取失败，使用默认规则：', error);
    }
    return this.getDefaultGroupRuleConfig();
  };

  /**
   * 异步加载 YAML 基线规则文件，在 bootstrap 阶段调用。
   *
   * 同步语义（hash-based 自动刷新）：
   *   - 每次加载都 fetch YAML 原文本，计算 stringHash。
   *   - 与 localStorage 里上次应用的 YAML hash 对比：
   *       - 不同（说明 YAML 文件被改过 / 第一次加载）→ 用 YAML 内容覆盖 localStorage
   *         规则，并把新 hash 写回，runtime 直接用 YAML 的解析结果。
   *       - 相同 → 不动 localStorage，沿用构造期 loadGroupRuleConfig 读到的值（可能
   *         是用户自己用"应用"按钮在 YAML 之上做的本地小调整）。
   *
   * 效果：admin 改 routeguard-twaver-topology-rules.yaml 任何一处，下一次刷新就自动同步到所有人
   * 的 localStorage，无需 console 手清；用户自己在对话框里做的临时调整在 YAML 没改
   * 时持久保留，YAML 改动后被新基线覆盖（设计上视为 "团队规则优先"）。
   */
  StandaloneBncTwaverTopo.prototype.loadGroupRulesFromYaml = async function () {
    const HASH_KEY = 'routeguard-twaver-topology::yaml-rules-hash';
    try {
      const response = await fetch(GROUP_RULES_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error('YAML fetch failed: HTTP ' + response.status);
      const yamlText = await response.text();
      const yamlHash = String(stringHash(yamlText));
      const appliedHash = window.localStorage.getItem(HASH_KEY);
      const savedRules = window.localStorage.getItem(this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules');
      if (appliedHash === yamlHash && savedRules) {
        // YAML 未变 + localStorage 还在 → 沿用 loadGroupRuleConfig 已经读出的值
        return;
      }
      const config = JSON.parse(yamlText);
      this.groupRuleConfig = this.normalizeGroupRuleConfig(config);
      window.localStorage.setItem(this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules', JSON.stringify(this.groupRuleConfig));
      window.localStorage.setItem(HASH_KEY, yamlHash);
      if (appliedHash && appliedHash !== yamlHash && this.$message && this.$message.info) {
        // 仅在"YAML 真的变了（不是第一次加载）"时才提示，避免首次进来就弹消息
        this.$message.info('设计规则已从 routeguard-twaver-topology-rules.yaml 自动更新');
      }
    } catch (error) {
      // YAML 文件不存在 / 解析失败 → 静默回退到构造期已设置的硬编码默认值 + localStorage
      console.info('YAML 规则同步失败，沿用本地规则：', error && error.message);
    }
  };

  /**
   * 规范化配置：补齐 propertyIconRules、card.iconKey 等新字段，无破坏性
   */
  StandaloneBncTwaverTopo.prototype.normalizeGroupRuleConfig = function (config) {
    if (!config || typeof config !== 'object') return this.getDefaultGroupRuleConfig();
    if (typeof config.hideOrphans !== 'boolean') config.hideOrphans = true;
    if (!Array.isArray(config.propertyIconRules)) config.propertyIconRules = [];
    const walk = function (cards) {
      if (!Array.isArray(cards)) return;
      cards.forEach(function (c) {
        if (typeof c.iconKey === 'undefined') c.iconKey = '';
        if (!c.includeAdjacent || typeof c.includeAdjacent !== 'object') c.includeAdjacent = { enabled: false, devProps: [], nameRegex: '' };
        if (!c.subGroup || typeof c.subGroup !== 'object') c.subGroup = { enabled: false, field: '', fallbackGroup: '' };
        if (Array.isArray(c.children)) walk(c.children);
      });
    };
    walk(config.groups);
    return config;
  };

  StandaloneBncTwaverTopo.prototype.hasActiveGroupRuleConfig = function () {
    const config = this.groupRuleConfig;
    return !!(config && Array.isArray(config.groups) && config.groups.length);
  };

  StandaloneBncTwaverTopo.prototype.saveGroupRuleConfig = function () {
    try {
      window.localStorage.setItem(this.groupRuleStorageKey, JSON.stringify(this.groupRuleConfig));
    } catch (error) {
      console.warn('分组规则保存失败：', error);
    }
  };

  StandaloneBncTwaverTopo.prototype.openGroupRuleDialog = function () {
    this.normalizeGroupRuleSelection();
    this.groupRuleDialogVisible = true;
    this.renderGroupRuleDialog();
  };

  /**
   * 设计规则的"图标 / 属性图标"等不影响分组结构的小调整：
   * 不重新跑 applyChildrenCards，仅刷新节点图标 + 分组覆盖层 + 资源树
   */
  StandaloneBncTwaverTopo.prototype.applyDesignRulesAndRefresh = function () {
    if (this.updateAlarmNodeImages) this.updateAlarmNodeImages();
    if (this.renderHtmlGroupOverlays) this.renderHtmlGroupOverlays();
    if (this.renderResTree) this.renderResTree();
  };

  /**
   * 资源树小图标渲染：复用 genPointBg 的解析（带告警变体）
   */
  StandaloneBncTwaverTopo.prototype.renderTreePointIcon = function (point, perfHot) {
    if (!point) return '<span class="bnc-rtree-node-icon">🖥</span>';
    try {
      const bg = this.genPointBg(point);
      const url = bg && bg.img;
      if (url) {
        return '<span class="bnc-rtree-node-icon"><img src="' + escapeHtml(url) + '" class="bnc-rtree-node-img" alt="" />' +
          (perfHot ? '<span class="bnc-rtree-node-hot">🔥</span>' : '') +
          '</span>';
      }
    } catch (e) {}
    return '<span class="bnc-rtree-node-icon">' + (perfHot ? '🔥' : '🖥') + '</span>';
  };

  /**
   * 资源树分组图标 —— 与折叠分组卡片用同一套图标解析链：
   *   ① group.status (主用/备用) → CPMaster/CPSlave
   *   ② findGroupCardIconKey   设计规则手选
   *   ③ autoDetectGroupIconKey 地市/MAR/机房/同类设备群组
   *   ④ 兜底 emoji
   */
  StandaloneBncTwaverTopo.prototype.renderTreeGroupIcon = function (group, isCity) {
    if (!group) return '<span class="bnc-rtree-group-icon">' + (isCity ? '🏙' : '📁') + '</span>';
    try {
      const innerLevel = this.computeGroupMaxAlarmLevel(group.pointId);
      let url = null;
      if (group.status === '主用')      url = ASSETS.cpMaster;
      else if (group.status === '备用') url = ASSETS.cpSlave;
      if (!url) {
        let key = this.findGroupCardIconKey ? this.findGroupCardIconKey(group.pointId) : '';
        if (!key && this.autoDetectGroupIconKey) key = this.autoDetectGroupIconKey(group.pointId);
        if (key) url = resolveIconUrl(key, innerLevel);
      }
      if (url) {
        return '<span class="bnc-rtree-group-icon"><img src="' + escapeHtml(url) + '" class="bnc-rtree-node-img" alt="" /></span>';
      }
    } catch (e) {}
    return '<span class="bnc-rtree-group-icon">' + (isCity ? '🏙' : '📁') + '</span>';
  };

  /**
   * 给定分组 pointId，向下递归取所有子节点的最高告警等级（1~5，0=无告警）
   * 1=致命 是最高，所以"最高"的数字最小
   */
  StandaloneBncTwaverTopo.prototype.computeGroupMaxAlarmLevel = function (groupId) {
    if (!groupId || !this.topoData) return 0;
    const groups = this.topoData.nodes || [];
    const points = this.topoData.points || [];
    const nodeAlarmMap = new Map(
      (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).map(function (a) {
        return [a.pointId, Number(a.alarmlevel) || 0];
      })
    );
    const groupIds = new Set();
    const collect = function (gid) {
      groupIds.add(gid);
      groups.filter(function (g) { return g.pPointId === gid; }).forEach(function (g) { collect(g.pointId); });
    };
    collect(groupId);
    // mock 约定：5=紧急(最严重) → 1=不重要；所以"最严重"= 最大数字
    let highest = 0;
    points.forEach(function (p) {
      if (!groupIds.has(p.pPointId)) return;
      const lv = nodeAlarmMap.get(p.pointId);
      if (lv && lv > highest) highest = lv;
    });
    return highest;
  };

  /**
   * 找出某分组在设计规则中匹配的 card.iconKey
   * 通过分组深度 + 分组的 ipPoolGroup/devProp 等字段反推不可靠，简化策略：
   * 按分组 pointName 在 cards 树中按 name 匹配（对自动分组场景，分组名 = 字段值）
   */
  /**
   * 自动匹配分组图标 —— 优先级：
   * ① 状态字段（status='主用'/'备用'） → CPMaster/CPSlave （已在 collapsed 渲染处先判，不在此重复）
   * ② 地市层（pPointId === fullVgId） → groupCity
   * ③ IGP 进程组 (hierarchyLevel=3 或带 processKey 标记) → igpGroup
   * ④ 卡名 === 'MAR' → groupMar
   * ⑤ 卡名包含 '机房' 或字段是 dcLocationName → groupRoom
   * ⑥ 子节点都是同一类设备 → groupCluster
   * 返回 ICON_LIBRARY 中的 iconKey 或 ''（让上层走兜底）
   */
  StandaloneBncTwaverTopo.prototype.autoDetectGroupIconKey = function (groupId) {
    if (!this.topoData) return '';
    const groups = this.topoData.nodes || [];
    const points = this.topoData.points || [];
    const fullVgId = this.topoData.fullVgId;
    const group = groups.find(function (g) { return g.pointId === groupId; });
    if (!group) return '';
    // 地市层（顶层）
    if (!group.pPointId || group.pPointId === fullVgId) return 'groupCity';
    // IGP 进程组（adapter 标记 hierarchyLevel=3 + processKey）— 按 processId 染色
    if (group.hierarchyLevel === 3 || group.processKey) {
      const pid = group.processId != null ? group.processId : (String(group.processKey || '').split('-').pop() || '');
      return pid ? ('igpGroup:' + pid) : 'igpGroup';
    }
    const name = String(group.pointName || '').trim();
    if (/^MAR$/i.test(name)) return 'groupMar';
    if (/机房/.test(name)) return 'groupRoom';
    // 同类设备群组：递归收集所有 points 的 devProp，若都属于同一类（≥3 个设备）→ cluster
    const myGroupIds = new Set();
    const collect = (gid) => {
      myGroupIds.add(gid);
      groups.filter(function (g) { return g.pPointId === gid; }).forEach(function (cg) { collect(cg.pointId); });
    };
    collect(groupId);
    const myPoints = points.filter(function (p) { return myGroupIds.has(p.pPointId); });
    if (myPoints.length >= 3) {
      const propSet = new Set(myPoints.map(function (p) {
        return (p.device && p.device.devProp) || p.devProp || '';
      }).filter(Boolean));
      if (propSet.size === 1) return 'groupCluster';
    }
    return '';
  };

  StandaloneBncTwaverTopo.prototype.findGroupCardIconKey = function (groupId) {
    if (!this.groupRuleConfig || !groupId || !this.topoData) return '';
    const groups = this.topoData.nodes || [];
    const groupMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));
    const group = groupMap.get(groupId);
    if (!group) return '';
    // 计算从根到该分组的层级链（地市 → ... → 当前），层级深度 = 链长 - 1
    const chain = [];
    let cur = group;
    while (cur && cur.pPointId && cur.pPointId !== this.topoData.fullVgId) {
      chain.unshift(cur);
      cur = groupMap.get(cur.pPointId);
    }
    if (cur) chain.unshift(cur);
    // 在 cards 中按层级路径匹配：第 i 层在第 i 层 cards 中找名字匹配的 card
    let cards = this.groupRuleConfig.groups || [];
    let lastIconKey = '';
    const self = this;
    for (let i = 0; i < chain.length; i++) {
      const node = chain[i];
      const matched = cards.find(function (c) {
        // autoGroup 模式：分组名是字段值；非 autoGroup：直接看 card.name
        return c.name === node.pointName;
      });
      if (matched) {
        if (matched.iconKey) lastIconKey = matched.iconKey;
        cards = matched.children || [];
      } else {
        // 同层 autoGroup card 的 iconKey 适用于所有按字段拆出的子分组（例：地市 卡
        // iconKey=groupCity 适用于 济南/青岛/枣庄）。这里用 shouldAutoGroupCard 而不是
        // 原本的 c.autoGroup 直读——配置文件常见 autoGroup:false 但 name="地市"/"资源池"
        // 走 genericFieldsByName 的隐式 autoGroup，旧实现会判错，跳过整条 iconKey 链。
        const autoCard = cards.find(function (c) { return self.shouldAutoGroupCard(c); });
        if (autoCard && autoCard.iconKey) lastIconKey = autoCard.iconKey;
        cards = autoCard ? (autoCard.children || []) : [];
      }
    }
    return lastIconKey;
  };

  // 把当前 _displayLevel 写入 localStorage，刷新后还原同一级别
  StandaloneBncTwaverTopo.prototype._persistDisplayLevel = function () {
    try {
      if (!window.localStorage) return;
      const v = this._displayLevel;
      if (v == null) window.localStorage.removeItem('routeguard-twaver-topology::display-level');
      else window.localStorage.setItem('routeguard-twaver-topology::display-level', String(v));
    } catch (e) {}
  };

  /**
   * 呈现级别：折叠 depth > N 的所有分组；N 为空表示全部展开
   * depth 0 = 地市；1 = 分组；以此类推
   */
  StandaloneBncTwaverTopo.prototype.applyDisplayLevel = function () {
    const N = this._displayLevel;
    if (!this.topoData || !this.topoData.nodes) return;
    const groups = this.topoData.nodes;
    const fullVgId = this.topoData.fullVgId;
    const depthOf = (gid) => {
      let d = 0;
      const map = new Map(groups.map(function (g) { return [g.pointId, g]; }));
      let cur = map.get(gid);
      while (cur && cur.pPointId && cur.pPointId !== fullVgId) {
        d += 1;
        cur = map.get(cur.pPointId);
      }
      return d;
    };
    if (N === null || N === undefined) {
      // 展开全部
      this.collapsedGroupCards = {};
    } else {
      // 「呈现 N 级」语义：只显示前 N 层 → 折叠 depth >= N - 1
      // N=1: 折叠 depth>=0（全部含城市），看到 3 个城市图标
      // N=2: 折叠 depth>=1（池及更深），城市展开，看到池图标
      // N=3: 折叠 depth>=2，仅 devProp 折叠
      const foldThreshold = N - 1;
      const target = {};
      groups.forEach((g) => {
        if (depthOf(g.pointId) >= foldThreshold) {
          target[g.pointId] = true;
        }
      });
      this.collapsedGroupCards = target;
    }
    // 关键：重跑自动布局，让折叠 group 占小尺寸 atom，整体压缩、消除空白；
    // 不加 silent，让 autoLayoutTopology 内置的 applyInitialViewport 把视口自适应到
    // 新的布局尺寸（呈现 1 级 / 2 级 / 3 级 / 全部展开 的 canvas 总宽差 5-10×）。
    if (this.autoLayoutTopology) {
      try { this.autoLayoutTopology({ silent: true }); } catch (e) {}
    }
    if (this.applyInitialViewport) {
      try { this.applyInitialViewport(); } catch (e) {}
    }
    if (this.renderHtmlGroupOverlays) this.renderHtmlGroupOverlays();
  };

  /**
   * 呈现层级选择器（下拉，放在顶部工具条；旧 segmented 控件已下线）
   */
  StandaloneBncTwaverTopo.prototype.renderDisplayLevelControl = function () {
    // 旧的画布右上角 host 不再渲染
    if (this.$refs.displayLevelHost) this.$refs.displayLevelHost.innerHTML = '';
    if (!this.$refs.levelSelectHost) return;
    if (!this.topoData || !this.topoData.nodes) {
      this.$refs.levelSelectHost.innerHTML = '';
      return;
    }
    const groups = this.topoData.nodes;
    const fullVgId = this.topoData.fullVgId;
    const groupMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));
    let maxDepth = 0;
    groups.forEach(function (g) {
      let d = 0;
      let cur = g;
      while (cur && cur.pPointId && cur.pPointId !== fullVgId) {
        d += 1;
        cur = groupMap.get(cur.pPointId);
      }
      if (d > maxDepth) maxDepth = d;
    });
    const N = this._displayLevel;
    const opts = ['<option value=""' + (N === null || N === undefined ? ' selected' : '') + '>全部展开</option>'];
    // 「呈现 N 级」可选 1 ~ maxDepth+1：N=1 全折叠到城市，N=maxDepth+1 等同全部展开
    for (let i = 1; i <= maxDepth + 1; i++) {
      opts.push('<option value="' + i + '"' + (Number(N) === i ? ' selected' : '') + '>呈现 ' + i + ' 级</option>');
    }
    this.$refs.levelSelectHost.innerHTML =
      '<label class="bnc-overlay-label">层级</label>' +
      '<select class="bnc-overlay-select" id="level-select">' + opts.join('') + '</select>';
    const sel = this.$refs.levelSelectHost.querySelector('#level-select');
    if (sel) {
      sel.addEventListener('change', (e) => {
        this._displayLevel = e.target.value === '' ? null : Number(e.target.value);
        this._persistDisplayLevel();
        this.applyDisplayLevel();
        this.renderDisplayLevelControl();
      });
    }
  };

  /**
   * 底部状态栏：拓扑总量 / 告警分布 / 缩放 / 当前选中元素 / 时间
   */
  StandaloneBncTwaverTopo.prototype.renderStatusBar = function () {
    if (!this.$refs.statusBar) return;
    const points = (this.topoData && this.topoData.points) || [];
    const links  = (this.topoData && this.topoData.links)  || [];
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const groups = (this.topoData && this.topoData.nodes) || [];
      const cities = groups.filter((g) => !g.pPointId || g.pPointId === (this.topoData && this.topoData.fullVgId)).length;
      const devices = groups.filter(function (g) { return g.hierarchyLevel === 2 || (g.deviceId && !g.processKey); }).length;
      const processes = groups.filter(function (g) { return g.hierarchyLevel === 3 || g.processKey; }).length;
      const auditCount = (((this.$store.state.mcn || {}).alarmData || {}).alarmList || []).length;
      const zoom = this.network && this.network.getZoom ? Math.round((this.network.getZoom() || 1) * 100) : 100;
      const selected = this._statusSelected || null;
      const selPart = selected
        ? '<span class="bnc-status-sep"></span><span class="bnc-status-item" title="' + escapeHtml(selected.title) + '">' +
            '<span class="bnc-status-key">已选</span>' +
            '<span class="bnc-status-val">' + escapeHtml(selected.label) + '</span>' +
          '</span>'
        : '';
      const t = new Date();
      const pad = function (n) { return String(n).padStart(2, '0'); };
      const timeStr = pad(t.getHours()) + ':' + pad(t.getMinutes()) + ':' + pad(t.getSeconds());
      this.$refs.statusBar.innerHTML =
        '<div class="bnc-status-left">' +
          '<span class="bnc-status-item"><span class="bnc-status-key">地市</span><span class="bnc-status-val">' + cities + '</span></span>' +
          '<span class="bnc-status-sep"></span>' +
          '<span class="bnc-status-item"><span class="bnc-status-key">设备</span><span class="bnc-status-val">' + devices + '</span></span>' +
          '<span class="bnc-status-sep"></span>' +
          '<span class="bnc-status-item"><span class="bnc-status-key">进程</span><span class="bnc-status-val">' + processes + '</span></span>' +
          '<span class="bnc-status-sep"></span>' +
          '<span class="bnc-status-item"><span class="bnc-status-key">对象</span><span class="bnc-status-val">' + points.length + '</span></span>' +
          '<span class="bnc-status-sep"></span>' +
          '<span class="bnc-status-item"><span class="bnc-status-key">稽核</span><span class="bnc-status-val">' + auditCount + '</span></span>' +
          (selPart ? selPart : '') +
        '</div>' +
        '<div class="bnc-status-right">' +
          '<span class="bnc-status-item"><span class="bnc-status-key">缩放</span><span class="bnc-status-val">' + zoom + '%</span></span>' +
          '<span class="bnc-status-sep"></span>' +
          '<span class="bnc-status-item"><span class="bnc-status-key">时间</span><span class="bnc-status-val">' + timeStr + '</span></span>' +
        '</div>';
      if (!this._statusBarTimer) {
        this._statusBarTimer = window.setInterval(() => {
          if (this.renderStatusBar) this.renderStatusBar();
        }, 30000);
      }
      return;
    }
    const perfMap = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
    // —— 资源规模 ——
    const pointCount = points.length;
    const linkCount  = links.length;
    // —— 性能瓶颈实时数 —— (避免与顶栏的"健康度/链路负载/在线用户"重复，
    //   底栏聚焦在"超阈值数量"，方便运维一眼看到 hotspot 数目)
    let cpuHigh = 0, memHigh = 0;
    points.forEach(function (p) {
      const real = perfMap.get(p.pointId);
      const perf = (real && Object.keys(real).length ? real : p.mockPerf) || {};
      if (Number(perf.cpuRatio) > 80) cpuHigh += 1;
      if (Number(perf.memRatio) > 80) memHigh += 1;
    });
    const linkHigh = links.filter(function (l) {
      const p = l.performance || {};
      const u = Math.max(Number(p.inUtilization) || 0, Number(p.outUtilization) || 0, Number(p.utilization) || 0);
      return u > 80;
    }).length;
    // —— 缩放 / 时间 / 选中 ——
    const zoom = this.network && this.network.getZoom ? Math.round((this.network.getZoom() || 1) * 100) : 100;
    const selected = this._statusSelected || null;
    const selPart = selected
      ? '<span class="bnc-status-sep"></span><span class="bnc-status-item" title="' + escapeHtml(selected.title) + '">' +
          '<span class="bnc-status-key">已选</span>' +
          '<span class="bnc-status-val">' + escapeHtml(selected.label) + '</span>' +
        '</span>'
      : '';
    const t = new Date();
    const pad = function (n) { return String(n).padStart(2, '0'); };
    const timeStr = pad(t.getHours()) + ':' + pad(t.getMinutes()) + ':' + pad(t.getSeconds());
    // 性能 hotspot chip：超阈值时染色，0 时灰
    const hotChip = function (label, val, tone) {
      const cls = val > 0 ? tone : 'ok';
      return '<span class="bnc-status-alarm-chip ' + cls + '">' + label + ' ' + val + '</span>';
    };

    // 底栏：仅保留"已选 / 缩放 / 时间"（网元 / 链路 / CPU / MEM / Util 已按需求隐藏，
    //   避免和顶栏的渐变状态卡片重复，让底栏只承载"导航上下文"信息）
    void pointCount; void linkCount; void cpuHigh; void memHigh; void linkHigh; void hotChip;
    this.$refs.statusBar.innerHTML =
      '<div class="bnc-status-left">' +
        (selPart ? selPart.replace(/^<span class="bnc-status-sep"><\/span>/, '') : '') +
      '</div>' +
      '<div class="bnc-status-right">' +
        '<span class="bnc-status-item"><span class="bnc-status-key">缩放</span><span class="bnc-status-val">' + zoom + '%</span></span>' +
        '<span class="bnc-status-sep"></span>' +
        '<span class="bnc-status-item"><span class="bnc-status-key">⏱</span><span class="bnc-status-val">' + timeStr + '</span></span>' +
      '</div>';

    // 启动时钟刷新（一次）
    if (!this._statusBarTimer) {
      this._statusBarTimer = window.setInterval(() => {
        if (this.renderStatusBar) this.renderStatusBar();
      }, 30000);
    }
  };

  /** 当用户点击节点/链路/分组时，由调用方塞入 status bar 显示 */
  StandaloneBncTwaverTopo.prototype.setStatusSelected = function (label, title) {
    if (!label) { this._statusSelected = null; }
    else { this._statusSelected = { label: String(label), title: title || String(label) }; }
    if (this.renderStatusBar) this.renderStatusBar();
  };

  StandaloneBncTwaverTopo.prototype.closeGroupRuleDialog = function () {
    this.groupRuleDialogVisible = false;
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.resetGroupRuleDialog = function () {
    this.groupRuleConfig = this.getDefaultGroupRuleConfig();
    this.groupRuleSelection = { cardPath: '0' };
    this.renderGroupRuleDialog();
  };

  /**
   * 把当前 groupRuleConfig 导出为 JSON-compatible YAML 文件，下载到本地。
   * 用户/管理员把下载的文件替换项目里的 routeguard-twaver-topology-rules.yaml 后，团队成员（无
   * localStorage 自定义的）下次打开会自动加载这份新规则。剔除 __layout / __groupRulePath
   * 等运行期临时字段，保持文件干净。
   */
  StandaloneBncTwaverTopo.prototype.exportGroupRuleYaml = function () {
    const stripRuntime = function (node) {
      if (Array.isArray(node)) return node.map(stripRuntime);
      if (!node || typeof node !== 'object') return node;
      const out = {};
      Object.keys(node).forEach(function (k) {
        if (k.indexOf('__') === 0) return; // 跳过 __layoutOrder/__groupRulePath 等运行期字段
        out[k] = stripRuntime(node[k]);
      });
      return out;
    };
    const clean = stripRuntime(this.groupRuleConfig || {});
    const yamlText = JSON.stringify(clean, null, 2) + '\n';
    try {
      const blob = new Blob([yamlText], { type: 'text/yaml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'routeguard-twaver-topology-rules.yaml';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      this.$message.success('已下载 routeguard-twaver-topology-rules.yaml，把它替换到项目根目录，团队成员（清空 localStorage 后）打开即应用。');
    } catch (error) {
      console.error(error);
      this.$message.error('导出 YAML 失败：' + (error && error.message ? error.message : '未知错误'));
    }
  };

  StandaloneBncTwaverTopo.prototype.applyGroupRuleDialog = async function () {
    try {
      this.validateGroupRuleConfig(this.groupRuleConfig);
    } catch (error) {
      this.$message.error('分组规则无效：' + (error && error.message ? error.message : '请检查配置'));
      return;
    }
    this.saveGroupRuleConfig();
    // 同步写回本机 routeguard-twaver-topology-rules.yaml。首次会让用户选定目标文件，之后 handle
    // 缓存到 IndexedDB 里，apply 都是静默写。写入成功后 yaml-rules-hash 同步刷新，
    // 下次刷新 loadGroupRulesFromYaml 不会误判为"YAML 变了"再把 localStorage 推一遍。
    try {
      const yamlText = this._buildRulesYamlText();
      await writeRulesYamlFile(yamlText);
      window.localStorage.setItem('routeguard-twaver-topology::yaml-rules-hash', String(stringHash(yamlText)));
    } catch (error) {
      // 浏览器不支持 / 用户拒绝授权 → 只写 localStorage，提示用户切到支持的浏览器
      const msg = error && error.message ? error.message : String(error);
      const isAbort = /AbortError|user activation|user cancel|denied/i.test(msg);
      if (this.$message && this.$message.warning) {
        this.$message.warning('当前规则只保存到本机 localStorage，未能写入 YAML 文件：' + msg);
      }
      console.warn('writeRulesYamlFile failed:', msg);
      if (isAbort) {
        // 用户主动取消（关掉文件选择框）—— 缓存里残留的 handle 也清一下，下次重新选
        await clearStoredFileHandle(RULES_HANDLE_KEY);
      }
    }
    this.groupRuleDialogVisible = false;
    this.renderGroupRuleDialog();
    await this.rebuildTopologyWithGroupRules();
    this.$message.success('分组规则已应用，并按新层级完成布局。');
  };

  /**
   * 把当前 groupRuleConfig 序列化为 JSON-compatible YAML 文本（剔除 __layout 等运行期
   * 临时字段）。供 applyGroupRuleDialog 写文件、loadGroupRulesFromYaml hash 对比共用。
   */
  StandaloneBncTwaverTopo.prototype._buildRulesYamlText = function () {
    const stripRuntime = function (node) {
      if (Array.isArray(node)) return node.map(stripRuntime);
      if (!node || typeof node !== 'object') return node;
      const out = {};
      Object.keys(node).forEach(function (k) {
        if (k.indexOf('__') === 0) return;
        out[k] = stripRuntime(node[k]);
      });
      return out;
    };
    return JSON.stringify(stripRuntime(this.groupRuleConfig || {}), null, 2) + '\n';
  };

  StandaloneBncTwaverTopo.prototype.rebuildTopologyWithGroupRules = async function () {
    this.savedZoom = null;
    this.positions = [];
    await this.loadTopoData();
    await this.initTopo();
    this.autoLayoutTopology();
  };

  StandaloneBncTwaverTopo.prototype.validateGroupRuleConfig = function (config) {
    if (!config) throw new Error('分组规则配置为空');
    // Support v1 migration
    if (config.version !== 2 && Array.isArray(config.levels) && config.levels.length) return;
    if (!Array.isArray(config.groups) || !config.groups.length) {
      throw new Error('必须至少有一个分组卡片');
    }
    const validateCard = function (card, path) {
      if (!card.name) throw new Error('路径 ' + path + ' 的分组缺少名称');
      (card.children || []).forEach(function (child, i) { validateCard(child, path + '.children.' + i); });
    };
    config.groups.forEach(function (card, i) { validateCard(card, 'groups.' + i); });
  };

  StandaloneBncTwaverTopo.prototype.normalizeGroupRuleSelection = function () {
    const groups = this.groupRuleConfig && this.groupRuleConfig.groups || [];
    if (!groups.length) {
      this.groupRuleSelection = { cardPath: null };
      return;
    }
    const sel = this.groupRuleSelection || {};
    if (sel.cardPath !== null && sel.cardPath !== undefined) {
      const card = this.getCardAtPath(sel.cardPath);
      if (card) return;
    }
    this.groupRuleSelection = { cardPath: '0' };
  };

  StandaloneBncTwaverTopo.prototype.selectGroupRuleCard = function (cardPath) {
    this.groupRuleSelection = { cardPath: cardPath };
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.getGroupRulePathTarget = function (path) {
    // Works for both old config paths (levels.0.groups.1.matchRules.0.field)
    // and new config paths (groups.0.children.1.matchRules.0.field)
    const parts = String(path || '').split('.');
    let target = this.groupRuleConfig;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const part = parts[i];
      if (target[part] === undefined) target[part] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      target = target[part];
    }
    return { target: target, key: parts[parts.length - 1] };
  };

  StandaloneBncTwaverTopo.prototype.updateGroupRuleFromInput = function (input) {
    const path = input.getAttribute('data-path');
    if (!path) return;
    const type = input.getAttribute('data-type') || input.type;
    const slot = this.getGroupRulePathTarget(path);
    let value;
    if (type === 'boolean' || input.type === 'checkbox') value = !!input.checked;
    else if (type === 'number') value = Number(input.value) || 0;
    else if (type === 'csv') value = input.value.split(',').map(function (item) { return item.trim(); }).filter(Boolean);
    else value = input.value;
    slot.target[slot.key] = value;
  };

  StandaloneBncTwaverTopo.prototype.addGroupRuleCard = function (parentCardPath) {
    if (!this.groupRuleConfig) this.groupRuleConfig = this.getDefaultGroupRuleConfig();
    if (!Array.isArray(this.groupRuleConfig.groups)) this.groupRuleConfig.groups = [];
    const newCard = {
      id: 'group-' + Date.now(),
      name: '新分组',
      field: 'devProp',
      autoGroup: false,
      fallbackGroup: '其他',
      matchRules: [{ type: 'contains', field: 'devProp', value: '' }],
      includeNameRegex: '',
      excludeNameRegex: '',
      includeAdjacent: { enabled: false, devProps: [], nameRegex: '' },
      children: [],
      layout: { x: 24, y: 24, width: 240, height: 150 }
    };
    let newPath;
    if (!parentCardPath && parentCardPath !== 0) {
      const index = this.groupRuleConfig.groups.length;
      newCard.layout = { x: 24 + (index % 4) * 260, y: 24 + Math.floor(index / 4) * 180, width: 240, height: 150 };
      this.groupRuleConfig.groups.push(newCard);
      newPath = String(this.groupRuleConfig.groups.length - 1);
    } else {
      const parent = this.getCardAtPath(parentCardPath);
      if (!parent) return;
      if (!Array.isArray(parent.children)) parent.children = [];
      const index = parent.children.length;
      newCard.layout = { x: 12, y: 12 + index * 105, width: 220, height: 95 };
      parent.children.push(newCard);
      newPath = parentCardPath + '.' + (parent.children.length - 1);
    }
    this.groupRuleSelection = { cardPath: newPath };
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.removeGroupRuleCard = function (cardPath) {
    const result = this.getParentArrayAtPath(cardPath);
    if (!result) return;
    result.array.splice(result.index, 1);
    const parts = String(cardPath).split('.');
    const newIndex = Math.max(0, result.index - 1);
    let newPath;
    if (result.array.length === 0) {
      newPath = parts.length > 1 ? parts.slice(0, -1).join('.') : null;
    } else {
      const newParts = parts.slice(0, -1).concat([String(Math.min(newIndex, result.array.length - 1))]);
      newPath = newParts.join('.');
    }
    this.groupRuleSelection = { cardPath: newPath };
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.addGroupRuleMatch = function (element) {
    const matchEl = element.closest('.group-rule-match') || element.closest('.group-rule-card-inspector') || element.closest('.group-rule-matches');
    const cardPath = matchEl ? matchEl.getAttribute('data-card-path') : null;
    const inspectorEl = element.closest('.group-rule-card-inspector');
    const resolvedPath = cardPath || (inspectorEl ? inspectorEl.getAttribute('data-card-path') : null)
      || (this.groupRuleSelection && this.groupRuleSelection.cardPath);
    const card = this.getCardAtPath(resolvedPath);
    if (!card) return;
    if (!Array.isArray(card.matchRules)) card.matchRules = [];
    card.matchRules.push({ type: 'contains', field: card.field || 'devName', value: '' });
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.removeGroupRuleMatch = function (element) {
    const matchEl = element.closest('.group-rule-match');
    if (!matchEl) return;
    const cardPath = matchEl.getAttribute('data-card-path');
    const ruleIndex = Number(matchEl.getAttribute('data-rule-index'));
    const card = this.getCardAtPath(cardPath);
    if (!card || !card.matchRules || card.matchRules.length <= 1) return;
    card.matchRules.splice(ruleIndex, 1);
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.startGroupRuleDrag = function (event, card) {
    const cardPath = card.getAttribute('data-card-path');
    if (cardPath === null || cardPath === undefined) return;
    const cardEl = card.closest('.group-rule-card');
    const rect = cardEl ? cardEl.getBoundingClientRect() : { left: event.clientX, top: event.clientY };
    this.groupRuleDrag = {
      cardPath: cardPath,
      offsetX: Math.max(0, event.clientX - rect.left),
      offsetY: Math.max(0, event.clientY - rect.top)
    };
    if (cardEl) cardEl.classList.add('dragging');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', cardPath);
    }
  };

  StandaloneBncTwaverTopo.prototype.clampGroupRuleCardLayout = function (card, parentEl) {
    if (!card || !card.layout || !parentEl) return;
    const minWidth = 170;
    const minHeight = 88;
    card.layout.width = Math.max(minWidth, Number(card.layout.width) || minWidth);
    card.layout.height = Math.max(minHeight, Number(card.layout.height) || minHeight);
    card.layout.x = Math.max(0, Number(card.layout.x) || 0);
    card.layout.y = Math.max(0, Number(card.layout.y) || 0);
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleDropContainer = function (target) {
    const cardEl = target.classList && target.classList.contains('group-rule-card') ? target : target.closest('.group-rule-card');
    if (cardEl && target.getAttribute('data-card-path') !== '') {
      return cardEl.querySelector('.group-rule-card-children') || cardEl;
    }
    return target.closest('.group-rule-nest-stage') || target;
  };

  StandaloneBncTwaverTopo.prototype.dropGroupRuleCard = function (event, target) {
    const drag = this.groupRuleDrag;
    this.groupRuleDrag = null;
    if (!drag || !this.groupRuleConfig) return;
    const dropType = target.getAttribute('data-drop-type');
    if (dropType !== 'card-into') return;
    const fromPath = drag.cardPath;
    const toParentPath = target.getAttribute('data-card-path') || '';
    if (!fromPath && fromPath !== 0) return;
    // Prevent dropping card into itself or its descendants
    const fromPathStr = String(fromPath);
    const toParentStr = String(toParentPath);
    if (toParentStr === fromPathStr || toParentStr.startsWith(fromPathStr + '.')) return;
    const toParent = toParentStr ? this.getCardAtPath(toParentStr) : null;
    if (toParentStr && !toParent) return;
    const dropContainer = this.getGroupRuleDropContainer(target);
    const dropRect = dropContainer.getBoundingClientRect();
    // Extract the card
    const fromResult = this.getParentArrayAtPath(fromPathStr);
    if (!fromResult) return;
    const card = fromResult.array[fromResult.index];
    if (!card) return;
    if (!card.layout) card.layout = {};
    // 画布缩放补偿：dropRect 是缩放后的视觉值，clientX 是屏幕 px，layout.x 是 logical
    const canvasZoom = this._getGroupRuleCanvasZoom ? this._getGroupRuleCanvasZoom() : 1;
    card.layout.x = Math.round((event.clientX - dropRect.left - (drag.offsetX || 16)) / canvasZoom);
    card.layout.y = Math.round((event.clientY - dropRect.top - (drag.offsetY || 16)) / canvasZoom);
    // Remove from old location
    fromResult.array.splice(fromResult.index, 1);
    // Add to new location
    let newPath;
    if (toParentStr === '') {
      if (!Array.isArray(this.groupRuleConfig.groups)) this.groupRuleConfig.groups = [];
      this.groupRuleConfig.groups.push(card);
    } else {
      if (!Array.isArray(toParent.children)) toParent.children = [];
      toParent.children.push(card);
    }
    this.clampGroupRuleCardLayout(card, dropContainer);
    newPath = this.findGroupRuleCardPath(card);
    this.groupRuleSelection = { cardPath: newPath };
    this.saveGroupRuleConfig();
    this.renderGroupRuleDialog();
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleParentPath = function (cardPath) {
    const parts = String(cardPath || '').split('.');
    return parts.length > 1 ? parts.slice(0, -1).join('.') : '';
  };

  StandaloneBncTwaverTopo.prototype.getGroupRuleDropTargetFromPoint = function (clientX, clientY) {
    const element = document.elementFromPoint(clientX, clientY);
    return element ? element.closest('[data-drop-type="card-into"]') : null;
  };

  StandaloneBncTwaverTopo.prototype.moveGroupRuleCardToParent = function (fromPath, toParentPath, layout) {
    const fromPathStr = String(fromPath);
    const toParentStr = String(toParentPath || '');
    if (toParentStr === fromPathStr || toParentStr.startsWith(fromPathStr + '.')) return null;
    const fromResult = this.getParentArrayAtPath(fromPathStr);
    if (!fromResult) return null;
    const card = fromResult.array[fromResult.index];
    if (!card) return null;
    const toParent = toParentStr ? this.getCardAtPath(toParentStr) : null;
    if (toParentStr && !toParent) return null;
    // 防呆：禁止把"根级 autoGroup 卡片"（如"地市"）拖进其他卡子区——
    // 否则地市/资源池等顶层分桶逻辑会丢失，整个拓扑分组全乱
    const isRootCard = !fromPathStr.includes('.');
    const isMovingIntoSomeoneElse = toParentStr !== '';
    if (isRootCard && isMovingIntoSomeoneElse && this.shouldAutoGroupCard && this.shouldAutoGroupCard(card)) {
      if (this.$message && this.$message.warning) {
        this.$message.warning('「' + (card.name || '此分组') + '」是顶层自动分组卡，不能拖入其他卡的子区——否则地市/资源池等分桶会丢失');
      }
      return null;
    }
    fromResult.array.splice(fromResult.index, 1);
    card.layout = Object.assign({}, card.layout || {}, layout || {});
    if (toParentStr === '') {
      if (!Array.isArray(this.groupRuleConfig.groups)) this.groupRuleConfig.groups = [];
      this.groupRuleConfig.groups.push(card);
    } else {
      if (!Array.isArray(toParent.children)) toParent.children = [];
      toParent.children.push(card);
      this.expandGroupRuleCardToChildren(toParent);
    }
    this.clampGroupRuleCardLayout(card, {});
    return this.findGroupRuleCardPath(card);
  };

  StandaloneBncTwaverTopo.prototype.startGroupRuleMove = function (event, handle) {
    const cardPath = handle.getAttribute('data-card-path');
    const card = this.getCardAtPath(cardPath);
    const cardEl = handle.closest('.group-rule-card');
    const parentEl = cardEl && cardEl.parentElement;
    if (!card || !cardEl || !parentEl) return;
    event.preventDefault();
    event.stopPropagation();
    this.groupRuleSelection = { cardPath: cardPath };
    const rect = cardEl.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    let rafId = null;
    let lastEvent = event;
    const originalPointerEvents = cardEl.style.pointerEvents;
    cardEl.classList.add('dragging-live');
    cardEl.style.pointerEvents = 'none';
    // 拖拽期间放开所有祖先 children 区域的 overflow:hidden，否则
    // 子卡片移出父卡范围会被裁切看不见，视觉上像"拖不动"
    if (this.$refs.groupRuleHost) this.$refs.groupRuleHost.classList.add('is-dragging-card');
    // 画布缩放：transform: scale(z) 后 getBoundingClientRect 是缩放后的视觉值，
    // clientX 仍是原始屏幕 px。需要把 (clientX - parentRect.left - offsetX)
    // 除以 zoom 才能得到 logical px（cardEl.style.left/top 是 logical）
    const canvasZoom = this._getGroupRuleCanvasZoom ? this._getGroupRuleCanvasZoom() : 1;
    const updatePosition = () => {
      rafId = null;
      const parentRect = parentEl.getBoundingClientRect();
      if (!card.layout) card.layout = {};
      card.layout.x = Math.max(0, Math.round((lastEvent.clientX - parentRect.left - offsetX) / canvasZoom));
      card.layout.y = Math.max(0, Math.round((lastEvent.clientY - parentRect.top - offsetY) / canvasZoom));
      this.clampGroupRuleCardLayout(card, parentEl);
      cardEl.style.left = card.layout.x + 'px';
      cardEl.style.top = card.layout.y + 'px';
      this.expandGroupRuleAncestors(cardPath);
    };
    const onMove = (moveEvent) => {
      lastEvent = moveEvent;
      if (!rafId) rafId = window.requestAnimationFrame(updatePosition);
    };
    const onUp = (upEvent) => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      if (rafId) window.cancelAnimationFrame(rafId);
      updatePosition();
      const target = this.getGroupRuleDropTargetFromPoint(upEvent.clientX, upEvent.clientY);
      cardEl.classList.remove('dragging-live');
      cardEl.style.pointerEvents = originalPointerEvents;
      if (this.$refs.groupRuleHost) this.$refs.groupRuleHost.classList.remove('is-dragging-card');
      const targetParentPath = target ? (target.getAttribute('data-card-path') || '') : this.getGroupRuleParentPath(cardPath);
      const currentParentPath = this.getGroupRuleParentPath(cardPath);
      let newPath = cardPath;
      if (target && targetParentPath !== currentParentPath && targetParentPath !== cardPath && !targetParentPath.startsWith(cardPath + '.')) {
        const dropContainer = this.getGroupRuleDropContainer(target);
        const dropRect = dropContainer.getBoundingClientRect();
        newPath = this.moveGroupRuleCardToParent(cardPath, targetParentPath, {
          x: Math.max(0, Math.round((upEvent.clientX - dropRect.left - offsetX) / canvasZoom)),
          y: Math.max(0, Math.round((upEvent.clientY - dropRect.top - offsetY) / canvasZoom))
        }) || cardPath;
      }
      this.expandGroupRuleAncestors(newPath);
      this.groupRuleSelection = { cardPath: newPath };
      this.saveGroupRuleConfig();
      this.renderGroupRuleDialog();
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  StandaloneBncTwaverTopo.prototype.startGroupRuleResize = function (event, handle) {
    const cardPath = handle.getAttribute('data-card-path');
    const card = this.getCardAtPath(cardPath);
    const cardEl = handle.closest('.group-rule-card');
    const parentEl = cardEl && cardEl.parentElement;
    if (!card || !cardEl || !parentEl) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startY = event.clientY;
    const startWidth = cardEl.offsetWidth;
    const startHeight = cardEl.offsetHeight;
    // 画布缩放：屏幕拖拽距离 / zoom = logical 增量
    const canvasZoom = this._getGroupRuleCanvasZoom ? this._getGroupRuleCanvasZoom() : 1;
    const onMove = (moveEvent) => {
      if (!card.layout) card.layout = {};
      card.layout.width = Math.round(startWidth + (moveEvent.clientX - startX) / canvasZoom);
      card.layout.height = Math.round(startHeight + (moveEvent.clientY - startY) / canvasZoom);
      this.clampGroupRuleCardLayout(card, parentEl);
      this.expandGroupRuleCardToChildren(card);
      cardEl.style.width = card.layout.width + 'px';
      cardEl.style.height = card.layout.height + 'px';
      cardEl.style.left = card.layout.x + 'px';
      cardEl.style.top = card.layout.y + 'px';
      this.expandGroupRuleAncestors(cardPath);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      this.expandGroupRuleCardToChildren(card);
      this.expandGroupRuleAncestors(cardPath);
      this.saveGroupRuleConfig();
      this.renderGroupRuleDialog();
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  StandaloneBncTwaverTopo.prototype.migrateGroupRuleConfigToV2 = function (config) {
    if (!config || !Array.isArray(config.levels) || config.version === 2) return config;
    // Flatten levels[0] as root, levels[1] as child of root, etc.
    const buildCard = function (level) {
      return {
        id: level.id || ('level-' + (level.order || 0)),
        name: level.name || '未命名',
        field: level.field || 'devProp',
        autoGroup: level.autoGroup !== false,
        fallbackGroup: level.fallbackGroup || '未分组',
        matchRules: [],
        includeNameRegex: '',
        excludeNameRegex: '',
        includeAdjacent: { enabled: false, devProps: [], nameRegex: '' },
        children: (level.groups || []).map(function (group) {
          return {
            id: group.name || 'group',
            name: group.name || '未命名',
            autoGroup: false,
            field: level.field || 'devProp',
            fallbackGroup: '',
            matchRules: Array.isArray(group.matchRules) ? group.matchRules : [],
            includeNameRegex: '',
            excludeNameRegex: '',
            includeAdjacent: group.includeAdjacent || { enabled: false, devProps: [], nameRegex: '' },
            children: []
          };
        })
      };
    };
    const levels = config.levels.slice().sort(function (a, b) { return Number(a.order || 0) - Number(b.order || 0); });
    // Nest them: level[0] is root, level[1] goes into level[0].children, etc.
    const cards = levels.map(buildCard);
    for (let i = cards.length - 1; i > 0; i -= 1) {
      // Put card[i] as a child of card[i-1]
      cards[i - 1].children = [cards[i]].concat(cards[i - 1].children);
    }
    return { version: 2, groups: cards.length ? [cards[0]] : [] };
  };

  StandaloneBncTwaverTopo.prototype.applyGroupRulesToTopoData = function (topoData, config) {
    if (!topoData || !Array.isArray(topoData.points)) return topoData;
    // Migrate v1 -> v2
    if (config && config.version !== 2 && Array.isArray(config.levels)) {
      config = this.migrateGroupRuleConfigToV2(config);
    }
    const groups = (config && config.groups) || [];
    if (!groups.length) return topoData;
    const fullVgId = topoData.fullVgId || 'bnc_prov';
    const cityOrderMap = new Map((topoData.nodes || []).filter(function (item) {
      return item && item.pPointId === fullVgId;
    }).map(function (item, index) {
      return [String(item.pointName || ''), index];
    }));
    const points = topoData.points.map(function (point) {
      return Object.assign({}, point, { device: Object.assign({}, point.device || {}) });
    });
    const pointMap = new Map(points.map(function (point) { return [point.pointId, point]; }));
    const groupNodeMap = new Map();
    const nodes = [];
    const adjacencyMap = this.getAdjacentPointIds(topoData);
    const prepareCardLayoutMeta = (cards, depth, prefix) => {
      if (!Array.isArray(cards) || !cards.length) return;
      const entries = cards.map((card, index) => {
        const path = prefix ? prefix + '.' + index : String(index);
        const layout = this.getGroupRuleCardLayout(card, depth, path);
        return { card: card, index: index, path: path, layout: layout };
      }).sort(function (a, b) {
        return Number(a.layout.y || 0) - Number(b.layout.y || 0)
          || Number(a.layout.x || 0) - Number(b.layout.x || 0)
          || a.index - b.index;
      });
      let currentRow = -1;
      let currentCol = 0;
      let lastY = null;
      entries.forEach((entry, order) => {
        const currentY = Number(entry.layout.y || 0);
        if (lastY === null || Math.abs(currentY - lastY) > 40) {
          currentRow += 1;
          currentCol = 0;
          lastY = currentY;
        } else {
          currentCol += 1;
        }
        entry.card.__groupRulePath = entry.path;
        entry.card.__layoutOrder = order;
        entry.card.__layoutRow = currentRow;
        entry.card.__layoutCol = currentCol;
        entry.card.__layoutX = Number(entry.layout.x || 0);
        entry.card.__layoutY = currentY;
      });
      entries.forEach((entry) => {
        prepareCardLayoutMeta(entry.card.children || [], depth + 1, entry.path);
      });
    };
    prepareCardLayoutMeta(groups, 0, '');
    const getGroupNodeLayoutMeta = (card, groupValue) => {
      if (!card) return null;
      const meta = {
        groupRulePath: card.__groupRulePath || '',
        layoutOrder: Number.isFinite(Number(card.__layoutOrder)) ? Number(card.__layoutOrder) : null,
        layoutRow: Number.isFinite(Number(card.__layoutRow)) ? Number(card.__layoutRow) : null,
        layoutCol: Number.isFinite(Number(card.__layoutCol)) ? Number(card.__layoutCol) : null,
        layoutX: Number.isFinite(Number(card.__layoutX)) ? Number(card.__layoutX) : null,
        layoutY: Number.isFinite(Number(card.__layoutY)) ? Number(card.__layoutY) : null
      };
      const effectiveField = this.getEffectiveGroupRuleField(card);
      if (effectiveField === 'city') {
        const cityName = String(groupValue || card.name || '');
        meta.citySeq = cityOrderMap.has(cityName) ? cityOrderMap.get(cityName) : Number.MAX_SAFE_INTEGER;
      }
      return meta;
    };
    const ensureGroupNode = (parentId, cardId, cardName, layoutMeta) => {
      const id = parentId + '__grp_' + String(cardId || cardName).replace(/[^0-9A-Za-z_\-一-鿿]/g, '_') + '__' + String(cardName).replace(/[^0-9A-Za-z_\-一-鿿]/g, '_');
      if (!groupNodeMap.has(id)) {
        const node = {
          appType: '',
          cPointSize: '0',
          device: null,
          nodeServType: '',
          pPointId: parentId,
          pointId: id,
          pointName: cardName,
          pointType: 'np'
        };
        groupNodeMap.set(id, node);
        nodes.push(node);
      }
      const node = groupNodeMap.get(id);
      if (layoutMeta) {
        node.groupRulePath = layoutMeta.groupRulePath || node.groupRulePath || '';
        node.layoutOrder = layoutMeta.layoutOrder;
        node.layoutRow = layoutMeta.layoutRow;
        node.layoutCol = layoutMeta.layoutCol;
        node.layoutX = layoutMeta.layoutX;
        node.layoutY = layoutMeta.layoutY;
        if (Number.isFinite(Number(layoutMeta.citySeq))) node.citySeq = Number(layoutMeta.citySeq);
      }
      return node;
    };
    const hasNamedChildrenForSameField = (card, childrenCards) => {
      // 此函数用于判定：父卡是 autoGroup（按字段分桶），子卡是不是
      // "已经替父字段做命名匹配的卡"——若是，跳过父分桶，直接让子卡接管。
      // 例：父=设备属性 field=devProp，子=CR/MCR/UMER 各自 matchRules 用 devProp 匹配
      // 这种情况下不该先按 devProp 自动分桶（会得到 BNC-CR-... / MCR-... 杂乱桶），
      // 而是让子卡命名规则直接分类。
      const field = this.getEffectiveGroupRuleField(card);
      if (!field || !childrenCards.length) return false;
      return childrenCards.some((child) => {
        if (this.getGenericAutoGroupField(child)) return false;
        // 旧实现 `|| field` 兜底导致：子卡没显式 field 时被误判与父同字段，
        // 父分桶被跳过。例：地市 field=city 的子卡 CR/UMER 没声明 field
        // → 误判 → 跳过城市分桶 → 城市层完全消失。
        // 正确：只有当子卡显式声明 field === parent，
        // 或 matchRules 全部使用 parent 字段时，才认为"共享字段"。
        const explicitChildField = child && child.field;
        if (explicitChildField === field) return true;
        const rules = Array.isArray(child.matchRules) ? child.matchRules : [];
        if (rules.length && rules.every((r) => r && r.field === field)) return true;
        return false;
      });
    };
    const applyCardGroup = (cardGroup, pointSubset, parentId) => {
      if (!cardGroup || !pointSubset.length) return;
      const card = cardGroup;
      const isAutoGroup = this.shouldAutoGroupCard(card);
      // Filter by include/exclude name regex at this card level
      const filtered = pointSubset.filter((point) => !this.isExcludedByGroupRule(point, card));
      // Step 1: match rules (named groups from children or from card itself)
      const claimed = new Set();
      const childrenCards = Array.isArray(card.children) ? card.children : [];
      // Step 2: autoGroup creates sub-buckets
      const effectiveField = this.getEffectiveGroupRuleField(card);
      if (isAutoGroup && effectiveField) {
        if (childrenCards.length && hasNamedChildrenForSameField(card, childrenCards)) {
          this.absorbAdjacentPoints(childrenCards, filtered, pointMap, adjacencyMap, claimed);
          applyChildrenCards(childrenCards, filtered, parentId);
          return;
        }
        // Group by field value
        const buckets = new Map();
        filtered.forEach((point) => {
          const val = String(this.getGroupRuleFieldValue(point, effectiveField) || card.fallbackGroup || '未分组');
          if (!buckets.has(val)) buckets.set(val, []);
          buckets.get(val).push(point);
        });
        buckets.forEach((bucket, val) => {
          const groupNode = ensureGroupNode(parentId, card.id + '_' + val, val, getGroupNodeLayoutMeta(card, val));
          if (childrenCards.length) {
            // absorb adjacent for this group's children if any child has it
            this.absorbAdjacentPoints(childrenCards, bucket, pointMap, adjacencyMap, claimed);
            applyChildrenCards(childrenCards, bucket, groupNode.pointId);
          } else {
            bucket.forEach((point) => { point.pPointId = groupNode.pointId; });
          }
        });
      } else {
        // Named group: just put all filtered points directly under this card's parent node
        // Or if children, recurse
        if (childrenCards.length) {
          this.absorbAdjacentPoints(childrenCards, filtered, pointMap, adjacencyMap, claimed);
          applyChildrenCards(childrenCards, filtered, parentId);
        } else {
          // Leaf card with matchRules: assign points to group node under parentId
          const matchedPoints = filtered.filter((point) => {
            const rules = Array.isArray(card.matchRules) && card.matchRules.length ? card.matchRules : null;
            if (!rules) return false;
            return rules.some((rule) => this.matchesGroupRule(point, rule, this.getEffectiveGroupRuleField(card) || card.field));
          });
          if (matchedPoints.length) {
            const groupNode = ensureGroupNode(parentId, card.id, card.name, getGroupNodeLayoutMeta(card, card.name));
            matchedPoints.forEach((point) => { point.pPointId = groupNode.pointId; });
          }
        }
      }
    };
    const applyChildrenCards = (cards, pointSubset, parentId) => {
      const remaining = new Set(pointSubset.map((p) => p.pointId));
      // 链路相邻 BFS：从 seed 出发按 card.includeAdjacent 筛选邻居；返回
      // Map<absorbedPointId, seedPointId> —— 记录每个被吸收的邻居是从哪个 seed
      // 通过 BFS 第一次到达的，用于把 seed 的二级分组字段值（例：MAR 的 loopNum）
      // 透传到该邻居，使得相邻 OLT 跟随其 MAR 落入同一个环号子分组。
      const collectAdjacentAbsorbed = (card, seedPoints) => {
        const absorbedFrom = new Map();
        if (!card.includeAdjacent || !card.includeAdjacent.enabled) return absorbedFrom;
        const adj = card.includeAdjacent;
        const adjDevProps = adj.devProps || adj.deviceProps || [];
        const adjNameRegex = adj.nameRegex ? new RegExp(adj.nameRegex, 'i') : null;
        const visited = new Set();
        const queue = [];
        seedPoints.forEach((sp) => {
          visited.add(sp.pointId);
          queue.push({ id: sp.pointId, seedId: sp.pointId });
        });
        while (queue.length) {
          const cur = queue.shift();
          const neighbors = adjacencyMap.get(cur.id) || [];
          neighbors.forEach((nid) => {
            if (visited.has(nid)) return;
            visited.add(nid);
            if (!remaining.has(nid)) return;
            const neighbor = pointMap.get(nid);
            if (!neighbor) return;
            const devProp = String(this.getGroupRuleFieldValue(neighbor, 'devProp') || '');
            const devName = String(this.getGroupRuleFieldValue(neighbor, 'devName') || '');
            const propMatch = adjDevProps.length === 0 || adjDevProps.some((p) => devProp.toLowerCase().includes(String(p).toLowerCase()));
            const nameMatch = !adjNameRegex || adjNameRegex.test(devName);
            if (propMatch && nameMatch) {
              absorbedFrom.set(nid, cur.seedId);
              queue.push({ id: nid, seedId: cur.seedId });
            }
          });
        }
        return absorbedFrom;
      };
      // 二级分组：把已归入 card.groupNode 的点按 subGroup.field 再分桶；
      // overrideMap (可选)：pointId → 强制使用的二级分组值。专供"相邻吸收"场景：
      // 让没有自己字段值的邻居（例：OLT 无 loopNum）继承 seed 的值，与 seed 同桶。
      const applySubGroupBuckets = (card, pointsAssigned, groupNodeId, overrideMap) => {
        const sg = card && card.subGroup;
        if (!sg || !sg.enabled || !sg.field || !pointsAssigned.length) return false;
        const subBuckets = new Map();
        pointsAssigned.forEach((point) => {
          const ov = overrideMap && overrideMap.get(point.pointId);
          const own = this.getGroupRuleFieldValue(point, sg.field);
          const val = String(own || ov || sg.fallbackGroup || '其他');
          if (!subBuckets.has(val)) subBuckets.set(val, []);
          subBuckets.get(val).push(point);
        });
        subBuckets.forEach((sub, val) => {
          const subNode = ensureGroupNode(groupNodeId, (card.id || card.name || 'sub') + '_sub_' + val, val, getGroupNodeLayoutMeta(card, val));
          sub.forEach((point) => { point.pPointId = subNode.pointId; });
        });
        return true;
      };
      const finalizeCardAssignment = (card, pointsAssigned, groupNodeId, subGroupOverride) => {
        const childCards = Array.isArray(card.children) ? card.children : [];
        if (childCards.length) {
          applyChildrenCards(childCards, pointsAssigned, groupNodeId);
          return;
        }
        applySubGroupBuckets(card, pointsAssigned, groupNodeId, subGroupOverride);
      };
      // Pre-pass: 链路相邻合入 — 比普通命名/自动分组规则优先级高。命中本卡的 seed 设备
      // 和其 BFS 邻居一并归入该卡的 group node，并从 remaining 中移除，使同级别的其他
      // 卡（如 OLT 命名卡）拿不到这些邻居，从而真正"把 MAR 邻接的 OLT 拉入 MAR 组"。
      const adjacentCards = cards.filter((c) => c && c.includeAdjacent && c.includeAdjacent.enabled);
      const adjacentHandled = new Set();
      adjacentCards.forEach((card) => {
        // 找种子：先用 matchRules（命名卡常用）；matchRules 空 / value 全空时退回到
        // "命名自动卡"的 name-contains-field 匹配方式（autoGroup=true、靠 card.name 在
        // devProp 子串中匹配的卡，比如设计规则对话框生成的 MAR autoGroup:true matchRules:[value:""]
        // —— 旧版直接 return 让 includeAdjacent 失效）。
        let seedPoints = [];
        const rules = Array.isArray(card.matchRules) && card.matchRules.length ? card.matchRules : null;
        const hasValidRule = rules && rules.some((r) => r && r.value);
        if (hasValidRule) {
          seedPoints = pointSubset.filter((point) => {
            if (!remaining.has(point.pointId)) return false;
            if (this.isExcludedByGroupRule(point, card)) return false;
            return rules.some((rule) => this.matchesGroupRule(point, rule, this.getEffectiveGroupRuleField(card) || card.field));
          });
        } else if (this.shouldAutoGroupCard(card) && this.isNamedAutoGroupRule(card)) {
          const cardName = String(card.name || '').toLowerCase();
          const field = this.getEffectiveGroupRuleField(card);
          seedPoints = pointSubset.filter((point) => {
            if (!remaining.has(point.pointId)) return false;
            if (this.isExcludedByGroupRule(point, card)) return false;
            const v = String(this.getGroupRuleFieldValue(point, field) || '').toLowerCase();
            return v.indexOf(cardName) >= 0;
          });
        }
        if (!seedPoints.length) return;
        const absorbedFrom = collectAdjacentAbsorbed(card, seedPoints);
        const groupNode = ensureGroupNode(parentId, card.id, card.name, getGroupNodeLayoutMeta(card, card.name));
        const claimedPoints = seedPoints.slice();
        absorbedFrom.forEach((seedId, nid) => {
          const np = pointMap.get(nid);
          if (np) claimedPoints.push(np);
        });
        claimedPoints.forEach((point) => {
          point.pPointId = groupNode.pointId;
          remaining.delete(point.pointId);
        });
        // 把 seed 的二级分组值（如 loopNum）透传到通过它 BFS 到达的邻居：
        // 让相邻 OLT 跟随对应 MAR 落到 1048681 / 1048682 桶，避免一律掉进"其他"。
        const sg = card && card.subGroup;
        let subGroupOverride = null;
        if (sg && sg.enabled && sg.field && absorbedFrom.size) {
          subGroupOverride = new Map();
          absorbedFrom.forEach((seedId, absId) => {
            const seedPt = pointMap.get(seedId);
            const v = seedPt && this.getGroupRuleFieldValue(seedPt, sg.field);
            if (v) subGroupOverride.set(absId, String(v));
          });
        }
        finalizeCardAssignment(card, claimedPoints, groupNode.pointId, subGroupOverride);
        adjacentHandled.add(card);
      });
      // First pass: named cards (autoGroup=false) with matchRules
      cards.filter((c) => !this.shouldAutoGroupCard(c) && !adjacentHandled.has(c)).forEach((card) => {
        const rules = Array.isArray(card.matchRules) && card.matchRules.length ? card.matchRules : null;
        if (!rules) return;
        const matches = pointSubset.filter((point) => {
          if (!remaining.has(point.pointId)) return false;
          if (this.isExcludedByGroupRule(point, card)) return false;
          return rules.some((rule) => this.matchesGroupRule(point, rule, this.getEffectiveGroupRuleField(card) || card.field));
        });
        if (matches.length) {
          const groupNode = ensureGroupNode(parentId, card.id, card.name, getGroupNodeLayoutMeta(card, card.name));
          matches.forEach((point) => {
            point.pPointId = groupNode.pointId;
            remaining.delete(point.pointId);
          });
          finalizeCardAssignment(card, matches, groupNode.pointId);
        }
      });
      const applyAutoCard = (card) => {
        const bucket = pointSubset.filter((p) => remaining.has(p.pointId));
        if (!bucket.length) return;
        const field = this.getEffectiveGroupRuleField(card);
        const childCards = Array.isArray(card.children) ? card.children : [];
        if (childCards.length && hasNamedChildrenForSameField(card, childCards)) {
          bucket.forEach((point) => remaining.delete(point.pointId));
          this.absorbAdjacentPoints(childCards, bucket, pointMap, adjacencyMap, new Set());
          applyChildrenCards(childCards, bucket, parentId);
          return;
        }
        if (this.isNamedAutoGroupRule(card)) {
          const cardName = String(card.name || '');
          const matches = bucket.filter((point) => {
            if (this.isExcludedByGroupRule(point, card)) return false;
            const fieldValue = String(this.getGroupRuleFieldValue(point, field) || '');
            return fieldValue.toLowerCase().indexOf(cardName.toLowerCase()) >= 0;
          });
          if (matches.length) {
            const groupNode = ensureGroupNode(parentId, card.id, card.name, getGroupNodeLayoutMeta(card, card.name));
            matches.forEach((point) => {
              point.pPointId = groupNode.pointId;
              remaining.delete(point.pointId);
            });
            // 走统一的 finalize：有 children 就递归子卡，没有子卡且 subGroup.enabled
            // 就按 subGroup.field 二级分桶。修复"autoGroup=true 的 MAR 卡 subGroup
            // 没生效"问题（旧代码只递归 childCards，跳过了 subGroup 路径）。
            finalizeCardAssignment(card, matches, groupNode.pointId);
          }
          return;
        }
        if (!field) {
          // autoGroup without field: create one group for all
          const groupNode = ensureGroupNode(parentId, card.id, card.name, getGroupNodeLayoutMeta(card, card.name));
          bucket.forEach((point) => {
            point.pPointId = groupNode.pointId;
            remaining.delete(point.pointId);
          });
          if (childCards.length) applyChildrenCards(childCards, bucket, groupNode.pointId);
          return;
        }
        const subBuckets = new Map();
        bucket.forEach((point) => {
          if (this.isExcludedByGroupRule(point, card)) return;
          const val = String(this.getGroupRuleFieldValue(point, field) || card.fallbackGroup || '未分组');
          if (!subBuckets.has(val)) subBuckets.set(val, []);
          subBuckets.get(val).push(point);
          remaining.delete(point.pointId);
        });
        subBuckets.forEach((sub, val) => {
          const groupNode = ensureGroupNode(parentId, card.id + '_' + val, val, getGroupNodeLayoutMeta(card, val));
          sub.forEach((point) => { point.pPointId = groupNode.pointId; });
          if (childCards.length) applyChildrenCards(childCards, sub, groupNode.pointId);
        });
      };
      const autoCards = cards.filter((c) => this.shouldAutoGroupCard(c) && !adjacentHandled.has(c));
      // Named auto cards such as CR/UP/MAR should win before generic catch-all
      // cards such as 资源池 or 设备属性, otherwise the first generic card would
      // consume every remaining point and later sibling rules would never run.
      autoCards.filter((card) => this.isNamedAutoGroupRule(card)).forEach(applyAutoCard);
      autoCards.filter((card) => !this.isNamedAutoGroupRule(card)).forEach(applyAutoCard);
      // Fallback: any still-remaining points get parent id
      pointSubset.filter((p) => remaining.has(p.pointId)).forEach((point) => {
        point.pPointId = parentId;
      });
    };
    // Initialize all points to root
    points.forEach(function (point) { point.pPointId = fullVgId; });
    // Apply top-level cards
    applyChildrenCards(groups, points, fullVgId);
    // Compute child counts
    const childCount = new Map();
    nodes.forEach(function (node) {
      childCount.set(node.pPointId, (childCount.get(node.pPointId) || 0) + 1);
    });
    points.forEach(function (point) {
      childCount.set(point.pPointId, (childCount.get(point.pPointId) || 0) + 1);
    });
    nodes.forEach(function (node) {
      node.cPointSize = String(childCount.get(node.pointId) || 0);
    });
    return Object.assign({}, topoData, { nodes: nodes, points: points });
  };

  StandaloneBncTwaverTopo.prototype.absorbAdjacentPoints = function (cards, pointSubset, pointMap, adjacencyMap, claimed) {
    cards.forEach((card) => {
      if (!card.includeAdjacent || !card.includeAdjacent.enabled) return;
      const adj = card.includeAdjacent;
      const adjDevProps = adj.devProps || adj.deviceProps || [];
      const adjNameRegex = adj.nameRegex ? new RegExp(adj.nameRegex, 'i') : null;
      const queue = [];
      pointSubset.forEach((point) => {
        const rules = Array.isArray(card.matchRules) && card.matchRules.length ? card.matchRules : null;
        if (!rules) return;
        if (rules.some((rule) => this.matchesGroupRule(point, rule, card.field))) {
          queue.push(point.pointId);
        }
      });
      const visited = new Set(queue);
      while (queue.length) {
        const pid = queue.shift();
        const neighbors = adjacencyMap.get(pid) || [];
        neighbors.forEach((nid) => {
          if (visited.has(nid) || claimed.has(nid)) return;
          const neighbor = pointMap.get(nid);
          if (!neighbor) return;
          const devProp = String(this.getGroupRuleFieldValue(neighbor, 'devProp') || '');
          const devName = String(this.getGroupRuleFieldValue(neighbor, 'devName') || '');
          const propMatch = adjDevProps.length === 0 || adjDevProps.some((p) => devProp.toLowerCase().includes(String(p).toLowerCase()));
          const nameMatch = !adjNameRegex || adjNameRegex.test(devName);
          if (propMatch && nameMatch) {
            visited.add(nid);
            claimed.add(nid);
            if (!pointSubset.find((p) => p.pointId === nid)) pointSubset.push(neighbor);
            queue.push(nid);
          }
        });
      }
    });
  };


  StandaloneBncTwaverTopo.prototype.buildTopoDataFromMock = function (sourceData, selectedCity) {
    const source = sourceData || {};
    const rawNodes = Array.isArray(source.nodes) ? source.nodes : [];
    const rawPoints = Array.isArray(source.points) ? source.points : [];
    const rawLinks = Array.isArray(source.linknodes) ? source.linknodes : [];
    const fullVgId = source.fullVgId || 'bnc_prov';

    if (!selectedCity) {
      return {
        fullVgId: fullVgId,
        nodes: rawNodes.map(function (item) { return Object.assign({}, item); }),
        points: rawPoints.map((item) => this.decorateTopoPoint(item)),
        links: rawLinks.map((item) => this.decorateTopoLink(item))
      };
    }

    const allowedIds = new Set(rawNodes.filter(function (item) {
      return item.pPointId === fullVgId && item.pointName === selectedCity;
    }).map(function (item) {
      return item.pointId;
    }));

    if (!allowedIds.size) {
      return {
        fullVgId: fullVgId,
        nodes: rawNodes.map(function (item) { return Object.assign({}, item); }),
        points: rawPoints.map((item) => this.decorateTopoPoint(item)),
        links: rawLinks.map((item) => this.decorateTopoLink(item))
      };
    }

    const topoItems = rawNodes.concat(rawPoints);
    let changed = true;
    while (changed) {
      changed = false;
      topoItems.forEach(function (item) {
        if (item.pPointId && allowedIds.has(item.pPointId) && !allowedIds.has(item.pointId)) {
          allowedIds.add(item.pointId);
          changed = true;
        }
      });
    }

    return {
      fullVgId: fullVgId,
      nodes: rawNodes.filter(function (item) { return allowedIds.has(item.pointId); }).map(function (item) { return Object.assign({}, item); }),
      points: rawPoints.filter(function (item) { return allowedIds.has(item.pointId); }).map((item) => this.decorateTopoPoint(item)),
      links: rawLinks
        .filter(function (item) { return allowedIds.has(item.fId) && allowedIds.has(item.tId); })
        .map((item) => this.decorateTopoLink(item))
    };
  };

  StandaloneBncTwaverTopo.prototype.buildAlarmSnapshot = function () {
    const points = this.topoData.points || [];
    const links = this.topoData.links || [];
    const source = (this.mockSourceData && this.mockSourceData.alarmData) || {};
    const visiblePointIds = new Set(points.map(function (item) { return item.pointId; }));
    const visibleLinkIds = new Set();
    links.forEach(function (item) {
      if (item.linkId) visibleLinkIds.add(item.linkId);
      if (item.circuit && item.circuit.circuitId) visibleLinkIds.add(item.circuit.circuitId);
    });
    const nodeData = (Array.isArray(source.nodeData) ? source.nodeData : []).filter(function (item) {
      return item && visiblePointIds.has(item.pointId);
    });
    // 把"虚拟告警明细"灌进 alarmList：每个有告警的设备根据 nodeData 的 alarmlevel
    // 生成 1~4 条具体告警条目（端口 DOWN / 板卡复位 / CPU 过高 等），让告警弹窗也能看到
    // 与告警卡片同源的、运维可读的明细字段。
    const ptById = new Map(points.map(function (p) { return [p.pointId, p]; }));
    const cityOfPoint = (p) => {
      // 沿父链向上找到地市层节点
      const groups = (this.topoData && this.topoData.nodes) || [];
      const fullVgId = this.topoData && this.topoData.fullVgId;
      const map = new Map(groups.map(function (g) { return [g.pointId, g]; }));
      let cur = map.get(p && p.pPointId);
      while (cur && cur.pPointId && cur.pPointId !== fullVgId) cur = map.get(cur.pPointId);
      return (cur && (cur.pointName || cur.pointId)) || (p && (p.device && p.device.city || p.cityName)) || '';
    };
    const enrichedAlarms = [];
    nodeData.forEach((nodeAlarm) => {
      const p = ptById.get(nodeAlarm.pointId);
      if (!p) return;
      const devId = (p.device && p.device.devId) || p.pointId;
      const devName = p.pointName || p.pointId;
      const maxLv = Number(nodeAlarm.alarmlevel) || 0;
      if (!maxLv) return;
      _enrichDeviceAlarms(devId, maxLv).forEach(function (a) {
        enrichedAlarms.push({
          alarmlevel: a.alarmlevel,
          alarmlevelname: alarmLevelName(a.alarmlevel),
          alarmtitle: a.alarmtype,                    // 具体告警类型，如"端口 DOWN 告警"
          resname: a.resource + '@' + devName,        // 受影响资源（如 "端口 GE 0/0/1@SDJN-…"）
          nodename: cityOfPoint(p) || '',
          sourceType: '设备',
          lasttime: a.lasttime,
          resId: p.pointId,
          circuitId: '',
          color: alarmLevelColor(a.alarmlevel)
        });
      });
    });
    // 链路告警从 mock 的 alarmList 中保留（用于链路对应的 alarmlevel 映射）
    const rawAlarmList = (Array.isArray(source.alarmList) ? source.alarmList : []).filter(function (item) {
      if (!item) return false;
      if (item.resId) return visiblePointIds.has(item.resId);
      if (item.circuitId) return visibleLinkIds.has(item.circuitId);
      return true;
    });
    const alarmList = enrichedAlarms.concat(rawAlarmList.filter(function (a) {
      // 只追加链路告警（设备告警已经用 enrichedAlarms 替换）
      return a && a.circuitId && a.sourceType === '链路';
    }));
    // 按等级 desc 排序：紧急在最前
    alarmList.sort(function (a, b) {
      return (Number(b.alarmlevel) || 0) - (Number(a.alarmlevel) || 0);
    });
    links.forEach(function (item) {
      item.alarmlevel = 0;
    });
    alarmList.forEach(function (alarm) {
      if (!alarm.circuitId) return;
      const link = links.find(function (item) {
        return item.linkId === alarm.circuitId || (item.circuit && item.circuit.circuitId === alarm.circuitId);
      });
      if (link) link.alarmlevel = Number(alarm.alarmlevel) || 0;
    });

    const alarmStat = [1, 2, 3, 4, 5].map((level) => {
      return {
        alarmlevel: level,
        alarmlevelname: alarmLevelName(level),
        cirnum: alarmList.filter((item) => item.sourceType === '链路' && Number(item.alarmlevel) === level).length,
        devnum: alarmList.filter((item) => item.sourceType === '设备' && Number(item.alarmlevel) === level).length,
        color: alarmLevelColor(level).replace('#', '')
      };
    }).filter((item) => item.cirnum || item.devnum);

    this.devPropList = Array.isArray(source.devPropList) ? source.devPropList.slice() : [];

    this.$store.state.topo.alarm.alarmStat = alarmStat;
    this.$store.state.mcn.alarmData = { nodeData: nodeData, alarmList: alarmList };
    this.alarmList = alarmList;
    // 告警数据变更 → state hash 缓存全部失效
    this._alarmVersion = (this._alarmVersion || 0) + 1;
    this._applyViewModeLastKey = null;
    this._dataChipLastStateKey = null;
  };

  StandaloneBncTwaverTopo.prototype.loadTopoData = async function () {
    const mockSource = await this.fetchMockSourceData();
    const topoData = this.buildTopoDataFromMock(mockSource.topoData, this.$store.state.topo.city);
    this.topoData = this.applyGroupRulesToTopoData(topoData, this.groupRuleConfig);
    this.buildAlarmSnapshot();
    this.notifyWatchers();
  };

  StandaloneBncTwaverTopo.prototype.destroyTopology = function () {
        // 拓扑销毁时拓扑元素缓存随之失效
        this._invalidateElCache && this._invalidateElCache();
        // 共享 ticker baseline 也清掉，避免重建后第一帧用错误的 baseVx/baseVy 翻译层
        this._tickerLastSnap = null;
        this._panLayerBaselines = null;
        this._lastViewchangeZoom = undefined;
        // 把 pan layer 上的累积 transform 清掉，下一次构建从零基准开始
        try {
          const refs = this.$refs || {};
          if (refs.dataChipLayer)     refs.dataChipLayer.style.transform = '';
          if (refs.flowLabelLayer)    refs.flowLabelLayer.style.transform = '';
          if (refs.alarmCardLayer)    refs.alarmCardLayer.style.transform = '';
          if (refs.groupOverlayLayer) refs.groupOverlayLayer.style.transform = '';
        } catch (e) {}
        if (this.network && this.network.getView) {
      const view = this.network.getView();
            try { view.removeEventListener('click', this._bnc_node_click_handler, true); } catch (error) {}
            try { view.removeEventListener('click', this._bnc_node_click_handler, false); } catch (error) {}
            try { view.removeEventListener('dblclick', this._bnc_node_dbl_handler, true); } catch (error) {}
            try { view.removeEventListener('dblclick', this._bnc_node_dbl_handler, false); } catch (error) {}
            try { view.removeEventListener('contextmenu', this._bnc_contextmenu_handler, true); } catch (error) {}
            try { view.removeEventListener('mousedown', this._twaverViewMouseDownHandler, true); } catch (error) {}
            try { view.removeEventListener('mousemove', this._bnc_hover_move_handler, true); } catch (error) {}
            try { view.removeEventListener('mouseleave', this._bnc_hover_leave_handler, true); } catch (error) {}
            // remove focus-related handlers we added to keep the topology focused
            try { view.removeEventListener('mouseenter', this._bnc_view_mouseenter_handler, true); } catch (error) {}
            try { view.removeEventListener('blur', this._bnc_view_blur_handler, true); } catch (error) {}
            try { window.removeEventListener('focus', this._bnc_window_focus_handler, true); } catch (error) {}
            if (this._twaverViewOverlayHandler) {
              ['scroll', 'wheel', 'mouseup', 'mouseleave'].forEach((eventName) => {
                try { view.removeEventListener(eventName, this._twaverViewOverlayHandler, true); } catch (error) {}
              });
            }
    }
    if (this._twaverViewOverlayHandler && this.network && this.network.removeViewListener) {
      try { this.network.removeViewListener(this._twaverViewOverlayHandler); } catch (error) {}
    }
    this._twaverViewOverlayHandler = null;
    // remove global click handler added in mounted/init
    try { document.removeEventListener('click', this._bnc_handle_global_click_handler, true); } catch (e) {}
    this._bnc_handle_global_click_handler = null;
    if (this._twaverResizeHandler) {
      try { window.removeEventListener('resize', this._twaverResizeHandler); } catch (error) {}
      this._twaverResizeHandler = null;
    }
    if (this._twaverGroupOverlayHandler && this.box && this.box.removeDataPropertyChangeListener) {
      try { this.box.removeDataPropertyChangeListener(this._twaverGroupOverlayHandler); } catch (error) {}
    }
    this._twaverGroupOverlayHandler = null;
    this.groupCardElements = [];
    this.collapsedGroupCards = {};
    if (this.$refs.canvas) this.$refs.canvas.innerHTML = '';
    if (this.$refs.groupOverlayLayer && this._groupOverlayMouseDownHandler) {
      try { this.$refs.groupOverlayLayer.removeEventListener('mousedown', this._groupOverlayMouseDownHandler); } catch (error) {}
    }
    if (this.$refs.groupOverlayLayer && this._groupOverlayClickHandler) {
      try { this.$refs.groupOverlayLayer.removeEventListener('click', this._groupOverlayClickHandler); } catch (error) {}
    }
    if (this.$refs.groupOverlayLayer && this._groupOverlayDoubleClickHandler) {
      try { this.$refs.groupOverlayLayer.removeEventListener('dblclick', this._groupOverlayDoubleClickHandler); } catch (error) {}
    }
    if (this.$refs.groupOverlayLayer && this._groupOverlayContextMenuHandler) {
      try { this.$refs.groupOverlayLayer.removeEventListener('contextmenu', this._groupOverlayContextMenuHandler); } catch (error) {}
    }
    this._groupOverlayContextMenuHandler = null;
    if (this.$refs.groupOverlayLayer && this._groupOverlayWheelHandler) {
      try { this.$refs.groupOverlayLayer.removeEventListener('wheel', this._groupOverlayWheelHandler, { passive: false }); } catch (error) {}
    }
    if (this.$refs.groupOverlayLayer && this._bnc_group_hover_move_handler) {
      try { this.$refs.groupOverlayLayer.removeEventListener('mousemove', this._bnc_group_hover_move_handler); } catch (error) {}
      try { this.$refs.groupOverlayLayer.removeEventListener('mouseleave', this._bnc_hover_leave_handler); } catch (error) {}
    }
    if (this.$refs.canvas && this._twaverWheelZoomHandler) {
      try { this.$refs.canvas.removeEventListener('wheel', this._twaverWheelZoomHandler, true); } catch (error) {}
    }
    this._groupOverlayMouseDownHandler = null;
    this._groupOverlayClickHandler = null;
    this._groupOverlayDoubleClickHandler = null;
    this._groupOverlayWheelHandler = null;
    this._bnc_hover_move_handler = null;
    this._bnc_hover_leave_handler = null;
    this._bnc_group_hover_move_handler = null;
    this.hideHoverCard(true);
    this._twaverWheelZoomHandler = null;
    this._twaverViewMouseDownHandler = null;
    if (this.$refs.groupOverlayLayer) this.$refs.groupOverlayLayer.remove();
    this.$refs.groupOverlayLayer = null;
    if (this.$refs.alarmCardLayer) this.$refs.alarmCardLayer.remove();
    this.$refs.alarmCardLayer = null;
    // 所有 ticker 订阅解绑
    if (this._alarmCardUnsub)  { this._alarmCardUnsub();  this._alarmCardUnsub  = null; }
    if (this._flashGroupUnsub) { this._flashGroupUnsub(); this._flashGroupUnsub = null; }
    if (this._spotlightUnsub)  { this._spotlightUnsub();  this._spotlightUnsub  = null; }
    if (this._zoomWatchUnsub)  { this._zoomWatchUnsub();  this._zoomWatchUnsub  = null; }
    if (this._dataChipUnsub)   { this._dataChipUnsub();   this._dataChipUnsub   = null; }
    if (this._flowLabelUnsub)  { this._flowLabelUnsub();  this._flowLabelUnsub  = null; }
    // 共享 rAF 主循环（_overlayTickers 空时自然停止）
    if (this._tickerRaf) { try { window.cancelAnimationFrame(this._tickerRaf); } catch (e) {} this._tickerRaf = null; }
    this._overlayTickers = [];
    this.box = null;
    this.network = null;
    this.originalPointLocations = {};
  };

  StandaloneBncTwaverTopo.prototype.initTopo = async function () {
    if (typeof window.twaver === 'undefined') {
      throw new Error('Twaver runtime 未加载成功');
    }
    this.destroyTopology();
    // initTopo 阶段打点 (window.RG_PERF !== false 时输出): 定位 setup/icons/nodes/lines/misc/layout 各段耗时。
    const _itMarks = {};
    let _itLast = _perfNow();
    const _itm = (k) => { if (_perfEnabled()) { const n = _perfNow(); _itMarks[k] = Math.round(n - _itLast); _itLast = n; } };
    const box = new twaver.ElementBox();
    try {
      box.getLayerBox().add(new twaver.Layer('group-card'));
      box.getLayerBox().add(new twaver.Layer('node'));
      box.getLayerBox().add(new twaver.Layer('link'));
    } catch (error) {}
    const network = new twaver.vector.Network(box);
    const view = network.getView();
    view.style.position = 'relative';
    view.style.zIndex = '3';
    view.style.background = 'transparent';
    view.style.width = '100%';
    view.style.height = '100%';
    view.style.display = 'block';
    this.$refs.canvas.style.backgroundImage = 'url(' + ASSETS.bgImg + ')';
    this.$refs.canvas.style.backgroundRepeat = 'repeat';
    this.$refs.canvas.appendChild(view);
    const overlayLayer = document.createElement('div');
    overlayLayer.className = 'bnc-group-overlay-layer';
    this.$refs.canvas.appendChild(overlayLayer);
    this.$refs.groupOverlayLayer = overlayLayer;
    // 告警卡片层（只在告警视图下显示）：pointer-events:none，rAF 跟随节点位置
    const alarmCardLayer = document.createElement('div');
    alarmCardLayer.className = 'bnc-alarm-card-layer';
    alarmCardLayer.style.display = 'none';
    this.$refs.canvas.appendChild(alarmCardLayer);
    this.$refs.alarmCardLayer = alarmCardLayer;
    // 链路流量标签层（流量视图下显示）：用 DOM 渲染避免 twaver vector 链路 label 不显示
    const flowLabelLayer = document.createElement('div');
    flowLabelLayer.className = 'bnc-flow-label-layer';
    flowLabelLayer.style.display = 'none';
    this.$refs.canvas.appendChild(flowLabelLayer);
    this.$refs.flowLabelLayer = flowLabelLayer;
    // 数据字段 chip 层（所有视图）：节点/链路上叠真实数据
    const dataChipLayer = document.createElement('div');
    dataChipLayer.className = 'bnc-data-chip-layer';
    this.$refs.canvas.appendChild(dataChipLayer);
    this.$refs.dataChipLayer = dataChipLayer;
    this._groupOverlayMouseDownHandler = (event) => this.handleGroupOverlayMouseDown(event);
    this._groupOverlayClickHandler = (event) => {
      const toggle = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-toggle');
      if (toggle) {
        event.preventDefault();
        event.stopPropagation();
        this.toggleTopoGroupCard(toggle.getAttribute('data-group-id'));
        return;
      }
      const card = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-card');
      if (!card) return;
      this.showHoverCard(this.buildGroupHoverCard(card.getAttribute('data-group-id')), {
        x: (event.clientX || 0) + 16,
        y: (event.clientY || 0) + 16,
        pinned: true,
        force: true
      });
    };
    this._groupOverlayDoubleClickHandler = (event) => this.handleGroupOverlayDoubleClick(event);
    this._groupOverlayWheelHandler = (event) => this.handleGroupOverlayWheel(event);
    this._twaverWheelZoomHandler = (event) => this.handleGroupOverlayWheel(event);
    // 分组右键菜单：仅云资源池支持 "CC 通道"
    this._groupOverlayContextMenuHandler = (event) => {
      const card = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-card');
      if (!card) return;
      const gid = card.getAttribute('data-group-id');
      const menu = this.buildGroupContextMenu(gid);
      if (!menu || !menu.length) return;
      event.preventDefault();
      event.stopPropagation();
      this.hideHoverCard(true);
      this.showContextMenu(event.clientX || 0, event.clientY || 0, menu);
    };
    overlayLayer.addEventListener('mousedown', this._groupOverlayMouseDownHandler);
    overlayLayer.addEventListener('click', this._groupOverlayClickHandler);
    overlayLayer.addEventListener('dblclick', this._groupOverlayDoubleClickHandler);
    overlayLayer.addEventListener('contextmenu', this._groupOverlayContextMenuHandler);
    overlayLayer.addEventListener('wheel', this._groupOverlayWheelHandler, { passive: false });
    this.$refs.canvas.addEventListener('wheel', this._twaverWheelZoomHandler, { capture: true, passive: false });

    try {
      view.tabIndex = 0;
    } catch (e) {}

    const updateBounds = () => {
      const rect = this.$refs.canvas.getBoundingClientRect();
      network.adjustBounds({ x: 0, y: 0, width: rect.width, height: rect.height });
      this.scheduleTwaverGroupCardUpdate();
    };
    updateBounds();
    this._twaverResizeHandler = updateBounds;
    window.addEventListener('resize', this._twaverResizeHandler);
    this._twaverViewOverlayHandler = () => {
      // 拖动时 viewport 平移但 zoom 不变：group overlay 改由 ticker 的层级 transform
      // 即时跟随（60fps），不再触发 renderHtmlGroupOverlays（innerHTML 重写 + 20fps 节流）；
      // 仅在 zoom 变化时才重新计算 card 绝对位置。
      let zoomNow = 1;
      try { if (this.network && this.network.getZoom) zoomNow = this.network.getZoom() || 1; } catch (e) {}
      const lastZ = this._lastViewchangeZoom;
      if (lastZ === undefined || lastZ !== zoomNow) {
        this._lastViewchangeZoom = zoomNow;
        this.scheduleTwaverGroupCardUpdate();
      }
      this.scheduleMinimap();
      if (this._perfHeatmapVisible) this.schedulePerfHeatmap();
    };
    ['scroll', 'wheel', 'mouseup', 'mouseleave'].forEach((eventName) => {
      try { view.addEventListener(eventName, this._twaverViewOverlayHandler, true); } catch (error) {}
    });
    this._twaverViewMouseDownHandler = (event) => this.handleTwaverViewMouseDownForGroupDrag(event);
    view.addEventListener('mousedown', this._twaverViewMouseDownHandler, true);
    try {
      if (network.addViewListener) network.addViewListener(this._twaverViewOverlayHandler);
    } catch (error) {}
    this.box = box;
    this.network = network;
    this.installTwaverGroupBoundsProvider(network);
    try {
      twaver.Styles.setStyle('link.color', this.defaultLinkColor);
      twaver.Styles.setStyle('arrow.from.color', this.defaultLinkColor);
      twaver.Styles.setStyle('arrow.to.color', this.defaultLinkColor);
      if (network.setDoubleClickToGroupExpand) network.setDoubleClickToGroupExpand(true);
    } catch (error) {}
    // 预注册所有图标到 Twaver 注册表（让 setImage 可用；不开 setEdgeDetect，
    //   因为它依赖 getImageData，在 file:// 与跨域场景会被浏览器以 SecurityError 拒绝）
    _itm('setup');
    // 图标预注册改为非阻塞: 之前 await 在高延迟链路上要等上百个图标请求(实测 ~7s), 死等阻塞首屏。
    // 未注册的图标由 initTopoNodes → setNodeIconSafely 走 setImageUrl 懒加载兜底, 不影响显示;
    // 预注册在后台完成后, 后续告警变体切换等再走已注册的 setImage 快路。
    preloadIcons(collectIconUrls()).catch(function (error) { console.warn('图标预注册失败：', error); });
    _itm('icons');
    // 用自定义 LinkPathFunction 实现"端点贴节点边缘"——纯几何计算，不依赖 getImageData
    try {
      if (network.setLinkPathFunction) {
        const self = this;
        // 把 twaver agent 解析成"权威中心"：
        //   - 若 agent 是折叠分组的 twaver.Group（id 以 __group__ 打头），优先用
        //     self._collapsedCenters 里的 cx/cy。这份 Map 在 buildAutoLayoutPlan 时
        //     被填充、拖动时被 applyMove 同步更新，比 twaver 内部 group.getCenterLocation
        //     更可靠——后者依赖 bounds 派生，子节点 setCenterLocation 后未必立刻
        //     refresh，导致折叠城市拖动后跨城市链路端点还吸附在原位（断在空中）。
        const resolveAgentCenter = function (agent) {
          if (!agent) return null;
          if (agent.getId && self._collapsedCenters) {
            const aid = String(agent.getId());
            if (aid.indexOf('__group__') === 0) {
              const gid = aid.slice('__group__'.length);
              const c = self._collapsedCenters.get(gid);
              if (c && Number.isFinite(c.cx) && Number.isFinite(c.cy)) {
                return { x: c.cx, y: c.cy };
              }
            }
          }
          return agent.getCenterLocation && agent.getCenterLocation();
        };
        const resolveAgentSize = function (agent) {
          if (!agent) return null;
          if (agent.getId && self._collapsedCenters) {
            const aid = String(agent.getId());
            if (aid.indexOf('__group__') === 0) {
              const gid = aid.slice('__group__'.length);
              if (self._collapsedCenters.has(gid)) {
                // v92: 折叠图标视觉尺寸 = NORMAL_POINT_LOGICAL × 1.5 = 90 logical
                // (v82 把因子从 4 改到 1.5, 但这里之前漏改, 端点用 240 算让线停在 icon
                //  外很远的位置 — 用户报告"分组连线离图标太远"的根因)
                return { width: 90, height: 90 };
              }
            }
          }
          return agent.getSize ? agent.getSize() : null;
        };
        network.setLinkPathFunction(function (linkUI, defaultPoints) {
          // 折线/曲线/orthogonal 沿用 default
          if (defaultPoints && defaultPoints.size && defaultPoints.size() > 2) return defaultPoints;
          try {
            const link = linkUI.getElement();
            const fromNode = link.getFromAgent ? link.getFromAgent() : link.getFromNode && link.getFromNode();
            const toNode = link.getToAgent ? link.getToAgent() : link.getToNode && link.getToNode();
            if (!fromNode || !toNode) return defaultPoints;
            const fc = resolveAgentCenter(fromNode);
            const tc = resolveAgentCenter(toNode);
            if (!fc || !tc) return defaultPoints;
            const fSize = resolveAgentSize(fromNode);
            const tSize = resolveAgentSize(toNode);
            if (!fSize || !tSize) return defaultPoints;
            // 关键：如果 defaultPoints 已被 Twaver 的 link.bundle 偏移过
            // （首/末点不在 node 中心，说明是 bundle 的并行偏移），不要强行替换，
            // 否则所有 bundle 线会重合到同一直线，"+(N)" 视觉合并消失。
            // 注意：折叠分组（agent 是 __group__*）时强制走我们自己的端点，因为
            // twaver bundle 缓存的端点可能停留在拖动前的中心。
            const fromIsCollapsedGroup = fromNode.getId && String(fromNode.getId()).indexOf('__group__') === 0;
            const toIsCollapsedGroup   = toNode.getId   && String(toNode.getId()).indexOf('__group__')   === 0;
            const bypassBundle = fromIsCollapsedGroup || toIsCollapsedGroup;
            if (!bypassBundle && defaultPoints && defaultPoints.size && defaultPoints.size() >= 2) {
              const dpFirst = defaultPoints.get(0);
              const dpLast = defaultPoints.get(defaultPoints.size() - 1);
              if (dpFirst && dpLast) {
                const distFromFc = Math.hypot(dpFirst.x - fc.x, dpFirst.y - fc.y);
                const distFromTc = Math.hypot(dpLast.x - tc.x, dpLast.y - tc.y);
                // 容差 2px：default 两端不在 node 中心 → bundle 偏移已生效，沿用
                if (distFromFc > 2 || distFromTc > 2) return defaultPoints;
              }
            }
            const fStart = rectEdgePoint(fc, fSize.width / 2, fSize.height / 2, tc);
            const tEnd   = rectEdgePoint(tc, tSize.width / 2, tSize.height / 2, fc);
            const pts = new twaver.List();
            pts.add(fStart);
            pts.add(tEnd);
            return pts;
          } catch (e) {
            return defaultPoints;
          }
        });
      }
    } catch (error) {
      console.warn('setLinkPathFunction 安装失败：', error);
    }
    await this.initTopoNodes();
    _itm('nodes');
    this.initTopoLines();
    _itm('lines');
    this.initPositionPersist();  // 启动位置持久化监听
    this.initTopoTooltips();
    this.attachViewClickHandlers();
    this.attachHoverCardHandlers();
    try { this.network.setToolTipEnabled(false); } catch (error) {}
    this.updateAlarmNodeImages();
    this.updatePerfNodeLabels();
    this.initMinimapEvents();
    this.renderResTree();
    if (this.renderDisplayLevelControl) this.renderDisplayLevelControl();
    if (this.renderStatusBar) this.renderStatusBar();
    _itm('misc');
    // 缩放变化时刷新状态栏：
    //   1) addInteractionListener 监听 twaver 自带交互（滚轮 / 拖拽）
    //   2) addPropertyChangeListener('zoom') 监听 setZoom 程序化调用
    //   3) 轻量 rAF 轮询兜底（捕捉某些不发事件的内部 zoom 调整路径，例如 fitContent 动画）
    if (this.network) {
      const self = this;
      try {
        if (this.network.addInteractionListener) {
          this.network.addInteractionListener(function () {
            self.renderStatusBar && self.renderStatusBar();
          });
        }
      } catch (e) {}
      try {
        if (this.network.addPropertyChangeListener) {
          this.network.addPropertyChangeListener(function (ev) {
            if (ev && ev.property === 'zoom') self.renderStatusBar && self.renderStatusBar();
          });
        }
      } catch (e) {}
      // ticker 兜底：复用全局 ticker，仅在 zoom 值变化时刷新状态栏
      try {
        let lastZoom = this.network.getZoom ? this.network.getZoom() : 1;
        if (this._zoomWatchUnsub) this._zoomWatchUnsub();
        this._zoomWatchUnsub = this._tickerSubscribe(function (snap) {
          if (!self.network || !self.$refs || !self.$refs.statusBar) return false;
          if (Math.abs(snap.zoom - lastZoom) > 0.0001) {
            lastZoom = snap.zoom;
            self.renderStatusBar && self.renderStatusBar();
          }
          return true;
        });
      } catch (e) {}
    }
    if (this.savedZoom && this.network.setZoom && !this.hasActiveGroupRuleConfig()) {
      // 还原历史 zoom，用更宽松的 MIN_FIT_ZOOM 兜底（这可能是上次自适应得到的小值）
      const restoredZoom = Math.max(MIN_FIT_ZOOM, this.savedZoom);
      this.network.setZoom(restoredZoom, false);
      this.zoom = restoredZoom;
    } else {
      this.applyInitialViewport();
    }
    // 还原 localStorage 持久化的呈现层级；为空（全部展开）则跳过。
    // applyDisplayLevel 自身会在层级变化时触发 autoLayoutTopology + viewport
    if (this._displayLevel != null && this.applyDisplayLevel) {
      try { this.applyDisplayLevel(); } catch (e) {}
    }
    window.getAllNodePositionsPercent = this.getAllNodePositionsPercent.bind(this);
    _itm('layout');
    if (_perfEnabled()) { try { console.info('[RG perf] initTopo ms=' + JSON.stringify(_itMarks)); } catch (e) {} }
  };

  StandaloneBncTwaverTopo.prototype.applyInitialViewport = function () {
    if (!this.network || !this.box) return;
    if (this.network.validate) this.network.validate();
    const view = this.network.getView && this.network.getView();
    const viewWidth = view && view.clientWidth ? view.clientWidth : 1280;
    const viewHeight = view && view.clientHeight ? view.clientHeight : 720;
    const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    const includeElementBounds = (element, fallbackPadding) => {
      if (!element) return;
      // ★ 跳过隐藏元素（孤立网元 / 视图过滤淡化的）—— 视口 fit 应只看可见集合，
      //    否则被 parked 的孤立设备会把 graph width 撑大，导致可见城市间隔被压扁。
      if (element.isVisible && element.isVisible() === false) return;
      const center = element.getCenterLocation ? element.getCenterLocation() : element.getLocation && element.getLocation();
      if (!center) return;
      const size = element.getSize ? element.getSize() : null;
      const halfWidth = Math.max(fallbackPadding, size && size.width ? size.width / 2 : 0);
      const halfHeight = Math.max(fallbackPadding, size && size.height ? size.height / 2 : 0);
      bounds.minX = Math.min(bounds.minX, center.x - halfWidth);
      bounds.minY = Math.min(bounds.minY, center.y - halfHeight);
      bounds.maxX = Math.max(bounds.maxX, center.x + halfWidth);
      bounds.maxY = Math.max(bounds.maxY, center.y + halfHeight);
    };
    (this.topoData.points || []).forEach((point) => {
      includeElementBounds(this.box.getDataById(point.pointId), 100);
    });
    if (!Number.isFinite(bounds.minX) || !Number.isFinite(bounds.minY)) {
      if (this.network.zoomOverview) this.network.zoomOverview(true);
      return;
    }
    const graphWidth = Math.max(1, bounds.maxX - bounds.minX);
    const graphHeight = Math.max(1, bounds.maxY - bounds.minY);
    // 顶部预留：浮窗控件（城市/层级/搜索）位于 canvas 内 ~96px；
    // 阈值条（告警/性能/流量/用户视图启用时）再往下挤 32+12=44px，所以总预留 = 96 / 152
    const stripVisible = this._activeView && this._activeView !== 'all';
    const TOP_INSET_PX = stripVisible ? 152 : 96;
    // 计算缩放：让拓扑完整高度装进 (viewHeight - TOP_INSET_PX - 32底状栏间距) 里
    // 等价于把 "topInsetLogical = TOP_INSET_PX/zoom" 当作虚拟顶部 padding 算入 graphHeight
    // 先用原始公式估个初始 zoom，再据此校正
    const initialFit = Math.min(viewWidth / graphWidth, viewHeight / graphHeight);
    const zoomFactor = this.hasActiveGroupRuleConfig() ? 1.08 : 2.4;
    let zoom = Math.max(MIN_FIT_ZOOM, Math.min(0.62, initialFit * zoomFactor));
    // 用初步 zoom 把 TOP_INSET_PX 折算成 logical padding，重算更准确的 fitZoom
    const logicalTopPad = TOP_INSET_PX / zoom;
    const refinedFit = Math.min(viewWidth / graphWidth, viewHeight / (graphHeight + logicalTopPad + 32 / zoom));
    zoom = Math.max(MIN_FIT_ZOOM, Math.min(0.62, refinedFit * zoomFactor));
    if (this.network.setZoom) this.network.setZoom(zoom, false);
    if (this.network.setViewRect) {
      // 让 bounds.minY 的节点出现在屏幕 y = TOP_INSET_PX 处。
      //   viewRect.y(screen) = bounds.minY * zoom - TOP_INSET_PX
      // 注意：可以是 NEGATIVE——表示视口顶端在拓扑原点之上，画布显示为空白底色，
      // 这是产生"顶部留白"的关键；过去的 Math.max(0, …) 会把 viewport 钉死在 0，
      // 反而让小坐标的拓扑紧贴画布顶部，与浮窗控件重叠。
      // 默认视口微调：拓扑整体下移 5px、左移 5px（屏幕坐标系下 viewRect 反向偏移）
      const viewRectY = bounds.minY * zoom - TOP_INSET_PX - 5;
      const viewRectX = bounds.minX * zoom - 24 + 5;
      this.network.setViewRect(viewRectX, viewRectY, viewWidth, viewHeight);
    } else if (this.network.zoomOverview) {
      this.network.zoomOverview(true);
    }
    this.scheduleTwaverGroupCardUpdate();
  };

  StandaloneBncTwaverTopo.prototype.getTopoPointDisplayName = function (item) {
    const objectKind = String(item && item.objectKind || item && item.routeguard && item.routeguard.objectKind || '').toLowerCase();
    if (objectKind) {
      const raw = String(item && item.pointName || '');
      const prefixMap = { process: 'PROC', interface: 'IF', policy: 'RP', prefix: 'PFX' };
      const prefix = prefixMap[objectKind] || 'OBJ';
      const maxLen = objectKind === 'interface' ? 18 : 22;
      const shortName = raw.length > maxLen ? raw.slice(0, maxLen - 1) + '…' : raw;
      return prefix + ' ' + shortName;
    }
    const rawName = String(item && (item.pointName || (item.device && item.device.devName)) || '');
    const alias = String(item && item.device && item.device.devAlias || '');
    const name = rawName || alias;
    const device = item && item.device || {};
    const role = String(device.devProp || '').toUpperCase().replace(/^BNC-/, '');
    if (!name || name.length <= 10) return name;
    const bncMatch = name.match(/BNC-([A-Z0-9_-]+)$/i);
    if (bncMatch) return bncMatch[1].replace(/_/g, '-');
    const parts = name.split('-').filter(Boolean);
    if (role && /^(CR|MCR|MER|UMER|UP)$/.test(role) && parts.length) {
      return role + '-' + parts[parts.length - 1].replace(/^SM-/, '');
    }
    if (parts.length >= 3) {
      const last = parts[parts.length - 1];
      const prev = parts[parts.length - 2];
      const model = prev === 'SM' && parts.length >= 4 ? parts[parts.length - 3] : prev;
      return (model + '-' + last).replace(/-SM-/g, '-');
    }
    return name.length > 12 ? name.slice(0, 11) + '…' : name;
  };

  StandaloneBncTwaverTopo.prototype.getGroupLevelStyles = function () {
    return [
      { outline: '#1687d9', width: 5.4, fill: 'rgba(229,245,254,0.18)', padding: 64, fontSize: 20, labelColor: '#075985', radius: 14 },
      { outline: '#7f9ac8', width: 2.8, fill: 'rgba(241,246,255,0.46)', padding: 30, fontSize: 13, labelColor: '#536783', radius: 9 },
      { outline: '#a78bc9', width: 2.1, fill: 'rgba(246,241,251,0.48)', padding: 24, fontSize: 12, labelColor: '#6a5a82', radius: 8 },
      { outline: '#bb93c1', width: 1.7, fill: 'rgba(249,238,249,0.46)', padding: 20, fontSize: 11, labelColor: '#755d7a', radius: 8 },
      { outline: '#cda3c3', width: 1.4, fill: 'rgba(252,243,248,0.42)', padding: 16, fontSize: 11, labelColor: '#7a5c72', radius: 7 }
    ];
  };

  StandaloneBncTwaverTopo.prototype.getGroupLevel = function (pointId) {
    const styles = this.getGroupLevelStyles();
    const groupRecordMap = new Map((this.topoData && this.topoData.nodes || []).map(function (item) {
      return [item.pointId, item];
    }));
    let level = 0;
    let current = groupRecordMap.get(pointId);
    while (current && current.pPointId && current.pPointId !== (this.topoData && this.topoData.fullVgId)) {
      level += 1;
      current = groupRecordMap.get(current.pPointId);
    }
    return Math.min(level, styles.length - 1);
  };

  StandaloneBncTwaverTopo.prototype.installTwaverGroupBoundsProvider = function (network) {
    if (!network || !window.twaver || !twaver.List) return;
    const self = this;
    network.getGroupChildrenRects = function (group) {
      const list = new twaver.List();
      const seen = new Set();
      const addElementRect = function (element) {
        if (!element) return;
        const ui = network.getElementUI && network.getElementUI(element);
        let rect = null;
        if (ui) {
          if (ui.getZoomViewRect) {
            try { rect = ui.getZoomViewRect(network.zoomManager); } catch (error) { rect = null; }
            if (!rect) {
              try { rect = ui.getZoomViewRect(); } catch (error) { rect = null; }
            }
          }
          if (!rect && ui.getViewRect) {
            try { rect = ui.getViewRect(); } catch (error) { rect = null; }
          }
        }
        if (!rect && !(element instanceof twaver.Group) && element.getCenterLocation) {
          const center = element.getCenterLocation();
          const size = element.getSize ? element.getSize() : { width: 70, height: 70 };
          if (center) {
            rect = {
              x: center.x - (size.width || 70) / 2,
              y: center.y - (size.height || 70) / 2,
              width: size.width || 70,
              height: size.height || 70
            };
          }
        }
        if (rect) list.add(rect);
      };
      const visit = function (parent) {
        if (!parent || !parent.getChildren) return;
        parent.getChildren().forEach(function (child) {
          if (!child || seen.has(child.getId && child.getId())) return;
          if (child.getId) seen.add(child.getId());
          if (child instanceof twaver.Group) {
            addElementRect(child);
            visit(child);
          } else {
            addElementRect(child);
          }
        }, self);
      };
      visit(group);
      if (list.size && list.size() > 0) return list;
      if (group && group.getChildren) {
        group.getChildren().forEach(function (child) {
          addElementRect(child);
        }, self);
      }
      return list;
    };
  };

  StandaloneBncTwaverTopo.prototype.createTwaverGroup = function (group) {
    const level = this.getGroupLevel(group.pointId);
    const styles = this.getGroupLevelStyles();
    const style = styles[level] || styles[styles.length - 1];
    const card = new twaver.Group('__group__' + group.pointId);
    card.setName(getGroupShortName(group.pointName || ''));
    if (card.setMovable) card.setMovable(true);
    if (card.setSelectable) card.setSelectable(true);
    if (card.setClient) {
      card.setClient('isGroupCard', true);
      card.setClient('groupPointId', group.pointId);
    }
    try { if (card.setLayerId) card.setLayerId('group-card'); } catch (error) {}
    try {
      card.setStyle('group.shape', 'roundrect');
      card.setStyle('group.shape.roundrect.radius', style.radius);
      card.setStyle('group.fill', false);
      card.setStyle('group.fill.color', 'rgba(255,255,255,0)');
      card.setStyle('group.outline.color', 'rgba(255,255,255,0)');
      card.setStyle('group.outline.width', 0);
      card.setStyle('group.deep', 0);
      card.setStyle('group.padding.top', style.padding + 14);
      card.setStyle('group.padding.left', style.padding);
      card.setStyle('group.padding.right', style.padding);
      card.setStyle('group.padding.bottom', style.padding);
      if (level > 0) card.setStyle('vector.outline.pattern', [10, 6]);
      card.setStyle('label.position', 'top.top');
      card.setStyle('label.xoffset', 0);
      card.setStyle('label.yoffset', level === 0 ? 8 : 5);
      card.setStyle('label.color', 'rgba(255,255,255,0)');
      card.setStyle('label.font', (level <= 1 ? 'bold ' : '') + style.fontSize + 'px Microsoft YaHei');
      card.setStyle('select.style', 'none');
      card.setStyle('z.level', level === 0 ? -950 : -900 + level);
    } catch (error) {}
    return card;
  };

  StandaloneBncTwaverTopo.prototype.updateTwaverGroupCards = function () {
    try {
      if (!this.box || !this.topoData) return;
      (this.groupCardElements || []).forEach((card) => {
        try {
          if (card && card.getChildren) {
            const children = [];
            card.getChildren().forEach(function (child) { children.push(child); });
            children.forEach(function (child) {
              try { if (card.removeChild) card.removeChild(child); } catch (error) {}
              try { if (child.setParent) child.setParent(null); } catch (error) {}
            });
          }
          this.box.remove(card);
        } catch (error) {}
      });
      this.groupCardElements = [];
      const groups = this.topoData.nodes || [];
      const groupMap = new Map();
      groups.forEach((group) => {
        const card = this.createTwaverGroup(group);
        this.box.add(card);
        this.groupCardElements.push(card);
        groupMap.set(group.pointId, card);
      });
      groups.forEach((group) => {
        const card = groupMap.get(group.pointId);
        const parentGroup = groupMap.get(group.pPointId);
        if (card && parentGroup) {
          try { card.setParent(parentGroup); } catch (error) {}
          try { if (parentGroup.addChild) parentGroup.addChild(card); } catch (error) {}
        }
      });
      // 计算哪些点会被作为孤立网元 parked 到画布右侧——这些点 setVisible(false)
      // 是不够的：Twaver 的 Group.bounds 会把孤立点的 parked 坐标也算进来，导致
      // 例如 ZZCP001 折叠后，因为它名下还挂着几个 parked 在画布最右的孤立点，
      // group 的几何中心被拉到很右边，折叠图标跑到 ZZCP001 城市之外。把这些孤立
      // 点 setParent(null) 让它们脱离父组的 bounds 计算。
      const hideOrphans = !!this._hideOrphans;
      let parkedOrphanIds = null;
      if (hideOrphans) {
        const linkedSet = new Set();
        const note = function (id) { if (id) linkedSet.add(id); };
        (this.topoData.links || []).forEach(function (l) {
          note(l.fId || l.fromId || l.sourceId || l.aPointId);
          note(l.tId || l.toId || l.targetId || l.zPointId);
          (l.sameLinks || []).forEach(function (sl) {
            note(sl.fId || sl.fromId || sl.sourceId || sl.aPointId);
            note(sl.tId || sl.toId || sl.targetId || sl.zPointId);
          });
          (l.diffLinks || []).forEach(function (dl) {
            note(dl.fId || dl.fromId || dl.sourceId || dl.aPointId);
            note(dl.tId || dl.toId || dl.targetId || dl.zPointId);
          });
        });
        parkedOrphanIds = new Set();
        (this.topoData.points || []).forEach(function (p) {
          if (linkedSet.has(p.pointId)) return;
          const uc = p.userCarrying || {};
          const isPoolMember = !!(uc.isDCGW || uc.isFW || uc.isSW || uc.isHOST);
          if (isPoolMember) return;
          parkedOrphanIds.add(p.pointId);
        });
      }
      (this.topoData.points || []).forEach((point) => {
        const node = this.box.getDataById(point.pointId);
        const parentGroup = groupMap.get(point.pPointId);
        if (!node) return;
        if (parkedOrphanIds && parkedOrphanIds.has(point.pointId)) {
          // 孤立点：脱离父组，避免把父组 bounds 拉到 parking 区域
          try { node.setParent(null); } catch (error) {}
          return;
        }
        if (parentGroup) {
          try { node.setParent(parentGroup); } catch (error) {}
          try { if (parentGroup.addChild) parentGroup.addChild(node); } catch (error) {}
        }
      });
      groups.forEach((group) => {
        const card = groupMap.get(group.pointId);
        if (!card) return;
        try { card.setExpanded(!this.collapsedGroupCards[group.pointId]); } catch (error) {}
        // 折叠分组：把 twaver group 元素本身也挪到 buildAutoLayoutPlan 算出的实际中心。
        // 否则 twaver 自己从 children.bounds 推出的位置可能漂偏（隐藏的孤立点 / 残留
        // 子组都会影响 bounds），导致 link 端点指向漂偏后的位置——视觉上"线连到错的
        // 地方"。强行 setCenterLocation 让 twaver 几何位置和 overlay 渲染位置一致。
        const planned = this._collapsedCenters && this._collapsedCenters.get(group.pointId);
        if (planned && card.setCenterLocation) {
          try { card.setCenterLocation({ x: planned.cx, y: planned.cy }); } catch (error) {}
        }
      });
      this.applyGroupCardVisibility();
      if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
      if (this.network && this.network.validate) this.network.validate();
    } catch (error) {
      console.warn('分组卡片绘制失败，已跳过，不影响拓扑加载：', error);
    }
  };

  // ─────────────────────────────────────────
  // 功能1：告警影响路径高亮
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.highlightAlarmPath = function (pointId) {
    if (!this.box || !pointId) return;
    this._alarmPathHighlightId = pointId;
    const links = this.topoData && this.topoData.links || [];
    const relatedLinks = links.filter(function (l) { return l.fId === pointId || l.tId === pointId; });
    const relatedNodeIds = new Set([pointId]);
    relatedLinks.forEach(function (l) { relatedNodeIds.add(l.fId); relatedNodeIds.add(l.tId); });
    const relatedLinkIds = new Set(relatedLinks.map(function (l) { return l.linkId; }));
    // Dim/highlight all elements
    if (this.box.forEach) {
      this.box.forEach((el) => {
        try {
          if (el instanceof twaver.Node && !el.getClient('isGroupCard')) {
            const eid = el.getId ? el.getId() : null;
            el.setStyle('label.alpha', relatedNodeIds.has(eid) ? 1 : 0.15);
            el.setStyle('outer.alpha', relatedNodeIds.has(eid) ? 1 : 0.08);
            if (eid === pointId) {
              el.setStyle('outer.style', 'round');
              el.setStyle('outer.color', '#f59e0b');
              el.setStyle('outer.width', 8);
            }
          } else if (el instanceof twaver.Link) {
            const raw = el.getClient && el.getClient('raw');
            const lid = raw && raw.linkId;
            el.setStyle('link.alpha', relatedLinkIds.has(lid) ? 0.95 : 0.06);
            if (relatedLinkIds.has(lid)) {
              el.setStyle('link.width', 3);
              el.setStyle('link.color', '#f59e0b');
            }
          }
        } catch (e) {}
      });
    }
    this.renderToolbar && this.renderToolbar();
  };

  StandaloneBncTwaverTopo.prototype.clearAlarmPathHighlight = function () {
    if (!this._alarmPathHighlightId) return;
    this._alarmPathHighlightId = null;
    // Restore visual states for all nodes and links
    if (!this.box || !this.box.forEach) return;
    const points = (this.topoData && this.topoData.points) || [];
    const pointMap = new Map(points.map(function (p) { return [p.pointId, p]; }));
    this.box.forEach((el) => {
      try {
        if (el instanceof twaver.Node && !el.getClient('isGroupCard')) {
          const eid = el.getId ? el.getId() : null;
          const point = pointMap.get(eid);
          if (point) {
            el.setStyle('label.alpha', 1);
            el.setStyle('outer.alpha', 1);
            this.applyNodeVisualState(el, point);
          }
        } else if (el instanceof twaver.Link) {
          const raw = el.getClient && el.getClient('raw');
          if (raw) this.applyLinkVisualState(el, raw);
        }
      } catch (e) {}
    });
    if (this._activeView !== 'all') this.applyViewMode();
  };

  // ─────────────────────────────────────────
  // 功能2：视图切换模式（全部/告警/性能）
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.switchViewAll = function () { this._switchView('all'); };
  StandaloneBncTwaverTopo.prototype.switchViewAlarm = function () {
    // RouteGuard 模式: "告警视图" 按钮直接弹稽核问题明细 (与看板卡片不同 — 卡片切树, 这里弹窗看全表)
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      this._auditDialogCategory = 'all';
      this.alarmDialogVisible = true;
      this.renderAlarmModule();
      return;
    }
    this._switchView('alarm');
  };
  StandaloneBncTwaverTopo.prototype.switchViewPerf = function () { this._switchView('perf'); };
  StandaloneBncTwaverTopo.prototype.switchViewTraffic = function () { this._switchView('traffic'); };
  StandaloneBncTwaverTopo.prototype.switchViewUser = function () { this._switchView('user'); };

  // 孤立网元：拓扑里没有任何链路关系的节点。开关后 applyHideOrphans 控制其 visible。
  StandaloneBncTwaverTopo.prototype.toggleHideOrphans = function () {
    this._hideOrphans = !this._hideOrphans;
    this.applyHideOrphans();
    this.renderToolbar();
  };
  StandaloneBncTwaverTopo.prototype.applyHideOrphans = function () {
    if (!this.box || !this.topoData) return;
    // 与 initTopoNodes 的"linkedIds"集合保持一致：含主 link + sameLinks + diffLinks 端点。
    // 之前只看 l.fId/l.tId，导致只通过聚合子链路相连的节点被错判为孤立、toggle 后状态混乱。
    const links = this.topoData.links || [];
    const linkedIds = new Set();
    const note = function (id) { if (id) linkedIds.add(id); };
    links.forEach(function (l) {
      note(l.fId || l.fromId || l.sourceId || l.aPointId);
      note(l.tId || l.toId   || l.targetId || l.zPointId);
      (l.sameLinks || []).forEach(function (sl) {
        note(sl.fId || sl.fromId || sl.sourceId || sl.aPointId);
        note(sl.tId || sl.toId   || sl.targetId || sl.zPointId);
      });
      (l.diffLinks || []).forEach(function (dl) {
        note(dl.fId || dl.fromId || dl.sourceId || dl.aPointId);
        note(dl.tId || dl.toId   || dl.targetId || dl.zPointId);
      });
    });
    const shouldHide = !!this._hideOrphans;
    let toggled = 0;
    (this.topoData.points || []).forEach((p) => {
      const node = this.box.getDataById(p.pointId);
      if (!node || !node.setVisible) return;
      const isOrphan = !linkedIds.has(p.pointId);
      // 云资源池四件套（DCGW / FW / SW / HOST）即使无 link，也不视为孤立
      const uc = p.userCarrying || {};
      const isPoolMember = !!(uc.isDCGW || uc.isFW || uc.isSW || uc.isHOST);
      const wantVisible = (isOrphan && !isPoolMember) ? !shouldHide : true;
      const wasVisible = node.isVisible ? node.isVisible() : true;
      if (wasVisible !== wantVisible) {
        node.setVisible(wantVisible);
        toggled++;
      }
    });
    if (!toggled) return;
    // 拓扑可见集变化 → 元素缓存 / state hash 失效，强制 view 重排
    if (this._invalidateElCache) this._invalidateElCache();
    this._applyViewModeLastKey = null;
    this._dataChipLastStateKey = null;
    this._tickerLastSnap = null;
    if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
    if (this.network && this.network.validate) this.network.validate();
    if (this.applyViewMode) this.applyViewMode();
    if (this.renderDataChipOverlay) this.renderDataChipOverlay();
    // 重新跑自动布局：当孤立网元加入/移出参与布局集时，可见兄弟节点的位置需要重新打散包紧，
    // 否则会留下"空白槽位"或者出现重叠。silent=true 避免提示横幅。
    if (this.autoLayoutTopology) {
      try { this.autoLayoutTopology({ silent: true }); } catch (e) {}
    }
    if (this.scheduleTwaverGroupCardUpdate) this.scheduleTwaverGroupCardUpdate();
  };

  StandaloneBncTwaverTopo.prototype._switchView = function (mode) {
    const prevHadStrip = this._activeView && this._activeView !== 'all';
    this._activeView = mode;
    this.applyViewMode();
    this.renderToolbar();
    // 性能视图自动开启热图
    if (mode === 'perf' && !this._perfHeatmapVisible) this.togglePerfHeatmap();
    else if (mode !== 'perf' && this._perfHeatmapVisible) this.togglePerfHeatmap();
    // 阈值条 + 首次进入提示
    if (this.renderViewThresholdStrip) this.renderViewThresholdStrip();
    if (this.maybeShowViewHint) this.maybeShowViewHint(mode);
    // 阈值条显隐切换时重算初始视口（顶部预留量变化）
    const nowHasStrip = mode && mode !== 'all';
    if (prevHadStrip !== nowHasStrip && this.applyInitialViewport) {
      window.setTimeout(() => { try { this.applyInitialViewport(); } catch (e) {} }, 60);
    }
  };

  // 编程式设置某视图的阈值（来自看板卡片的"切到 80% 档"快捷点击）
  StandaloneBncTwaverTopo.prototype.setViewThreshold = function (viewKey, value) {
    if (!this._viewThresholds) this._viewThresholds = { alarm: 0, perf: 0, traffic: 0, user: 0 };
    this._viewThresholds[viewKey] = Number(value) || 0;
    if (this._activeView === viewKey) {
      this.applyViewMode();
      if (this.renderViewThresholdStrip) this.renderViewThresholdStrip();
      // 告警阈值同步影响弹窗里的告警行
      if (viewKey === 'alarm') {
        this.currentPage = 1;
        if (this.renderAlarmModule) this.renderAlarmModule();
      }
    }
  };

  // ─────────────────────────────────────────
  // 视图阈值条：仅在 alarm/perf/traffic/user 视图下显示
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.renderViewThresholdStrip = function () {
    const strip = this.$refs.viewThresholdStrip;
    if (!strip) return;
    const mode = this._activeView;
    // 「告警视图 / 性能视图 / 流量视图 / 用户视图」的"只看 xxx"档位过滤条按需求
    // 隐藏——视图本身仍可切换，只是不暴露阈值条 UI。
    strip.style.display = 'none';
    strip.innerHTML = '';
    void mode;
    return;
    // 以下保留原阈值条渲染分支，便于未来重启该能力（保持代码可读）：
    // eslint-disable-next-line no-unreachable
    const cur = (this._viewThresholds && this._viewThresholds[mode]) || 0;
    let options = [];
    let title = '';
    if (mode === 'alarm') {
      title = '只看 ≥ 此级别的告警';
      options = [
        { value: 0, label: '全部',   tone: 'neutral' },
        { value: 2, label: '≥ 警告', tone: 'warning' },
        { value: 3, label: '≥ 次要', tone: 'minor' },
        { value: 4, label: '≥ 主要', tone: 'major' },
        { value: 5, label: '紧急',   tone: 'critical' }
      ];
    } else if (mode === 'perf') {
      title = '只看 CPU/MEM ≥ 此利用率的节点';
      options = [
        { value: 0,  label: '全部',     tone: 'neutral' },
        { value: 60, label: '≥ 60%',   tone: 'minor' },
        { value: 80, label: '≥ 80%',   tone: 'major' },
        { value: 90, label: '≥ 90%',   tone: 'critical' }
      ];
    } else if (mode === 'traffic') {
      title = '只看入向 / 出向利用率 ≥ 此值的链路';
      options = [
        { value: 0,  label: '全部',   tone: 'neutral' },
        { value: 60, label: '≥ 60%', tone: 'minor' },
        { value: 80, label: '≥ 80%', tone: 'major' },
        { value: 90, label: '≥ 90%', tone: 'critical' }
      ];
    } else if (mode === 'user') {
      title = '只看在线用户 ≥ 此数量的节点';
      options = [
        { value: 0,     label: '全部',      tone: 'neutral' },
        { value: 1000,  label: '≥ 1千',    tone: 'minor' },
        { value: 5000,  label: '≥ 5千',    tone: 'major' },
        { value: 20000, label: '≥ 2万',    tone: 'critical' }
      ];
    }
    const optsHtml = options.map(function (o) {
      const active = Number(cur) === Number(o.value) ? ' is-active' : '';
      return '<button class="bnc-view-thresh-opt' + active + '" data-tone="' + o.tone +
        '" data-action="view-threshold" data-value="' + o.value + '" type="button">' + o.label + '</button>';
    }).join('');
    strip.style.display = '';
    strip.innerHTML =
      '<span class="bnc-view-thresh-title">' + escapeHtml(title) + '</span>' +
      '<div class="bnc-view-thresh-opts">' + optsHtml + '</div>';
  };

  // 首次进入 alarm/perf/traffic/user 视图时弹一次"手指"提示，3 秒后自动消失。
  // 第二次进入同种视图就不弹了（用 localStorage 持久化）。
  StandaloneBncTwaverTopo.prototype.maybeShowViewHint = function (mode) {
    if (!mode || mode === 'all') {
      if (this.$refs.viewHintTip) this.$refs.viewHintTip.style.display = 'none';
      return;
    }
    if (this._viewHintShown && this._viewHintShown[mode]) return;
    const tip = this.$refs.viewHintTip;
    if (!tip) return;
    const text = mode === 'alarm' ? '可在下方按"告警级别"过滤范围'
               : mode === 'perf'  ? '可在下方按"利用率档位"过滤范围'
               : mode === 'traffic' ? '可在下方按"流量档位"过滤范围'
               : mode === 'user'  ? '可在下方按"在线用户档位"过滤范围'
               : '';
    tip.innerHTML =
      '<span class="bnc-view-hint-finger" aria-hidden="true">👆</span>' +
      '<span class="bnc-view-hint-text">' + escapeHtml(text) + '</span>' +
      '<button class="bnc-view-hint-close" data-action="view-hint-close" type="button">×</button>';
    tip.style.display = '';
    // 标记已弹过
    this._viewHintShown[mode] = true;
    try { window.localStorage && window.localStorage.setItem('routeguard-twaver-topology::view-hints', JSON.stringify(this._viewHintShown)); } catch (e) {}
    if (this._viewHintTimer) window.clearTimeout(this._viewHintTimer);
    this._viewHintTimer = window.setTimeout(() => {
      if (this.$refs.viewHintTip) this.$refs.viewHintTip.style.display = 'none';
    }, 4500);
  };

  // P1 #6：coalesce 同帧多次 applyViewMode 调用（视图切换 + 阈值变化 + 看板点击会连环触发）
  //   合并到下一个 rAF 一次性执行；同时跳过 state hash 未变的重复调用
  StandaloneBncTwaverTopo.prototype.scheduleApplyViewMode = function () {
    if (this._applyViewModePending) return;
    this._applyViewModePending = true;
    const self = this;
    window.requestAnimationFrame(function () {
      self._applyViewModePending = false;
      try { self._applyViewModeImpl(); } catch (e) {}
    });
  };
  StandaloneBncTwaverTopo.prototype.applyViewMode = function () {
    // 公开 API 还是同步调用——保证 renderTopTabs / 阈值变化能立即看到结果
    return this._applyViewModeImpl();
  };
  StandaloneBncTwaverTopo.prototype._applyViewModeImpl = function () {
    if (!this.box || !this.box.forEach) return;
    const mode = this._activeView || 'all';
    // P1 #6：state hash 跳过——视图/阈值/拓扑版本/告警版本/孤立开关 全相同就跳过
    const stateKey = mode + '|' +
      ((this._viewThresholds && this._viewThresholds[mode]) || 0) + '|' +
      (this._topoVersion || 0) + '|' +
      (this._alarmVersion || 0) + '|' +
      (this._hideOrphans ? '1' : '0');
    if (this._applyViewModeLastKey === stateKey) return;
    this._applyViewModeLastKey = stateKey;
    const nodeAlarmMap = new Map(
      (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).map(function (a) {
        return [a.pointId, a.alarmlevel];
      })
    );
    const perfMap = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
    const points = (this.topoData && this.topoData.points) || [];
    const pointMap = new Map(points.map(function (p) { return [p.pointId, p]; }));
    // 缓存节点原始尺寸 / 链路原始宽度，进入告警/性能视图时按倍率放大，回到全部视图后还原
    if (!this._viewModeOrigSize) this._viewModeOrigSize = new Map();
    if (!this._viewModeOrigLinkWidth) this._viewModeOrigLinkWidth = new Map();
    const NODE_EMPHASIS_SCALE = 1.4;
    const LINK_EMPHASIS_WIDTH = 6;

    // —— P0 #5：用 box.startBatch 包裹 200+ setStyle，期间 twaver 不触发逐次 UI invalidate / 事件，
    //         batch 收尾时再一次性 invalidate，视图切换从"卡顿一下"接近瞬时
    // —— P1 #1：直接走拓扑元素缓存（nodeElCache / linkElCache），避免 box.forEach 整集 + instanceof 判定
    this._ensureElCache();
    const nodeCache = this._nodeElCache || new Map();
    const linkCache = this._linkElCache || new Map();
    const batchFn = function () {
    const visitor = (el) => {
      try {
        if (el instanceof twaver.Node && !el.getClient('isGroupCard')) {
          const eid = el.getId ? el.getId() : null;
          if (!eid) return;
          // 首次见到该节点时，存一份原始尺寸（保证后续能精确还原）
          if (!this._viewModeOrigSize.has(eid) && el.getSize) {
            const sz = el.getSize();
            if (sz && sz.width && sz.height) this._viewModeOrigSize.set(eid, { width: sz.width, height: sz.height });
          }
          let alpha = 1;
          let emphasize = false;
          const thresh = (this._viewThresholds && this._viewThresholds[mode]) || 0;
          if (mode === 'alarm') {
            const lvNum = Number(nodeAlarmMap.get(eid)) || 0;
            const passThresh = thresh > 0 ? lvNum >= thresh : lvNum > 0;
            alpha = passThresh ? 1 : 0.28;
            emphasize = passThresh;
          } else if (mode === 'perf') {
            const realPerf = perfMap.get(eid);
            const point0 = pointMap.get(eid);
            const perf = (realPerf && Object.keys(realPerf).length ? realPerf : (point0 && point0.mockPerf)) || {};
            const cpu = Number(perf.cpuRatio) || 0;
            const mem = Number(perf.memRatio) || 0;
            // 性能视图：阈值 > 0 时仅看"高于阈值"的；阈值 = 全部 时仍按 60% 默认门槛
            const limit = thresh || 60;
            const hot = cpu >= limit || mem >= limit;
            // 阈值下不淡化：保持原色与图标，让非命中的设备照常显示
            alpha = 1;
            emphasize = hot;
          } else if (mode === 'traffic') {
            // 流量视图：节点保持基础可见（0.55），让用户视线聚焦于链路着色
            alpha = 0.55;
            emphasize = false;
          } else if (mode === 'user') {
            // 用户视图：只对承载用户的节点 (OLT/UP/DCGW/FW/SW/HOST) 着色
            const point = pointMap.get(eid);
            const userCount = point && this._userCountForPoint ? this._userCountForPoint(point) : null;
            if (userCount == null) {
              // 不承载用户：浅色背板
              alpha = 0.3;
              emphasize = false;
            } else if (thresh > 0 && userCount < thresh) {
              alpha = 0.3;
              emphasize = false;
            } else {
              alpha = 1;
              emphasize = true;
            }
          }
          el.setStyle('alpha', alpha);
          el.setStyle('body.alpha', alpha);
          el.setStyle('label.alpha', alpha);
          el.setStyle('outer.alpha', alpha);
          // 尺寸：mode=all/perf/user 都不放大；只有 alarm 视图保留 1.4× 强调放大
          const orig = this._viewModeOrigSize.get(eid);
          if (orig && el.setSize) {
            const shouldScale = emphasize && mode === 'alarm';
            if (shouldScale) el.setSize(Math.round(orig.width * NODE_EMPHASIS_SCALE), Math.round(orig.height * NODE_EMPHASIS_SCALE));
            else el.setSize(orig.width, orig.height);
          }
          if (alpha < 0.5) {
            el.setStyle('outer.width', 0);
          } else {
            const point = pointMap.get(eid);
            if (point) this.applyNodeVisualState(el, point);
            // 强调节点：覆盖 outer + shadow 让其更夺目
            if (emphasize && mode === 'alarm') {
              el.setStyle('outer.color', '#dc2626');
              el.setStyle('outer.width', 8);
              el.setStyle('shadow.color', 'rgba(220, 38, 38, 0.55)');
              el.setStyle('shadow.blur', 18);
            } else if (emphasize && mode === 'perf') {
              el.setStyle('outer.color', '#7c3aed');
              el.setStyle('outer.width', 6);
              el.setStyle('shadow.color', 'rgba(124, 58, 237, 0.45)');
              el.setStyle('shadow.blur', 14);
            } else if (emphasize && mode === 'user') {
              // 用户视图：按在线用户数量分档着色（数越多越深）
              const point2 = pointMap.get(eid);
              const uc = point2 && this._userCountForPoint ? (this._userCountForPoint(point2) || 0) : 0;
              // 颜色 + 阴影 rgba（避免某些 twaver 版本不支持 8 位 hex alpha）
              const userTier =
                  uc >= 30000 ? { c: '#0e7490', s: 'rgba(14, 116, 144, 0.85)' }
                : uc >= 15000 ? { c: '#0891b2', s: 'rgba(8, 145, 178, 0.75)' }
                : uc >= 5000  ? { c: '#06b6d4', s: 'rgba(6, 182, 212, 0.65)' }
                : uc >= 1000  ? { c: '#22d3ee', s: 'rgba(34, 211, 238, 0.55)' }
                              : { c: '#67e8f9', s: 'rgba(103, 232, 249, 0.50)' };
              el.setStyle('outer.color', userTier.c);
              el.setStyle('outer.width', 8);
              el.setStyle('shadow.color', userTier.s);
              el.setStyle('shadow.blur', 16);
            }
          }
        } else if (el instanceof twaver.Link) {
          const raw = el.getClient && el.getClient('raw');
          if (!raw) return;
          const lkey = el.getId ? el.getId() : null;
          if (lkey != null && !this._viewModeOrigLinkWidth.has(lkey)) {
            const w0 = el.getStyle && el.getStyle('link.width');
            if (typeof w0 === 'number' && w0 > 0) this._viewModeOrigLinkWidth.set(lkey, w0);
          }
          const linkThresh = (this._viewThresholds && this._viewThresholds[mode]) || 0;
          if (mode === 'alarm') {
            const lkLv = Number(raw.alarmlevel) || 0;
            const passAlarm = linkThresh > 0 ? lkLv >= linkThresh : lkLv > 0;
            el.setStyle('link.alpha', passAlarm ? 0.96 : 0.22);
            if (passAlarm) {
              el.setStyle('link.width', LINK_EMPHASIS_WIDTH);
              el.setStyle('link.color', this.calcLineAlarm ? this.calcLineAlarm(raw || {}) : '#dc2626');
            } else {
              const origW = this._viewModeOrigLinkWidth.get(lkey);
              if (typeof origW === 'number') el.setStyle('link.width', origW);
            }
          } else if (mode === 'perf') {
            // 性能视图：链路不参与渲染，保持原始视觉
            this.applyLinkVisualState(el, raw);
            const origW = this._viewModeOrigLinkWidth.get(lkey);
            if (typeof origW === 'number') el.setStyle('link.width', origW);
            try {
              el.setStyle('label.text', null);
              el.setStyle('label2.text', null);
            } catch (e) {}
          } else if (mode === 'user') {
            // 用户视图：链路不上色，仅作为背景骨架
            el.setStyle('link.alpha', 0.18);
            const origW = this._viewModeOrigLinkWidth.get(lkey);
            if (typeof origW === 'number') el.setStyle('link.width', origW);
            try {
              el.setStyle('label.text', null);
              el.setStyle('label2.text', null);
            } catch (e) {}
          } else if (mode === 'traffic') {
            // 流量视图：颜色 = max(入向, 出向) 利用率（蓝 → 绿 → 黄 → 橙 → 红，连续色阶）；
            //          粗细保持与默认链路一致（不再按带宽放大）—— 用户反馈加粗效果太抢眼；
            //          实线；阈值过滤：入向或出向任一 ≥ 阈值才完整渲染，否则浅化。
            const perf = raw.performance || {};
            const inU  = Number(perf.inUtilization) || 0;
            const outU = Number(perf.outUtilization) || 0;
            const maxU = Math.max(inU, outU);
            const passUtil = linkThresh > 0 ? (inU >= linkThresh || outU >= linkThresh) : true;
            const trafficColor = (function (u) {
              if (u >= 90) return '#b91c1c';
              if (u >= 80) return '#dc2626';
              if (u >= 70) return '#ea580c';
              if (u >= 60) return '#f59e0b';
              if (u >= 45) return '#facc15';
              if (u >= 30) return '#84cc16';
              if (u >= 15) return '#10b981';
              return '#3b82f6';
            })(maxU);
            // 保持链路原始粗细 —— 流量视图只换颜色 + 加流量标签
            const origW = this._viewModeOrigLinkWidth.get(lkey);
            if (passUtil) {
              el.setStyle('link.alpha', 0.95);
              el.setStyle('link.color', trafficColor);
              if (typeof origW === 'number') el.setStyle('link.width', origW);
            } else {
              el.setStyle('link.alpha', 0.10);
              if (typeof origW === 'number') el.setStyle('link.width', origW);
            }
            try {
              el.setStyle('link.pattern', null);
              if (el.setStyle) el.setStyle('link.dash', null);
            } catch (e) {}
            // 单一合并标签（一行）：把入 / 出流量 + 利用率合并为一条 chip
            if (passUtil) {
              const fmtFlow = function (mbps) {
                const n = Math.round(mbps || 0);
                if (n >= 1e6) return (n / 1e6).toFixed(1) + 'Tbps';
                if (n >= 1e3) return (n / 1e3).toFixed(1) + 'Gbps';
                return n + 'Mbps';
              };
              const inFlow  = fmtFlow(perf.inFlowMbps);
              const outFlow = fmtFlow(perf.outFlowMbps);
              try {
                el.setClient('flowLabelMergedText',
                  '↓ ' + inFlow + ' (' + Math.round(inU) + '%) · ↑ ' + outFlow + ' (' + Math.round(outU) + '%)');
                el.setClient('flowLabelInText',  '');
                el.setClient('flowLabelOutText', '');
                el.setClient('flowLabelColor',   trafficColor);
                el.setClient('flowLabelVisible', true);
              } catch (e) {}
            } else {
              try { el.setClient('flowLabelVisible', false); } catch (e) {}
            }
          } else {
            // 非流量视图：清掉流量视图特有的标签，回到默认链路样式
            try {
              if (el.setName) el.setName('');
              el.setStyle('label.text', null);
              el.setStyle('label2.text', null);
              el.setStyle('label.background.color', null);
              el.setStyle('label2.background.color', null);
            } catch (e) {}
            this.applyLinkVisualState(el, raw);
          }
        }
      } catch (e) {}
    };
    // 用缓存 Map 直接迭代（替代 box.forEach + instanceof）
    nodeCache.forEach(visitor);
    linkCache.forEach(visitor);
    };
    // 执行批量更新：startBatch 期间 setStyle 不会逐次触发 UI 标脏
    try {
      if (this.box.startBatch) this.box.startBatch(batchFn, this);
      else batchFn.call(this);
    } catch (e) { batchFn.call(this); }
    // batch 结束后再一次性 invalidate，让 twaver 渲染合并的样式变化
    try { if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
    // 视图模式变更后，强制重建分组覆盖层与小地图（节点尺寸变化）
    if (this.scheduleTwaverGroupCardUpdate) this.scheduleTwaverGroupCardUpdate();
    if (this.scheduleMinimap) this.scheduleMinimap();
    // 告警卡片层：仅告警视图显示，其它视图隐藏
    if (this.updateAlarmCardOverlay) this.updateAlarmCardOverlay();
    // 流量视图链路 in/out 标签层：仅 traffic 视图显示
    if (this.updateFlowLabelOverlay) this.updateFlowLabelOverlay();
    // 整体视图风格切换（twaver view 加 CSS 滤镜，让正常设备的"图标颜色"看起来浅一些）
    try {
      const tview = this.network && this.network.getView && this.network.getView();
      if (tview && tview.classList) {
        tview.classList.toggle('bnc-view-mode-alarm',   mode === 'alarm');
        tview.classList.toggle('bnc-view-mode-perf',    mode === 'perf');
        tview.classList.toggle('bnc-view-mode-traffic', mode === 'traffic');
        tview.classList.toggle('bnc-view-mode-user',    mode === 'user');
      }
    } catch (e) {}
    // 流量/用户视图图例（共用 host）
    if (this.renderTrafficLegend) this.renderTrafficLegend();
    // 数据字段 chip 叠加：用户选中字段后在拓扑上显示对应数值
    if (this.renderDataChipOverlay) this.renderDataChipOverlay();
  };

  // ─────────────────────────────────────────
  // 数据字段 chip：用 HTML overlay 渲染（比 twaver label/label2 更可靠、可见）
  // 每个节点/链路对应一个 .bnc-data-chip，rAF 跟随位置
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.renderDataChipOverlay = function () {
    const layer = this.$refs.dataChipLayer;
    if (!layer || !this.box || !this.box.forEach) return;
    const selected = this._dataChipFields || new Set();
    // P1 #3：state hash 跳过——只要"字段选择 + 视图 + 拓扑版本 + 阈值"未变，
    //          就跳过 items 收集 + DOM diff 重建；ticker 仍按位置/缩放继续工作
    const stateKey = (this._activeView || 'all') + '|' +
      (this._viewThresholds && this._viewThresholds[this._activeView] || 0) + '|' +
      (this._topoVersion || 0) + '|' +
      (this._alarmVersion || 0) + '|' +
      Array.from(selected).sort().join(',');
    if (this._dataChipLastStateKey === stateKey) return;
    this._dataChipLastStateKey = stateKey;
    const points = (this.topoData && this.topoData.points) || [];
    const pointMap = new Map(points.map(function (p) { return [p.pointId, p]; }));
    const perfMap = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
    const self = this;
    const fmtFlow = function (mbps) {
      const n = Math.round(mbps || 0);
      if (n >= 1e6) return (n / 1e6).toFixed(1) + 'T';
      if (n >= 1e3) return (n / 1e3).toFixed(1) + 'G';
      return n + 'M';
    };
    const fmtNum = function (n) {
      if (n >= 1e4) return (n / 1e4).toFixed(1) + '万';
      return String(n);
    };

    // —— 节点 chip：聚合"设备地址 / CPU / MEM / 在线用户数"等节点字段 ——
    const items = [];
    const isUserView = this._activeView === 'user';
    this.box.forEach(function (el) {
      try {
        if (!(el instanceof twaver.Node) || (el.getClient && el.getClient('isGroupCard'))) return;
        const eid = el.getId ? el.getId() : null;
        const p = pointMap.get(eid);
        if (!p) return;
        const dev = p.device || {};
        const real = perfMap.get(eid);
        const perf = (real && Object.keys(real).length ? real : p.mockPerf) || {};
        const extras = [];
        if (selected.has('devAddr')) {
          const addr = dev.mgmtIp || dev.loopbackIp || dev.manageIp || dev.ip;
          if (addr) extras.push(addr);
        }
        if (selected.has('cpu')  && perf.cpuRatio != null) extras.push('CPU ' + Math.round(Number(perf.cpuRatio)) + '%');
        if (selected.has('mem')  && perf.memRatio != null) extras.push('MEM ' + Math.round(Number(perf.memRatio)) + '%');
        if (selected.has('users')) {
          const uc = self._userCountForPoint ? self._userCountForPoint(p) : null;
          if (uc != null) extras.push('用户 ' + fmtNum(uc));
        }
        if (extras.length) items.push({ kind: 'node', id: eid, text: extras.join(' · ') });

        // —— 用户视图专属：在 UP / 云资源池设备 (DCGW/FW/SW/HOST) 头顶吊一个醒目"用户数气泡" ——
        // OLT 用户量虽大但不在本次重点（UP/UP组/云资源池），不参与；其它非承载设备亦不渲染
        if (isUserView && p.userCarrying && p.userCarrying.eligible) {
          const carry = p.userCarrying;
          const wantBubble = carry.isUP || carry.isDCGW || carry.isFW || carry.isSW || carry.isHOST;
          if (wantBubble) {
            const uc = self._userCountForPoint ? self._userCountForPoint(p) : null;
            if (uc != null && uc > 0) {
              const tier = uc >= 15000 ? 'xl' : uc >= 5000 ? 'l' : uc >= 1000 ? 'm' : 's';
              items.push({
                kind: 'node-user',
                id: eid,
                text: fmtNum(uc) + ' 人',
                tier: tier
              });
            }
          }
        }
      } catch (e) {}
    });

    // —— 链路 chip：按"端点对"聚合相同端点的链路 + 端口名称单独在两端展示 ——
    // 用 'visible representative' 判定折叠分组：若 link 两端落入"同一个折叠分组中心位置"，跳过（避免堆在分组中心）
    const links = [];
    this.box.forEach(function (el) {
      if (!(el instanceof twaver.Link)) return;
      const raw = el.getClient && el.getClient('raw');
      if (!raw) return;
      const from = el.getFromNode && el.getFromNode();
      const to   = el.getToNode && el.getToNode();
      if (!from || !to) return;
      const fid = from.getId && from.getId();
      const tid = to.getId && to.getId();
      if (!fid || !tid) return;
      // 折叠分组内部链路：两端 location 完全重合（都被收纳到分组中心）→ 跳过
      const a = from.getCenterLocation && from.getCenterLocation();
      const b = to.getCenterLocation && to.getCenterLocation();
      if (!a || !b) return;
      if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5) return;
      links.push({ el: el, raw: raw, fromId: fid, toId: tid });
    });
    // 按"端点对"聚合（无向）
    const linkBuckets = new Map();
    links.forEach(function (lk) {
      const fid = lk.fromId, tid = lk.toId;
      const pairKey = (fid < tid) ? (fid + '|' + tid) : (tid + '|' + fid);
      if (!linkBuckets.has(pairKey)) linkBuckets.set(pairKey, { fromId: fid, toId: tid, list: [] });
      linkBuckets.get(pairKey).list.push(lk);
    });

    const hasLinkField = selected.has('bw') || selected.has('inFlow') || selected.has('inUtil') || selected.has('outFlow') || selected.has('outUtil');
    const hasPort = selected.has('portAddr');

    linkBuckets.forEach(function (bucket) {
      const list = bucket.list;
      const count = list.length;
      // —— 聚合 chip（中点）：仅在选了 BW/in/out 任一字段时渲染 ——
      if (hasLinkField) {
        // 聚合：流量求和、带宽求和、利用率取 max
        let inFlow = 0, outFlow = 0, bwSum = 0, inU = 0, outU = 0;
        list.forEach(function (lk) {
          const p = lk.raw.performance || {};
          inFlow  += Number(p.inFlowMbps)  || 0;
          outFlow += Number(p.outFlowMbps) || 0;
          bwSum   += Number(p.bandwidthMbps) || 0;
          inU      = Math.max(inU,  Number(p.inUtilization)  || 0);
          outU     = Math.max(outU, Number(p.outUtilization) || 0);
        });
        const extras = [];
        if (selected.has('bw'))      extras.push('BW ' + fmtFlow(bwSum) + 'bps');
        if (selected.has('inFlow'))  extras.push('入 ' + fmtFlow(inFlow));
        if (selected.has('outFlow')) extras.push('出 ' + fmtFlow(outFlow));
        if (selected.has('inUtil'))  extras.push('入率 ' + Math.round(inU) + '%');
        if (selected.has('outUtil')) extras.push('出率 ' + Math.round(outU) + '%');
        if (extras.length) {
          // 多链路时显示 "×N" 徽标 + 可点击展开
          const aggId = list.map(function (lk) { return lk.el.getId && lk.el.getId(); }).join(',');
          items.push({
            kind: 'link-agg',
            pairKey: bucket.fromId + '|' + bucket.toId,
            anchorFromId: bucket.fromId,
            anchorToId: bucket.toId,
            text: extras.join(' · '),
            count: count,
            // 每条链路的明细，供"展开"使用
            details: list.map(function (lk) {
              const p = lk.raw.performance || {};
              const c = lk.raw.circuit || {};
              return {
                linkId: lk.el.getId && lk.el.getId(),
                bw: p.bandwidth || (Math.round(p.bandwidthMbps || 0) + 'M'),
                inFlow:  fmtFlow(p.inFlowMbps),
                outFlow: fmtFlow(p.outFlowMbps),
                inUtil:  Math.round(Number(p.inUtilization)  || 0),
                outUtil: Math.round(Number(p.outUtilization) || 0),
                aPort: c.aIntfDescr || '',
                bPort: c.bIntfDescr || ''
              };
            })
          });
        }
      }
      // —— 端口名称：在链路两端各显示一个 chip，分别对应该端设备所属的端口 ——
      if (hasPort) {
        list.forEach(function (lk) {
          const c = lk.raw.circuit || {};
          const aPort = c.aIntfDescr;
          const bPort = c.bIntfDescr;
          if (aPort) items.push({
            kind: 'link-port',
            anchorFromId: bucket.fromId,
            anchorToId:   bucket.toId,
            side: 'a',
            linkId: lk.el.getId && lk.el.getId(),
            text: aPort
          });
          if (bPort) items.push({
            kind: 'link-port',
            anchorFromId: bucket.fromId,
            anchorToId:   bucket.toId,
            side: 'b',
            linkId: lk.el.getId && lk.el.getId(),
            text: bPort
          });
        });
      }
    });

    // —— P0 #2：DOM diff 渲染（避免 innerHTML 整层重写触发大面积 layout/paint）——
    // 缓存上一帧的 itemKey → DOM map；本帧 add/keep/remove 增量更新
    if (!this._dataChipDomMap) this._dataChipDomMap = new Map();
    const prevMap = this._dataChipDomMap;
    const nextMap = new Map();
    const keyOf = function (it) {
      if (it.kind === 'link-agg')  return 'A|' + it.pairKey;
      if (it.kind === 'link-port') return 'P|' + it.linkId + '|' + it.side;
      if (it.kind === 'node-user') return 'U|' + it.id;
      return 'N|' + it.id;
    };
    const ensureChip = function (it) {
      const k = keyOf(it);
      let dom = prevMap.get(k);
      if (!dom) {
        dom = document.createElement('div');
        const userCls = it.kind === 'node-user' ? ' is-user tier-' + (it.tier || 's') : '';
        dom.className = 'bnc-data-chip' +
          (it.kind === 'link-agg' ? ' is-link-agg' : it.kind === 'link-port' ? ' is-link-port' : '') +
          (it.kind === 'link-agg' && it.count > 1 ? ' is-clickable' : '') +
          userCls;
        dom.setAttribute('data-kind', it.kind);
        if (it.kind === 'link-agg') {
          dom.setAttribute('data-pair-key', String(it.pairKey || ''));
          dom.setAttribute('data-from-id', String(it.anchorFromId || ''));
          dom.setAttribute('data-to-id', String(it.anchorToId || ''));
          if (it.count > 1) {
            dom.setAttribute('data-action', 'link-agg-expand');
            dom.setAttribute('data-value', String(it.pairKey || ''));
          }
        } else if (it.kind === 'link-port') {
          dom.setAttribute('data-side', String(it.side || ''));
          dom.setAttribute('data-from-id', String(it.anchorFromId || ''));
          dom.setAttribute('data-to-id', String(it.anchorToId || ''));
          dom.setAttribute('data-link-id', String(it.linkId || ''));
        } else {
          dom.setAttribute('data-target-id', String(it.id || ''));
        }
        layer.appendChild(dom);
      }
      // 文本部分：只在变化时才写 DOM（textContent 比 innerHTML 廉价；带 badge 时单独追加）
      const wantText = String(it.text || '');
      const wantBadge = it.kind === 'link-agg' && it.count > 1 ? ('×' + it.count) : '';
      if (dom._lastText !== wantText || dom._lastBadge !== wantBadge) {
        dom._lastText = wantText;
        dom._lastBadge = wantBadge;
        if (wantBadge) {
          dom.textContent = wantText;
          const badgeEl = document.createElement('span');
          badgeEl.className = 'bnc-data-chip-badge';
          badgeEl.textContent = wantBadge;
          dom.appendChild(badgeEl);
        } else {
          dom.textContent = wantText;
        }
      }
      nextMap.set(k, dom);
      return dom;
    };
    items.forEach(function (it) { ensureChip(it); });
    // 删除上一帧存在、本帧不再存在的 chip
    prevMap.forEach(function (dom, k) {
      if (!nextMap.has(k) && dom.parentNode) dom.parentNode.removeChild(dom);
    });
    this._dataChipDomMap = nextMap;
    // 把 link-agg 明细缓存到 _linkAggDetails，供点击展开
    self._linkAggDetails = new Map();
    items.forEach(function (it) {
      if (it.kind === 'link-agg' && it.details) {
        self._linkAggDetails.set(it.pairKey, { text: it.text, count: it.count, details: it.details });
      }
    });
    if (!items.length) {
      // 没有可显示 chip 时清掉缓存 & 弹窗
      this._dataChipDomMap = new Map();
      const exist = self.root && self.root.querySelector('#bnc-link-detail-pop');
      if (exist) exist.remove();
      if (this._dataChipUnsub) { this._dataChipUnsub(); this._dataChipUnsub = null; }
      return;
    }
    // 把 chip 按 kind 暂存为本地引用集合（避免每帧 children 遍历时仍要读属性）
    const chipNodeList = [];
    const chipLinkList = [];
    items.forEach(function (it) {
      const dom = nextMap.get(keyOf(it));
      if (!dom) return;
      if (it.kind === 'node') {
        chipNodeList.push({ dom: dom, id: String(it.id || ''), above: false });
      } else if (it.kind === 'node-user') {
        chipNodeList.push({ dom: dom, id: String(it.id || ''), above: true });
      } else {
        chipLinkList.push({
          dom: dom,
          kind: it.kind,
          fromId: String(it.anchorFromId || ''),
          toId:   String(it.anchorToId   || ''),
          side: it.side || ''
        });
      }
    });

    // —— ticker 回调：把 viewport 信息和共享 snap 接到节点/链路 chip 上 ——
    if (this._dataChipUnsub) this._dataChipUnsub();
    // chip items 刚刚被增删，新 DOM 还没设置 left/top。订阅者为 'skip' 模式，
    // 平移/静止帧都不触发，得等下次 zoom/topo/alarm 变化才会重排——这就是用户报告的
    // "选了展示属性必须放大缩小才显示"的根因。
    // 这里清掉 ticker baseline + 让下一帧强制走全量路径，确保新 chip 立即就位。
    this._tickerLastSnap = null;
    this._dataChipUnsub = this._tickerSubscribe(function (snap) {
      if (!self.$refs.dataChipLayer || !self.network || !self.box) return false;
      // 平移帧由 ticker 顶层 transform 一次性翻译层，订阅者跳过；这里只在缩放 / 拓扑 / 告警变化时重排
      const zoom = snap.zoom;
      const fontPx = Math.max(5, Math.min(22, 14 * zoom));
      const padY = Math.max(0, Math.min(4, 1.5 * zoom));
      const padX = Math.max(2, Math.min(10, 6 * zoom));
      self.$refs.dataChipLayer.style.setProperty('--chip-font-size', fontPx.toFixed(1) + 'px');
      self.$refs.dataChipLayer.style.setProperty('--chip-pad-y', padY.toFixed(1) + 'px');
      self.$refs.dataChipLayer.style.setProperty('--chip-pad-x', padX.toFixed(1) + 'px');
      const vx = snap.viewRect.x || 0;
      const vy = snap.viewRect.y || 0;
      // 节点 chip：默认跟随节点正下方；above=true 的（用户视图气泡）置于节点正上方
      for (let i = 0; i < chipNodeList.length; i++) {
        const it = chipNodeList[i];
        snap.ensureMaps && snap.ensureMaps();
        const node = (snap.nodeById && snap.nodeById.get(it.id)) || self.box.getDataById(it.id);
        if (!node) { it.dom.style.display = 'none'; continue; }
        const loc = node.getCenterLocation && node.getCenterLocation();
        if (!loc) { it.dom.style.display = 'none'; continue; }
        const sz = node.getSize ? node.getSize() : { width: 60, height: 60 };
        const sx = loc.x * zoom - vx;
        const off = ((sz.height || 60) * 0.5 + 10 + 14 + 4) * zoom;
        it.dom.style.display = '';
        if (it.above) {
          // 用户气泡：bottom 对齐节点顶部上方 6px
          const sy = loc.y * zoom - vy - ((sz.height || 60) * 0.5 + 8) * zoom;
          it.dom.style.transform = 'translate(-50%, -100%)';
          it.dom.style.left = Math.round(sx) + 'px';
          it.dom.style.top  = Math.round(sy) + 'px';
        } else {
          const sy = loc.y * zoom - vy + off;
          it.dom.style.transform = 'translate(-50%, 0)';
          it.dom.style.left = Math.round(sx) + 'px';
          it.dom.style.top  = Math.round(sy) + 'px';
        }
      }
      // 链路 chip：从 fromNode → toNode 端点向量，旋转 + 法线偏移
      snap.ensureMaps && snap.ensureMaps();
      const nodeById = snap.nodeById || new Map();
      for (let i = 0; i < chipLinkList.length; i++) {
        const it = chipLinkList[i];
        const fNode = nodeById.get(it.fromId) || self.box.getDataById(it.fromId);
        const tNode = nodeById.get(it.toId)   || self.box.getDataById(it.toId);
        if (!fNode || !tNode) { it.dom.style.display = 'none'; continue; }
        const a = fNode.getCenterLocation && fNode.getCenterLocation();
        const b = tNode.getCenterLocation && tNode.getCenterLocation();
        if (!a || !b) { it.dom.style.display = 'none'; continue; }
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) { it.dom.style.display = 'none'; continue; }
        let angle = Math.atan2(dy, dx) * 180 / Math.PI;
        if (angle > 90)  angle -= 180;
        if (angle < -90) angle += 180;
        const ux = dx / len, uy = dy / len;
        const nx = -uy, ny = ux;
        let baseX, baseY;
        if (it.kind === 'link-agg') {
          baseX = (a.x + b.x) / 2;
          baseY = (a.y + b.y) / 2;
        } else {
          const t = it.side === 'a' ? 0.18 : 0.82;
          baseX = a.x + dx * t;
          baseY = a.y + dy * t;
        }
        const offN = 14 * zoom;
        const sx = baseX * zoom - vx + nx * offN;
        const sy = baseY * zoom - vy + ny * offN;
        it.dom.style.display = '';
        it.dom.style.left = Math.round(sx) + 'px';
        it.dom.style.top  = Math.round(sy) + 'px';
        it.dom.style.transform = 'translate(-50%, -50%) rotate(' + angle.toFixed(1) + 'deg)';
      }
      return true;
    }, 'skip');
  };

  // 链路聚合 chip 点击 → 弹明细面板（每条链路一行）
  StandaloneBncTwaverTopo.prototype.showLinkAggDetail = function (pairKey, anchorEl) {
    const data = this._linkAggDetails && this._linkAggDetails.get(pairKey);
    if (!data || !anchorEl) return;
    // 复用一个独立 popup 元素
    let pop = this.root && this.root.querySelector('#bnc-link-detail-pop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'bnc-link-detail-pop';
      pop.className = 'bnc-link-detail-pop';
      this.root.appendChild(pop);
    }
    const rows = data.details.map(function (d, i) {
      return '<tr>' +
        '<td>#' + (i + 1) + '</td>' +
        '<td>' + escapeHtml(d.bw || '-') + '</td>' +
        '<td>' + escapeHtml(d.inFlow) + ' / ' + d.inUtil + '%</td>' +
        '<td>' + escapeHtml(d.outFlow) + ' / ' + d.outUtil + '%</td>' +
        '<td>' + escapeHtml(d.aPort || '-') + ' ↔ ' + escapeHtml(d.bPort || '-') + '</td>' +
        '</tr>';
    }).join('');
    pop.innerHTML =
      '<div class="bnc-link-detail-head">' +
        '<span>链路聚合明细 · 共 ' + data.count + ' 条</span>' +
        '<button class="bnc-link-detail-close" data-action="link-detail-close" type="button">×</button>' +
      '</div>' +
      '<table class="bnc-link-detail-table"><thead><tr>' +
        '<th>#</th><th>带宽</th><th>入向 / 利用率</th><th>出向 / 利用率</th><th>端口（A ↔ Z）</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table>';
    // 定位在锚点 chip 上方/下方（取决于屏幕剩余空间）
    const r = anchorEl.getBoundingClientRect();
    const hostR = this.root.getBoundingClientRect ? this.root.getBoundingClientRect() : { left: 0, top: 0 };
    pop.style.display = '';
    const popW = 460, popH = 240;
    const showBelow = r.bottom + popH + 12 < window.innerHeight;
    const left = Math.max(8, Math.min(window.innerWidth - popW - 8, r.left + r.width / 2 - popW / 2 - hostR.left));
    const top  = (showBelow ? r.bottom + 8 : r.top - popH - 8) - hostR.top;
    pop.style.left = Math.round(left) + 'px';
    pop.style.top  = Math.round(top)  + 'px';
  };

  // 流量视图图例：左下角彩色色带 + 标签（DOM 渲染，不和性能热图 canvas 抢位）
  StandaloneBncTwaverTopo.prototype.renderTrafficLegend = function () {
    // 同 host 用于流量 / 用户视图（互斥显示）
    let host = this.root && this.root.querySelector('#bnc-traffic-legend');
    const view = this._activeView;
    if (view !== 'traffic' && view !== 'user') {
      if (host) host.remove();
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.id = 'bnc-traffic-legend';
      host.className = 'bnc-traffic-legend';
      this.root.appendChild(host);
    }
    if (view === 'traffic') {
      host.innerHTML =
        '<div class="bnc-traffic-legend-title">链路利用率（颜色）+ 带宽档位（粗细）</div>' +
        '<div class="bnc-traffic-legend-bar"></div>' +
        '<div class="bnc-traffic-legend-scale">' +
          '<span>0%</span><span>30%</span><span>60%</span><span>80%</span><span>100%</span>' +
        '</div>' +
        '<div class="bnc-traffic-legend-tips">' +
          '<span class="bnc-traffic-tip" data-tone="ok">● 空载</span>' +
          '<span class="bnc-traffic-tip" data-tone="mid">● 中负载</span>' +
          '<span class="bnc-traffic-tip" data-tone="hot">● 高拥塞</span>' +
        '</div>';
    } else {
      // 用户视图图例：5 档青色色阶
      host.innerHTML =
        '<div class="bnc-traffic-legend-title">在线用户数（仅 OLT / UP / DCGW / FW / SW / HOST）</div>' +
        '<div class="bnc-user-legend-bar"></div>' +
        '<div class="bnc-traffic-legend-scale">' +
          '<span>0</span><span>1千</span><span>5千</span><span>1.5万</span><span>3万+</span>' +
        '</div>' +
        '<div class="bnc-traffic-legend-tips">' +
          '<span class="bnc-traffic-tip" data-tone="ok">● 小</span>' +
          '<span class="bnc-traffic-tip" data-tone="mid">● 中</span>' +
          '<span class="bnc-traffic-tip" data-tone="hot">● 大</span>' +
        '</div>';
    }
  };

  // ─────────────────────────────────────────
  // 告警明细 mock 增强：mock alarmList 里 alarmtitle 都是「<设备> 设备告警」泛化文本，
  // 运维看不到具体问题。运行时按设备 id 哈希出"具体告警类型 + 受影响资源（端口/板卡/光模块/邻居）"，
  // 同一设备同一缓存周期内结果稳定，跨设备结果各异，让告警卡片有可读的运维信息。
  // ─────────────────────────────────────────
  const ALARM_TYPE_POOL_BY_LEVEL = {
    5: ['端口 DOWN 告警', '链路中断告警', '设备失联告警', '主控板电源异常', 'BFD 会话 Down', '业务流量中断'],
    4: ['板卡复位告警', '光模块光衰告警', '板卡温度过高', 'BGP 邻居 Down', 'OSPF 邻居中断', '业务流量异常下降'],
    3: ['端口拥塞告警', '链路抖动告警', 'OSPF 邻居震荡', 'CPU 利用率过高', '内存利用率过高', '光功率偏低'],
    2: ['端口流量异常', 'QoS 队列丢包', '配置不一致告警', '风扇转速异常', '环境温度偏高', 'NTP 时钟漂移'],
    1: ['日志计数告警', '心跳超时', '统计计数器异常', '路由收敛延迟', '业务低速率告警']
  };
  const RESOURCE_POOL_BY_LEVEL = {
    5: ['端口 GE 0/0/1', '端口 10GE 1/0/1', '链路 LSP-CORE-01', '主控板 SRU-A', '业务 BUS-001', '端口 100GE 2/0/1'],
    4: ['板卡 LPU-1', '板卡 LPU-2', '光模块 GE 0/0/2', '邻居 10.10.1.1', '业务 BUS-002', '板卡 LPU-3'],
    3: ['端口 100GE 2/0/3', '链路 LSP-AGG-03', '板卡 LPU-4', 'CPU 0', '内存 SLOT-0', '光模块 10GE 1/0/3'],
    2: ['端口 GE 0/0/5', '光模块 10GE 1/0/4', 'QoS 队列 Q3', 'ACL-001', '风扇 FAN-1', '温度传感器 T-2'],
    1: ['日志组 LOG-001', '链路心跳 LSP-EDGE-02', '业务 BUS-003', '计数器 CNT-001', '路由表 IPv4']
  };

  function _alarmHash(s) {
    const str = String(s || '');
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function _formatLasttime(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
           pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  // 给定设备种子 + 最高告警等级，生成 1~4 条"虚拟但稳定"的告警明细
  // 至少 1 条处于 maxLevel，剩余按 hash 分布在 1..maxLevel-1 之间
  function _enrichDeviceAlarms(seed, maxLevel) {
    const h = _alarmHash(seed);
    const out = [];
    // 当前等级条数：紧急/主要/次要至少 1 条，再加 hash 决定的 0~2 条
    const sameLevelExtra = (h % 3);
    const sameLevelCount = 1 + sameLevelExtra; // 1~3
    for (let i = 0; i < sameLevelCount; i++) {
      out.push(_makeAlarmAt(maxLevel, h, i));
    }
    // 低等级条数：maxLevel >= 2 时再额外生成 0~3 条，分布在 1..maxLevel-1
    if (maxLevel >= 2) {
      const extraTotal = ((h >> 4) % 4); // 0~3
      for (let i = 0; i < extraTotal; i++) {
        const lv = 1 + ((h >> (8 + i * 2)) % Math.max(1, maxLevel - 1));
        out.push(_makeAlarmAt(lv, h, 100 + i));
      }
    }
    return out;
  }
  function _makeAlarmAt(level, baseHash, idx) {
    const types = ALARM_TYPE_POOL_BY_LEVEL[level] || ALARM_TYPE_POOL_BY_LEVEL[1];
    const resources = RESOURCE_POOL_BY_LEVEL[level] || RESOURCE_POOL_BY_LEVEL[1];
    const t = types[(baseHash + idx * 7) % types.length];
    const r = resources[(baseHash + idx * 11) % resources.length];
    // duration 由 hash 决定：高等级告警通常持续时间更长，更有"运维真实感"
    const baseMinutes = level >= 4
      ? 30 + ((baseHash + idx * 13) % 1200)        // 30 ~ 1230 分钟（最长 ~20 小时）
      : 5 + ((baseHash + idx * 17) % 360);          // 5 ~ 365 分钟
    const lasttime = _formatLasttime(Date.now() - baseMinutes * 60000);
    return { alarmlevel: level, alarmtype: t, resource: r, lasttime: lasttime };
  }

  // ─────────────────────────────────────────
  // 告警视图：在告警节点 / 合并的折叠分组旁渲染"告警卡片"，方便运维一眼定位异常
  //   - 每张卡片可显示多条告警明细，按 alarmlevel 优先级降序
  //   - 折叠分组：把内部所有设备的告警合并到一张卡片
  //   - rAF 跟随节点 / 分组位置
  // ─────────────────────────────────────────
  // ─────────────────────────────────────────
  // 流量视图链路流量标签层：用 DOM 标签贴在链路中点，比 twaver 的 link.label 更可靠
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.updateFlowLabelOverlay = function () {
    const layer = this.$refs.flowLabelLayer;
    if (!layer) return;
    const self = this;
    if (this._activeView !== 'traffic' || !this.box || !this.network) {
      layer.style.display = 'none';
      layer.innerHTML = '';
      this._flowLabelDomMap = new Map();
      if (this._flowLabelUnsub) { this._flowLabelUnsub(); this._flowLabelUnsub = null; }
      return;
    }
    // —— DOM diff 渲染：复用上一帧的 chip，只在内容变化时改文字/样式 ——
    if (!this._flowLabelDomMap) this._flowLabelDomMap = new Map();
    const prevMap = this._flowLabelDomMap;
    const nextMap = new Map();
    const chipDefs = []; // 用于本帧位置 ticker
    // 现在采用合并版"单一 chip"——一条链路一条标签（坐落在链路中点法线偏移），
    // 取代之前的双向独立"入向 / 出向"分头。
    this.box.forEach(function (el) {
      if (!(el instanceof twaver.Link)) return;
      if (!el.getClient || !el.getClient('flowLabelVisible')) return;
      const id = el.getId ? el.getId() : '';
      const text = el.getClient('flowLabelMergedText') || '';
      if (!text) return;
      const color = el.getClient('flowLabelColor') || '#1d4ed8';
      const k = id + '|m';
      let dom = prevMap.get(k);
      if (!dom) {
        dom = document.createElement('div');
        dom.className = 'bnc-flow-label';
        dom.setAttribute('data-link-id', id);
        dom.setAttribute('data-pos', 'merged');
        layer.appendChild(dom);
      }
      if (dom._lastText !== text) { dom.textContent = text; dom._lastText = text; }
      if (dom._lastColor !== color) {
        dom.style.color = color;
        dom.style.borderColor = color;
        dom._lastColor = color;
      }
      nextMap.set(k, dom);
      chipDefs.push({ dom: dom, linkEl: el, pos: 'merged' });
    });
    // 删除上一帧存在、本帧消失的 chip
    prevMap.forEach(function (dom, k) {
      if (!nextMap.has(k) && dom.parentNode) dom.parentNode.removeChild(dom);
    });
    this._flowLabelDomMap = nextMap;
    if (!chipDefs.length) {
      layer.style.display = 'none';
      if (this._flowLabelUnsub) { this._flowLabelUnsub(); this._flowLabelUnsub = null; }
      return;
    }
    layer.style.display = 'block';

    // ticker 跟随位置（30fps），共享 snap.zoom / viewRect
    if (this._flowLabelUnsub) this._flowLabelUnsub();
    this._flowLabelUnsub = this._tickerSubscribe(function (snap) {
      if (self._activeView !== 'traffic' || !self.$refs.flowLabelLayer || !self.network || !self.box) return false;
      const zoom = snap.zoom;
      const fontPx = Math.max(5, Math.min(20, 12 * zoom));
      const padY = Math.max(0, Math.min(4, 1.5 * zoom));
      const padX = Math.max(2, Math.min(10, 6 * zoom));
      self.$refs.flowLabelLayer.style.setProperty('--flow-font-size', fontPx.toFixed(1) + 'px');
      self.$refs.flowLabelLayer.style.setProperty('--flow-pad-y', padY.toFixed(1) + 'px');
      self.$refs.flowLabelLayer.style.setProperty('--flow-pad-x', padX.toFixed(1) + 'px');
      const vx = snap.viewRect.x || 0;
      const vy = snap.viewRect.y || 0;
      for (let i = 0; i < chipDefs.length; i++) {
        const def = chipDefs[i];
        const link = def.linkEl;
        const dom  = def.dom;
        if (!link.getClient || !link.getClient('flowLabelVisible')) { dom.style.display = 'none'; continue; }
        const from = link.getFromNode && link.getFromNode();
        const to   = link.getToNode && link.getToNode();
        if (!from || !to) { dom.style.display = 'none'; continue; }
        const a = from.getCenterLocation && from.getCenterLocation();
        const b = to.getCenterLocation && to.getCenterLocation();
        if (!a || !b) { dom.style.display = 'none'; continue; }
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        // 合并 chip 居中、轻微法线偏移以避开链路本身
        const offset = 12 * zoom;
        const px = mx * zoom - vx + nx * offset;
        const py = my * zoom - vy + ny * offset;
        let angle = Math.atan2(dy, dx) * 180 / Math.PI;
        if (angle > 90)  angle -= 180;
        if (angle < -90) angle += 180;
        dom.style.display = '';
        dom.style.left = Math.round(px) + 'px';
        dom.style.top  = Math.round(py) + 'px';
        dom.style.transform = 'translate(-50%, -50%) rotate(' + angle.toFixed(1) + 'deg)';
      }
      return true;
    }, 'skip');
  };

  StandaloneBncTwaverTopo.prototype.updateAlarmCardOverlay = function () {
    if (!this.$refs.alarmCardLayer) return;
    const layer = this.$refs.alarmCardLayer;
    const isAlarmMode = this._activeView === 'alarm';
    if (!isAlarmMode) {
      layer.style.display = 'none';
      layer.innerHTML = '';
      if (this._alarmCardUnsub) { this._alarmCardUnsub(); this._alarmCardUnsub = null; }
      return;
    }
    if (!this.box || !this.network || !this.topoData) return;
    const nodeAlarmMap = new Map(
      (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).map(function (a) {
        return [a.pointId, a];
      })
    );
    const points = (this.topoData.points) || [];
    const groups = (this.topoData.nodes) || [];
    const groupRecordMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));
    const collapsedSet = this.collapsedGroupCards || {};

    // 找到点位"最近的处于折叠状态的祖先分组"——这个分组的折叠卡片就是该点位的视觉代表
    const collapsedAncestorOf = (p) => {
      let cur = groupRecordMap.get(p.pPointId);
      let collapsedAncestor = null;
      while (cur) {
        if (collapsedSet[cur.pointId]) collapsedAncestor = cur.pointId; // 取最顶层折叠祖先
        cur = groupRecordMap.get(cur.pPointId);
      }
      return collapsedAncestor;
    };

    // 桶：按"代表 id"聚合（个体节点 = 点位 id；折叠合并 = 分组 id）
    const alarmThresh = (this._viewThresholds && this._viewThresholds.alarm) || 0;
    const orphanIdSet = this.getHiddenOrphanPointIds();
    const buckets = new Map();
    points.forEach((p) => {
      if (orphanIdSet.size && orphanIdSet.has(p.pointId)) return;
      const lv = Number((nodeAlarmMap.get(p.pointId) || {}).alarmlevel) || 0;
      if (!lv) return;
      // 告警阈值：仅展示 alarmlevel >= 阈值 的设备卡片
      if (alarmThresh > 0 && lv < alarmThresh) return;
      const collapsedAncestor = collapsedAncestorOf(p);
      const key = collapsedAncestor || p.pointId;
      const kind = collapsedAncestor ? 'group' : 'node';
      if (!buckets.has(key)) buckets.set(key, { kind: kind, id: key, items: [], maxLevel: 0 });
      const bucket = buckets.get(key);
      const devName = (p.pointName || p.pointId);
      const devId = (p.device && p.device.devId) || p.pointId;
      // 使用增强后的虚拟告警明细（mock 数据 alarmtitle 过于泛化，运维看不到具体问题）
      _enrichDeviceAlarms(devId, lv).forEach(function (a) {
        bucket.items.push({
          alarmlevel: a.alarmlevel,
          resource: a.resource,
          alarmtype: a.alarmtype,
          lasttime: a.lasttime,
          device: devName
        });
        if (a.alarmlevel > bucket.maxLevel) bucket.maxLevel = a.alarmlevel;
      });
    });
    if (!buckets.size) {
      layer.style.display = 'none';
      layer.innerHTML = '';
      if (this._alarmCardUnsub) { this._alarmCardUnsub(); this._alarmCardUnsub = null; }
      return;
    }
    // 排序每个 bucket 内部明细：alarmlevel desc → 同级再按 time desc
    buckets.forEach((b) => {
      b.items.sort(function (a, b2) {
        const dl = (b2.alarmlevel || 0) - (a.alarmlevel || 0);
        if (dl !== 0) return dl;
        return String(b2.lasttime).localeCompare(String(a.lasttime));
      });
    });

    // 持续时间计算：以 lasttime 为告警起始时间，与当前时间对比
    const formatDuration = (lasttime) => {
      if (!lasttime) return '';
      const start = new Date(String(lasttime).replace(/-/g, '/'));
      if (!start.getTime || isNaN(start.getTime())) return '';
      const now = Date.now();
      let diff = Math.max(0, now - start.getTime());
      const days = Math.floor(diff / 86400000); diff -= days * 86400000;
      const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
      const mins = Math.floor(diff / 60000);
      if (days > 0) return '持续 ' + days + '天' + (hours ? hours + '小时' : '');
      if (hours > 0) return '持续 ' + hours + '小时' + (mins ? mins + '分钟' : '');
      if (mins > 0) return '持续 ' + mins + '分钟';
      return '持续 <1分钟';
    };

    // 一次性渲染卡片骨架（rAF 只更新位置）。同一卡片内部按"告警等级"分组，
    // 每组形如「紧急告警 × 1 / 端口 GE 0/0/1  端口 DOWN 告警  持续 8小时15分钟」
    layer.style.display = 'block';
    const MAX_PER_GROUP = 3;
    layer.innerHTML = Array.from(buckets.values()).map(function (b) {
      const tone = alarmLevelTone(b.maxLevel);
      const isGroup = b.kind === 'group';
      const deviceCount = isGroup
        ? new Set(b.items.map(function (i) { return i.device; })).size
        : 1;
      const headLabel = isGroup ? ('合并 · ' + deviceCount + ' 设备') : '';
      // 按等级聚合：levelBuckets[level] = items[]
      const levelBuckets = new Map();
      b.items.forEach(function (it) {
        const lv = Number(it.alarmlevel) || 0;
        if (!levelBuckets.has(lv)) levelBuckets.set(lv, []);
        levelBuckets.get(lv).push(it);
      });
      // 等级从高到低：5(紧急) → 4(主要) → 3(次要) → 2(警告) → 1(不重要)
      const orderedLevels = Array.from(levelBuckets.keys()).sort(function (a, b2) { return b2 - a; });
      const groupsHtml = orderedLevels.map(function (lv) {
        const itTone = alarmLevelTone(lv);
        const items = levelBuckets.get(lv);
        const visible = items.slice(0, MAX_PER_GROUP);
        const remain = items.length - visible.length;
        const rowsHtml = visible.map(function (it) {
          const dur = formatDuration(it.lasttime);
          return '<div class="bnc-alarm-row">' +
            (isGroup ? '<span class="bnc-alarm-row-dev" title="' + escapeHtml(it.device) + '">' + escapeHtml(it.device) + '</span>' : '') +
            '<span class="bnc-alarm-row-res" title="' + escapeHtml(it.resource) + '">' + escapeHtml(it.resource) + '</span>' +
            '<span class="bnc-alarm-row-type">' + escapeHtml(it.alarmtype) + '</span>' +
            (dur ? '<span class="bnc-alarm-row-dur">' + escapeHtml(dur) + '</span>' : '') +
            '</div>';
        }).join('');
        const moreHtml = remain > 0 ? '<div class="bnc-alarm-card-more">…还有 ' + remain + ' 条</div>' : '';
        return '<div class="bnc-alarm-level-group">' +
          '<div class="bnc-alarm-level-head">' +
            '<span class="bnc-alarm-level-pill ' + itTone + '">' + escapeHtml(alarmLevelName(lv)) + '告警</span>' +
            '<span class="bnc-alarm-level-count">× ' + items.length + '</span>' +
          '</div>' +
          '<div class="bnc-alarm-level-rows">' + rowsHtml + moreHtml + '</div>' +
          '</div>';
      }).join('');
      return '<div class="bnc-alarm-card" data-kind="' + b.kind + '" data-target-id="' + escapeHtml(b.id) + '" data-tone="' + tone + '">' +
        '<div class="bnc-alarm-card-head">' +
          (headLabel ? '<span class="bnc-alarm-card-headlabel">' + escapeHtml(headLabel) + '</span>' : '') +
          '<span class="bnc-alarm-card-count">共 ' + b.items.length + ' 条</span>' +
        '</div>' +
        '<div class="bnc-alarm-card-groups">' + groupsHtml + '</div>' +
        '<span class="bnc-alarm-card-arrow"></span>' +
        '</div>';
    }).join('');

    // —— 收集卡片定义，配合下面 ticker 跟随位置（避免每帧 querySelectorAll + getAttribute）
    const self = this;
    const cardDefs = [];
    const layerEl = this.$refs.alarmCardLayer;
    if (layerEl) {
      const all = layerEl.querySelectorAll('.bnc-alarm-card');
      for (let i = 0; i < all.length; i++) {
        const card = all[i];
        cardDefs.push({
          dom: card,
          kind: card.getAttribute('data-kind'),
          id: card.getAttribute('data-target-id') || '',
          // P1 #4：缓存 group card selector + 上次找到的 DOM 引用，避免每帧 querySelector
          groupSel: null,
          groupDom: null
        });
      }
    }
    // 缓存 layerRect（动画期间近乎不变）
    const layerRect = layerEl ? layerEl.getBoundingClientRect() : { left: 0, top: 0 };

    // ticker 跟随：30fps，共享 snap.zoom / viewRect / nodeById
    if (this._alarmCardUnsub) this._alarmCardUnsub();
    this._alarmCardUnsub = this._tickerSubscribe(function (snap) {
      if (self._activeView !== 'alarm' || !self.$refs.alarmCardLayer || !self.network || !self.box) return false;
      const zoom = snap.zoom;
      const vx = snap.viewRect.x || 0;
      const vy = snap.viewRect.y || 0;
      snap.ensureMaps && snap.ensureMaps();
      const nodeById = snap.nodeById || new Map();
      for (let i = 0; i < cardDefs.length; i++) {
        const def = cardDefs[i];
        const card = def.dom;
        if (def.kind === 'group') {
          if (!self.$refs.groupOverlayLayer) { card.style.display = 'none'; continue; }
          // 缓存 + 校验：上次找到的 group card DOM 仍在文档里就复用，否则再查一次
          let gcard = def.groupDom;
          if (!gcard || !gcard.isConnected) {
            if (!def.groupSel) {
              def.groupSel = '.bnc-group-overlay-card.collapsed[data-group-id="' +
                (window.CSS ? CSS.escape(def.id) : def.id) + '"]';
            }
            gcard = self.$refs.groupOverlayLayer.querySelector(def.groupSel);
            def.groupDom = gcard || null;
          }
          if (!gcard) { card.style.display = 'none'; continue; }
          const r = gcard.getBoundingClientRect();
          card.style.display = '';
          card.style.left = Math.round(r.right - layerRect.left + 10) + 'px';
          card.style.top  = Math.round(r.top   - layerRect.top) + 'px';
          continue;
        }
        const el = nodeById.get(def.id) || self.box.getDataById(def.id);
        if (!el) { card.style.display = 'none'; continue; }
        const loc = el.getCenterLocation && el.getCenterLocation();
        if (!loc) { card.style.display = 'none'; continue; }
        const sz = el.getSize ? el.getSize() : { width: 60, height: 60 };
        const sx = loc.x * zoom - vx;
        const sy = loc.y * zoom - vy;
        const halfW = (sz.width || 60) * zoom * 0.5;
        const halfH = (sz.height || 60) * zoom * 0.5;
        card.style.display = '';
        card.style.left = Math.round(sx + halfW + 12) + 'px';
        card.style.top  = Math.round(sy - halfH -  6) + 'px';
      }
      return true;
    });
  };

  // ─────────────────────────────────────────
  // 功能3：节点位置持久化
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype._positionStorageKey = function () {
    const topoId = this.topoData && this.topoData.topoId || 'default';
    return 'bnc-node-positions-' + topoId;
  };

  StandaloneBncTwaverTopo.prototype.loadSavedPositions = function () {
    try {
      const raw = localStorage.getItem(this._positionStorageKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  };

  StandaloneBncTwaverTopo.prototype.saveNodePosition = function (nodeId, x, y) {
    try {
      const saved = this.loadSavedPositions();
      saved[nodeId] = { x: Math.round(x), y: Math.round(y) };
      localStorage.setItem(this._positionStorageKey(), JSON.stringify(saved));
    } catch (e) {}
  };

  StandaloneBncTwaverTopo.prototype.applyLoadedPositions = function () {
    if (!this.box || !this.box.forEach) return;
    const saved = this.loadSavedPositions();
    if (!Object.keys(saved).length) return;
    this.box.forEach((el) => {
      try {
        if (!(el instanceof twaver.Node) || el.getClient('isGroupCard')) return;
        const eid = el.getId ? el.getId() : null;
        const pos = saved[eid];
        if (pos) el.setLocation(pos.x, pos.y);
      } catch (e) {}
    });
  };

  StandaloneBncTwaverTopo.prototype.initPositionPersist = function () {
    if (!this.box || !this.box.addDataPropertyChangeListener) return;
    let saveTimer = null;
    // Use a Map to accumulate ALL nodes that changed within the debounce window,
    // so no position changes are lost when multiple nodes fire events concurrently.
    const pendingSaves = new Map();
    this._positionPersistHandler = (event) => {
      if (!event || !event.source) return;
      const el = event.source;
      if (!(el instanceof twaver.Node) || el.getClient('isGroupCard')) return;
      if (event.property !== 'location' && event.property !== 'centerLocation') return;
      const eid = el.getId ? el.getId() : null;
      if (!eid) return;
      pendingSaves.set(eid, el);
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveTimer = null;
        const toSave = new Map(pendingSaves);
        pendingSaves.clear();
        try {
          toSave.forEach((node, id) => {
            const loc = node.getCenterLocation ? node.getCenterLocation() : node.getLocation && node.getLocation();
            if (loc) this.saveNodePosition(id, loc.x, loc.y);
          });
        } catch (e) {}
      }, 500);
    };
    this.box.addDataPropertyChangeListener(this._positionPersistHandler);
  };

  // ─────────────────────────────────────────
  // 功能4：批量框选操作
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.toggleRubberBand = function () {
    this._rubberBandMode = !this._rubberBandMode;
    this._rbSelectedIds.clear();
    this._cleanRbOverlay();
    if (this._rubberBandMode) {
      this._initRbOverlay();
    } else {
      this._cleanRbOverlay();
    }
    this.renderToolbar();
  };

  StandaloneBncTwaverTopo.prototype._initRbOverlay = function () {
    if (!this.root) return;
    let rbCanvas = this.root.querySelector('#bnc-rb-canvas');
    if (!rbCanvas) {
      rbCanvas = document.createElement('canvas');
      rbCanvas.id = 'bnc-rb-canvas';
      rbCanvas.style.cssText = 'position:absolute;top:54px;left:0;right:0;bottom:0;z-index:200;cursor:crosshair;pointer-events:auto;';
      const canvasParent = this.$refs.canvas && this.$refs.canvas.parentElement || this.root;
      canvasParent.appendChild(rbCanvas);
    }
    const self = this;
    let startX, startY, isDragging = false;
    const onMouseDown = (e) => {
      if (e.button !== 0) return;
      const rect = rbCanvas.getBoundingClientRect();
      startX = e.clientX - rect.left;
      startY = e.clientY - rect.top;
      isDragging = true;
      self._rbRect = null;
    };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      const rect = rbCanvas.getBoundingClientRect();
      const curX = e.clientX - rect.left;
      const curY = e.clientY - rect.top;
      const x = Math.min(startX, curX);
      const y = Math.min(startY, curY);
      const w = Math.abs(curX - startX);
      const h = Math.abs(curY - startY);
      self._rbRect = { x, y, w, h };
      // Draw selection rect
      rbCanvas.width = rbCanvas.offsetWidth;
      rbCanvas.height = rbCanvas.offsetHeight;
      const ctx = rbCanvas.getContext('2d');
      ctx.clearRect(0, 0, rbCanvas.width, rbCanvas.height);
      ctx.strokeStyle = 'rgba(96,165,250,0.9)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = 'rgba(96,165,250,0.08)';
      ctx.fillRect(x, y, w, h);
    };
    const onMouseUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      rbCanvas.getContext('2d').clearRect(0, 0, rbCanvas.width, rbCanvas.height);
      if (self._rbRect && self._rbRect.w > 8 && self._rbRect.h > 8) {
        self._collectRbSelected(self._rbRect, rbCanvas.getBoundingClientRect());
      }
    };
    rbCanvas.addEventListener('mousedown', onMouseDown);
    rbCanvas.addEventListener('mousemove', onMouseMove);
    rbCanvas.addEventListener('mouseup', onMouseUp);
    rbCanvas._rbListeners = { onMouseDown, onMouseMove, onMouseUp };
  };

  StandaloneBncTwaverTopo.prototype._cleanRbOverlay = function () {
    const rbCanvas = this.root && this.root.querySelector('#bnc-rb-canvas');
    if (rbCanvas) {
      if (rbCanvas._rbListeners) {
        rbCanvas.removeEventListener('mousedown', rbCanvas._rbListeners.onMouseDown);
        rbCanvas.removeEventListener('mousemove', rbCanvas._rbListeners.onMouseMove);
        rbCanvas.removeEventListener('mouseup', rbCanvas._rbListeners.onMouseUp);
      }
      rbCanvas.remove();
    }
    const badge = this.root && this.root.querySelector('#bnc-rb-badge');
    if (badge) badge.remove();
  };

  StandaloneBncTwaverTopo.prototype._collectRbSelected = function (rbRect, canvasRect) {
    if (!this.network || !this.network.getZoom || !this.network.getViewRect) return;
    const zoom = Number(this.network.getZoom()) || 1;
    const viewRect = this.network.getViewRect ? this.network.getViewRect() : { x: 0, y: 0 };
    const selectedIds = new Set();
    const points = (this.topoData && this.topoData.points) || [];
    const canvasEl = this.$refs.canvas;
    const offsetLeft = canvasEl ? canvasEl.getBoundingClientRect().left - canvasRect.left : 0;
    const offsetTop = canvasEl ? canvasEl.getBoundingClientRect().top - canvasRect.top : 0;
    points.forEach((point) => {
      if (!point.x && !point.y) return;
      const screenX = point.x * zoom - viewRect.x + offsetLeft;
      const screenY = point.y * zoom - viewRect.y + offsetTop;
      if (screenX >= rbRect.x && screenX <= rbRect.x + rbRect.w &&
          screenY >= rbRect.y && screenY <= rbRect.y + rbRect.h) {
        selectedIds.add(point.pointId);
      }
    });
    this._rbSelectedIds = selectedIds;
    this._showRbBadge();
  };

  StandaloneBncTwaverTopo.prototype._showRbBadge = function () {
    let badge = this.root && this.root.querySelector('#bnc-rb-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'bnc-rb-badge';
      badge.style.cssText = 'position:absolute;bottom:64px;right:24px;z-index:210;background:#1e293b;border:1px solid #3b82f6;border-radius:8px;padding:10px 16px;color:#e2e8f0;font-size:13px;box-shadow:0 4px 16px rgba(0,0,0,0.4);';
      this.root.appendChild(badge);
    }
    const n = this._rbSelectedIds.size;
    badge.innerHTML = '<strong style="color:#60a5fa">框选</strong>：已选 <strong style="color:#f59e0b">' + n + '</strong> 个节点' +
      (n > 0 ? ' <button style="margin-left:10px;padding:2px 8px;background:#3b82f6;border:none;border-radius:4px;color:#fff;cursor:pointer;" onclick="this.closest(\'[id=bnc-rb-badge]\').remove()">✕ 清除</button>' : '');
  };

  // ─────────────────────────────────────────
  // 功能5：告警趋势条（SVG sparkline）
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.buildAlarmTrendBar = function (pointId) {
    const alarmLevel = this.getPointAlarmLevel(pointId) || 0;
    // Generate simulated 24-point trend data seeded by pointId
    const seed = pointId ? pointId.charCodeAt(0) + (pointId.charCodeAt(1) || 0) : 0;
    const data = [];
    for (let i = 0; i < 12; i++) {
      const base = alarmLevel > 0 ? (i % 3 === 1 ? alarmLevel * 2 : Math.max(0, alarmLevel - 1)) : 0;
      const jitter = ((seed * (i + 1) * 17) % 3);
      data.push(Math.max(0, base + jitter));
    }
    const max = Math.max(...data, 1);
    const W = 200, H = 32, pad = 2;
    const step = (W - pad * 2) / (data.length - 1);
    const pts = data.map(function (v, i) {
      const x = pad + i * step;
      const y = H - pad - (v / max) * (H - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    const fillPts = ('0,' + H) + ' ' + pts + ' ' + ((W - pad) + ',' + H);
    const color = alarmLevel >= 3 ? '#ef4444' : alarmLevel >= 1 ? '#f59e0b' : '#22c55e';
    return '<div style="margin-top:10px;border-top:1px solid rgba(148,163,184,0.15);padding-top:8px;">' +
      '<div style="font-size:11px;color:#64748b;margin-bottom:4px;">告警趋势（近12个周期）</div>' +
      '<svg width="' + W + '" height="' + H + '" style="display:block;">' +
      '<polygon points="' + fillPts + '" fill="' + color + '" fill-opacity="0.15"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      '</svg>' +
      '</div>';
  };

  // ─────────────────────────────────────────
  // 功能6：路径追踪（BFS最短路径）
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.togglePathTrace = function () {
    this._pathTraceMode = !this._pathTraceMode;
    this._pathTraceSource = null;
    this._pathTraceDest = null;
    this.clearPathTrace();
    this.renderToolbar();
    if (this._pathTraceMode) {
      this._showPathTraceHint('路径追踪：请点击起始节点');
    } else {
      this._hidePathTraceHint();
    }
  };

  StandaloneBncTwaverTopo.prototype._showPathTraceHint = function (msg) {
    let hint = this.root && this.root.querySelector('#bnc-path-hint');
    if (!hint) {
      hint = document.createElement('div');
      hint.id = 'bnc-path-hint';
      hint.style.cssText = 'position:absolute;top:64px;left:50%;transform:translateX(-50%);z-index:300;background:#1e293b;border:1px solid #3b82f6;border-radius:6px;padding:6px 16px;color:#93c5fd;font-size:13px;pointer-events:none;box-shadow:0 2px 12px rgba(0,0,0,0.4);';
      this.root.appendChild(hint);
    }
    hint.textContent = msg;
  };

  StandaloneBncTwaverTopo.prototype._hidePathTraceHint = function () {
    const hint = this.root && this.root.querySelector('#bnc-path-hint');
    if (hint) hint.remove();
  };

  StandaloneBncTwaverTopo.prototype.pathTraceNodeClick = function (pointId) {
    if (!this._pathTraceSource) {
      this._pathTraceSource = pointId;
      this._highlightPathNode(pointId, '#3b82f6', 8);
      this._showPathTraceHint('已选起点：' + (this._getPointName(pointId)) + ' — 请点击终点节点');
    } else if (!this._pathTraceDest && pointId !== this._pathTraceSource) {
      this._pathTraceDest = pointId;
      this._highlightPathNode(pointId, '#22c55e', 8);
      this._showPathTraceHint('计算路径中…');
      setTimeout(() => { this._runPathTrace(); }, 50);
    }
  };

  StandaloneBncTwaverTopo.prototype._getPointName = function (pointId) {
    const point = (this.topoData && this.topoData.points || []).find(function (p) { return p.pointId === pointId; });
    return point ? (point.pointName || pointId) : pointId;
  };

  StandaloneBncTwaverTopo.prototype._highlightPathNode = function (pointId, color, width) {
    if (!this.box) return;
    const node = this.box.getDataById ? this.box.getDataById(pointId) : null;
    if (!node) return;
    try {
      node.setStyle('outer.style', 'round');
      node.setStyle('outer.color', color);
      node.setStyle('outer.width', width);
      node.setStyle('outer.alpha', 1);
    } catch (e) {}
  };

  StandaloneBncTwaverTopo.prototype._runPathTrace = function () {
    const src = this._pathTraceSource;
    const dst = this._pathTraceDest;
    const links = this.topoData && this.topoData.links || [];
    // BFS
    const adj = new Map();
    links.forEach(function (l) {
      if (!adj.has(l.fId)) adj.set(l.fId, []);
      if (!adj.has(l.tId)) adj.set(l.tId, []);
      adj.get(l.fId).push({ peer: l.tId, linkId: l.linkId });
      adj.get(l.tId).push({ peer: l.fId, linkId: l.linkId });
    });
    const visited = new Set([src]);
    const queue = [{ node: src, path: [], linkPath: [] }];
    let found = null;
    while (queue.length) {
      const { node, path, linkPath } = queue.shift();
      if (node === dst) { found = { nodes: [src, ...path, dst], links: linkPath }; break; }
      const neighbors = adj.get(node) || [];
      for (const { peer, linkId } of neighbors) {
        if (!visited.has(peer)) {
          visited.add(peer);
          queue.push({ node: peer, path: [...path, peer], linkPath: [...linkPath, linkId] });
        }
      }
    }
    if (!found) {
      this._showPathTraceHint('未找到路径（ESC 重置）');
      return;
    }
    this._pathHighlightNodeIds = new Set(found.nodes);
    this._pathHighlightLinkIds = new Set(found.links);
    this._applyPathHighlight();
    const hops = found.nodes.length - 1;
    this._showPathTraceHint('路径已高亮：共 ' + hops + ' 跳 | ' + this._getPointName(src) + ' → ' + this._getPointName(dst) + ' （ESC 重置）');
  };

  StandaloneBncTwaverTopo.prototype._applyPathHighlight = function () {
    if (!this.box || !this.box.forEach) return;
    const nodeIds = this._pathHighlightNodeIds || new Set();
    const linkIds = this._pathHighlightLinkIds || new Set();
    const linkColors = this._pathHighlightLinkColors || null;
    const nodeColors = this._pathHighlightNodeColors || null;
    const defaultColor = this._pathHighlightDefaultColor || '#a78bfa';
    this.box.forEach((el) => {
      try {
        if (el instanceof twaver.Node && !el.getClient('isGroupCard')) {
          const eid = el.getId ? el.getId() : null;
          const inPath = nodeIds.has(eid);
          // 路径外节点更加淡化（0.05 → 0.02），路径节点用强烈光晕
          el.setStyle('label.alpha', inPath ? 1 : 0.12);
          el.setStyle('outer.alpha', inPath ? 1 : 0.03);
          if (inPath) {
            const isEndpoint = (eid === this._pathTraceSource || eid === this._pathTraceDest);
            const color = (nodeColors && nodeColors.get(eid)) || defaultColor;
            el.setStyle('outer.style', 'round');
            el.setStyle('outer.color', color);
            el.setStyle('outer.width', isEndpoint ? 10 : 7);
            // 节点光晕（部分 twaver 版本支持）
            try {
              el.setStyle('shadow.color', color);
              el.setStyle('shadow.blur', isEndpoint ? 22 : 14);
            } catch (e) {}
          }
        } else if (el instanceof twaver.Link) {
          const raw = el.getClient && el.getClient('raw');
          const lid = raw && raw.linkId;
          const inPath = linkIds.has(lid);
          el.setStyle('link.alpha', inPath ? 1 : 0.04);
          if (inPath) {
            const color = (linkColors && linkColors.get(lid)) || defaultColor;
            el.setStyle('link.color', color);
            el.setStyle('link.width', 5);
            // 虚线动画式的"行进感"——给 link 也叠 shadow 模拟发光
            try {
              el.setStyle('link.shadow.color', color);
              el.setStyle('link.shadow.blur', 10);
            } catch (e) {}
          }
        }
      } catch (e) {}
    });
  };

  StandaloneBncTwaverTopo.prototype.clearPathTrace = function () {
    if (!this._pathHighlightNodeIds && !this._pathHighlightLinkIds) return;
    this._pathHighlightNodeIds = null;
    this._pathHighlightLinkIds = null;
    this._pathHighlightLinkColors = null;
    this._pathHighlightNodeColors = null;
    this._pathHighlightDefaultColor = null;
    this._hidePathTraceHint();
    // Restore
    if (!this.box || !this.box.forEach) return;
    const points = (this.topoData && this.topoData.points) || [];
    const pointMap = new Map(points.map(function (p) { return [p.pointId, p]; }));
    this.box.forEach((el) => {
      try {
        if (el instanceof twaver.Node && !el.getClient('isGroupCard')) {
          const eid = el.getId ? el.getId() : null;
          const point = pointMap.get(eid);
          if (point) { el.setStyle('label.alpha', 1); el.setStyle('outer.alpha', 1); this.applyNodeVisualState(el, point); }
        } else if (el instanceof twaver.Link) {
          const raw = el.getClient && el.getClient('raw');
          if (raw) this.applyLinkVisualState(el, raw);
        }
      } catch (e) {}
    });
    if (this._activeView !== 'all') this.applyViewMode();
  };

  // ─────────────────────────────────────────
  // CU 通道 / CC 通道：业务专属路径追踪（UP→主备CP / 资源池互备）
  // ─────────────────────────────────────────

  // 数据层固化的 UP → CP 主备映射（业务规则；如更换可在此一处修改）
  StandaloneBncTwaverTopo.prototype._UP_CP_MAP = {
    '济南': { master: 'JNCP001', slave: 'JNCP002' },
    '青岛': { master: 'QDCP001', slave: 'QDCP002' },
    '枣庄': { master: 'ZZCP001', slave: 'ZZCP002' }
  };

  // 推断某 UP 所属的城市（用于查 _UP_CP_MAP）
  StandaloneBncTwaverTopo.prototype._inferCityForUp = function (point) {
    if (!point) return null;
    const dev = point.device || {};
    const direct = dev.city || point.city || '';
    if (direct) {
      if (/济南|JN|jinan/i.test(direct)) return '济南';
      if (/青岛|QD|qingdao/i.test(direct)) return '青岛';
      if (/枣庄|ZZ|zaozhuang/i.test(direct)) return '枣庄';
    }
    const blob = (point.pointId || '') + '|' + (point.pointName || '') +
                 '|' + (dev.devName || '') + '|' + (dev.devAlias || '');
    if (/SDJN|JN[_-]|济南/i.test(blob)) return '济南';
    if (/SDQD|QD[_-]|青岛/i.test(blob)) return '青岛';
    if (/SDZZ|ZZ[_-]|枣庄/i.test(blob)) return '枣庄';
    return null;
  };

  // 给定 CP 关键字（如 'JNCP001'），找它代表的"任一可达设备"作为路径目的端
  StandaloneBncTwaverTopo.prototype._findCpRepresentativeDevice = function (cpKey) {
    if (!cpKey || !this.topoData) return null;
    const groups = this.topoData.nodes || [];
    const points = this.topoData.points || [];
    const re = new RegExp('BNC[-_]?' + cpKey + '$', 'i');
    const cpGroupIds = groups.filter(function (g) { return re.test(g.pointName || ''); }).map(function (g) { return g.pointId; });
    if (!cpGroupIds.length) return null;
    const childrenByParent = new Map();
    groups.forEach(function (g) {
      if (!childrenByParent.has(g.pPointId)) childrenByParent.set(g.pPointId, []);
      childrenByParent.get(g.pPointId).push(g);
    });
    const allCpGroupIds = new Set();
    const collect = function (gid) {
      allCpGroupIds.add(gid);
      (childrenByParent.get(gid) || []).forEach(function (c) { collect(c.pointId); });
    };
    cpGroupIds.forEach(collect);
    const dcgw = points.find(function (p) {
      return allCpGroupIds.has(p.pPointId) && p.userCarrying && p.userCarrying.isDCGW;
    });
    if (dcgw) return dcgw.pointId;
    const any = points.find(function (p) { return allCpGroupIds.has(p.pPointId); });
    return any ? any.pointId : null;
  };

  // 判定一个 pointId 对应的设备是否是 CR（核心路由器）；CU 通道里需要把它从中间跳过
  StandaloneBncTwaverTopo.prototype._isCrDevice = function (pointId) {
    if (!pointId || !this.topoData) return false;
    const p = (this.topoData.points || []).find(function (x) { return x.pointId === pointId; });
    if (!p) return false;
    const dev = p.device || {};
    const name = String(p.pointName || dev.devName || '').toUpperCase();
    const alias = String(dev.devAlias || '').toUpperCase();
    const devProp = String(dev.devProp || '').toUpperCase();
    const pid = String(pointId || '');
    return /\bCR\b/.test(name) || /\bCR\b/.test(alias) ||
           devProp.indexOf('CR') === 0 || devProp === 'CR' ||
           /_cr(_|$)/i.test(pid) || /\bCR\d*\b/.test(name);
  };

  // BFS 最短路径（基于 topoData.links 邻接图）
  // opts.excludeMidIds: Set<pointId> 在路径中间避免经过（起止点不受限）
  StandaloneBncTwaverTopo.prototype._bfsPath = function (srcId, dstId, opts) {
    if (!srcId || !dstId || srcId === dstId) return null;
    const exclude = (opts && opts.excludeMidIds) || null;
    const links = (this.topoData && this.topoData.links) || [];
    const adj = new Map();
    links.forEach(function (l) {
      if (!l.fId || !l.tId || !l.linkId) return;
      if (!adj.has(l.fId)) adj.set(l.fId, []);
      if (!adj.has(l.tId)) adj.set(l.tId, []);
      adj.get(l.fId).push({ peer: l.tId, linkId: l.linkId });
      adj.get(l.tId).push({ peer: l.fId, linkId: l.linkId });
    });
    const visited = new Set([srcId]);
    const queue = [{ node: srcId, nodes: [srcId], linkPath: [] }];
    while (queue.length) {
      const { node, nodes, linkPath } = queue.shift();
      if (node === dstId) return { nodes: nodes, links: linkPath };
      const neighbors = adj.get(node) || [];
      for (let i = 0; i < neighbors.length; i++) {
        const { peer, linkId } = neighbors[i];
        if (visited.has(peer)) continue;
        // 中间节点排除（peer === dst 时仍允许）
        if (exclude && peer !== dstId && exclude.has(peer)) continue;
        visited.add(peer);
        queue.push({ node: peer, nodes: nodes.concat([peer]), linkPath: linkPath.concat([linkId]) });
      }
    }
    return null;
  };

  StandaloneBncTwaverTopo.prototype.runCUChannel = function (upPoint) {
    if (!upPoint) return;
    const city = this._inferCityForUp(upPoint);
    if (!city || !this._UP_CP_MAP[city]) {
      this.$message && this.$message.warning && this.$message.warning('未识别出 UP 的所属城市（CU 通道仅支持济南/青岛/枣庄）');
      return;
    }
    const cfg = this._UP_CP_MAP[city];
    const masterDst = this._findCpRepresentativeDevice(cfg.master);
    const slaveDst  = this._findCpRepresentativeDevice(cfg.slave);
    // 路径中间不允许经过 CR（核心路由器）—— CU 通道关心的是接入侧到 CP 的最短承载路径，
    // 跨 CR 的弯路会让"主备"看起来一模一样且毫无业务意义
    const crExclude = new Set();
    (this.topoData.points || []).forEach(p => {
      if (this._isCrDevice && this._isCrDevice(p.pointId)) crExclude.add(p.pointId);
    });
    const masterPath = masterDst ? this._bfsPath(upPoint.pointId, masterDst, { excludeMidIds: crExclude }) : null;
    const slavePath  = slaveDst  ? this._bfsPath(upPoint.pointId, slaveDst,  { excludeMidIds: crExclude }) : null;
    if (!masterPath && !slavePath) {
      this.$message && this.$message.warning && this.$message.warning('未找到 UP 到主用 / 备用 CP 的连通路径');
      return;
    }
    const allNodeIds = new Set();
    const allLinkIds = new Set();
    const linkColors = new Map();
    if (masterPath) {
      masterPath.nodes.forEach(function (n) { allNodeIds.add(n); });
      masterPath.links.forEach(function (l) { allLinkIds.add(l); linkColors.set(l, '#22c55e'); });
    }
    if (slavePath) {
      slavePath.nodes.forEach(function (n) { allNodeIds.add(n); });
      slavePath.links.forEach(function (l) {
        allLinkIds.add(l);
        if (!linkColors.has(l)) linkColors.set(l, '#3b82f6');
      });
    }
    this._pathTraceSource = upPoint.pointId;
    this._pathTraceDest = masterDst || slaveDst;
    this._pathHighlightNodeIds = allNodeIds;
    this._pathHighlightLinkIds = allLinkIds;
    this._pathHighlightLinkColors = linkColors;
    this._pathHighlightDefaultColor = '#22c55e';
    this._applyPathHighlight();
    const masterHops = masterPath ? masterPath.nodes.length - 1 : -1;
    const slaveHops  = slavePath  ? slavePath.nodes.length - 1  : -1;
    const msg = 'CU 通道（' + city + '）：' +
      (masterHops >= 0 ? '→ ' + cfg.master + ' 主用 ' + masterHops + ' 跳（绿） ' : '主用未达 ') + ' / ' +
      (slaveHops  >= 0 ? '→ ' + cfg.slave  + ' 备用 ' + slaveHops  + ' 跳（蓝） ' : '备用未达 ') +
      '（ESC 重置）';
    this._showPathTraceHint(msg);
  };

  // 找一个分组的代表设备 ID（优先 DCGW，其次任意子设备）
  StandaloneBncTwaverTopo.prototype._findGroupRepresentativeDevice = function (groupId) {
    if (!groupId || !this.topoData) return null;
    const groups = this.topoData.nodes || [];
    const points = this.topoData.points || [];
    const childrenByParent = new Map();
    groups.forEach(function (g) {
      if (!childrenByParent.has(g.pPointId)) childrenByParent.set(g.pPointId, []);
      childrenByParent.get(g.pPointId).push(g);
    });
    const allGroupIds = new Set();
    const collect = function (gid) {
      allGroupIds.add(gid);
      (childrenByParent.get(gid) || []).forEach(function (c) { collect(c.pointId); });
    };
    collect(groupId);
    const dcgw = points.find(function (p) {
      return allGroupIds.has(p.pPointId) && p.userCarrying && p.userCarrying.isDCGW;
    });
    if (dcgw) return dcgw.pointId;
    const any = points.find(function (p) { return allGroupIds.has(p.pPointId); });
    return any ? any.pointId : null;
  };

  StandaloneBncTwaverTopo.prototype.runCCChannel = function (groupId) {
    if (!groupId || !this.topoData) return;
    const groups = this.topoData.nodes || [];
    const group = groups.find(function (g) { return g.pointId === groupId; });
    if (!group) return;
    // 互备池通常跨机房部署，prefix 不一定相同——只按"-BNC-XXCPnn"尾部判定主备
    const m = (group.pointName || '').match(/-BNC-((?:JN|QD|ZZ)CP)(001|002)$/i);
    if (!m) {
      this.$message && this.$message.warning && this.$message.warning('该分组不是可识别的云资源池（pointName 需以 -BNC-XXCPnn 结尾）');
      return;
    }
    const cpKey = m[1];
    const num = m[2];
    const pairNum = num === '001' ? '002' : '001';
    const partnerSuffix = '-BNC-' + cpKey + pairNum;
    const reSuffix = new RegExp(partnerSuffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    const partner = groups.find(function (g) {
      return g.pointId !== groupId && reSuffix.test(g.pointName || '');
    });
    if (!partner) {
      this.$message && this.$message.warning && this.$message.warning('未找到互备资源池：' + cpKey + pairNum);
      return;
    }
    this.collapsedGroupCards = this.collapsedGroupCards || {};
    this.collapsedGroupCards[group.pointId] = true;
    this.collapsedGroupCards[partner.pointId] = true;
    if (this.scheduleTwaverGroupCardUpdate) this.scheduleTwaverGroupCardUpdate();
    const repA = this._findGroupRepresentativeDevice(group.pointId);
    const repB = this._findGroupRepresentativeDevice(partner.pointId);
    if (!repA || !repB) {
      this.$message && this.$message.warning && this.$message.warning('资源池内未找到可用代表设备');
      return;
    }
    const path = this._bfsPath(repA, repB);
    if (!path) {
      this.$message && this.$message.warning && this.$message.warning('两个资源池之间未找到连通路径');
      return;
    }
    this._pathTraceSource = repA;
    this._pathTraceDest   = repB;
    this._pathHighlightNodeIds = new Set(path.nodes);
    this._pathHighlightLinkIds = new Set(path.links);
    this._pathHighlightLinkColors = null;
    this._pathHighlightDefaultColor = '#16a34a';
    this._applyPathHighlight();
    this._showPathTraceHint('CC 通道：' + cpKey + num + ' ↔ ' + cpKey + pairNum +
      '（共 ' + (path.nodes.length - 1) + ' 跳，绿色）。ESC 重置');
  };

  // ─────────────────────────────────────────
  // 缩放 / 适配视图 / 全屏
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.zoomIn = function () {
    if (!this.network || !this.network.getZoom || !this.network.setZoom) return;
    const cur = Number(this.network.getZoom()) || 1;
    this.network.setZoom(Math.min(3.0, cur * 1.2), true);
    if (this.renderStatusBar) this.renderStatusBar();
    setTimeout(() => { this.scheduleMinimap(); }, 50);
  };

  StandaloneBncTwaverTopo.prototype.zoomOut = function () {
    if (!this.network || !this.network.getZoom || !this.network.setZoom) return;
    const cur = Number(this.network.getZoom()) || 1;
    this.network.setZoom(Math.max(MIN_TOPO_ZOOM, cur / 1.2), true);
    if (this.renderStatusBar) this.renderStatusBar();
    setTimeout(() => { this.scheduleMinimap(); }, 50);
  };

  StandaloneBncTwaverTopo.prototype.fitAllNodes = function () {
    if (!this.network || !this.box) return;
    this.applyInitialViewport();
    if (this.renderStatusBar) this.renderStatusBar();
    setTimeout(() => { this.scheduleMinimap(); }, 80);
  };

  StandaloneBncTwaverTopo.prototype.toggleFullscreen = function () {
    const el = this.root || document.documentElement;
    if (!document.fullscreenElement) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
      if (req) req.call(el).catch(() => {});
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
      if (exit) exit.call(document).catch(() => {});
    }
  };

  // ─────────────────────────────────────────
  // 左侧资源树（Resource Tree Panel）
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.toggleResTree = function () {
    this._resTreeVisible = !this._resTreeVisible;
    const panel = this.$refs.resTreePanel;
    const tab = this.$refs.resTreeTab;
    const canvas = this.$refs.canvas;
    const heatCanvas = this.$refs.perfHeatmapCanvas;
    const overlay = this.root.querySelector('.bnc-canvas-overlay');
    const trafficLegend = this.root.querySelector('#bnc-traffic-legend');
    if (this._resTreeVisible) {
      if (panel) panel.style.display = '';
      if (tab) tab.style.display = 'none';
      if (canvas) { canvas.style.left = '240px'; }
      if (heatCanvas) { heatCanvas.style.left = '240px'; heatCanvas.style.width = 'calc(100% - 240px)'; }
      if (overlay) overlay.style.left = '256px';
      if (trafficLegend) trafficLegend.style.left = '256px';
    } else {
      if (panel) panel.style.display = 'none';
      if (tab) tab.style.display = '';
      if (canvas) { canvas.style.left = '0'; }
      if (heatCanvas) { heatCanvas.style.left = '0'; heatCanvas.style.width = '100%'; }
      if (overlay) overlay.style.left = '16px';
      if (trafficLegend) trafficLegend.style.left = '16px';
    }
    // 关键修复：CSS left 变了之后 canvas.clientWidth 增大，但 twaver 的 network 还
    // 按旧 bounds 在绘制——右侧多出来的区域只有 HTML group 边框，没有 twaver 内的
    // 网元图标。必须显式 adjustBounds 一次告诉 twaver 新的视图尺寸。
    // setTimeout 等 CSS transition (0.25s) 结束后再 adjustBounds，否则 rect 还是过渡中的中间态。
    setTimeout(() => {
      try {
        if (this._twaverResizeHandler) this._twaverResizeHandler();
        else if (this.network && this.$refs.canvas) {
          const r = this.$refs.canvas.getBoundingClientRect();
          this.network.adjustBounds({ x: 0, y: 0, width: r.width, height: r.height });
        }
      } catch (e) {}
      this.syncPerfHeatmapSize();
      if (this._perfHeatmapVisible) this.renderPerfHeatmap();
      this.scheduleMinimap();
    }, 320);
  };

  // ─────────────────────────────────────────
  // 资源看板 + 资源树（多 Tab）
  // ─────────────────────────────────────────

  /**
   * 顶部资源看板（4 section：资源/告警/性能/厂商，原左下角图例数据合入）
   */
  // 规则 → 稽核分类映射 (与 scripts/analyze_configs.py RULE_DEFS 的 category 字段保持同步)
  const RULE_CATEGORY = {
    R1: 'single', R2: 'single', R3: 'single', R4: 'single', R5: 'single', R6: 'single', R7: 'single',
    'ISIS-IMPORT-LOOP': 'single', 'ISIS-IMPORT-BGP': 'single', 'BGP-IMPORT-ISIS': 'single', 'LOOPBACK-PASSIVE': 'single',
    'ISIS-MICROLOOP': 'single', 'ISIS-BFD': 'single',
    'OSPF-BFD': 'single', 'OSPF-NETWORK-TYPE': 'single', 'OSPF-TIMER': 'single',
    'OSPF-ASBR-NO-POLICY': 'single', 'OSPF-MULTI-AREA-WITHOUT-BACKBONE': 'single',
    'LR-KIND': 'link', 'LR-PID': 'link', 'LR-COST': 'link', 'LR-BFD': 'link', 'LR-MTU': 'link',
    'DM-LEVEL': 'domain', 'DM-COST-STYLE': 'domain', 'DM-AUTH': 'domain', 'DM-BFD-POLICY': 'domain',
    'OSPF-AREA': 'domain', 'OSPF-AREA-TYPE': 'domain', 'OSPF-AUTH': 'domain',
    'OSPF-ROUTER-ID': 'domain', 'OSPF-ABR-AREA-TYPE-MISMATCH': 'domain',
    'NET-REDIST-LOOP': 'domain', 'NET-REDIST-TAG-GAP': 'domain'
  };
  const AUDIT_CAT_LABEL = { single: '单机稽核', link: '互联稽核', domain: '域内稽核', all: '全部稽核' };
  // 稽核规则编号 → 简称 (与 scripts/analyze_configs.py 的 RULES title 保持一致)。
  // 用于在问题树/弹窗里把 "R1" 这类裸编号补上中文含义。
  const RULE_TITLE = {
    R1: '重分发未打 Tag', R2: '反向无防环机制', R3: '双向互引',
    R4: '进程优先级不统一', R5: '接口-进程错配',
    'ISIS-IMPORT-LOOP': 'ISIS 进程间互引环路', 'ISIS-IMPORT-BGP': 'ISIS 引入 BGP 风险',
    'BGP-IMPORT-ISIS': 'BGP 引入 ISIS 环路', 'LOOPBACK-PASSIVE': '环回口未设 Passive',
    'ISIS-MICROLOOP': 'ISIS 未开微环防护', 'ISIS-BFD': 'ISIS 缺 BFD',
    'OSPF-BFD': 'OSPF 接口未启 BFD',
    'LR-KIND': '两端进程类型不一致', 'LR-PID': '两端进程号不一致',
    'LR-COST': '互联 cost 不一致', 'LR-BFD': '互联 BFD 不一致', 'LR-MTU': '互联 MTU 不一致',
    'OSPF-AREA': '链路两端 Area 不一致', 'OSPF-NETWORK-TYPE': '链路 network-type 不一致',
    'OSPF-TIMER': '链路 Hello/Dead 不一致', 'OSPF-AUTH': '链路认证不一致',
    'DM-LEVEL': '同进程 level 不一致', 'DM-COST-STYLE': '同进程 cost-style 不一致',
    'DM-AUTH': '同进程认证不一致', 'DM-BFD-POLICY': '同进程 BFD 策略不一致',
    'OSPF-AREA-TYPE': '同进程 Area 类型不一致', 'OSPF-ROUTER-ID': 'Router-ID 冲突',
    'OSPF-MULTI-AREA-WITHOUT-BACKBONE': '多 Area 未连骨干',
    'OSPF-ASBR-NO-POLICY': 'ASBR 外部引入无策略',
    'OSPF-ABR-AREA-TYPE-MISMATCH': 'Area 类型不一致'
  };
  const ruleTitleOf = function (rule) { return RULE_TITLE[rule] || ''; };

  StandaloneBncTwaverTopo.prototype.computeFindingCategoryStats = function () {
    const stats = { single: 0, link: 0, domain: 0, total: 0, bySeverity: { critical: 0, high: 0, medium: 0, low: 0, info: 0 } };
    const findings = this.collectAllFindings ? this.collectAllFindings() : [];
    findings.forEach(function (f) {
      const cat = RULE_CATEGORY[f.rule] || (f.scope === 'link' ? 'link' : 'single');
      if (stats[cat] !== undefined) stats[cat] += 1;
      stats.total += 1;
      const sev = f.severity || 'info';
      if (stats.bySeverity[sev] !== undefined) stats.bySeverity[sev] += 1;
    });
    return stats;
  };

  /**
   * 把 finding 映射到拓扑里可以定位的目标 (process self point / interface point / link / device fallback)
   * 返回 {kind, id}: kind ∈ {'node','link','device'}, id 是对应 pointId / linkId / deviceId
   */
  StandaloneBncTwaverTopo.prototype._resolveFindingLocateTarget = function (f) {
    if (!f) return { kind: 'device', id: '' };
    const points = (this.topoData && this.topoData.points) || [];
    const links = (this.topoData && this.topoData.links) || [];
    const deviceId = f.device_id || '';
    // ① 接口级 finding (R5 / LR-*): 找 interface point
    if (f.scope === 'interface' && f.interface) {
      const found = points.find(function (p) {
        if (p.objectKind !== 'interface') return false;
        const rg = p.routeguard || {};
        return rg.deviceId === deviceId && (rg.interfaceName === f.interface || p.pointName === f.interface);
      });
      if (found) return { kind: 'node', id: found.pointId };
    }
    // ② link 级 finding (LR-*): 找 邻接端口 link
    if (f.scope === 'link') {
      const ev = f.evidence || {};
      const peerId = (ev.link_meta && ev.link_meta.peer_id) || '';
      const localPort = (ev.link_meta && ev.link_meta.local_port) || '';
      const matched = links.find(function (l) {
        if (l.linkType !== '邻接端口') return false;
        const c = l.circuit || {};
        // a 端是当前设备 + 端口匹配
        if (c.aDevId === deviceId && (!localPort || c.aIntfDescr === localPort) && (!peerId || c.bDevId === peerId)) return true;
        // 或 z 端是当前设备
        if (c.bDevId === deviceId && (!localPort || c.bIntfDescr === localPort) && (!peerId || c.aDevId === peerId)) return true;
        return false;
      });
      if (matched) return { kind: 'link', id: matched.linkId };
    }
    // ③ 进程级 finding (R1/R2/R3/R4/DM-*/ISIS-MICROLOOP/ISIS-BFD/OSPF-*): 找 process self point
    if (f.process_key || f.process_id) {
      const pkey = f.process_key || ((f.process_kind || 'isis') + '-' + (f.process_id || ''));
      const found = points.find(function (p) {
        if (p.objectKind !== 'process') return false;
        const rg = p.routeguard || {};
        return rg.deviceId === deviceId && rg.processKey === pkey;
      });
      if (found) return { kind: 'node', id: found.pointId };
    }
    // ④ 设备级兜底: 用 firstPointByDevice / 任何属于该设备的 process self point
    const anyProc = points.find(function (p) {
      if (p.objectKind !== 'process') return false;
      const rg = p.routeguard || {};
      return rg.deviceId === deviceId;
    });
    if (anyProc) return { kind: 'node', id: anyProc.pointId };
    return { kind: 'device', id: deviceId };
  };

  /**
   * 点击稽核 finding 后, 在拓扑上弹出该对象的 obj-modal 浮窗, 顶部高亮 finding 详情
   * findingId 用 _auditFindingCacheById 找回 finding; target {kind, id} 用于查 point
   */
  StandaloneBncTwaverTopo.prototype._showFindingDetailPopup = function (findingId, target) {
    if (!target || !target.id) return;
    // 居中处置卡模态 (替代之前贴边的 obj-modal 浮窗 —— 位置稳定、内容更全)。
    // 节点/链路均已先完成定位+闪烁, 这里只负责弹出问题处置卡。
    const _f = this._auditFindingCacheById && this._auditFindingCacheById.get(findingId);
    // 网络级重分发环路 / 防环未闭环: 先在图上高亮涉及的两域进程组 + 连通链路
    if (_f && (_f.rule === 'NET-REDIST-LOOP' || _f.rule === 'NET-REDIST-TAG-GAP') && this.highlightRedistLoop) {
      try { this.highlightRedistLoop(_f); } catch (e) {}
    }
    if (_f && window.RG_OPS && window.RG_OPS.openCardModal) {
      window.RG_OPS.openCardModal(_f);
      return;
    }
    if (target.kind === 'link') {
      // 链路定位: 显示链路 hover card (已有 link hover card)
      const link = (this.topoData && this.topoData.links || []).find(function (l) { return l.linkId === target.id; });
      if (link) {
        const raw = link;
        const card = this.buildLinkHoverCard ? this.buildLinkHoverCard(raw, null) : null;
        if (card) {
          this.showHoverCard(card, { x: 0, y: 0, pinned: true, force: true });
        }
      }
      return;
    }
    // node kind: 弹出对应 point 的 obj-modal hover card, 顶部追加 finding 详情段
    const point = (this.topoData && this.topoData.points || []).find(function (p) { return p.pointId === target.id; });
    if (!point) return;
    const card = this.buildPointHoverCard ? this.buildPointHoverCard(point) : null;
    if (!card) return;
    // 把当前 finding 详情前置到 bodyHtml
    const finding = this._auditFindingCacheById && this._auditFindingCacheById.get(findingId);
    if (finding) {
      const sevLabel = { critical: '致命', high: '严重', medium: '一般', low: '提示', info: '信息' };
      const sevTone  = { critical: 'critical', high: 'major', medium: 'minor', low: 'warning', info: 'info' };
      const tone = sevTone[finding.severity] || 'info';
      const ev = finding.evidence || {};
      const findingHtml =
        '<div class="obj-section obj-finding-spot">' +
          '<div class="obj-section-title" style="color:#b91c1c">⚠ 当前定位的稽核问题</div>' +
          '<div class="obj-finding-card">' +
            '<div class="obj-finding-head">' +
              '<span class="obj-finding-sev sev-' + tone + '">' + escapeHtml(sevLabel[finding.severity] || finding.severity || '') + '</span>' +
              '<span class="obj-finding-rule">' + escapeHtml(finding.rule || '') + '</span>' +
            '</div>' +
            '<div class="obj-finding-msg">' + escapeHtml(finding.message || '') + '</div>' +
            (ev.line ? '<div class="obj-finding-meta">配置行号 <strong>L' + escapeHtml(ev.line) + '</strong></div>' : '') +
            (ev.text ? '<div class="obj-finding-code">' + escapeHtml(ev.text) + '</div>' : '') +
          '</div>' +
        '</div>';
      card.bodyHtml = findingHtml + (card.bodyHtml || '');
    }
    this.showHoverCard(card, { x: 0, y: 0, pinned: true, force: true });
  };

  StandaloneBncTwaverTopo.prototype.collectAllFindings = function () {
    const byDev = (window.RG_FINDINGS && window.RG_FINDINGS.by_device) || {};
    // 按当前地市过滤 — 同 topology 视图的"地市选择器"口径一致
    const currentCity = (this.$store && this.$store.state && this.$store.state.topo && this.$store.state.topo.city) || '';
    let allowedDevices = null;
    if (currentCity) {
      allowedDevices = new Set();
      const manifest = (window.RG_MANIFEST && window.RG_MANIFEST.configs) || [];
      manifest.forEach(function (cfg) {
        if (cfg && cfg.city === currentCity) allowedDevices.add(cfg.id);
      });
      // 兜底: 也接受 topoData.points 里属于当前城市的设备 (避免 manifest 缺失字段时漏掉)
      ((this.topoData && this.topoData.points) || []).forEach(function (p) {
        const pCity = p.city || (p.device && p.device.city);
        if (pCity === currentCity) {
          const did = (p.routeguard && p.routeguard.deviceId) || (p.device && p.device.hostDevId) || '';
          if (did) allowedDevices.add(did);
        }
      });
    }
    const out = [];
    Object.keys(byDev).forEach(function (did) {
      if (allowedDevices && !allowedDevices.has(did)) return;
      (byDev[did] || []).forEach(function (f) { out.push(f); });
    });
    return out;
  };

  StandaloneBncTwaverTopo.prototype.renderResDashboard = function () {
    if (!this.$refs.resDashboard) return;
    const collapsed = !!this._dashboardCollapsed;
    const section = this._dashboardSection || 'resource';
    const routeguardMode = this.isRouteGuardTopology && this.isRouteGuardTopology();
    const segs = routeguardMode ? [
      // "协议" 卡片按需求去掉
      { key: 'resource', label: '对象' },
      { key: 'alarm', label: '稽核' },
      { key: 'vendor', label: '传播' }
    ] : [
      { key: 'resource', label: '资源' },
      { key: 'alarm', label: '告警' },
      { key: 'perf', label: '性能' },
      { key: 'vendor', label: '分组' }
    ];
    const segHtml = segs.map(function (s) {
      return '<button class="bnc-res-dashboard-seg' + (s.key === section ? ' is-active' : '') +
        '" data-action="dashboard-section" data-value="' + s.key + '" type="button">' + s.label + '</button>';
    }).join('');

    // 去掉看板标题与折叠按钮：仅保留 segs（4 个 tab）+ body
    this.$refs.resDashboard.className = 'bnc-res-dashboard';
    this.$refs.resDashboard.innerHTML =
      '<div class="bnc-res-dashboard-segs">' + segHtml + '</div>' +
      '<div class="bnc-res-dashboard-body">' + this.renderDashboardSection(section) + '</div>';
  };

  /**
   * 看板各 section 的 body html
   */
  StandaloneBncTwaverTopo.prototype.renderDashboardSection = function (section) {
    const groups = (this.topoData && this.topoData.nodes) || [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const links = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    const fullVgId = this.topoData && this.topoData.fullVgId;
    const cities = groups.filter(function (g) { return !g.pPointId || g.pPointId === fullVgId; });
    const subgroups = groups.filter(function (g) { return g.pPointId && g.pPointId !== fullVgId; });
    const orphanIdSet = this.getHiddenOrphanPointIds();

    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const processGroups = groups.filter(function (g) { return g.hierarchyLevel === 3 || g.processKey; });
      const objectBuckets = points.reduce(function (m, p) {
        const k = p.objectKind || 'object';
        m[k] = (m[k] || 0) + 1;
        return m;
      }, {});
      const linkBuckets = links.reduce(function (m, l) {
        const k = l.linkType || '关系';
        m[k] = (m[k] || 0) + 1;
        return m;
      }, {});
      const procBuckets = processGroups.reduce(function (m, g) {
        const k = String(g.processKind || '').toUpperCase() || 'IGP';
        m[k] = (m[k] || 0) + 1;
        return m;
      }, {});
      const nodeAlarmData = (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []);
      const alarmBuckets = { 5: 0, 4: 0, 3: 0, 2: 0 };
      nodeAlarmData.forEach(function (a) {
        if (orphanIdSet.size && a && orphanIdSet.has(a.pointId)) return;
        const lv = Number(a && a.alarmlevel) || 0;
        if (alarmBuckets[lv] !== undefined) alarmBuckets[lv] += 1;
      });
      // 稽核问题按"单机 / 互联 / 域内"分类统计 — 数据源 window.RG_FINDINGS.by_device
      const auditCats = this.computeFindingCategoryStats ? this.computeFindingCategoryStats() : { single: 0, link: 0, domain: 0, total: 0, bySeverity: {} };
      const card = function (label, value, tone, sub) {
        return '<div class="bnc-res-stat-card is-static" data-tone="' + tone + '">' +
          '<div class="bnc-res-stat-card-label">' + escapeHtml(label) + '</div>' +
          '<div class="bnc-res-stat-card-value">' + value + '</div>' +
          (sub ? '<div class="bnc-res-stat-card-sub">' + escapeHtml(sub) + '</div>' : '') +
          '</div>';
      };
      if (section === 'resource') {
        return '<div class="bnc-res-stat-grid">' +
          card('设备', groups.filter(function (g) { return g.hierarchyLevel === 2 || g.deviceId && !g.processKey; }).length, 'blue', '按地市分组') +
          card('IGP进程', processGroups.length, 'violet', 'ISIS / OSPF / OSPFv3') +
          card('策略', objectBuckets.policy || 0, 'amber', 'route-policy') +
          card('前缀', objectBuckets.prefix || 0, 'teal', 'prefix-list') +
          '</div>';
      }
      if (section === 'alarm') {
        const cardClickable = function (label, value, tone, sub, catKey) {
          return '<div class="bnc-res-stat-card" data-tone="' + tone + '" data-action="audit-cat-tree" data-value="' + catKey + '" title="点击切换到「问题」资源树查看' + label + '明细">' +
            '<div class="bnc-res-stat-card-label">' + escapeHtml(label) + '</div>' +
            '<div class="bnc-res-stat-card-value">' + value + '</div>' +
            (sub ? '<div class="bnc-res-stat-card-sub">' + escapeHtml(sub) + '</div>' : '') +
            '</div>';
        };
        return '<div class="bnc-res-stat-grid">' +
          cardClickable('单机稽核', auditCats.single || 0, 'critical', '设备本机违规',  'single') +
          cardClickable('互联稽核', auditCats.link   || 0, 'major',    '两端不一致',     'link') +
          cardClickable('域内稽核', auditCats.domain || 0, 'minor',    '同进程跨设备',   'domain') +
          cardClickable('总计',     auditCats.total  || 0, 'warning',  '全部稽核问题',   'all') +
          '</div>';
      }
      if (section === 'perf') {
        return '<div class="bnc-res-stat-grid">' +
          card('ISIS', procBuckets.ISIS || 0, 'blue', '进程数') +
          card('OSPF', procBuckets.OSPF || 0, 'violet', '进程数') +
          card('OSPFV3', procBuckets.OSPFV3 || 0, 'teal', '进程数') +
          card('接口', objectBuckets.interface || 0, 'amber', 'IGP启用接口') +
          '</div>';
      }
      if (section === 'vendor') {
        return '<div class="bnc-res-stat-grid">' +
          card('邻接端口', linkBuckets['邻接端口'] || 0, 'blue', '跨设备端口关系') +
          card('进程互引', linkBuckets['进程互引'] || 0, 'major', 'import-route') +
          card('对象引用', linkBuckets['对象图谱'] || 0, 'amber', '策略 / 前缀') +
          card('进程对象', linkBuckets['进程对象'] || 0, 'teal', '进程 / 接口') +
          '</div>';
      }
    }

    if (section === 'resource') {
      // 4 KPI：色彩编码（地市蓝 / 分组青 / 网元紫 / 链路琥珀），SVG 单色线图标
      const cards = [
        { label: '地市', value: cities.length,    action: 'res-tree-tab', value2: 'city',  tone: 'blue',
          svg: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 14V6l4-3 4 3v8M6 14V9h4v5M10 14V8l4-2v8"/></svg>' },
        { label: '分组', value: subgroups.length, action: 'res-tree-tab', value2: 'group', tone: 'teal',
          svg: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 5a1 1 0 0 1 1-1h3l1 1.5h6a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/></svg>' },
        { label: '网元', value: points.length,    action: 'res-tree-tab', value2: 'node',  tone: 'violet',
          svg: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="3" width="12" height="8" rx="1"/><path d="M5 14h6M8 11v3"/></svg>' },
        { label: '链路', value: links.length,     action: 'res-tree-tab', value2: 'link',  tone: 'amber',
          svg: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M9.5 4.5L11 3a2.5 2.5 0 0 1 3.5 3.5L13 8M6.5 11.5L5 13a2.5 2.5 0 0 1-3.5-3.5L3 8M6 10l4-4"/></svg>' }
      ];
      return '<div class="bnc-res-stat-grid">' + cards.map(function (c) {
        return '<div class="bnc-res-stat-card" data-tone="' + c.tone + '" data-action="' + c.action + '" data-value="' + c.value2 + '" title="切换到' + c.label + 'Tab">' +
          '<div class="bnc-res-stat-card-icon">' + c.svg + '</div>' +
          '<div class="bnc-res-stat-card-label">' + c.label + '</div>' +
          '<div class="bnc-res-stat-card-value">' + c.value + '</div>' +
          '</div>';
      }).join('') + '</div>';
    }

    if (section === 'alarm') {
      // 节点 / 链路告警按等级聚合
      const nodeAlarmData = (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []);
      const buckets = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      nodeAlarmData.forEach(function (a) {
        if (orphanIdSet.size && a && orphanIdSet.has(a.pointId)) return;
        const lv = Number(a && a.alarmlevel) || 0;
        if (buckets[lv] !== undefined) buckets[lv] += 1;
      });
      const linkBuckets = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      links.forEach(function (l) {
        const lv = Number(l && l.alarmlevel) || 0;
        if (linkBuckets[lv] !== undefined) linkBuckets[lv] += 1;
      });
      // 与 mock alarmlevel 对齐：5=紧急 / 4=主要 / 3=次要 / 2=警告
      const labelMap = { 5: '紧急', 4: '主要', 3: '次要', 2: '警告' };
      const toneMap  = { 5: 'critical', 4: 'major', 3: 'minor', 2: 'warning' };
      // 4 张 tone 卡片（最严重 → 最轻），点击卡片打开对应级别的告警弹窗
      let html = '<div class="bnc-res-stat-grid">';
      [5, 4, 3, 2].forEach(function (lv) {
        const total = (buckets[lv] || 0) + (linkBuckets[lv] || 0);
        html += '<div class="bnc-res-stat-card bnc-res-alarm-card" data-tone="' + toneMap[lv] + '" data-action="dashboard-open-alarm" data-value="' + lv + '" title="查看' + labelMap[lv] + '告警">' +
          '<div class="bnc-res-stat-card-label">' + labelMap[lv] + '</div>' +
          '<div class="bnc-res-stat-card-value">' + total + '</div>' +
          '<div class="bnc-res-stat-card-sub">设 ' + (buckets[lv] || 0) + ' · 链 ' + (linkBuckets[lv] || 0) + '</div>' +
          '</div>';
      });
      html += '</div>';
      return html;
    }

    if (section === 'perf') {
      // 4 张可点击的"快速过滤"卡片：CPU > 80% / 内存 > 80% / 利用率 > 80% / 在线用户总数
      const perfMap = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
      let cpuHigh = 0, memHigh = 0;
      points.forEach(function (p) {
        const real = perfMap.get(p.pointId);
        const perf = (real && Object.keys(real).length ? real : p.mockPerf) || {};
        if (Number(perf.cpuRatio) > 80) cpuHigh += 1;
        if (Number(perf.memRatio) > 80) memHigh += 1;
      });
      // 链路 > 80% 数（任一方向）
      const linkHigh = links.filter(function (l) {
        const inU  = Number(l.performance && l.performance.inUtilization)  || 0;
        const outU = Number(l.performance && l.performance.outUtilization) || 0;
        const uti  = Number(l.performance && l.performance.utilization)    || 0;
        return inU > 80 || outU > 80 || uti > 80;
      }).length;
      // 在线用户总数（按资源池去重 OLT/UP 全计入）
      let userTotal = 0;
      const seenPools = new Set();
      const _selfRef = this;
      points.forEach(function (p) {
        const u = p && _selfRef._userCountForPoint ? _selfRef._userCountForPoint(p) : null;
        if (u == null) return;
        const c = p.userCarrying || {};
        if (c.isOLT || c.isUP) { userTotal += u; return; }
        const poolKey = (p.pPointId || 'orphan') + '|' + (c.isDCGW ? 'DCGW' : c.isFW ? 'FW' : c.isSW ? 'SW' : 'HOST');
        if (seenPools.has(poolKey)) return;
        seenPools.add(poolKey);
        userTotal += u;
      });
      const userTotalLabel = userTotal >= 1e4 ? (userTotal / 1e4).toFixed(1) + '万' : String(userTotal);
      // 4 张卡片：纯展示，去掉 data-action 与"点击：xxx"副标题，避免误以为可点击。
      const card = function (label, valHtml, tone) {
        return '<div class="bnc-res-stat-card bnc-res-perf-counter is-static" data-tone="' + tone + '">' +
          '<div class="bnc-res-stat-card-label">' + label + '</div>' +
          '<div class="bnc-res-stat-card-value">' + valHtml + '</div>' +
          '</div>';
      };
      return '<div class="bnc-res-stat-grid">' +
        card('CPU > 80%',    cpuHigh,        'amber') +
        card('内存 > 80%',   memHigh,        'amber') +
        card('利用率 > 80%', linkHigh,       'amber') +
        card('在线用户总数', userTotalLabel, 'teal') +
        '</div>';
    }

    if (section === 'vendor') {
      // 「分组」section（key 沿用 vendor 兼容老配置）
      // 统计口径：按"叶子分组的名字"聚合 —— 即只看那些「下面只有设备、没有子分组」的最底层分组，
      //   按名字（如 CR / MCR / UMER / SW / OLT / HOST / 资源池-A ...）跨城市/跨池累加设备数。
      //   - 中间聚合分组（设备属性 / 资源池 等含子分组的中转层）被跳过，避免重复计数
      //   - 数据由 buildTopoDataFromMock 已按选中城市过滤，全省/单城市自动跟随
      const childGroupsByParent = new Map();
      groups.forEach(function (g) {
        if (!childGroupsByParent.has(g.pPointId)) childGroupsByParent.set(g.pPointId, []);
        childGroupsByParent.get(g.pPointId).push(g);
      });
      const pointsByParent = new Map();
      points.forEach(function (p) {
        if (!pointsByParent.has(p.pPointId)) pointsByParent.set(p.pPointId, []);
        pointsByParent.get(p.pPointId).push(p);
      });
      const cityIdSet = new Set(cities.map(function (c) { return c.pointId; }));
      const byName = new Map(); // name → { count, gids[] }
      groups.forEach(function (g) {
        if (cityIdSet.has(g.pointId)) return;          // 排除地市本身
        const hasChildGroups = (childGroupsByParent.get(g.pointId) || []).length > 0;
        if (hasChildGroups) return;                    // 中间聚合层跳过（避免和叶子重复计数）
        const direct = (pointsByParent.get(g.pointId) || []).length;
        if (direct === 0) return;
        const name = getGroupShortName(g.pointName || g.pointId);
        if (!byName.has(name)) byName.set(name, { count: 0, gids: [] });
        const slot = byName.get(name);
        slot.count += direct;
        slot.gids.push(g.pointId);
      });
      const rows = Array.from(byName.entries()).map(function (entry) {
        return { name: entry[0], count: entry[1].count, gids: entry[1].gids };
      });
      rows.sort(function (a, b) { return b.count - a.count; });
      if (!rows.length) {
        return buildEmptyState('empty', '暂无分组数据', '当前拓扑没有叶子层分组');
      }
      const max = Math.max.apply(null, rows.map(function (r) { return r.count; }).concat([1]));
      const totalDev = rows.reduce(function (s, r) { return s + r.count; }, 0);
      const scopeText = cities.length > 1 ? '全省' : (cities[0] && cities[0].pointName || '当前');
      // 顶部 1 行 mini-summary（两个 stat 横排）取代原文字范围说明，节省纵向空间
      const summary = '<div class="bnc-res-vendor-summary">' +
        '<span><em>范围</em><strong>' + escapeHtml(scopeText) + '</strong></span>' +
        '<span><em>类型</em><strong>' + rows.length + '</strong></span>' +
        '<span><em>设备</em><strong>' + totalDev + '</strong></span>' +
        '</div>';
      // 紧凑列表：行高压缩 + 显示 top 10
      return summary + '<div class="bnc-res-vendor-list bnc-res-vendor-list-compact">' +
        rows.slice(0, 10).map(function (r) {
          const pct = Math.round(r.count / max * 100);
          const instanceHint = r.gids.length > 1
            ? '<span class="bnc-res-vendor-instance">×' + r.gids.length + '</span>'
            : '';
          // 点击「分组」看板行：切到「网元」tab 并按设备属性（分组短名）过滤
          return '<div class="bnc-res-vendor-row" data-action="vendor-filter-nodes" data-value="' + escapeHtml(r.name) + '" title="按设备属性 \'' + escapeHtml(r.name) + '\' 过滤网元（再次点击或在筛选条上 × 取消）">' +
            '<span class="bnc-res-vendor-name">' + escapeHtml(r.name) + instanceHint + '</span>' +
            '<div class="bnc-res-vendor-bar"><div class="bnc-res-vendor-bar-fill" style="width:' + pct + '%"></div></div>' +
            '<span class="bnc-res-vendor-num">' + r.count + '</span>' +
            '</div>';
        }).join('') + '</div>';
    }

    return '';
  };

  /**
   * 资源树 4 个 Tab 切换条
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeTabs = function () {
    if (!this.$refs.resTreeTabs) return;
    const groups = (this.topoData && this.topoData.nodes) || [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const links = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    const fullVgId = this.topoData && this.topoData.fullVgId;
    const cityCount = groups.filter(function (g) { return !g.pPointId || g.pPointId === fullVgId; }).length;
    const groupCount = groups.filter(function (g) { return g.pPointId && g.pPointId !== fullVgId; }).length;
    // 「分组」Tab 删除：地市 Tab 内已按设计规则层级展示分组，独立 Tab 重复
    // RouteGuard 模式：「网元」→「进程」(以 IGP 进程为视角), 「链路」→「稽核问题明细」(按单机/互联/域内分类)
    const routeguardMode = this.isRouteGuardTopology && this.isRouteGuardTopology();
    let processCount = points.length;
    let auditCount = links.length;
    if (routeguardMode) {
      // 进程 Tab 按进程号 (kind+pid) 聚合多台设备的相同进程, count 显示去重后的进程号数
      const procKeys = new Set();
      groups.forEach(function (g) {
        if (g.hierarchyLevel === 3 || g.processKey) {
          procKeys.add(String(g.processKind || 'isis').toLowerCase() + '-' + (g.processId != null ? g.processId : (String(g.processKey || '').split('-').pop() || '')));
        }
      });
      processCount = procKeys.size;
      const stats = this.computeFindingCategoryStats ? this.computeFindingCategoryStats() : { total: 0 };
      auditCount = stats.total || 0;
    }
    const tabs = [
      { key: 'city', label: '地市', count: cityCount },
      { key: 'node', label: routeguardMode ? '进程' : '网元', count: processCount },
      { key: 'link', label: routeguardMode ? '问题' : '链路', count: auditCount }
    ];
    const active = this._resTreeTab || 'city';
    this.$refs.resTreeTabs.innerHTML = tabs.map(function (t) {
      return '<button class="bnc-res-tree-tab-btn' + (t.key === active ? ' is-active' : '') +
        '" data-action="res-tree-tab" data-value="' + t.key + '" type="button">' +
        t.label + '<span class="bnc-res-tree-tab-count">' + t.count + '</span>' +
        '</button>';
    }).join('');
  };

  /**
   * 资源树 body —— 根据 _resTreeTab 分发
   */
  StandaloneBncTwaverTopo.prototype.renderResTree = function () {
    // 顶部看板与 tab 条同步刷新
    this.renderResDashboard();
    this.renderResTreeTabs();
    if (!this.$refs.resTreeBody) return;
    const tab = this._resTreeTab || 'city';
    const routeguardMode = this.isRouteGuardTopology && this.isRouteGuardTopology();
    if (tab === 'link') {
      if (routeguardMode && this.renderResTreeAuditList) return this.renderResTreeAuditList();
      return this.renderResTreeLinkList();
    }
    if (tab === 'node') {
      if (routeguardMode && this.renderResTreeProcessList) return this.renderResTreeProcessList();
      return this.renderResTreeNodeList();
    }
    if (tab === 'group') return this.renderResTreeGroupList();
    return this.renderResTreeCityTree();
  };

  /**
   * 「进程」Tab (RouteGuard 模式) — 以 IGP 进程为单位:
   *   IGP 进程 (ISIS 31 @ TEST-029-ALeaf)
   *     ├─ 概要 (IS-Level / Net-Entity / 邻居数 / 接口数)
   *     ├─ 路由策略 (n)
   *     │   └─ rpMCNToMAN / rpStaticToISIS / ...
   *     ├─ 路由前缀 (n)
   *     │   └─ pl_MAN / pl_MCN / ...
   *     └─ 接口列表 (n)
   *         └─ FlexE1/0/1000 / Eth-Trunk3.310 / ...
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeProcessList = function () {
    const self = this;
    const groups = (this.topoData && this.topoData.nodes) || [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const links = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    const fullVgId = this.topoData && this.topoData.fullVgId;

    const processGroups = groups.filter(function (g) { return g.hierarchyLevel === 3 || g.processKey; });
    if (processGroups.length === 0) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '暂无 IGP 进程');
      return;
    }

    // child points by process group
    const pointsByProcessGroup = new Map();
    points.forEach(function (p) {
      if (!pointsByProcessGroup.has(p.pPointId)) pointsByProcessGroup.set(p.pPointId, []);
      pointsByProcessGroup.get(p.pPointId).push(p);
    });

    // 邻居数 (按进程 group 索引)
    const neighborCountByGroup = new Map();
    links.forEach(function (l) {
      if (l.linkType !== '邻接端口') return;
      const aP = points.find(function (p) { return p.pointId === l.aPointId; });
      const zP = points.find(function (p) { return p.pointId === l.zPointId; });
      if (aP && aP.pPointId) neighborCountByGroup.set(aP.pPointId, (neighborCountByGroup.get(aP.pPointId) || 0) + 1);
      if (zP && zP.pPointId) neighborCountByGroup.set(zP.pPointId, (neighborCountByGroup.get(zP.pPointId) || 0) + 1);
    });

    const groupMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));
    const deviceOfProcess = function (pg) { return groupMap.get(pg.pPointId) || null; };

    // ── 按进程号 (kind + pid) 聚合多台设备的相同进程 ──
    const procKeyOf = function (pg) {
      const kind = String(pg.processKind || 'isis').toLowerCase();
      const pid = pg.processId != null ? pg.processId : (String(pg.processKey || '').split('-').pop() || '');
      return kind + '-' + pid;
    };
    const procLabelOf = function (pg) {
      const kind = String(pg.processKind || 'isis').toUpperCase();
      const pid = pg.processId != null ? pg.processId : (String(pg.processKey || '').split('-').pop() || '');
      return kind + ' ' + pid;
    };

    // 进程号分组桶: key → { label, items:[process group], deviceNames:Set }
    const buckets = new Map();
    processGroups.forEach(function (pg) {
      const key = procKeyOf(pg);
      if (!buckets.has(key)) buckets.set(key, { key: key, label: procLabelOf(pg), items: [], kind: String(pg.processKind || 'isis').toLowerCase() });
      buckets.get(key).items.push(pg);
    });

    // 过滤: 进程号 / 设备名 命中
    const bucketMatches = function (b) {
      if (!filter) return true;
      if (b.label.toLowerCase().indexOf(filter) >= 0) return true;
      return b.items.some(function (pg) {
        const dev = deviceOfProcess(pg);
        const devName = dev ? (dev.pointName || dev.pointId) : '';
        return devName.toLowerCase().indexOf(filter) >= 0;
      });
    };

    // 排序: 按 kind, 再按 pid 数字
    const sortedBuckets = Array.from(buckets.values()).filter(bucketMatches).sort(function (a, b) {
      if (a.kind !== b.kind) return a.kind.localeCompare(b.kind);
      const ap = Number(String(a.key).split('-').pop()) || 0;
      const bp = Number(String(b.key).split('-').pop()) || 0;
      return ap - bp;
    });

    if (!sortedBuckets.length) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '无匹配项', '没有符合“' + filter + '”的进程');
      return;
    }

    // 渲染单台设备下的该进程实例 (叶子行)
    const renderDeviceInstance = function (pg) {
      const gid = pg.pointId;
      const dev = deviceOfProcess(pg);
      const devName = dev ? (dev.pointName || dev.pointId) : (pg.pointName || gid);
      const neighborN = neighborCountByGroup.get(gid) || 0;
      const children = pointsByProcessGroup.get(gid) || [];
      const ifN = children.filter(function (p) { return p.objectKind === 'interface'; }).length;
      return '<div class="bnc-rtree-node bnc-rtree-proc-instance" data-action="res-tree-locate" data-value="' + escapeHtml(gid) + '" data-node-type="group" style="padding-left:42px" title="' + escapeHtml(devName) + '">' +
        self.renderTreeGroupIcon(pg, false) +
        '<span class="bnc-rtree-label">' + escapeHtml(devName) + '</span>' +
        '<span class="bnc-rtree-proc-inst-meta">邻居 ' + neighborN + ' · 接口 ' + ifN + '</span>' +
        '</div>';
    };

    // 渲染进程号分组 (顶层)
    const renderBucket = function (b) {
      const bid = '__procid__::' + b.key;
      if (self._resTreeExpanded[bid] === undefined) self._resTreeExpanded[bid] = false;
      const expanded = filter ? true : !!self._resTreeExpanded[bid];
      const expandBtn = '<span class="bnc-rtree-expand" data-action="res-tree-expand" data-value="' + escapeHtml(bid) + '">' + (expanded ? '▾' : '▸') + '</span>';
      // 所有同进程号的进程 group pointId — 供点击时整组点亮
      const allGids = b.items.map(function (pg) { return pg.pointId; });
      const tint = (typeof pickProcessTint === 'function') ? pickProcessTint(String(b.key).split('-').pop()) : null;
      const dot = tint ? '<span class="bnc-rtree-procid-dot" style="background:' + tint.primary + '"></span>' : '';
      // 点击进程号分组标题 → 高亮拓扑上所有同进程号卡片 (data-action=proc-id-highlight)
      let html = '<div class="bnc-rtree-group bnc-rtree-procid" data-action="proc-id-highlight" ' +
        'data-value="' + escapeHtml(allGids.join(',')) + '" ' +
        'data-procid="' + escapeHtml(b.key) + '" ' +
        'style="padding-left:8px" title="点击在拓扑上点亮全部 ' + escapeHtml(b.label) + ' 进程卡片">' +
        expandBtn +
        dot +
        '<span class="bnc-rtree-label bnc-rtree-procid-label">' + escapeHtml(b.label) + '</span>' +
        '<span class="bnc-rtree-count">' + b.items.length + ' 台</span>' +
        '</div>';
      if (!expanded) return html;
      // 设备实例排序: 按设备名
      const items = b.items.slice().sort(function (a, c) {
        const an = (deviceOfProcess(a) && (deviceOfProcess(a).pointName || '')) || '';
        const cn = (deviceOfProcess(c) && (deviceOfProcess(c).pointName || '')) || '';
        return an.localeCompare(cn);
      });
      items.forEach(function (pg) {
        const dev = deviceOfProcess(pg);
        const devName = dev ? (dev.pointName || dev.pointId) : '';
        if (filter && b.label.toLowerCase().indexOf(filter) < 0 && devName.toLowerCase().indexOf(filter) < 0) return;
        html += renderDeviceInstance(pg);
      });
      return html;
    };

    let html = '<div class="bnc-rtree-procid-tree">';
    sortedBuckets.forEach(function (b) { html += renderBucket(b); });
    html += '</div>';
    this.$refs.resTreeBody.innerHTML = html;
  };

  /**
   * 地市 Tab：保持原"地市→分组→网元"的层级树（默认地市展开）
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeCityTree = function () {
    const groups = (this.topoData && this.topoData.nodes) || [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    const fullVgId = this.topoData && this.topoData.fullVgId;

    // Build group map
    const groupMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));

    // Compute alarm state per node
    const nodeAlarmMap = new Map(
      (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).map(function (a) {
        return [a.pointId, a.alarmlevel];
      })
    );

    // Perf map for heatmap badge
    const perfMap = this._tooltipCache && this._tooltipCache.devPerf ? this._tooltipCache.devPerf : new Map();
    const showHeatBadge = this._perfHeatmapVisible;

    // Find root groups (pPointId = fullVgId or empty)
    const rootGroups = groups.filter(function (g) {
      return !g.pPointId || g.pPointId === fullVgId;
    });

    // Recursively render group node
    const self = this;
    const renderGroup = (group, depth) => {
      const gid = group.pointId;
      const gname = getGroupShortName(group.pointName || gid);
      const childGroups = groups.filter(function (g) { return g.pPointId === gid; });
      const childPoints = points.filter(function (p) { return p.pPointId === gid; });
      const hasChildren = childGroups.length + childPoints.length > 0;

      // Filter: include if name matches or has matched descendants
      const nameMatch = !filter || gname.toLowerCase().indexOf(filter) >= 0;
      const matchedPoints = filter
        ? childPoints.filter(function (p) { return (p.pointName || p.pointId).toLowerCase().indexOf(filter) >= 0; })
        : childPoints;
      const matchedChildGroups = filter ? childGroups.filter(function (g) {
        return (g.pointName || g.pointId).toLowerCase().indexOf(filter) >= 0 ||
               points.some(function (p) { return p.pPointId === g.pointId && (p.pointName || p.pointId).toLowerCase().indexOf(filter) >= 0; });
      }) : childGroups;

      if (filter && !nameMatch && matchedPoints.length === 0 && matchedChildGroups.length === 0) return '';

      // Default state: 地市（depth===0）默认展开，分组（depth>0）默认折叠。
      // 首次渲染时落库到 _resTreeExpanded，使后续 toggle 退化为简单的布尔翻转，避免“首次点击无反应”的 bug。
      if (self._resTreeExpanded[gid] === undefined) {
        self._resTreeExpanded[gid] = (depth === 0);
      }
      const expanded = filter ? true : !!self._resTreeExpanded[gid];
      const alarmCount = childPoints.filter(function (p) { return nodeAlarmMap.has(p.pointId); }).length;
      const alarmDot = alarmCount > 0 ? '<span class="bnc-rtree-alarm-dot">' + alarmCount + '</span>' : '';
      const expandBtn = hasChildren
        ? '<span class="bnc-rtree-expand" data-action="res-tree-expand" data-value="' + escapeHtml(gid) + '">' + (expanded ? '▾' : '▸') + '</span>'
        : '<span class="bnc-rtree-expand-ph"></span>';
      const rowClass = 'bnc-rtree-group' + (depth === 0 ? ' bnc-rtree-city' : '');
      const iconHtml = self.renderTreeGroupIcon(group, depth === 0);

      // data-action 放在整行 div 上，让图标 / 文字 / 角标点击都响应
      const childTotal = childPoints.length;
      const countBadge = childTotal > 0 ? '<span class="bnc-rtree-count">' + childTotal + '</span>' : '';
      let html = '<div class="' + rowClass + '" data-action="res-tree-locate" data-value="' + escapeHtml(gid) + '" data-node-type="group" style="padding-left:' + (depth * 12 + 6) + 'px" title="' + escapeHtml(gname) + '">' +
        expandBtn +
        iconHtml +
        '<span class="bnc-rtree-label">' + escapeHtml(gname) + '</span>' +
        countBadge +
        alarmDot +
        '</div>';

      if (expanded) {
        matchedChildGroups.forEach(function (cg) { html += renderGroup(cg, depth + 1); });
        matchedPoints.forEach(function (p) {
          const pid = p.pointId;
          const pname = p.pointName || pid;
          const al = nodeAlarmMap.get(pid);
          const alClass = al ? ' bnc-rtree-alarm-' + al : '';
          const perf = perfMap.get(pid) || {};
          const perfHot = showHeatBadge && (Number(perf.cpuRatio) >= 60 || Number(perf.memRatio) >= 60);
          const iconHtml = self.renderTreePointIcon(p, perfHot);
          html += '<div class="bnc-rtree-node' + alClass + '" data-action="res-tree-locate" data-value="' + escapeHtml(pid) + '" data-node-type="node" style="padding-left:' + (depth * 12 + 24) + 'px" title="' + escapeHtml(pname) + '">' +
            iconHtml +
            '<span class="bnc-rtree-label">' + escapeHtml(pname) + '</span>' +
            (al ? '<span class="bnc-rtree-alarm-dot">' + al + '</span>' : '') +
            '</div>';
        });
      }
      return html;
    };

    let html = '';
    if (rootGroups.length === 0 && points.length === 0) {
      html = '<div class="bnc-rtree-empty">暂无数据</div>';
    } else if (rootGroups.length > 0) {
      rootGroups.forEach(function (g) { html += renderGroup(g, 0); });
    } else {
      // flat - no groups
      const matched = filter ? points.filter(function (p) { return (p.pointName || p.pointId).toLowerCase().indexOf(filter) >= 0; }) : points;
      const self2 = this;
      matched.forEach(function (p) {
        const pid = p.pointId;
        const pname = p.pointName || pid;
        const al = nodeAlarmMap.get(pid);
        html += '<div class="bnc-rtree-node' + (al ? ' bnc-rtree-alarm-' + al : '') + '" data-action="res-tree-locate" data-value="' + escapeHtml(pid) + '" data-node-type="node" title="' + escapeHtml(pname) + '">' +
          self2.renderTreePointIcon(p, false) +
          '<span class="bnc-rtree-label">' + escapeHtml(pname) + '</span>' +
          '</div>';
      });
    }
    this.$refs.resTreeBody.innerHTML = html || '<div class="bnc-rtree-empty">无匹配项</div>';
  };

  /**
   * 分组 Tab：平铺所有非地市分组，按"地市 / 分组路径"聚合显示
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeGroupList = function () {
    const self = this;
    const groups = (this.topoData && this.topoData.nodes) || [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    const fullVgId = this.topoData && this.topoData.fullVgId;
    const groupMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));
    const cities = groups.filter(function (g) { return !g.pPointId || g.pPointId === fullVgId; });
    const subgroups = groups.filter(function (g) { return g.pPointId && g.pPointId !== fullVgId; });
    if (subgroups.length === 0) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '暂无分组', '当前地市下没有可展示的子分组');
      return;
    }

    // 按地市分桶
    const groupByCity = new Map();
    subgroups.forEach(function (g) {
      // 找到所属地市（向上回溯）
      let cur = g;
      while (cur && cur.pPointId && cur.pPointId !== fullVgId) {
        cur = groupMap.get(cur.pPointId);
        if (!cur) break;
      }
      const cityId = cur ? cur.pointId : 'unknown';
      if (!groupByCity.has(cityId)) groupByCity.set(cityId, []);
      groupByCity.get(cityId).push(g);
    });

    let html = '';
    let matched = 0;
    cities.forEach(function (city) {
      const items = groupByCity.get(city.pointId) || [];
      const filteredItems = filter
        ? items.filter(function (g) { return (g.pointName || g.pointId).toLowerCase().indexOf(filter) >= 0; })
        : items;
      if (!filteredItems.length) return;
      matched += filteredItems.length;
      html += '<div class="bnc-rtree-flat-section">' +
        '<div class="bnc-rtree-flat-section-title">' + escapeHtml(city.pointName || city.pointId) + ' · ' + filteredItems.length + '</div>';
      filteredItems.forEach(function (g) {
        const childPoints = points.filter(function (p) { return p.pPointId === g.pointId; });
        const gShortName = getGroupShortName(g.pointName || g.pointId);
        html += '<div class="bnc-rtree-group" style="padding-left:14px">' +
          '<span class="bnc-rtree-expand-ph"></span>' +
          self.renderTreeGroupIcon(g, false) +
          '<span class="bnc-rtree-label" data-action="res-tree-locate" data-value="' + escapeHtml(g.pointId) +
            '" data-node-type="group" title="' + escapeHtml(gShortName) + '">' + escapeHtml(gShortName) + '</span>' +
          (childPoints.length ? '<span class="bnc-rtree-alarm-dot" style="background:#94a3b8">' + childPoints.length + '</span>' : '') +
          '</div>';
      });
      html += '</div>';
    });
    this.$refs.resTreeBody.innerHTML = matched > 0
      ? html
      : buildEmptyState('empty', '无匹配项', '没有符合"' + filter + '"的分组');
  };

  /**
   * 网元 Tab：平铺所有 points，按地市分桶；过滤可命中名称/IP
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeNodeList = function () {
    const self = this;
    const groups = (this.topoData && this.topoData.nodes) || [];
    const points = this.filterVisiblePoints((this.topoData && this.topoData.points) || []);
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    const groupFilter = (this._resTreeNodeGroupFilter || '').trim();
    const fullVgId = this.topoData && this.topoData.fullVgId;
    if (points.length === 0) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '暂无网元');
      return;
    }
    const groupMap = new Map(groups.map(function (g) { return [g.pointId, g]; }));
    const nodeAlarmMap = new Map(
      (((this.$store.state.mcn || {}).alarmData || {}).nodeData || []).map(function (a) {
        return [a.pointId, a.alarmlevel];
      })
    );

    // 按地市分桶
    const cities = groups.filter(function (g) { return !g.pPointId || g.pPointId === fullVgId; });
    const cityIdToName = new Map(cities.map(function (g) { return [g.pointId, g.pointName || g.pointId]; }));
    const pointToCity = function (p) {
      let cur = p;
      while (cur && cur.pPointId) {
        const parent = groupMap.get(cur.pPointId);
        if (!parent) break;
        if (!parent.pPointId || parent.pPointId === fullVgId) return parent.pointId;
        cur = parent;
      }
      return null;
    };
    // 点位的"叶子分组短名"（与「分组」看板按 getGroupShortName 聚合口径一致）
    const childGroupsByParent = new Map();
    groups.forEach(function (g) {
      if (!childGroupsByParent.has(g.pPointId)) childGroupsByParent.set(g.pPointId, []);
      childGroupsByParent.get(g.pPointId).push(g);
    });
    const cityIdSet = new Set(cities.map(function (c) { return c.pointId; }));
    const pointToGroupShortName = function (p) {
      const parent = groupMap.get(p.pPointId);
      if (!parent) return '';
      // 与「分组」看板聚合规则一致：仅叶子分组（不含子分组）才计入该 short name
      if (cityIdSet.has(parent.pointId)) return '';
      const hasChildGroups = (childGroupsByParent.get(parent.pointId) || []).length > 0;
      if (hasChildGroups) return '';
      return getGroupShortName(parent.pointName || parent.pointId);
    };
    const buckets = new Map();
    points.forEach(function (p) {
      const ip = (p.device && (p.device.ip || p.device.loopbackIp || p.device.manageIp)) || p.ip || '';
      const matchTerm = ((p.pointName || p.pointId) + ' ' + ip).toLowerCase();
      if (filter && matchTerm.indexOf(filter) < 0) return;
      // 分组短名过滤（来自「分组」看板点击）
      if (groupFilter && pointToGroupShortName(p) !== groupFilter) return;
      const cityId = pointToCity(p) || '__other__';
      if (!buckets.has(cityId)) buckets.set(cityId, []);
      buckets.get(cityId).push(p);
    });

    // 过滤条 chip：在网元列表顶端显示当前激活的"分组短名"过滤，× 可去掉
    const filterChipHtml = groupFilter
      ? '<div class="bnc-rtree-filter-chip-bar"><span class="bnc-rtree-filter-chip">' +
          '<em>设备属性</em><strong>' + escapeHtml(groupFilter) + '</strong>' +
          '<button data-action="vendor-filter-clear" type="button" title="清除过滤">×</button>' +
        '</span></div>'
      : '';

    if (buckets.size === 0) {
      this.$refs.resTreeBody.innerHTML = filterChipHtml + buildEmptyState('empty', '无匹配项', groupFilter
        ? '没有属于「' + groupFilter + '」的网元'
        : '没有符合"' + filter + '"的网元');
      return;
    }
    // 桶内按告警优先级排序：alarmlevel 1=致命 在最前，无告警在后；同级按名称
    buckets.forEach(function (list) {
      list.sort(function (a, b) {
        const al = nodeAlarmMap.has(a.pointId) ? Number(nodeAlarmMap.get(a.pointId)) : 999;
        const bl = nodeAlarmMap.has(b.pointId) ? Number(nodeAlarmMap.get(b.pointId)) : 999;
        if (al !== bl) return al - bl;
        return String(a.pointName || a.pointId).localeCompare(String(b.pointName || b.pointId));
      });
    });
    let html = filterChipHtml;
    buckets.forEach(function (list, cityId) {
      const cityName = cityIdToName.get(cityId) || '其他';
      const alarmCount = list.filter(function (p) { return nodeAlarmMap.has(p.pointId); }).length;
      const alarmHint = alarmCount > 0 ? ' · <span style="color:var(--bnc-state-critical);font-weight:700">告警 ' + alarmCount + '</span>' : '';
      html += '<div class="bnc-rtree-flat-section">' +
        '<div class="bnc-rtree-flat-section-title">' + escapeHtml(cityName) + ' · ' + list.length + alarmHint + '</div>';
      list.slice(0, 200).forEach(function (p) {
        const pid = p.pointId;
        const pname = p.pointName || pid;
        const al = nodeAlarmMap.get(pid);
        const alClass = al ? ' bnc-rtree-alarm-' + al : '';
        html += '<div class="bnc-rtree-node' + alClass + '" data-action="res-tree-locate" data-value="' + escapeHtml(pid) +
          '" data-node-type="node" style="padding-left:14px" title="' + escapeHtml(pname) + '">' +
          self.renderTreePointIcon(p, false) +
          '<span class="bnc-rtree-label">' + escapeHtml(pname) + '</span>' +
          (al ? '<span class="bnc-rtree-alarm-dot">' + al + '</span>' : '') +
          '</div>';
      });
      if (list.length > 200) {
        html += '<div class="bnc-rtree-empty" style="padding:6px 12px;text-align:left;font-size:11px">…还有 ' + (list.length - 200) + ' 条，请用过滤精确</div>';
      }
      html += '</div>';
    });
    this.$refs.resTreeBody.innerHTML = html;
  };

  /**
   * 链路 Tab：平铺所有链路，行级显示 A→Z + 告警色条 + 带宽
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeLinkList = function () {
    const links = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    if (links.length === 0) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '暂无链路');
      return;
    }
    // 排序：告警等级越高越靠前；同级按名称
    const sorted = links.slice().sort(function (a, b) {
      const aLv = Number(a.alarmlevel) || 999;
      const bLv = Number(b.alarmlevel) || 999;
      if (aLv !== bLv) return aLv - bLv;
      return String(a.linkName || '').localeCompare(String(b.linkName || ''));
    });
    const matched = sorted.filter(function (l) {
      if (!filter) return true;
      const aName = (l.circuit && l.circuit.aDevName) || '';
      const bName = (l.circuit && l.circuit.bDevName) || '';
      const term = (aName + ' ' + bName + ' ' + (l.linkName || '')).toLowerCase();
      return term.indexOf(filter) >= 0;
    });
    if (!matched.length) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '无匹配项', '没有符合"' + filter + '"的链路');
      return;
    }

    let html = '';
    matched.slice(0, 300).forEach(function (l) {
      const lv = Number(l.alarmlevel) || 0;
      const aName = (l.circuit && l.circuit.aDevName) || l.fId || '-';
      const bName = (l.circuit && l.circuit.bDevName) || l.tId || '-';
      const bw = (l.circuit && l.circuit.bandwidth) || (l.performance && l.performance.bandwidth) || '';
      const utilRaw = (l.performance && (l.performance.utilization !== undefined ? l.performance.utilization
                                                                                 : Math.max(l.performance.inUtilization || 0, l.performance.outUtilization || 0)));
      const util = (utilRaw !== undefined && utilRaw !== '' && !isNaN(Number(utilRaw))) ? Math.round(Number(utilRaw)) : null;
      const linkId = l.linkId || (l.circuit && l.circuit.circuitId) || '';
      const metaParts = [];
      if (bw) metaParts.push('带宽 ' + formatBandwidth(bw));
      // 利用率走独立"进度条 + 数字"区块，更直观
      const utilTone = util == null ? '' : (util >= 80 ? 'critical' : util >= 60 ? 'warn' : 'ok');
      const utilHtml = util == null ? ''
        : '<div class="bnc-rtree-link-util" data-tone="' + utilTone + '">' +
            '<span class="bnc-rtree-link-util-label">利用率</span>' +
            '<span class="bnc-rtree-link-util-bar"><span class="bnc-rtree-link-util-bar-fill" style="width:' + util + '%"></span></span>' +
            '<span class="bnc-rtree-link-util-num">' + util + '%</span>' +
          '</div>';
      html += '<div class="bnc-rtree-link" data-level="' + lv + '" data-action="res-tree-locate" data-value="' + escapeHtml(linkId) + '" data-node-type="link" title="' + escapeHtml(aName + ' → ' + bName) + '">' +
        '<div class="bnc-rtree-link-body">' +
          '<div class="bnc-rtree-link-endpoints"><span>' + escapeHtml(aName) + '</span><span class="bnc-rtree-link-arrow">→</span><span>' + escapeHtml(bName) + '</span></div>' +
          (metaParts.length ? '<div class="bnc-rtree-link-meta">' + metaParts.map(escapeHtml).join(' · ') + '</div>' : '') +
          utilHtml +
        '</div>' +
        (lv > 0 ? '<span class="bnc-rtree-alarm-dot">' + lv + '</span>' : '') +
        '</div>';
    });
    if (matched.length > 300) {
      html += '<div class="bnc-rtree-empty" style="padding:6px 12px;text-align:left;font-size:11px">…还有 ' + (matched.length - 300) + ' 条，请用过滤精确</div>';
    }
    this.$refs.resTreeBody.innerHTML = html;
  };

  /**
   * 「稽核问题」Tab (RouteGuard 模式) — 按 单机稽核 / 互联稽核 / 域内稽核 分组列明细
   * 点击某条 finding 行: 定位到 finding 关联的设备点
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeAuditList = function () {
    const self = this;
    const findings = (this.collectAllFindings ? this.collectAllFindings() : []);
    if (!findings.length) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '当前网络没有稽核问题');
      return;
    }
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    const sevOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    const sevToneMap = { critical: 'critical', high: 'major', medium: 'minor', low: 'warning', info: 'info' };
    const sevLabel = { critical: '致命', high: '严重', medium: '一般', low: '提示', info: '信息' };
    const buckets = { single: [], link: [], domain: [] };
    findings.forEach(function (f) {
      const cat = RULE_CATEGORY[f.rule] || (f.scope === 'link' ? 'link' : 'single');
      if (buckets[cat]) buckets[cat].push(f);
    });
    // 按严重度排序每类
    Object.keys(buckets).forEach(function (k) {
      buckets[k].sort(function (a, b) {
        return (sevOrder[a.severity] || 9) - (sevOrder[b.severity] || 9);
      });
    });

    // 默认全部展开; 用户主动 toggle 后保留状态
    const expandedKey = function (cat) { return '__audit_cat__::' + cat; };
    const renderCat = function (catKey, catLabel, catTone) {
      const list = buckets[catKey] || [];
      const matched = filter
        ? list.filter(function (f) { return (f.rule + ' ' + (f.device_name || '') + ' ' + (f.message || '')).toLowerCase().indexOf(filter) >= 0; })
        : list;
      const id = expandedKey(catKey);
      if (self._resTreeExpanded[id] === undefined) self._resTreeExpanded[id] = true;
      const open = filter ? true : !!self._resTreeExpanded[id];
      const expandBtn = '<span class="bnc-rtree-expand" data-action="res-tree-expand" data-value="' + escapeHtml(id) + '">' + (open ? '▾' : '▸') + '</span>';
      let html = '<div class="bnc-rtree-group bnc-rtree-virtual-cat audit-cat-' + catKey + '" data-action="res-tree-expand" data-value="' + escapeHtml(id) + '" style="padding-left:6px">' +
        expandBtn +
        '<span class="bnc-rtree-vcat-icon">' + (catKey === 'single' ? '🏷' : catKey === 'link' ? '🔗' : '🌐') + '</span>' +
        '<span class="bnc-rtree-label">' + escapeHtml(catLabel) + '</span>' +
        '<span class="bnc-rtree-count">' + matched.length + (filter && matched.length !== list.length ? ' / ' + list.length : '') + '</span>' +
        '</div>';
      if (!open) return html;
      if (!matched.length) {
        html += '<div class="bnc-rtree-empty" style="padding:6px 24px;font-size:11px;color:var(--fg-dim)">' + (filter ? '无匹配' : '暂无问题') + '</div>';
        return html;
      }
      // 缓存当前列表 (供点击时找回 finding 详情)
      self._auditFindingCacheById = self._auditFindingCacheById || new Map();
      matched.slice(0, 300).forEach(function (f) {
        const tone = sevToneMap[f.severity] || 'info';
        const title = '[' + f.rule + '] ' + (f.message || '');
        // 解析 finding 关联的拓扑对象 pointId (process self / interface point / device-level fallback)
        const locateTarget = self._resolveFindingLocateTarget ? self._resolveFindingLocateTarget(f) : { kind: 'device', id: f.device_id || '' };
        // 用一个稳定 id 缓存 finding 对象, 供点击时回查
        const findingId = (f.rule || '') + '@' + (f.device_id || '') + '@' + (f.process_key || f.interface || f.message || '').slice(0, 40);
        self._auditFindingCacheById.set(findingId, f);
        const ruleShort = ruleTitleOf(f.rule);
        const ruleChip = '<span class="bnc-rtree-audit-rule" title="' + escapeHtml(f.rule + (ruleShort ? ' · ' + ruleShort : '')) + '">' +
          escapeHtml(f.rule) + (ruleShort ? '<span class="bnc-rtree-audit-rule-name">' + escapeHtml(ruleShort) + '</span>' : '') +
          '</span>';
        html += '<div class="bnc-rtree-node bnc-rtree-audit-row" data-action="audit-finding-locate" ' +
          'data-value="' + escapeHtml(locateTarget.id) + '" data-locate-kind="' + escapeHtml(locateTarget.kind) + '" ' +
          'data-finding-idx="' + escapeHtml(findingId) + '" ' +
          'title="' + escapeHtml(title) + '" style="padding-left:24px">' +
          '<span class="bnc-rtree-audit-sev sev-' + tone + '">' + escapeHtml(sevLabel[f.severity] || f.severity || '') + '</span>' +
          ruleChip +
          '<span class="bnc-rtree-audit-msg">' + escapeHtml(f.message || '') + '</span>' +
          '<span class="bnc-rtree-audit-dev">' + escapeHtml(f.device_name || f.device_id || '') + '</span>' +
          '</div>';
      });
      if (matched.length > 300) {
        html += '<div class="bnc-rtree-empty" style="padding:6px 24px;font-size:11px;color:var(--fg-dim)">…还有 ' + (matched.length - 300) + ' 条, 用过滤精确</div>';
      }
      return html;
    };

    this.$refs.resTreeBody.innerHTML =
      '<div class="bnc-rtree-audit-tree">' +
        renderCat('single', '单机稽核', 'critical') +
        renderCat('link',   '互联稽核', 'major') +
        renderCat('domain', '域内稽核', 'minor') +
      '</div>';
  };

  /**
   * 「邻居」Tab (RouteGuard 模式) — 强调 IGP 邻接关系:
   *   按 `linkType === '邻接端口'` 过滤, 每行显示:
   *     A 设备/端口  ↔  Z 设备/端口
   *     · IGP (协议 + 进程号)  · cost  · BFD  · MTU  · 带宽
   */
  StandaloneBncTwaverTopo.prototype.renderResTreeNeighborList = function () {
    const links = this.filterVisibleLinks((this.topoData && this.topoData.links) || []);
    const filter = (this._resTreeFilter || '').trim().toLowerCase();
    const neighborLinks = links.filter(function (l) { return l.linkType === '邻接端口'; });
    if (neighborLinks.length === 0) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '暂无邻居关系');
      return;
    }
    const sorted = neighborLinks.slice().sort(function (a, b) {
      const aLv = Number(a.alarmlevel) || 999;
      const bLv = Number(b.alarmlevel) || 999;
      if (aLv !== bLv) return aLv - bLv;
      return String(a.linkName || '').localeCompare(String(b.linkName || ''));
    });
    // RG_LINKS 原始数据 — 通过 link id 反查 cost / mtu / bfd / kind / process_id 等邻接细节
    const rgLinkRaw = (window.RG_LINKS && Array.isArray(window.RG_LINKS.links)) ? window.RG_LINKS.links : [];
    const rgLinkById = new Map(rgLinkRaw.map(function (it) { return [it.id, it]; }));
    const matched = sorted.filter(function (l) {
      if (!filter) return true;
      const aName = (l.circuit && l.circuit.aDevName) || '';
      const bName = (l.circuit && l.circuit.bDevName) || '';
      const term = (aName + ' ' + bName + ' ' + (l.linkName || '')).toLowerCase();
      return term.indexOf(filter) >= 0;
    });
    if (!matched.length) {
      this.$refs.resTreeBody.innerHTML = buildEmptyState('empty', '无匹配项', '没有符合"' + filter + '"的邻居');
      return;
    }
    // 按 IGP 协议 + 进程号 分组 — 同进程的邻居放一起
    const buckets = new Map();
    matched.forEach(function (l) {
      const raw = rgLinkById.get(l.linkId) || {};
      const kind = String(raw.a_kind || raw.z_kind || 'isis').toUpperCase();
      const pid  = raw.a_process_id || raw.z_process_id || '?';
      const key  = kind + ' ' + pid;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push({ link: l, raw: raw });
    });
    let html = '';
    buckets.forEach(function (rows, procLabel) {
      html += '<div class="bnc-rtree-flat-section">' +
        '<div class="bnc-rtree-flat-section-title">' + escapeHtml(procLabel) + ' · ' + rows.length + ' 邻居</div>';
      rows.slice(0, 300).forEach(function (entry) {
        const l = entry.link, raw = entry.raw;
        const lv = Number(l.alarmlevel) || 0;
        const aName = (l.circuit && l.circuit.aDevName) || l.fId || '-';
        const bName = (l.circuit && l.circuit.bDevName) || l.tId || '-';
        const aPort = raw.a_port || (l.circuit && l.circuit.aPort) || '';
        const bPort = raw.z_port || (l.circuit && l.circuit.bPort) || '';
        const linkId = l.linkId || (l.circuit && l.circuit.circuitId) || '';
        const chips = [];
        if (raw.a_cost) chips.push('cost ' + escapeHtml(String(raw.a_cost)) + (raw.z_cost && raw.z_cost !== raw.a_cost ? '/' + escapeHtml(String(raw.z_cost)) : ''));
        if (raw.a_mtu) chips.push('MTU ' + escapeHtml(String(raw.a_mtu)));
        if (raw.a_bfd === true || raw.z_bfd === true) chips.push('BFD ✓');
        if (raw.bandwidth) chips.push(escapeHtml(String(raw.bandwidth)));
        if (raw.cross_process) chips.push('跨进程');
        const chipsHtml = chips.length
          ? '<div class="bnc-rtree-link-meta">' + chips.map(function (c) { return '<span class="bnc-rtree-proc-chip">' + c + '</span>'; }).join('') + '</div>'
          : '';
        html += '<div class="bnc-rtree-link bnc-rtree-neighbor" data-level="' + lv + '" data-action="res-tree-locate" data-value="' + escapeHtml(linkId) + '" data-node-type="link" title="' + escapeHtml(aName + ':' + aPort + ' ↔ ' + bName + ':' + bPort) + '">' +
          '<div class="bnc-rtree-link-body">' +
            '<div class="bnc-rtree-link-endpoints">' +
              '<span class="bnc-rtree-neighbor-dev">' + escapeHtml(aName) + (aPort ? '<em>' + escapeHtml(aPort) + '</em>' : '') + '</span>' +
              '<span class="bnc-rtree-link-arrow">↔</span>' +
              '<span class="bnc-rtree-neighbor-dev">' + escapeHtml(bName) + (bPort ? '<em>' + escapeHtml(bPort) + '</em>' : '') + '</span>' +
            '</div>' +
            chipsHtml +
          '</div>' +
          (lv > 0 ? '<span class="bnc-rtree-alarm-dot">' + lv + '</span>' : '') +
          '</div>';
      });
      if (rows.length > 300) {
        html += '<div class="bnc-rtree-empty" style="padding:6px 12px;text-align:left;font-size:11px">…还有 ' + (rows.length - 300) + ' 条，请用过滤精确</div>';
      }
      html += '</div>';
    });
    this.$refs.resTreeBody.innerHTML = html;
  };

  StandaloneBncTwaverTopo.prototype.locateResTreeItem = function (id, nodeType) {
    if (!id || !this.box || !this.network) return;
    // 若目标被任何折叠祖先遮挡，先动态展开祖先链 + 重新布局，再定位
    const reveal = (idsToReveal, after) => {
      let needLayout = false;
      idsToReveal.forEach((rid) => { if (this.expandCollapsedAncestors(rid)) needLayout = true; });
      if (needLayout) {
        this.animateLayoutTransition(() => { this.autoLayoutTopology({ silent: true }); });
        // 等动画启动后再定位（动画期间元素位置渐变，window.setTimeout 让 viewport 跟到最终态）
        window.setTimeout(after, 340);
      } else {
        after();
      }
    };
    if (nodeType === 'link') {
      // 链路：展开两端 endpoint 的祖先链
      const endpointIds = this._collectLinkEndpointPointIds(id);
      reveal(endpointIds.length ? endpointIds : [id], () => this.locateLink(id));
      return;
    }
    if (nodeType === 'node') {
      reveal([id], () => this.searchAndCenterNode(null, id));
    } else {
      // Group：展开自身的祖先链（自身不需要展开，本来就以折叠卡片形式可见）
      reveal([id], () => this.locateGroupCenter(id));
    }
  };

  // 帮助 locateLink 找到 link 的两端 pointId（用于展开祖先）
  StandaloneBncTwaverTopo.prototype._collectLinkEndpointPointIds = function (linkId) {
    if (!linkId || !this.box) return [];
    let target = null;
    this.box.getDatas().forEach(function (data) {
      if (target) return;
      if (!(data instanceof twaver.Link)) return;
      const raw = data.getClient && data.getClient('raw');
      const matchId = raw && (raw.linkId || (raw.circuit && raw.circuit.circuitId));
      if (matchId === linkId || (data.getId && data.getId() === linkId)) target = data;
    });
    if (!target) return [];
    const ids = [];
    const from = target.getFromNode && target.getFromNode();
    const to = target.getToNode && target.getToNode();
    if (from && from.getId) ids.push(from.getId());
    if (to && to.getId) ids.push(to.getId());
    return ids;
  };

  /**
   * 链路定位：在 box 中查找匹配 link，居中显示其两端中点；并高亮树中行
   */
  StandaloneBncTwaverTopo.prototype.locateLink = function (linkId) {
    if (!linkId || !this.box || !this.network) return;
    this.setStatusSelected && this.setStatusSelected('链路 ' + String(linkId).slice(0, 24), '链路 · ' + linkId);
    let target = null;
    this.box.getDatas().forEach(function (data) {
      if (target) return;
      if (!(data instanceof twaver.Link)) return;
      const raw = data.getClient && data.getClient('raw');
      const matchId = raw && (raw.linkId || (raw.circuit && raw.circuit.circuitId));
      if (matchId === linkId || (data.getId && data.getId() === linkId)) target = data;
    });
    if (!target) return;
    const from = target.getFromNode && target.getFromNode();
    const to = target.getToNode && target.getToNode();
    if (!from || !to) return;
    const a = from.getCenterLocation && from.getCenterLocation();
    const b = to.getCenterLocation && to.getCenterLocation();
    if (!a || !b) return;
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    // 链路定位：和网元定位一致，强制 35% 缩放并居中链路中点
    const LOCATE_ZOOM = 0.35;
    if (this.network.setZoom) {
      const cur = this.network.getZoom ? (this.network.getZoom() || 1) : 1;
      if (Math.abs(cur - LOCATE_ZOOM) < 0.001) {
        this.network.setZoom(LOCATE_ZOOM - 0.04, false);
      }
      this.network.setZoom(LOCATE_ZOOM, false);
    }
    const zoom = LOCATE_ZOOM;
    const view = this.network.getView && this.network.getView();
    const W = view && view.clientWidth ? view.clientWidth : (this.$refs.canvas ? this.$refs.canvas.clientWidth : 800);
    const H = view && view.clientHeight ? view.clientHeight : (this.$refs.canvas ? this.$refs.canvas.clientHeight : 600);
    if (this.network.setViewRect) {
      this.network.setViewRect(
        cx * zoom - W / 2,
        cy * zoom - H / 2,
        W, H
      );
    }
    try { if (this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
    try { if (this.network.validate) this.network.validate(); } catch (e) {}
    if (this.renderStatusBar) this.renderStatusBar();
    // 简单高亮：闪烁 link 颜色（按链路告警等级取健康色——有告警→红/橙/黄，健康→绿）
    try {
      const raw = target.getClient && target.getClient('raw');
      const _health = this._healthColorOfLink ? this._healthColorOfLink(raw || {}) : { color: '#f59e0b' };
      const origColor = target.getStyle('link.color');
      const origWidth = target.getStyle('link.width') || 1;
      target.setStyle('link.color', _health.color);
      target.setStyle('link.width', Math.max(origWidth, 4));
      window.setTimeout(function () {
        try {
          target.setStyle('link.color', origColor);
          target.setStyle('link.width', origWidth);
        } catch (e) {}
      }, 1600);
    } catch (e) {}
    // 高亮树中对应行
    if (this.$refs.resTreeBody) {
      const prev = this.$refs.resTreeBody.querySelectorAll('.bnc-rtree-active');
      prev.forEach(function (el) { el.classList.remove('bnc-rtree-active'); });
      const row = this.$refs.resTreeBody.querySelector('[data-value="' + (window.CSS ? CSS.escape(linkId) : linkId) + '"][data-node-type="link"]');
      if (row) {
        row.classList.add('bnc-rtree-active');
        row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
    // 10s 持续高亮动画（链路中点呼吸环）
    if (this._startLocatePulseForLink) this._startLocatePulseForLink(target);
  };

  StandaloneBncTwaverTopo.prototype.locateGroupCenter = function (groupId) {
    if (!groupId || !this.box || !this.network) return;
    this.highlightResTreeNode(groupId);
    const grp = (this.topoData && this.topoData.nodes || []).find(function (g) { return g.pointId === groupId; });
    if (grp) this.setStatusSelected && this.setStatusSelected(getGroupShortName(grp.pointName || groupId), '分组 · ' + groupId);
    // 与网元 / 链路定位一致：先把缩放调到 35%，保证多次定位都能"动一下"
    const LOCATE_ZOOM = 0.35;
    if (this.network.setZoom) {
      const cur = this.network.getZoom ? (this.network.getZoom() || 1) : 1;
      if (Math.abs(cur - LOCATE_ZOOM) < 0.001) {
        this.network.setZoom(LOCATE_ZOOM - 0.04, false);
      }
      this.network.setZoom(LOCATE_ZOOM, false);
    }
    const zoom = LOCATE_ZOOM;
    const view = this.network.getView && this.network.getView();
    const W = view && view.clientWidth ? view.clientWidth : (this.$refs.canvas ? this.$refs.canvas.clientWidth : 800);
    const H = view && view.clientHeight ? view.clientHeight : (this.$refs.canvas ? this.$refs.canvas.clientHeight : 600);
    // Collect all nodes that belong to this group (direct or nested)
    const groupIds = new Set();
    const collectGroups = (gid) => {
      groupIds.add(gid);
      (this.topoData.nodes || []).filter(function (g) { return g.pPointId === gid; }).forEach(function (g) { collectGroups(g.pointId); });
    };
    collectGroups(groupId);
    const childPointIds = new Set(
      (this.topoData.points || []).filter(function (p) { return groupIds.has(p.pPointId); }).map(function (p) { return p.pointId; })
    );
    let minX = Infinity; let maxX = -Infinity; let minY = Infinity; let maxY = -Infinity;
    let found = false;
    this.box.getDatas().forEach(function (data) {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      const pid = data.getId && data.getId();
      if (!childPointIds.has(pid)) return;
      const loc = data.getCenterLocation ? data.getCenterLocation() : data.getLocation && data.getLocation();
      if (!loc) return;
      found = true;
      if (loc.x < minX) minX = loc.x;
      if (loc.x > maxX) maxX = loc.x;
      if (loc.y < minY) minY = loc.y;
      if (loc.y > maxY) maxY = loc.y;
    });
    if (!found) return;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    if (this.network.setViewRect) {
      this.network.setViewRect(
        cx * zoom - W / 2,
        cy * zoom - H / 2,
        W, H
      );
    }
    try { if (this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
    try { if (this.network.validate) this.network.validate(); } catch (e) {}
    if (this.renderStatusBar) this.renderStatusBar();
    this.scheduleTwaverGroupCardUpdate();
    // 分组卡片边框闪动 overlay（独立 DOM）
    if (this._startLocatePulseForGroup) this._startLocatePulseForGroup(groupId);
  };

  StandaloneBncTwaverTopo.prototype.highlightResTreeNode = function (nodeId) {
    if (!nodeId || !this.$refs.resTreeBody) return;
    // Clear old highlight
    const prev = this.$refs.resTreeBody.querySelectorAll('.bnc-rtree-active');
    prev.forEach(function (el) { el.classList.remove('bnc-rtree-active'); });
    // Find matching node element
    const target = this.$refs.resTreeBody.querySelector('[data-value="' + CSS.escape(nodeId) + '"][data-action="res-tree-locate"]');
    if (!target) return;
    const row = target.closest('.bnc-rtree-node, .bnc-rtree-group');
    if (row) {
      row.classList.add('bnc-rtree-active');
      // Scroll into view
      row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.togglePerfHeatmap = function () {
    this._perfHeatmapVisible = !this._perfHeatmapVisible;
    const heatCanvas = this.$refs.perfHeatmapCanvas;
    if (heatCanvas) heatCanvas.style.display = this._perfHeatmapVisible ? '' : 'none';
    this.renderToolbar();
    this.renderResTree(); // 同步更新🔥角标
    if (this._perfHeatmapVisible) {
      this.syncPerfHeatmapSize();
      this.renderPerfHeatmap();
    } else {
      if (heatCanvas) {
        const ctx = heatCanvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, heatCanvas.width, heatCanvas.height);
      }
    }
  };

  StandaloneBncTwaverTopo.prototype.syncPerfHeatmapSize = function () {
    const heatCanvas = this.$refs.perfHeatmapCanvas;
    const canvasEl = this.$refs.canvas;
    if (!heatCanvas || !canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    heatCanvas.width = rect.width;
    heatCanvas.height = rect.height;
  };

  StandaloneBncTwaverTopo.prototype.schedulePerfHeatmap = function () {
    if (this._perfHeatmapFrame) return;
    this._perfHeatmapFrame = window.requestAnimationFrame(() => {
      this._perfHeatmapFrame = null;
      this.syncPerfHeatmapSize();
      this.renderPerfHeatmap();
    });
  };

  StandaloneBncTwaverTopo.prototype.renderPerfHeatmap = function () {
    const heatCanvas = this.$refs.perfHeatmapCanvas;
    if (!heatCanvas || !this._perfHeatmapVisible || !this.network || !this.box) return;
    const W = heatCanvas.width;
    const H = heatCanvas.height;
    const ctx = heatCanvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const devPerf = this._tooltipCache && this._tooltipCache.devPerf;
    if (!devPerf || devPerf.size === 0) {
      ctx.fillStyle = 'rgba(100,116,139,0.18)';
      ctx.font = 'bold 14px Microsoft YaHei,sans-serif';
      ctx.fillText('暂无性能数据', W / 2 - 50, H / 2);
      return;
    }

    const zoom = this.network.getZoom ? this.network.getZoom() : 1;
    let vRect = null;
    try { vRect = this.network.getViewRect ? this.network.getViewRect() : null; } catch (e) {}
    const offsetX = vRect ? vRect.x : 0;
    const offsetY = vRect ? vRect.y : 0;
    const toSX = (lx) => lx * zoom - offsetX;
    const toSY = (ly) => ly * zoom - offsetY;

    // ── 关键：按"可见代表元素"聚合 perf，避免折叠组下 N 个 point 都聚到中心
    //         然后画 N 个 60px 红 blob 叠成巨型红血团 ──
    const groupMap = new Map();
    (this.topoData.nodes || []).forEach(function (g) { groupMap.set(g.pointId, g); });
    const pointMap = new Map();
    (this.topoData.points || []).forEach(function (p) { pointMap.set(p.pointId, p); });
    const collapsed = this.collapsedGroupCards || {};

    // 找到一个 point 的最外层折叠祖先 group id；若无折叠祖先返回 null
    const outermostFoldedAncestor = function (pointId) {
      const p = pointMap.get(pointId);
      if (!p) return null;
      let cur = p;
      let outermost = null;
      while (cur && cur.pPointId) {
        const parent = groupMap.get(cur.pPointId);
        if (!parent) break;
        if (collapsed[parent.pointId]) outermost = parent.pointId;
        cur = parent;
      }
      return outermost;
    };

    // 聚合 perf 到可见代表（折叠组的 __group__ 元素 / 或叶子节点本身）
    const aggregates = new Map(); // visibleElementId -> { sx, sy, cpuSum, memSum, count, isGroup }
    const self = this;
    (this.topoData.points || []).forEach(function (p) {
      const perf = devPerf.get(p.pointId);
      if (!perf) return;
      const foldedId = outermostFoldedAncestor(p.pointId);
      let visEl;
      let isGroup = false;
      if (foldedId) {
        visEl = self.box.getDataById('__group__' + foldedId);
        isGroup = true;
      } else {
        visEl = self.box.getDataById(p.pointId);
      }
      if (!visEl || !visEl.getCenterLocation) return;
      const loc = visEl.getCenterLocation();
      if (!loc) return;
      const key = isGroup ? ('__group__' + foldedId) : p.pointId;
      let agg = aggregates.get(key);
      if (!agg) {
        agg = { sx: toSX(loc.x), sy: toSY(loc.y), cpuSum: 0, memSum: 0, count: 0, isGroup: isGroup };
        aggregates.set(key, agg);
      }
      agg.cpuSum += Number(perf.cpuRatio) || 0;
      agg.memSum += Number(perf.memRatio) || 0;
      agg.count += 1;
    });

    if (!aggregates.size) {
      ctx.fillStyle = 'rgba(100,116,139,0.18)';
      ctx.font = 'bold 14px Microsoft YaHei,sans-serif';
      ctx.fillText('节点暂无匹配性能数据', W / 2 - 72, H / 2);
      return;
    }

    const points = [];
    aggregates.forEach(function (a) {
      const cpu = Math.round(a.cpuSum / a.count);
      const mem = Math.round(a.memSum / a.count);
      const intensity = Math.max(cpu, mem) / 100;
      points.push({ sx: a.sx, sy: a.sy, cpu: cpu, mem: mem, intensity: intensity, count: a.count, isGroup: a.isGroup });
    });

    // 半径：叶子节点按 zoom 缩放；折叠组按 sqrt(count) 适度放大，封顶避免铺天盖地
    const leafR = Math.max(34, 56 * zoom);
    const groupR = function (count) {
      // sqrt 避免线性放大；封顶 110，避免 N>50 时 blob 撑得过大
      return Math.min(110, 28 + Math.sqrt(count) * 9) * Math.max(0.6, Math.min(1.2, zoom));
    };

    // Sort low→high 让高负载叠在上面
    points.sort((a, b) => a.intensity - b.intensity).forEach(function (p) {
      const r = p.isGroup ? groupR(p.count) : leafR * (0.7 + 0.5 * p.intensity);
      // 透明度：折叠组更柔和（avg 而非 max），叶子节点保留原强度
      const alphaMul = p.isGroup ? 0.55 : 1;
      const grad = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, r);
      let inner, outer;
      if (p.intensity >= 0.85) {
        inner = 'rgba(239,68,68,' + (0.78 * alphaMul).toFixed(2) + ')';
        outer = 'rgba(239,68,68,0)';
      } else if (p.intensity >= 0.6) {
        inner = 'rgba(245,158,11,' + (0.68 * alphaMul).toFixed(2) + ')';
        outer = 'rgba(245,158,11,0)';
      } else {
        inner = 'rgba(34,197,94,' + (0.50 * alphaMul).toFixed(2) + ')';
        outer = 'rgba(34,197,94,0)';
      }
      grad.addColorStop(0, inner);
      grad.addColorStop(1, outer);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    // Draw legend overlay —— 放在画布左下角，避开顶部"地市/层级/搜索"控件
    // 缩略图在右下角，所以左下角是最稳定的空位
    const legendItems = [
      { color: '#22c55e', label: '低负载 (< 60%)' },
      { color: '#f59e0b', label: '中负载 (60-84%)' },
      { color: '#ef4444', label: '高负载 (≥ 85%)' }
    ];
    const legendW = 152;
    const legendH = 80;
    const legendX = 12;
    const legendY = H - legendH - 36; // 36 = 上方状态栏 + padding
    // 浅色化：白色卡片 + 细边框 + 柔和阴影
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(legendX, legendY, legendW, legendH, 8);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(legendX, legendY, legendW, legendH);
      ctx.strokeRect(legendX, legendY, legendW, legendH);
    }
    ctx.font = 'bold 10px Microsoft YaHei,sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('性能热图图例', legendX + 12, legendY + 14);
    ctx.font = '11px Microsoft YaHei,sans-serif';
    let ly = legendY + 30;
    legendItems.forEach(({ color, label }) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(legendX + 18, ly, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1f2937';
      ctx.fillText(label, legendX + 28, ly + 4);
      ly += 16;
    });

    // 标签：折叠组用聚合 label（"均 C:X M:Y · N台"），叶子节点用单点 label
    points.forEach(function (p) {
      const text = p.isGroup
        ? ('均 C ' + p.cpu + '% M ' + p.mem + '% · ' + p.count + ' 台')
        : ('C:' + p.cpu + '% M:' + p.mem + '%');
      ctx.font = 'bold 10px Microsoft YaHei,sans-serif';
      const tw = ctx.measureText(text).width;
      const labelY = p.isGroup ? p.sy + Math.min(48, 28 + Math.sqrt(p.count) * 3) : p.sy + 14;
      // 浅色化：白色卡片 + tone 色边框 + 深色文字
      const toneStroke = p.intensity >= 0.85 ? 'rgba(220, 38, 38, 0.65)'
                       : p.intensity >= 0.6  ? 'rgba(245, 158, 11, 0.65)'
                                             : 'rgba(34, 197, 94, 0.6)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
      ctx.strokeStyle = toneStroke;
      ctx.lineWidth = 1;
      const padX = 6, h = 17;
      const x = p.sx - tw / 2 - padX;
      const w = tw + padX * 2;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, labelY, w, h, 5);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(x, labelY, w, h);
        ctx.strokeRect(x, labelY, w, h);
      }
      ctx.fillStyle = p.intensity >= 0.85 ? '#b91c1c' : p.intensity >= 0.6 ? '#b45309' : '#15803d';
      ctx.fillText(text, p.sx - tw / 2, labelY + 12);
    });
  };

  // ─────────────────────────────────────────
  // Minimap（缩略图导航）
  // ─────────────────────────────────────────
  StandaloneBncTwaverTopo.prototype.initMinimapEvents = function () {
    const canvas = this.$refs.minimapCanvas;
    if (!canvas) return;
    this._minimapVisible = true;
    this._minimapDragging = false;
    const onMinimapPointer = (event) => {
      if (!this.network || !this.box) return;
      const bounds = this._minimapBounds;
      if (!bounds) return;
      const rect = canvas.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const logX = bounds.minX + px * (bounds.maxX - bounds.minX);
      const logY = bounds.minY + py * (bounds.maxY - bounds.minY);
      const view = this.network.getView && this.network.getView();
      const vw = view ? view.clientWidth : 1280;
      const vh = view ? view.clientHeight : 720;
      const zoom = this.network.getZoom ? this.network.getZoom() : 1;
      const vx = logX * zoom - vw / 2;
      const vy = logY * zoom - vh / 2;
      try { this.network.setViewRect(vx, vy, vw, vh); } catch (e) {}
      this.scheduleMinimap();
    };
    canvas.addEventListener('mousedown', (e) => {
      this._minimapDragging = true;
      onMinimapPointer(e);
    });
    canvas.addEventListener('mousemove', (e) => {
      if (this._minimapDragging) onMinimapPointer(e);
    });
    document.addEventListener('mouseup', () => { this._minimapDragging = false; });
    this.scheduleMinimap();
  };

  StandaloneBncTwaverTopo.prototype.toggleMinimap = function () {
    this._minimapVisible = !this._minimapVisible;
    const container = this.$refs.minimapContainer;
    if (!container) return;
    if (this._minimapVisible) {
      container.classList.remove('is-collapsed');
      const canvas = this.$refs.minimapCanvas;
      const toggle = container.querySelector('.bnc-minimap-toggle');
      if (canvas) canvas.style.display = '';
      if (toggle) toggle.textContent = '▾';
      this.scheduleMinimap();
    } else {
      container.classList.add('is-collapsed');
      const canvas = this.$refs.minimapCanvas;
      const toggle = container.querySelector('.bnc-minimap-toggle');
      if (canvas) canvas.style.display = 'none';
      if (toggle) toggle.textContent = '▸';
    }
  };

  StandaloneBncTwaverTopo.prototype.scheduleMinimap = function () {
    if (this._minimapFrame) return;
    this._minimapFrame = window.requestAnimationFrame(() => {
      this._minimapFrame = null;
      this.renderMinimap();
    });
  };

  StandaloneBncTwaverTopo.prototype.renderMinimap = function () {
    const canvas = this.$refs.minimapCanvas;
    if (!canvas || !this._minimapVisible || !this.network || !this.box) return;
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    const nodeInfos = [];
    this.box.getDatas().forEach((data) => {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      const loc = data.getCenterLocation ? data.getCenterLocation() : data.getLocation && data.getLocation();
      if (!loc) return;
      const sz = data.getSize ? data.getSize() : { width: 40, height: 40 };
      const hw = (sz && sz.width ? sz.width : 40) / 2;
      const hh = (sz && sz.height ? sz.height : 40) / 2;
      bounds.minX = Math.min(bounds.minX, loc.x - hw);
      bounds.minY = Math.min(bounds.minY, loc.y - hh);
      bounds.maxX = Math.max(bounds.maxX, loc.x + hw);
      bounds.maxY = Math.max(bounds.maxY, loc.y + hh);
      const raw = data.getClient && data.getClient('raw');
      const alarmLevel = raw ? this.getPointAlarmLevel(raw) : 0;
      nodeInfos.push({ x: loc.x, y: loc.y, alarmLevel });
    });

    if (!Number.isFinite(bounds.minX)) return;

    const PAD = 10;
    const lw = bounds.maxX - bounds.minX;
    const lh = bounds.maxY - bounds.minY;
    if (lw <= 0 || lh <= 0) return;
    const scale = Math.min((W - PAD * 2) / lw, (H - PAD * 2) / lh);
    const ox = PAD + (W - PAD * 2 - lw * scale) / 2;
    const oy = PAD + (H - PAD * 2 - lh * scale) / 2;
    const toMX = (lx) => ox + (lx - bounds.minX) * scale;
    const toMY = (ly) => oy + (ly - bounds.minY) * scale;
    this._minimapBounds = bounds;

    ctx.lineWidth = 0.5;
    ctx.strokeStyle = 'rgba(100,116,139,0.5)';
    this.box.getDatas().forEach((data) => {
      if (!(data instanceof twaver.Link)) return;
      const from = data.getFrom ? data.getFrom() : null;
      const to = data.getTo ? data.getTo() : null;
      if (!from || !to) return;
      const fl = from.getCenterLocation ? from.getCenterLocation() : null;
      const tl = to.getCenterLocation ? to.getCenterLocation() : null;
      if (!fl || !tl) return;
      ctx.beginPath();
      ctx.moveTo(toMX(fl.x), toMY(fl.y));
      ctx.lineTo(toMX(tl.x), toMY(tl.y));
      ctx.stroke();
    });

    nodeInfos.forEach(({ x, y, alarmLevel }) => {
      const mx = toMX(x);
      const my = toMY(y);
      const r = Math.max(2, 3 * scale / 10);
      let color;
      if (alarmLevel >= 1) color = '#ef4444';
      else if (alarmLevel === 0) color = '#22c55e';
      else color = '#64748b';
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    });

    const view = this.network.getView && this.network.getView();
    const vw = view ? view.clientWidth : 1280;
    const vh = view ? view.clientHeight : 720;
    let vRect = null;
    try { vRect = this.network.getViewRect ? this.network.getViewRect() : null; } catch (e) {}
    const zoom = this.network.getZoom ? this.network.getZoom() : 1;
    if (vRect && zoom > 0) {
      const vlx = vRect.x / zoom;
      const vly = vRect.y / zoom;
      const vlw = vw / zoom;
      const vlh = vh / zoom;
      const rx = toMX(vlx);
      const ry = toMY(vly);
      const rw = vlw * scale;
      const rh = vlh * scale;
      ctx.strokeStyle = 'rgba(251,191,36,0.9)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = 'rgba(251,191,36,0.08)';
      ctx.fillRect(rx, ry, rw, rh);
    }
  };

  // P1 #2：分组 overlay 渲染节流到 ~20fps（50ms）——视觉上感知不到差别，
  // 但拖拽 / 缩放期间能省 60%+ 的 innerHTML 重写 + setVisible 工作
  StandaloneBncTwaverTopo.prototype.scheduleTwaverGroupCardUpdate = function () {
    if (this._groupCardScheduled) return;
    this._groupCardScheduled = true;
    const self = this;
    const now = performance.now();
    const lastRun = this._groupCardLastRun || 0;
    const MIN_INTERVAL_MS = 50;
    const delay = Math.max(0, MIN_INTERVAL_MS - (now - lastRun));
    const run = function () {
      self._groupCardScheduled = false;
      self._groupCardLastRun = performance.now();
      try { self.applyGroupCardVisibility(); } catch (e) {}
    };
    if (delay > 0) {
      this._groupCardTimer = window.setTimeout(function () {
        self._groupCardTimer = null;
        self._groupCardFrame = window.requestAnimationFrame(run);
      }, delay);
    } else {
      this._groupCardFrame = window.requestAnimationFrame(run);
    }
  };

  StandaloneBncTwaverTopo.prototype.applyGroupCardVisibility = function () {
    if (!this.box || !this.topoData) return;
    this.applyTopoGroupCollapseState();
    if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
    if (this.network && this.network.validate) this.network.validate();
    this.renderHtmlGroupOverlays();
  };

  StandaloneBncTwaverTopo.prototype.getLogicalRectForElement = function (element) {
    if (!element || !this.network) return null;
    if (element instanceof twaver.Group && element.getRect) {
      try {
        const rect = element.getRect();
        if (rect && Number.isFinite(rect.x) && Number.isFinite(rect.y) && rect.width > 0 && rect.height > 0) {
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        }
      } catch (error) {}
    }
    const center = element.getCenterLocation ? element.getCenterLocation() : element.getLocation && element.getLocation();
    if (!center) return null;
    const size = element.getSize ? element.getSize() : { width: 70, height: 70 };
    const rect = {
      x: center.x - (size.width || 70) / 2,
      y: center.y - (size.height || 70) / 2,
      width: size.width || 70,
      height: size.height || 70
    };
    try {
      if (element instanceof twaver.Node && !(element instanceof twaver.Group)) {
        const parseFontSize = function (font, fallback) {
          const match = String(font || '').match(/(\d+(?:\.\d+)?)px/);
          return match ? Number(match[1]) : fallback;
        };
        const labelPosition = String(element.getStyle && element.getStyle('label.position') || '');
        if (labelPosition.indexOf('bottom') === 0) {
          const labelText = String(element.getName && element.getName() || '');
          const labelFontSize = parseFontSize(element.getStyle && element.getStyle('label.font'), 14);
          const labelGap = Math.max(8, Number(element.getStyle && element.getStyle('label.yoffset')) || 0);
          const labelHeight = labelText ? Math.round(labelFontSize * 1.45) : 0;
          const label2Text = String(element.getStyle && element.getStyle('label2.text') || '');
          const label2FontSize = parseFontSize(element.getStyle && element.getStyle('label2.font'), 10);
          const label2Height = label2Text ? Math.round(label2FontSize * 1.35) + 4 : 0;
          const label2Gap = label2Text ? Math.max(6, Number(element.getStyle && element.getStyle('label2.yoffset')) || 0) : 0;
          const bottomExtra = labelGap + labelHeight + (label2Text ? Math.max(4, label2Gap - labelGap) + label2Height : 0);
          rect.height += bottomExtra;
        }
      }
    } catch (error) {}
    return rect;
  };

  StandaloneBncTwaverTopo.prototype.logicalRectToScreenRect = function (rect) {
    if (!rect || !this.network) return null;
    const zoom = this.network.getZoom ? this.network.getZoom() : 1;
    const viewRect = this.network.getViewRect ? this.network.getViewRect() : { x: 0, y: 0 };
    return {
      x: rect.x * zoom - (viewRect.x || 0),
      y: rect.y * zoom - (viewRect.y || 0),
      width: rect.width * zoom,
      height: rect.height * zoom
    };
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayPadding = function (level) {
    // v82: 各层级 padding 统一为 24 logical — 用户要求"分组和子分组之间的间距保持相同大小"
    const paddingByLevel = [24, 24, 24, 24, 24];
    const logical = paddingByLevel[Math.min(level, paddingByLevel.length - 1)] || 24;
    const minScreenPx = 3 + this.getGroupOverlayBorderWidth(level);
    const zoom = this.network && this.network.getZoom ? (this.network.getZoom() || 1) : 1;
    return Math.max(logical, minScreenPx / Math.max(zoom, 0.05));
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayVerticalPadding = function (level) {
    // v82: 各层级 vertical padding 也统一为 12 logical
    const paddingByLevel = [12, 12, 12, 12, 12];
    const logical = paddingByLevel[Math.min(level, paddingByLevel.length - 1)] || 12;
    const minScreenPx = 4 + this.getGroupOverlayBorderWidth(level);
    const zoom = this.network && this.network.getZoom ? (this.network.getZoom() || 1) : 1;
    return Math.max(logical, minScreenPx / Math.max(zoom, 0.05));
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayBorderWidth = function (level) {
    const widthByLevel = (this._styleTokens && this._styleTokens.group && this._styleTokens.group.borderWidthByLevel) || [2, 2, 1, 1, 1];
    return widthByLevel[Math.min(level, widthByLevel.length - 1)] || 2;
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlaySubgroupPadding = function (level) {
    // 父→子 dashed 边框之间的可视间距。RouteGuard 模式下 IGP 进程组边框加粗到 2px,
    // 间距下限从 5 提到 10 screen px, 防止"子边框紧贴父边框"
    const screenPxByLevel = (this._styleTokens && this._styleTokens.group && this._styleTokens.group.childGapByLevel) || [10, 10, 10, 10, 10];
    const visibleGap = Math.max(10, screenPxByLevel[Math.min(level, screenPxByLevel.length - 1)] || 10);
    const screenPx = visibleGap + this.getGroupOverlayBorderWidth(level);
    const zoom = this.network && this.network.getZoom ? (this.network.getZoom() || 1) : 1;
    return Math.max(1, screenPx / Math.max(zoom, 0.05));
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayTitleGap = function (level) {
    const titleGapByLevel = [0, 0, 0, 0, 0];
    return titleGapByLevel[Math.min(level, titleGapByLevel.length - 1)] || 48;
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayHeaderOuterGap = function () {
    const zoom = this.network && this.network.getZoom ? this.network.getZoom() : 1;
    return this.getGroupOverlayHeaderScreenOuterGap() / Math.max(zoom || 1, 0.1);
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayTitleScale = function () {
    const zoom = this.network && this.network.getZoom ? Number(this.network.getZoom()) || 1 : 1;
    return Math.max(0.52, Math.min(1, zoom / 0.34));
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayHeaderScreenOuterGap = function () {
    const scale = this.getGroupOverlayTitleScale();
    // headerHeight = max(15, round(28*scale)); must be >= headerHeight + ~half-original-gap(9px)
    return Math.max(22, Math.round(37 * scale));
  };

  // 折叠分组卡片的视觉尺寸（逻辑像素），按当前 zoom 反算。
  // auto-layout 的 measureGroup 与 overlay 的 getGroupOverlayLogicalRect
  // 共享这份计算（b882f1a 行为），保证不同层级下边距/格子尺寸都贴合
  // 实际渲染的卡片大小，避免父分组算 bounds 时漏掉外溢、相邻行挤到重叠。
  StandaloneBncTwaverTopo.prototype.getCollapsedCardLogicalSize = function () {
    const zoom = this.network && this.network.getZoom ? (this.network.getZoom() || 1) : 1;
    const titleScale = this.getGroupOverlayTitleScale();
    const iconSize = Math.max(48, Math.round(120 * zoom));
    const labelHeight = Math.max(15, Math.round(20 * titleScale));
    const visualWidth = Math.max(iconSize + 24, 96);
    const visualHeight = iconSize + labelHeight + 6;
    const safeZoom = Math.max(zoom, 0.05);
    return {
      width: visualWidth / safeZoom,
      height: visualHeight / safeZoom
    };
  };

  StandaloneBncTwaverTopo.prototype.expandBoundsByRect = function (bounds, rect) {
    if (!rect) return;
    bounds.minX = Math.min(bounds.minX, rect.x);
    bounds.minY = Math.min(bounds.minY, rect.y);
    bounds.maxX = Math.max(bounds.maxX, rect.x + rect.width);
    bounds.maxY = Math.max(bounds.maxY, rect.y + rect.height);
  };

  /**
   * 该分组是否还存在"可见的后代 point"。所有后代点都被 hideOrphans / setVisible(false)
   * 隐藏时返回 false——这种分组在 layout 里被 buildAutoLayoutPlan.groupHasVisibleContent
   * 跳过、没记录 collapsed center，在 overlay 计算时如果还把它当作有效子分组算进父
   * 分组 bounds，父分组的 dashed 框就会被一个孤立空 group 的"bogus rect"撑大（用户
   * 报告：QDCP001 只剩 3 个小图标但 dashed 框却横跨大半个城市的根因）。
   */
  StandaloneBncTwaverTopo.prototype._overlayGroupHasVisibleDescendant = function (groupId, maps) {
    if (!maps) return true;
    const stack = [groupId];
    const seen = new Set();
    while (stack.length) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      const pts = maps.pointChildrenMap.get(cur) || [];
      for (let i = 0; i < pts.length; i++) {
        const el = this.box && this.box.getDataById(pts[i].pointId);
        if (el && (!el.isVisible || el.isVisible() !== false)) return true;
      }
      const subs = maps.groupChildrenMap.get(cur) || [];
      for (let i = 0; i < subs.length; i++) stack.push(subs[i].pointId);
    }
    return false;
  };

  StandaloneBncTwaverTopo.prototype.getGroupOverlayLogicalRect = function (groupId, maps, groupRecordMap, cache) {
    if (cache.has(groupId)) return cache.get(groupId);
    // 空架子分组（所有后代都被孤立隐藏）→ 返回 null，让父分组在 union bounds 时
    // 把它跳过；否则它的 twaver getRect() fallback 会返回一个 (0,0) 附近的 bogus rect，
    // 把父分组 dashed 框撑大。
    if (!this._overlayGroupHasVisibleDescendant(groupId, maps)) {
      cache.set(groupId, null);
      return null;
    }
    if (this.collapsedGroupCards && this.collapsedGroupCards[groupId]) {
      // 首选：直接用 buildAutoLayoutPlan 在 placeGroup 折叠分支里记录的几何中心
      // （this._collapsedCenters）。这样不依赖 twaver group.getRect()，避免被隐藏
      // 孤立点 / 残留子组的位置带偏（QDCP002/ZZCP001 收缩后跑到画布最左/最右
      // 的根因）。拖动时 beginGroupOverlayDrag.applyMove 会同步把这里的 cx/cy
      // 按 dx/dy 更新，让 overlay 跟手。
      const planned = this._collapsedCenters && this._collapsedCenters.get(groupId);
      if (planned) {
        const expandedRect = {
          x: planned.cx - planned.width / 2,
          y: planned.cy - planned.height / 2,
          width: planned.width,
          height: planned.height
        };
        cache.set(groupId, expandedRect);
        return expandedRect;
      }
      // 兜底：layout plan 里没记录（e.g. 首次进入还没跑 autoLayoutTopology）→
      // 回退到读 twaver group.getRect()。
      const groupElement = this.box && this.box.getDataById('__group__' + groupId);
      const collapsedRect = this.getLogicalRectForElement(groupElement);
      if (collapsedRect) {
        const STABLE_W = 560, STABLE_H = 520;
        const cx = collapsedRect.x + collapsedRect.width / 2;
        const cy = collapsedRect.y + collapsedRect.height / 2;
        const expandedRect = {
          x: cx - STABLE_W / 2,
          y: cy - STABLE_H / 2,
          width: STABLE_W,
          height: STABLE_H
        };
        cache.set(groupId, expandedRect);
        return expandedRect;
      }
    }
    const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    // ★ 隐藏（含 orphan-hide 的）网元不计入分组 bbox——否则分组卡片会留出大块空白区。
    //   getGroupOverlayLogicalRect 递归到子分组时也复用本逻辑，自然连级"瘦身"。
    let visibleChildCount = 0;
    (maps.pointChildrenMap.get(groupId) || []).forEach((point) => {
      const el = this.box && this.box.getDataById(point.pointId);
      if (!el) return;
      if (el.isVisible && el.isVisible() === false) return;
      this.expandBoundsByRect(bounds, this.getLogicalRectForElement(el));
      visibleChildCount++;
    });
    (maps.groupChildrenMap.get(groupId) || []).forEach((childGroup) => {
      const childRect = this.getGroupOverlayLogicalRect(childGroup.pointId, maps, groupRecordMap, cache);
      if (!childRect) return;
      // 历史上这里给 childRect 上方加 headerOuterGap（≥22 屏幕像素 / zoom 的 logical 量）
      // 来"预留 child 头部标题渲染空间"。但标题实际由 CSS 负 top 渲染在 dashed 框
      // 外部，并不真正占用父分组内部空间——这个上撑反而把父分组的 rect 撑得过高，
      // 在低 zoom 下吃光跨行间距、与上方同级分组 rect 重叠（用户报告：MAR 分组顶
      // 边与 UP/UMER/MER 底边重叠）。设为 0 不再上撑；标题继续画在 dashed 框外，
      // 上下相邻 rect 之间的跨行 layout gap（wrappedRowGapY + headerGap）足够容纳。
      const headerOuterGap = 0;
      this.expandBoundsByRect(bounds, {
        x: childRect.x,
        y: childRect.y - headerOuterGap,
        width: childRect.width,
        height: childRect.height + headerOuterGap
      });
      visibleChildCount++;
    });
    if (!Number.isFinite(bounds.minX) || visibleChildCount === 0) {
      cache.set(groupId, null);
      return null;
    }
    const level = this.getGroupLevel(groupId);
    const hasDirectPoints = (maps.pointChildrenMap.get(groupId) || []).length > 0;
    const hasChildGroups = (maps.groupChildrenMap.get(groupId) || []).length > 0;
    const subgroupOnly = hasChildGroups && !hasDirectPoints;
    const padding = subgroupOnly
      ? this.getGroupOverlaySubgroupPadding(level)
      : this.getGroupOverlayPadding(level);
    const verticalPadding = subgroupOnly
      ? this.getGroupOverlaySubgroupPadding(level)
      : this.getGroupOverlayVerticalPadding(level);
    const titleGap = this.getGroupOverlayTitleGap(level);
    const rect = {
      x: bounds.minX - padding,
      y: bounds.minY - verticalPadding - titleGap,
      width: bounds.maxX - bounds.minX + padding * 2,
      height: bounds.maxY - bounds.minY + verticalPadding * 2 + titleGap
    };
    // 顶层 city 高度对齐：让"呈现 2/3 级"和"全部展开"下的地市分组卡片高度一致。
    //   _cityExpandedHeights 是 buildAutoLayoutPlan 阶段按"假装全部展开"测出的城市
    //   block 高度。当前 union 高度比目标小时，向上下各补一半，使内容在城市卡片里
    //   垂直居中——atom 收缩比例自然保持一致（atom 自身尺寸不变，只是被居中放置）。
    const groupRec = groupRecordMap.get(groupId);
    const isCity = !groupRec || !groupRec.pPointId || groupRec.pPointId === (this.topoData && this.topoData.fullVgId);
    if (isCity && this._cityExpandedHeights && this._cityExpandedHeights.has(groupId)) {
      const targetH = this._cityExpandedHeights.get(groupId);
      if (targetH > rect.height) {
        const extra = targetH - rect.height;
        rect.y -= extra / 2;
        rect.height = targetH;
      }
    }
    cache.set(groupId, rect);
    return rect;
  };

  StandaloneBncTwaverTopo.prototype.getGroupDescendantElements = function (groupId, groupChildrenMap, pointChildrenMap) {
    const result = [];
    const visit = (currentId) => {
      (groupChildrenMap.get(currentId) || []).forEach((childGroup) => visit(childGroup.pointId));
      (pointChildrenMap.get(currentId) || []).forEach((point) => {
        const element = this.box && this.box.getDataById(point.pointId);
        if (element) result.push(element);
      });
    };
    visit(groupId);
    return result;
  };

  StandaloneBncTwaverTopo.prototype.buildGroupRelationshipMaps = function () {
    const groupChildrenMap = new Map();
    const pointChildrenMap = new Map();
    (this.topoData && this.topoData.nodes || []).forEach(function (group) {
      const parentId = group.pPointId || '';
      if (!groupChildrenMap.has(parentId)) groupChildrenMap.set(parentId, []);
      groupChildrenMap.get(parentId).push(group);
    });
    (this.topoData && this.topoData.points || []).forEach(function (point) {
      const parentId = point.pPointId || '';
      if (!pointChildrenMap.has(parentId)) pointChildrenMap.set(parentId, []);
      pointChildrenMap.get(parentId).push(point);
    });
    return { groupChildrenMap: groupChildrenMap, pointChildrenMap: pointChildrenMap };
  };

  StandaloneBncTwaverTopo.prototype.getGroupDescendantPointIds = function (groupId, groupChildrenMap, pointChildrenMap) {
    const ids = new Set();
    const visit = (currentId) => {
      (pointChildrenMap.get(currentId) || []).forEach(function (point) { ids.add(point.pointId); });
      (groupChildrenMap.get(currentId) || []).forEach(function (childGroup) { visit(childGroup.pointId); });
    };
    visit(groupId);
    return ids;
  };

  StandaloneBncTwaverTopo.prototype.hasCollapsedGroupAncestor = function (groupId, groupRecordMap) {
    let current = groupRecordMap.get(groupId);
    while (current && current.pPointId) {
      const parentId = current.pPointId;
      if (this.collapsedGroupCards[parentId]) return true;
      current = groupRecordMap.get(parentId);
    }
    return false;
  };

  /**
   * 计算"当前需要被孤立网元过滤掉"的点 ID 集合。规则与 buildAutoLayoutPlan /
   * applyTopoGroupCollapseState 中 orphan 判定保持一致：
   *   - hideOrphans 开关关 → 返回空集合（什么都不过滤）
   *   - 开 → 没有任何 link 且不属于云资源池四件套（DCGW/FW/SW/HOST）的点 = 孤立
   * 所有需要"按孤立隐藏过滤"的 UI 面（左侧导航 tab、计数、告警弹窗、性能视图、
   * 流量视图、搜索、分组统计…）都走这一份 Set，保证语义一致。
   * 结果按 topoVersion 缓存，避免重复扫描。
   */
  StandaloneBncTwaverTopo.prototype.getHiddenOrphanPointIds = function () {
    if (!this._hideOrphans || !this.topoData) return new Set();
    const ver = this._topoVersion || 0;
    if (this._hiddenOrphanCache && this._hiddenOrphanCache.ver === ver && this._hiddenOrphanCache.hideOrphans === this._hideOrphans) {
      return this._hiddenOrphanCache.set;
    }
    const linkedIds = new Set();
    const note = function (id) { if (id) linkedIds.add(id); };
    (this.topoData.links || []).forEach(function (l) {
      note(l.fId || l.fromId || l.sourceId || l.aPointId);
      note(l.tId || l.toId || l.targetId || l.zPointId);
      (l.sameLinks || []).forEach(function (sl) {
        note(sl.fId || sl.fromId || sl.sourceId || sl.aPointId);
        note(sl.tId || sl.toId || sl.targetId || sl.zPointId);
      });
      (l.diffLinks || []).forEach(function (dl) {
        note(dl.fId || dl.fromId || dl.sourceId || dl.aPointId);
        note(dl.tId || dl.toId || dl.targetId || dl.zPointId);
      });
    });
    const orphans = new Set();
    (this.topoData.points || []).forEach(function (p) {
      if (linkedIds.has(p.pointId)) return;
      const uc = p.userCarrying || {};
      const isPoolMember = !!(uc.isDCGW || uc.isFW || uc.isSW || uc.isHOST);
      if (isPoolMember) return;
      orphans.add(p.pointId);
    });
    this._hiddenOrphanCache = { ver: ver, hideOrphans: this._hideOrphans, set: orphans };
    return orphans;
  };

  /**
   * 输入点数组 → 移除当前应被孤立隐藏的点。供左侧 tab、告警/性能视图、搜索结果共用。
   */
  StandaloneBncTwaverTopo.prototype.filterVisiblePoints = function (points) {
    const orphans = this.getHiddenOrphanPointIds();
    if (!orphans.size) return points || [];
    return (points || []).filter(function (p) {
      return !orphans.has(p && p.pointId);
    });
  };

  /**
   * 输入 link 数组 → 移除两端任意一端被孤立隐藏的 link（实际上孤立点没有 link，所以
   * 大多数情况下不会过滤掉任何 link，但保留这个 helper 用于上游链接合并 / 拼接的边界
   * 安全；同时 sameLinks/diffLinks 的端点也一起检查）。
   */
  StandaloneBncTwaverTopo.prototype.filterVisibleLinks = function (links) {
    const orphans = this.getHiddenOrphanPointIds();
    if (!orphans.size) return links || [];
    const isOrphan = function (id) { return id && orphans.has(id); };
    return (links || []).filter(function (l) {
      const a = l.fId || l.fromId || l.sourceId || l.aPointId;
      const b = l.tId || l.toId || l.targetId || l.zPointId;
      if (isOrphan(a) || isOrphan(b)) return false;
      const sl = (l.sameLinks || []).every(function (s) {
        return !isOrphan(s.fId || s.fromId || s.sourceId || s.aPointId)
          && !isOrphan(s.tId || s.toId || s.targetId || s.zPointId);
      });
      if (!sl) return false;
      return true;
    });
  };

  StandaloneBncTwaverTopo.prototype.applyTopoGroupCollapseState = function () {
    if (!this.box || !this.topoData) return;
    // Collapse/expand is handled by Twaver Group itself.  We only clear any
    // legacy manual visibility flags, then sync the desired expanded state.
    // ★ 但是！如果设计规则里"隐藏孤立网元"为 on，孤立点要保持隐藏——
    //    不能盲目把所有点 setVisible(true)，否则会撤销 initTopoNodes 的 orphan-hide。
    const links = (this.topoData.links || []);
    const linkedIds = new Set();
    const note = function (id) { if (id) linkedIds.add(id); };
    links.forEach(function (l) {
      note(l.fId || l.fromId || l.sourceId || l.aPointId);
      note(l.tId || l.toId   || l.targetId || l.zPointId);
      (l.sameLinks || []).forEach(function (sl) {
        note(sl.fId || sl.fromId || sl.sourceId || sl.aPointId);
        note(sl.tId || sl.toId   || sl.targetId || sl.zPointId);
      });
      (l.diffLinks || []).forEach(function (dl) {
        note(dl.fId || dl.fromId || dl.sourceId || dl.aPointId);
        note(dl.tId || dl.toId   || dl.targetId || dl.zPointId);
      });
    });
    const hideOrphans = !!this._hideOrphans;
    // pPointId 索引，判断"祖先是否折叠"。v54 起策略变成：所有元素始终 setVisible(true)，
    // 嵌套折叠让 Twaver 自己处理——只对"最外层折叠分组"调 setExpanded(false)，更深处
    // 的（也在 collapsedGroupCards 里的）嵌套分组反而 setExpanded(true)。Twaver 看到
    // 父级 collapsed=false 时自然只显示父级图标、藏掉所有后代，这样：
    //   - applyInitialViewport 能从 point 元素拿到合法 bounds（v52 全隐藏后 bounds 为空，
    //     导致呈现 1/2 级时城市虚线框消失、只剩 1 个城市出现的故障）
    //   - 嵌套折叠图标不会和外层折叠图标同时渲染、散落到画布
    const groupRecordMap = new Map((this.topoData.nodes || []).map(function (g) { return [g.pointId, g]; }));
    const hasCollapsedAncestor = (gid) => {
      let cur = groupRecordMap.get(gid);
      while (cur && cur.pPointId) {
        if (this.collapsedGroupCards[cur.pPointId]) return true;
        cur = groupRecordMap.get(cur.pPointId);
      }
      return false;
    };
    (this.topoData.points || []).forEach((point) => {
      const element = this.box.getDataById(point.pointId);
      if (!element || !element.setVisible) return;
      const isOrphan = !linkedIds.has(point.pointId);
      const uc = point.userCarrying || {};
      const isPoolMember = !!(uc.isDCGW || uc.isFW || uc.isSW || uc.isHOST);
      // 只保留孤立隐藏；嵌套折叠由 Twaver 自己处理（父分组 collapsed=true 时它会自动
      // 视觉藏掉所有后代）。这样保证 applyInitialViewport 还能从点元素的 location 拿到
      // 合法的 graph bounds，初始化 zoom / viewRect 不会跑飞。
      const wantVisible = !(isOrphan && hideOrphans && !isPoolMember);
      element.setVisible(wantVisible);
      try { element.setStyle && element.setStyle('visible', wantVisible); } catch (error) {}
    });
    (this.topoLinkObj || []).forEach(function (link) {
      if (link && link.setVisible) link.setVisible(true);
      try { if (link && link.setStyle) link.setStyle('visible', true); } catch (error) {}
    });
    // 用 pPointId 链建 group → children 索引；判断"分组所有后代点是否都被孤立隐藏"
    const groupKids = new Map();
    (this.topoData.nodes || []).forEach(function (g) {
      const pid = g.pPointId || '';
      if (!groupKids.has(pid)) groupKids.set(pid, []);
      groupKids.get(pid).push(g);
    });
    const pointKids = new Map();
    (this.topoData.points || []).forEach(function (p) {
      const pid = p.pPointId || '';
      if (!pointKids.has(pid)) pointKids.set(pid, []);
      pointKids.get(pid).push(p);
    });
    const groupHasVisibleDescCache = new Map();
    const groupHasVisibleDescendant = (gid) => {
      if (groupHasVisibleDescCache.has(gid)) return groupHasVisibleDescCache.get(gid);
      const stack = [gid];
      const seen = new Set();
      while (stack.length) {
        const cur = stack.pop();
        if (seen.has(cur)) continue;
        seen.add(cur);
        const pts = pointKids.get(cur) || [];
        for (let i = 0; i < pts.length; i++) {
          const el = this.box.getDataById(pts[i].pointId);
          if (el && (!el.isVisible || el.isVisible() !== false)) {
            groupHasVisibleDescCache.set(gid, true);
            return true;
          }
        }
        const subs = groupKids.get(cur) || [];
        for (let i = 0; i < subs.length; i++) stack.push(subs[i].pointId);
      }
      groupHasVisibleDescCache.set(gid, false);
      return false;
    };
    (this.topoData.nodes || []).forEach((group) => {
      const groupElement = this.box.getDataById('__group__' + group.pointId);
      if (!groupElement) return;
      const collapsed = !!this.collapsedGroupCards[group.pointId];
      const ancestorCollapsed = hasCollapsedAncestor(group.pointId);
      // 只把"最外层折叠分组"标 collapsed=true；嵌套深处也在 collapsedGroupCards 里
      // 的分组反而 expanded=true。Twaver 看到父级 collapsed=true 时会一并把这些深处
      // 后代视觉吞掉，不会再叠出散落的子图标。
      const twaverShouldCollapse = collapsed && !ancestorCollapsed;
      // 如果该分组所有后代点都被孤立隐藏（hideOrphans 移走的）→ 整个 group 也隐藏，
      // 否则 Twaver 还会渲染一个空 group 的折叠图标飘在画布角落（用户报告：呈现 3
      // 级下 QDCP001/FW 之类的空架子还出现）。
      const hasVisible = groupHasVisibleDescendant(group.pointId);
      if (groupElement.setVisible) groupElement.setVisible(hasVisible);
      const currentlyExpanded = groupElement.isExpanded ? !!groupElement.isExpanded() : true;
      const desiredExpanded = !twaverShouldCollapse;
      if (groupElement.setExpanded && currentlyExpanded !== desiredExpanded) {
        groupElement.setExpanded(desiredExpanded);
      }
    });
  };

  StandaloneBncTwaverTopo.prototype.toggleTopoGroupCard = function (groupId) {
    if (!groupId) return;
    const groupElement = this.box && this.box.getDataById('__group__' + groupId);
    const currentlyExpanded = groupElement && groupElement.isExpanded ? !!groupElement.isExpanded() : !this.collapsedGroupCards[groupId];
    const nextExpanded = !currentlyExpanded;
    // 用动画方式展开/收缩：周边元素被平滑撑开 / 拉近，比瞬间跳变更友好
    this.animateLayoutTransition(() => {
      this.collapsedGroupCards[groupId] = !nextExpanded;
      if (groupElement && groupElement.setVisible) groupElement.setVisible(true);
      if (groupElement && groupElement.setExpanded) groupElement.setExpanded(nextExpanded);
      this.autoLayoutTopology({ silent: true });
    });
  };

  StandaloneBncTwaverTopo.prototype.handleGroupOverlayMouseDown = function (event) {
    if (event.target && event.target.closest && event.target.closest('.bnc-group-overlay-toggle')) return;
    const headerHandle = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-drag-handle');
    const edgeHandle = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-edge');
    const handle = headerHandle || edgeHandle;
    if (!handle || !this.box || !this.network) return;
    const groupId = handle.getAttribute('data-group-id');
    if (!groupId) return;
    if (event.detail >= 2) {
      event.preventDefault();
      event.stopPropagation();
      this.toggleTopoGroupCard(groupId);
      return;
    }
    this.beginGroupOverlayDrag(event, groupId, handle);
  };

  StandaloneBncTwaverTopo.prototype.handleTwaverViewMouseDownForGroupDrag = function (event) {
    if (!this.box || !this.network || !this.$refs.groupOverlayLayer) return;
    if (event.button !== 0) return;
    const element = this.network.getElementAt ? this.network.getElementAt(event) : null;
    if (element && !(window.twaver && element instanceof twaver.Group)) return;
    const groupId = this.findGroupOverlayAtClientPoint(event.clientX, event.clientY);
    if (!groupId) return;
    this.beginGroupOverlayDrag(event, groupId, this.findGroupOverlayCardById(groupId));
  };

  StandaloneBncTwaverTopo.prototype.findGroupOverlayCardById = function (groupId) {
    if (!this.$refs.groupOverlayLayer) return null;
    const cards = Array.prototype.slice.call(this.$refs.groupOverlayLayer.querySelectorAll('.bnc-group-overlay-card'));
    return cards.find(function (card) { return card.getAttribute('data-group-id') === groupId; }) || null;
  };

  StandaloneBncTwaverTopo.prototype.findGroupOverlayAtClientPoint = function (clientX, clientY) {
    if (!this.$refs.groupOverlayLayer) return null;
    const cards = Array.prototype.slice.call(this.$refs.groupOverlayLayer.querySelectorAll('.bnc-group-overlay-card'));
    let match = null;
    let matchArea = Infinity;
    cards.forEach(function (card) {
      const rect = card.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return;
      const area = Math.max(1, rect.width * rect.height);
      if (area < matchArea) {
        match = card;
        matchArea = area;
      }
    });
    return match ? match.getAttribute('data-group-id') : null;
  };

  StandaloneBncTwaverTopo.prototype.beginGroupOverlayDrag = function (event, groupId, handle) {
    if (!groupId || !this.box || !this.network) return;
    const maps = this.buildGroupRelationshipMaps();
    const descendants = this.getGroupDescendantElements(groupId, maps.groupChildrenMap, maps.pointChildrenMap);
    if (!descendants.length) return;
    event.preventDefault();
    event.stopPropagation();
    if (handle && handle.classList) handle.classList.add('dragging');
    const draggingCard = handle && handle.closest ? handle.closest('.bnc-group-overlay-card') : null;
    if (draggingCard) draggingCard.classList.add('dragging');
    const zoom = this.network.getZoom ? this.network.getZoom() : 1;
    const startX = event.clientX;
    const startY = event.clientY;
    const startLocations = descendants.map(function (element) {
      const location = element.getCenterLocation ? element.getCenterLocation() : element.getLocation();
      return { element: element, x: location.x, y: location.y };
    });
    const pointMap = new Map((this.topoData.points || []).map(function (point) { return [point.pointId, point]; }));
    // 折叠分组的 overlay 中心读自 this._collapsedCenters；拖动期间要同步更新，
    // 否则 overlay 看起来"卡住不动"——内部 twaver 元素其实在跟手移动，但 overlay
    // 渲染读取的还是 buildAutoLayoutPlan 落子时的旧中心。
    // 记录被拖动的分组（含其折叠后代分组）的起始 center。
    const startCollapsedCenters = new Map();
    const collectCollapsedSelfAndDescendants = (gid) => {
      if (this._collapsedCenters && this._collapsedCenters.has(gid)) {
        const c = this._collapsedCenters.get(gid);
        startCollapsedCenters.set(gid, { cx: c.cx, cy: c.cy, width: c.width, height: c.height });
      }
      (maps.groupChildrenMap.get(gid) || []).forEach((cg) => collectCollapsedSelfAndDescendants(cg.pointId));
    };
    collectCollapsedSelfAndDescendants(groupId);
    let frame = null;
    let lastEvent = event;
    const applyMove = () => {
      frame = null;
      const dx = (lastEvent.clientX - startX) / zoom;
      const dy = (lastEvent.clientY - startY) / zoom;
      startLocations.forEach((item) => {
        // 拖动中保留亚像素 → 边框 / 链路与子节点同精度，不再"抖一像素"
        const nx = item.x + dx;
        const ny = item.y + dy;
        if (item.element.setCenterLocation) item.element.setCenterLocation({ x: nx, y: ny });
        else item.element.setLocation(nx, ny);
        const point = pointMap.get(item.element.getId && item.element.getId());
        if (point) {
          point.x = nx;
          point.y = ny;
        }
      });
      // 同步移动折叠后代分组的 _collapsedCenters，让 overlay 跟手
      if (this._collapsedCenters) {
        startCollapsedCenters.forEach((start, gid) => {
          this._collapsedCenters.set(gid, {
            cx: start.cx + dx,
            cy: start.cy + dy,
            width: start.width,
            height: start.height
          });
          // 同步把 twaver group 元素本身挪到新中心。否则 twaver 折叠分组的链路自动
          // 重路由仍指向旧的 group center，导致拖动一个折叠城市后，从其他城市连过来
          // 的 link 端点滞留在 city 原始位置（用户报告"级别 1 连线还有断的"根因——
          // 内部 point 跟手移动了但 group center 没更新）。
          const gel = this.box && this.box.getDataById('__group__' + gid);
          if (gel && gel.setCenterLocation) {
            try { gel.setCenterLocation({ x: start.cx + dx, y: start.cy + dy }); } catch (e) {}
          }
        });
      }
      // 强制 twaver 重算 link path：折叠分组的链路通过 getFromAgent/getToAgent
      // 拿到的"代理节点"中心受 group bounds 影响，bounds 又由 children 自动派生，
      // 必须 invalidate + validate 才会按新的 children 位置重排链路端点。否则会
      // 出现"内部 point 跟手移动了，链路端点仍指向旧分组中心、在画布上像断在
      // 空中"的现象（用户报告"级别 1 连线还有断的"的根因）。
      try { if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs(); } catch (e) {}
      try {
        if (this.box && this.box.forEach) {
          this.box.forEach(function (el) {
            if (window.twaver && el instanceof twaver.Link && el.invalidateUI) {
              try { el.invalidateUI(); } catch (e) {}
            }
          });
        }
      } catch (e) {}
      try { if (this.network && this.network.validate) this.network.validate(); } catch (e) {}
      // 拖动会话绕过 50ms 节流：直接同步重排 group overlay，让边框 60fps 跟手
      try { this.renderHtmlGroupOverlays(); } catch (e) {}
    };
    const onMove = (moveEvent) => {
      lastEvent = moveEvent;
      if (!frame) frame = window.requestAnimationFrame(applyMove);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove, true);
      window.removeEventListener('mouseup', onUp, true);
      if (frame) {
        window.cancelAnimationFrame(frame);
        applyMove();
      }
      // drag end：落定到整数 logical 坐标，避免亚像素持久化到 localStorage / 后续比较
      startLocations.forEach((item) => {
        const loc = item.element.getCenterLocation ? item.element.getCenterLocation() : null;
        if (!loc) return;
        const fx = Math.round(loc.x), fy = Math.round(loc.y);
        if (item.element.setCenterLocation) item.element.setCenterLocation({ x: fx, y: fy });
        const point = pointMap.get(item.element.getId && item.element.getId());
        if (point) { point.x = fx; point.y = fy; }
      });
      if (handle && handle.classList) handle.classList.remove('dragging');
      if (draggingCard) draggingCard.classList.remove('dragging');
      this.scheduleTwaverGroupCardUpdate();
    };
    window.addEventListener('mousemove', onMove, true);
    window.addEventListener('mouseup', onUp, true);
  };

  StandaloneBncTwaverTopo.prototype.handleGroupOverlayDoubleClick = function (event) {
    if (event.target && event.target.closest && event.target.closest('.bnc-group-overlay-toggle')) return;
    const header = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-drag-handle');
    const edge = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-edge');
    // 折叠态：整张卡片可点（含图标 / label 区），双击任意位置也能展开
    const collapsedCard = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-card.collapsed');
    const handle = header || edge || collapsedCard;
    if (!handle) return;
    event.preventDefault();
    event.stopPropagation();
    this.toggleTopoGroupCard(handle.getAttribute('data-group-id'));
  };

  StandaloneBncTwaverTopo.prototype.handleTwaverViewDoubleClickForGroupToggle = function (event) {
    if (!this.network || !this.$refs.groupOverlayLayer) return false;
    const element = this.network.getElementAt ? this.network.getElementAt(event) : null;
    if (element instanceof twaver.Node && !(element instanceof twaver.Group)) return false;
    if (element instanceof twaver.Link) return false;
    const groupId = this.findGroupOverlayAtClientPoint(event.clientX, event.clientY);
    if (!groupId) return false;
    event.preventDefault();
    event.stopPropagation();
    this.toggleTopoGroupCard(groupId);
    return true;
  };

  StandaloneBncTwaverTopo.prototype.handleGroupOverlayWheel = function (event) {
    if (!this.network || !this.$refs.canvas) return;
    event.preventDefault();
    event.stopPropagation();
    const currentZoom = this.network.getZoom ? Number(this.network.getZoom()) || 1 : 1;
    const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
    const nextZoom = Math.max(MIN_TOPO_ZOOM, Math.min(2.5, currentZoom * factor));
    if (Math.abs(nextZoom - currentZoom) < 0.001) return;
    const canvasRect = this.$refs.canvas.getBoundingClientRect();
    const screenX = event.clientX - canvasRect.left;
    const screenY = event.clientY - canvasRect.top;
    const viewRect = this.network.getViewRect ? this.network.getViewRect() : { x: 0, y: 0 };
    const logicalX = (screenX + (viewRect.x || 0)) / currentZoom;
    const logicalY = (screenY + (viewRect.y || 0)) / currentZoom;
    if (this.network.setZoom) this.network.setZoom(nextZoom, false);
    if (this.network.setViewRect) {
      const view = this.network.getView && this.network.getView();
      const viewWidth = view && view.clientWidth ? view.clientWidth : canvasRect.width;
      const viewHeight = view && view.clientHeight ? view.clientHeight : canvasRect.height;
      this.network.setViewRect(
        Math.max(0, logicalX * nextZoom - screenX),
        Math.max(0, logicalY * nextZoom - screenY),
        viewWidth,
        viewHeight
      );
    }
    this.zoom = nextZoom;
    this.scheduleTwaverGroupCardUpdate();
  };

  StandaloneBncTwaverTopo.prototype.renderHtmlGroupOverlays = function () {
    if (!this.$refs.groupOverlayLayer || !this.box || !this.topoData) return;
    const view = this.network && this.network.getView && this.network.getView();
    const viewWidth = view && view.clientWidth ? view.clientWidth : Infinity;
    const viewHeight = view && view.clientHeight ? view.clientHeight : Infinity;
    const groups = this.topoData.nodes || [];
    if (!groups.length) {
      this.$refs.groupOverlayLayer.innerHTML = '';
      return;
    }
    const maps = this.buildGroupRelationshipMaps();
    const groupRecordMap = new Map(groups.map(function (group) { return [group.pointId, group]; }));
    const groupRectCache = new Map();
    // ── 顶层地市卡片高度对齐：先一次性计算所有 city rect，取 min(top) / max(height)
    //    然后回写每个 city 的 rect，使所有城市视觉高度一致、顶部对齐 ──
    const fullVgIdForOverlay = this.topoData.fullVgId;
    const cityGroups = groups.filter(function (g) {
      return (!g.pPointId || g.pPointId === fullVgIdForOverlay);
    });
    let cityNormalizedTop = null;
    let cityNormalizedHeight = null;
    if (cityGroups.length > 1) {
      const cityRects = [];
      cityGroups.forEach((g) => {
        if (this.hasCollapsedGroupAncestor(g.pointId, groupRecordMap)) return;
        if (this.collapsedGroupCards && this.collapsedGroupCards[g.pointId]) return;
        const r = this.getGroupOverlayLogicalRect(g.pointId, maps, groupRecordMap, groupRectCache);
        if (r) cityRects.push(r);
      });
      if (cityRects.length > 1) {
        cityNormalizedTop = cityRects.reduce(function (m, r) { return Math.min(m, r.y); }, Infinity);
        const maxBottom = cityRects.reduce(function (m, r) { return Math.max(m, r.y + r.height); }, -Infinity);
        cityNormalizedHeight = maxBottom - cityNormalizedTop;
        // 回写到 cache：所有 city 用统一 y/height
        cityGroups.forEach((g) => {
          const cached = groupRectCache.get(g.pointId);
          if (cached) {
            cached.y = cityNormalizedTop;
            cached.height = cityNormalizedHeight;
            groupRectCache.set(g.pointId, cached);
          }
        });
      }
    }
    // 兄弟分组最小可视间距：低 zoom + 大 overlay padding 下，相邻 sibling 的 dashed 框
    // 可能首尾相接甚至重叠（content 之间的逻辑间距被双边 overlay padding 吃光）。
    // 先把所有可见 group 的 rect 计算/缓存好，再对同一父级下水平 / 垂直相邻的兄弟
    // 各自向中心收缩"半个亏空"，确保任意两个兄弟的可视边距 ≥ 3 屏幕像素。
    // 收缩时不能把任何 rect 压到比其 header 标签 + 切换按钮所需宽度还窄，否则原本
    // 完整的分组标题（例 "DCGW"）会在初始低 zoom 下被 CSS ellipsis 截成 "D…"。
    groups.forEach((g) => {
      if (this.hasCollapsedGroupAncestor(g.pointId, groupRecordMap)) return;
      this.getGroupOverlayLogicalRect(g.pointId, maps, groupRecordMap, groupRectCache);
    });
    // 用户要求：不管缩放比例多少，同级分组卡片之间至少保留视觉间距。
    //   - 全部展开（_displayLevel == null）：> 3 屏幕像素（用 4 作下限）
    //   - 其它级别（呈现 1/2/3 级）：≥ 2 屏幕像素
    // 实现：按"当前 zoom"算 minGapLogical = minGapScreen / zoom。重缩放时
    // renderHtmlGroupOverlays 会重跑，shrink 阈值随之更新——这就是"恒定 N screen px"
    // 的效果。
    const _displayLevelForGap = this._displayLevel;
    const _isExpandAllForGap  = _displayLevelForGap == null;
    const minGapScreen = _isExpandAllForGap ? 4 : 2;
    const zoomForGap = this.network && this.network.getZoom ? (this.network.getZoom() || 1) : 1;
    const safeZoom = Math.max(zoomForGap, 0.05);
    const minGapLogical = minGapScreen / safeZoom;
    // labelFloorZoom 仍按 MIN_FIT_ZOOM 算，保证最低 zoom 时标签宽度 floor 不会被 shrink
    // 收缩到无法显示。
    const sizingZoom = MIN_FIT_ZOOM;
    const labelFloorZoom = sizingZoom;
    const titleScaleForGap = this.getGroupOverlayTitleScale();
    const labelFontSizeForGap = Math.max(9, Math.round(14 * titleScaleForGap));
    const labelPadXForGap = Math.max(4, Math.round(8 * titleScaleForGap));
    const headerSideForGap = Math.max(4, Math.round(8 * titleScaleForGap));
    const headerGapForGap = Math.max(3, Math.round(6 * titleScaleForGap));
    const toggleSizeForGap = Math.max(12, Math.round(20 * titleScaleForGap));
    // 用 Canvas 实测加粗 sans-serif 下的标签宽度——按"字符 × 系数"估算时全大写
    // ASCII（DCGW / UMER / MCR）实际渲染宽度偏大，估算结果偏小，inflate 后仍装不下。
    let labelMeasureCtx = null;
    try {
      const c = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
      labelMeasureCtx = c ? c.getContext('2d') : null;
      if (labelMeasureCtx) labelMeasureCtx.font = '700 ' + labelFontSizeForGap + 'px sans-serif';
    } catch (e) { labelMeasureCtx = null; }
    const computeLabelMinScreen = (group) => {
      const name = getGroupShortName((group && group.pointName) || '');
      if (labelMeasureCtx) {
        const textWidth = labelMeasureCtx.measureText(name).width;
        return Math.ceil(2 * headerSideForGap + toggleSizeForGap + headerGapForGap + textWidth + 2 * labelPadXForGap + 6);
      }
      const textWidth = Array.from(name).reduce(function (w, ch) {
        return w + (/[ -ÿ]/.test(ch) ? labelFontSizeForGap * 0.62 : labelFontSizeForGap);
      }, 0);
      // Fallback (canvas 不可用)：使用更宽的 0.75 系数（全大写 ASCII 偏宽）+ 6px slack
      // 2 * headerSide + toggle + headerGap + label (text + 2 * labelPadX) + 6px slack
      return Math.ceil(2 * headerSideForGap + toggleSizeForGap + headerGapForGap + textWidth * 1.21 + 2 * labelPadXForGap + 6);
    };
    // 折叠分组的 rect 是基于实际 group element 中心计算的，渲染时图标位置直接由
    // rect 决定——一旦被 shrink/inflate 改动，折叠图标视觉上就会"跳"。这里建一份
    // 折叠分组的 id 集合，下面的 shrink / inflate 都跳过它们。
    const collapsedGroupIds = new Set();
    if (this.collapsedGroupCards) {
      Object.keys(this.collapsedGroupCards).forEach((gid) => {
        if (this.collapsedGroupCards[gid]) collapsedGroupIds.add(gid);
      });
    }
    const minWidthLogicalById = new Map();
    groups.forEach((g) => {
      if (!groupRectCache.has(g.pointId)) return;
      if (collapsedGroupIds.has(g.pointId)) return;
      minWidthLogicalById.set(g.pointId, computeLabelMinScreen(g) / labelFloorZoom);
    });
    const self = this;
    // 把折叠 atom 的 _collapsedCenters 与 twaver group 元素一起按 (dx, dy) 平移，
    // 保证 dashed 框 / 图标 / 链路代理中心三者一致。非折叠分组（普通子组）的 rect
    // 直接 mutate 即可，icon 位置由 children bounds 派生，自然跟随。
    const moveCollapsedCenter = (id, dx, dy) => {
      if (!self._collapsedCenters || !self._collapsedCenters.has(id)) return;
      const c = self._collapsedCenters.get(id);
      const nc = { cx: c.cx + dx, cy: c.cy + dy, width: c.width, height: c.height };
      self._collapsedCenters.set(id, nc);
      const gel = self.box && self.box.getDataById('__group__' + id);
      if (gel && gel.setCenterLocation) {
        try { gel.setCenterLocation({ x: nc.cx, y: nc.cy }); } catch (e) {}
      }
    };
    const shrinkSiblings = (childIds) => {
      const items = childIds.map((id) => {
        const r = groupRectCache.get(id);
        if (!r) return null;
        const collapsed = collapsedGroupIds.has(id);
        const lvl = self.getGroupLevel(id);
        // 非折叠分组的 rect 由 content bounds + 各边 overlay padding 组成；从任一边
        // 缩进 ≤ padding 仍能保留 content，超过 padding 就会让 dashed 框小于内部
        // 内容（用户报告：MAR 卡片右边被收得太狠，子分组 1048682 漏出 MAR 框外）。
        // 把 maxShrinkPerSide 钳在该层级的 overlay padding 上，保证 dashed 框始终包
        // 住 children。
        const padX = collapsed ? 0 : self.getGroupOverlayPadding(lvl);
        const padY = collapsed ? 0 : self.getGroupOverlayVerticalPadding(lvl);
        return {
          id: id,
          rect: r,
          collapsed: collapsed,
          minWidth: collapsed ? r.width : (minWidthLogicalById.get(id) || 0),
          maxShrinkX: padX,
          maxShrinkY: padY
        };
      }).filter(Boolean);
      if (items.length < 2) return;
      const sx = items.slice().sort((a, b) => a.rect.x - b.rect.x);
      for (let i = 0; i < sx.length - 1; i++) {
        const aIt = sx[i], bIt = sx[i + 1];
        const a = aIt.rect, b = bIt.rect;
        const yOverlap = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        if (yOverlap <= 0) continue;
        const gap = b.x - (a.x + a.width);
        if (gap >= minGapLogical) continue;
        const wantHalf = (minGapLogical - gap) / 2;
        if (aIt.collapsed && bIt.collapsed) {
          // 双折叠 atom：左原子整体左移 half，右原子整体右移 half；两边连带 _collapsedCenters
          a.x -= wantHalf;
          moveCollapsedCenter(aIt.id, -wantHalf, 0);
          b.x += wantHalf;
          moveCollapsedCenter(bIt.id, wantHalf, 0);
          continue;
        }
        // 至少一边可收缩 width 的情况：按各自 room 决定 half。
        //   - labelRoom：rect 不能压到 label 最小宽度以下
        //   - padRoom：rect 不能从边缘缩进超过本层 overlay padding，否则 dashed 框
        //     就比 children bounds 还小，子分组会"漏出"父分组（用户报告：MAR 框
        //     右边被收狠了，1048682 漏出来）
        const aLabelRoom = aIt.collapsed ? 0 : Math.max(0, a.width - aIt.minWidth);
        const bLabelRoom = bIt.collapsed ? 0 : Math.max(0, b.width - bIt.minWidth);
        const aRoom = aIt.collapsed ? 0 : Math.min(aLabelRoom, aIt.maxShrinkX);
        const bRoom = bIt.collapsed ? 0 : Math.min(bLabelRoom, bIt.maxShrinkX);
        const half = Math.max(0, Math.min(wantHalf, Math.max(aRoom, bRoom)));
        if (half <= 0) continue;
        const aHalf = Math.min(half, aRoom);
        const bHalf = Math.min(half, bRoom);
        if (aIt.collapsed) {
          a.x -= aHalf;
          moveCollapsedCenter(aIt.id, -aHalf, 0);
        } else {
          a.width -= aHalf;
        }
        if (bIt.collapsed) {
          b.x += bHalf;
          moveCollapsedCenter(bIt.id, bHalf, 0);
        } else {
          b.x += bHalf;
          b.width -= bHalf;
        }
      }
      const sy = items.slice().sort((a, b) => a.rect.y - b.rect.y);
      for (let i = 0; i < sy.length - 1; i++) {
        const aIt = sy[i], bIt = sy[i + 1];
        const a = aIt.rect, b = bIt.rect;
        const xOverlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        if (xOverlap <= 0) continue;
        const gap = b.y - (a.y + a.height);
        if (gap >= minGapLogical) continue;
        const wantHalfY = (minGapLogical - gap) / 2;
        const aHalfY = aIt.collapsed ? wantHalfY : Math.min(wantHalfY, aIt.maxShrinkY);
        const bHalfY = bIt.collapsed ? wantHalfY : Math.min(wantHalfY, bIt.maxShrinkY);
        if (aIt.collapsed) {
          a.y -= aHalfY;
          moveCollapsedCenter(aIt.id, 0, -aHalfY);
        } else if (aHalfY > 0) {
          a.height = Math.max(1, a.height - aHalfY);
        }
        if (bIt.collapsed) {
          b.y += bHalfY;
          moveCollapsedCenter(bIt.id, 0, bHalfY);
        } else if (bHalfY > 0) {
          b.y += bHalfY;
          b.height = Math.max(1, b.height - bHalfY);
        }
      }
    };
    // ★ DISABLED in v53：兄弟收缩 + 标签 inflate 通道整套移除（保留上面的 helper /
    //    Map 仅为 dead code）。原因：mutation 按当前 zoom 在 logical 单位写 rect.x /
    //    rect.width，会导致同一个 dashed 框在不同 zoom 下漂移、初始 fit 时折叠图标
    //    位置错乱（用户反馈"位置飘忽""资源池合并后位置不对"的根因）。当 overlay
    //    padding 收紧（v50）+ 折叠 atom logical = 280 / icon = 2× 普通点（v51），自然
    //    间距已经为正、标签由折叠 atom slot 包住，不再需要 mutation。
    // ★ 重新启用 sibling shrink：按当前 zoom 算 minGapLogical（= 2/zoom），保证
    //   同级分组卡片视觉间距始终 ≥ 2 屏幕像素。collapsedGroupIds 已被 shrinkSiblings
    //   内部跳过，不会动到折叠原子的位置；同级（同父）多 rect 之间才相互收缩。
    const parentIdsForGap = new Set();
    groups.forEach((g) => parentIdsForGap.add(g.pPointId || ''));
    parentIdsForGap.forEach((pid) => {
      const childIds = (maps.groupChildrenMap.get(pid) || []).map((g) => g.pointId);
      shrinkSiblings(childIds);
    });
    // 额外保障：把任何宽度低于 label 最小阈值的 rect 在 cache 中拉宽到阈值。
    // 这一步针对的是即便不发生兄弟收缩，原始 overlay rect 仍然过窄的情况（例如
    // 全部展开模式下 DCGW 只有 2 个 point，逻辑宽度 ~412 在 zoom 0.12 ≈ 49 屏幕像素，
    // 不够 "DCGW" 标签 ~53 像素），让 header 文本始终完整可见。
    //
    // 但是不能任意拉宽——在极低 zoom 下 minW 会很大（minW = labelScreen / zoom），
    // 导致 dashed 框比内部 atom 集群宽得多，视觉上像是分组"飘"在原子周围。所以加
    // 一个上限：单次 inflate 不超过原宽的 50%。超过则放弃 inflate，接受标签截断
    // —— 极低 zoom 下用户看的是整体结构，标签可读性本来就退到次要位置。
    // ★ v78 inflate 改造:
    //    ① 对称扩张 (rect.x -= delta/2, rect.width += delta) — 让 children 视觉居中
    //    ② 子先父后 (深度降序) — 子扩张后, 把扩张量沿父链向上传播, 防止 "子边框超出父边框"
    //    ③ 折叠原子整体跳过
    //    ④ 单次扩张 ≤ +480 logical (v97 由 240 调高: 设备/城市标签较长, 旧值
    //       容不下 "TEST-034-VRR-1.MCN.CX600-X8A" 这类全大写 28+ 字标签 → 卡片
    //       挤到一起、标签被截断)
    const inflateZoom = Math.max((this.network && this.network.getZoom ? this.network.getZoom() : 1) || 1, 0.05);
    // 构造 parent map + 按深度降序 (叶子先)
    const parentOfMap = new Map();
    const depthMap = new Map();
    groups.forEach((g) => {
      if (g.pPointId) parentOfMap.set(g.pointId, g.pPointId);
      depthMap.set(g.pointId, self.getGroupLevel(g.pointId));
    });
    const groupsByDepthDesc = groups.slice().sort(function (a, b) {
      return (depthMap.get(b.pointId) || 0) - (depthMap.get(a.pointId) || 0);
    });
    groupsByDepthDesc.forEach((g) => {
      const r = groupRectCache.get(g.pointId);
      if (!r || collapsedGroupIds.has(g.pointId)) return;
      // ★ IGP 进程组 (hierarchyLevel=3 或带 processKey) — 不再做 label-fit inflate.
      //   原因: 进程组标签很短 ("ISIS 31" 等), 自然内容宽度已经够装; 之前的 inflate 把
      //   1-子对象的进程组撑大, 使同设备内各进程组宽度不一致 (用户反馈: "进程卡片之间
      //   的比例还是不一样, 跟之前标签显示不全冲突").
      if (g.hierarchyLevel === 3 || g.processKey) return;
      const minScreen = computeLabelMinScreen(g);
      const minLogical = minScreen / inflateZoom;
      if (r.width >= minLogical) return;
      const delta = Math.min(minLogical - r.width, 480);
      r.x -= delta / 2;       // 对称扩
      r.width += delta;
      // 传播: 父链上的 rect 必须能容下扩张后的 child rect
      let parentId = parentOfMap.get(g.pointId);
      while (parentId) {
        const pr = groupRectCache.get(parentId);
        if (!pr) break;
        const parentLevel = depthMap.get(parentId) || 0;
        const pad = (typeof self.getGroupOverlaySubgroupPadding === 'function')
          ? self.getGroupOverlaySubgroupPadding(parentLevel)
          : (typeof self.getGroupOverlayPadding === 'function' ? self.getGroupOverlayPadding(parentLevel) : 8);
        let grew = false;
        if (r.x - pad < pr.x) {
          const dx = pr.x - (r.x - pad);
          pr.x -= dx;
          pr.width += dx;
          grew = true;
        }
        if (r.x + r.width + pad > pr.x + pr.width) {
          pr.width = (r.x + r.width + pad) - pr.x;
          grew = true;
        }
        if (!grew) break;
        parentId = parentOfMap.get(parentId);
      }
    });
    // v97/v98: 父子 / 同级 卡片几何强约束
    //   ① enclose: 父分组 rect 必须完整包含每个 child 的"可视卡片"(折叠卡含标签),
    //      并留出 ≥ 5 屏幕像素的内边距, 否则截图里 ZQ-VRR-CR 一行会突破城市 dashed 边框。
    //   ② spread: 同一父级下的兄弟 child 之间也要保证 CARD 包围盒 ≥ 5 屏幕像素间距
    //      (而不是 rect 间距, shrinkSiblings 的 rect 测距对折叠卡不起作用, 因为 rect
    //      只有图标大小, label 撑出来的卡身没算进去)。
    //   顺序: 先做 spread (移动折叠卡), 再做 enclose (撑父框), 这样父框能装下被推开的子卡。
    const enclosePadScreen = 5;
    const enclosePadLogical = enclosePadScreen / Math.max(zoomForGap, 0.05);
    const collapsedIconLogicalForCard = (60 * 1.5);       // == NORMAL_POINT_LOGICAL * 1.5 (screen)
    const computeChildCardBoundsLogical = (g) => {
      const r = groupRectCache.get(g.pointId);
      if (!r) return null;
      if (!collapsedGroupIds.has(g.pointId)) {
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }
      // 折叠卡: 视觉卡片以 rect 中心为中心, 宽 = max(icon+8, label+padX*2)
      const iconScreen = Math.max(8, Math.round(collapsedIconLogicalForCard * zoomForGap));
      const labelHeightScreen = Math.max(15, Math.round(20 * titleScaleForGap));
      const displayName = getGroupShortName((g && g.pointName) || '');
      let labelWidthScreen;
      if (labelMeasureCtx) {
        try {
          labelMeasureCtx.font = '700 ' + labelFontSizeForGap + 'px sans-serif';
          labelWidthScreen = labelMeasureCtx.measureText(displayName).width;
        } catch (e) {
          labelWidthScreen = displayName.length * labelFontSizeForGap * 0.62 * 1.21;
        }
      } else {
        labelWidthScreen = displayName.length * labelFontSizeForGap * 0.62 * 1.21;
      }
      const cardWidthScreen  = Math.max(iconScreen + 8, Math.ceil(labelWidthScreen + labelPadXForGap * 2));
      const cardHeightScreen = iconScreen + labelHeightScreen + 6;
      const safeZoom = Math.max(zoomForGap, 0.05);
      const cardWidthLogical  = cardWidthScreen  / safeZoom;
      const cardHeightLogical = cardHeightScreen / safeZoom;
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      return {
        x: cx - cardWidthLogical / 2,
        y: cy - cardHeightLogical / 2,
        width: cardWidthLogical,
        height: cardHeightLogical
      };
    };
    const parentToChildrenForEnclose = new Map();
    groups.forEach((g) => {
      if (!g.pPointId) return;
      if (!parentToChildrenForEnclose.has(g.pPointId)) parentToChildrenForEnclose.set(g.pPointId, []);
      parentToChildrenForEnclose.get(g.pPointId).push(g);
    });
    // 注: v99 试过在 inflate 后用 moveCollapsedCenter 把折叠兄弟卡互推, 但级联效应
    // 把整张拓扑搅乱 (同行 5 张进程卡被推到不同 Y, 设备彼此偏移)。已回退, 改成把初始
    // layout 阶段的 siblingGapX 直接放大到能装下卡身, 让 layout 一开始就留好位置。
    // ────── enclose: 父框包住所有 child 卡片 + 5 屏幕像素内边距 ──────
    groupsByDepthDesc.forEach((parent) => {
      // 折叠的父分组本身就是一张折叠卡, 不展示内部子分组, 不需要 enclose
      if (collapsedGroupIds.has(parent.pointId)) return;
      const pr = groupRectCache.get(parent.pointId);
      if (!pr) return;
      const children = parentToChildrenForEnclose.get(parent.pointId) || [];
      if (!children.length) return;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      children.forEach((child) => {
        const cb = computeChildCardBoundsLogical(child);
        if (!cb) return;
        if (cb.x < minX) minX = cb.x;
        if (cb.x + cb.width > maxX) maxX = cb.x + cb.width;
        if (cb.y < minY) minY = cb.y;
        if (cb.y + cb.height > maxY) maxY = cb.y + cb.height;
      });
      if (!isFinite(minX)) return;
      const reqLeft   = minX - enclosePadLogical;
      const reqRight  = maxX + enclosePadLogical;
      const reqTop    = minY - enclosePadLogical;
      const reqBottom = maxY + enclosePadLogical;
      if (reqLeft < pr.x) { pr.width += pr.x - reqLeft; pr.x = reqLeft; }
      if (reqRight > pr.x + pr.width) { pr.width = reqRight - pr.x; }
      if (reqTop < pr.y) { pr.height += pr.y - reqTop; pr.y = reqTop; }
      if (reqBottom > pr.y + pr.height) { pr.height = reqBottom - pr.y; }
    });
    // 判断一个 group 是否还有"可见后代点"（任一后代 point 元素 isVisible() !== false）。
    // 当孤立网元被隐藏 + 设计规则把该分组拆出来，剩下的点全是孤立时，layout 已经跳过
    // 这个空架子（buildAutoLayoutPlan.groupHasVisibleContent）；这里 overlay 渲染层
    // 也得对应跳过，否则会看到 FW / DCGW 等"空 group"以折叠图标飘在画布角落。
    const renderHasVisibleDescendant = (gid) => {
      const stack = [gid];
      const visited = new Set();
      while (stack.length) {
        const cur = stack.pop();
        if (visited.has(cur)) continue;
        visited.add(cur);
        const pts = maps.pointChildrenMap.get(cur) || [];
        for (let i = 0; i < pts.length; i++) {
          const el = this.box && this.box.getDataById(pts[i].pointId);
          if (el && (!el.isVisible || el.isVisible() !== false)) return true;
        }
        const subs = maps.groupChildrenMap.get(cur) || [];
        for (let i = 0; i < subs.length; i++) stack.push(subs[i].pointId);
      }
      return false;
    };
    const overlays = [];
    groups.forEach((group) => {
      if (this.hasCollapsedGroupAncestor(group.pointId, groupRecordMap)) return;
      if (!renderHasVisibleDescendant(group.pointId)) return;
      const level = this.getGroupLevel(group.pointId);
      const logicalRect = this.getGroupOverlayLogicalRect(group.pointId, maps, groupRecordMap, groupRectCache);
      if (!logicalRect) return;
      const screenRect = this.logicalRectToScreenRect(logicalRect);
      if (!screenRect) return;
      const left = Math.round(screenRect.x);
      const top = Math.round(screenRect.y);
      const collapsed = !!this.collapsedGroupCards[group.pointId];
      const titleScale = this.getGroupOverlayTitleScale();
      const headerHeight = Math.max(15, Math.round(28 * titleScale));
      const labelFontSize = Math.max(9, Math.round(14 * titleScale));
      const labelPadX = Math.max(4, Math.round(8 * titleScale));
      const headerSide = Math.max(4, Math.round(8 * titleScale));
      const headerGap = Math.max(3, Math.round(6 * titleScale));
      const displayName = getGroupShortName(group.pointName || '');
      // v97: 用 canvas 实测 bold sans-serif 下的真实标签宽度 (与上方 inflate 共用同一份
      // 计量上下文)。原先 per-char 0.62 × labelFontSize 在 bold 全大写 ASCII (例如
      // "TEST-034-VRR-1.MCN.CX600-X8A") 上低估 ~25%, 折叠卡 collapsedWidth 算小,
      // 标签被 CSS ellipsis 截断 (用户反馈: 呈现 2 / 3 级标签显示不全, 卡片挤在一起)。
      let labelTextWidth;
      if (labelMeasureCtx) {
        try {
          labelMeasureCtx.font = '700 ' + labelFontSize + 'px sans-serif';
          labelTextWidth = labelMeasureCtx.measureText(displayName).width;
        } catch (e) {
          labelTextWidth = Array.from(displayName).reduce(function (width, char) {
            return width + (/[\u0000-\u00ff]/.test(char) ? labelFontSize * 0.62 : labelFontSize);
          }, 0) * 1.21;
        }
      } else {
        labelTextWidth = Array.from(displayName).reduce(function (width, char) {
          return width + (/[\u0000-\u00ff]/.test(char) ? labelFontSize * 0.62 : labelFontSize);
        }, 0) * 1.21;
      }
      // 设计规则：折叠分组图标 = 普通设备图标的 2 倍。普通设备 node.setSize 默认
      // 60 logical，所以折叠图标 logical = 120，屏幕 = 120 × zoom。下限 8px 防止极低
      // zoom 时图标完全消失。之前用 `slotVisualWidth * 0.55 + 下限 48` 在 zoom 较低
      // 时被下限钉死，导致比例最高到 7×，违背 2× 设计。
      const NORMAL_POINT_LOGICAL = 60;
      // v82: 折叠分组图标 = 普通点图标 × 1.5, 与"呈现 3 级"下的内部点图标视觉大小接近,
      //   避免折叠态下分组图标比内部对象大 4 倍, 使 1/2/3 级视觉切换更平滑
      const collapsedIconSize = Math.max(8, Math.round(NORMAL_POINT_LOGICAL * 1.5 * zoomForGap));
      const collapsedLabelHeight = Math.max(15, Math.round(20 * titleScale));
      // 卡片宽 = max(图标 + 8px 视觉缓冲, 标签所需宽度)；高 = 图标 + 标签 + 6 间距
      const collapsedWidth = Math.max(collapsedIconSize + 8, Math.ceil(labelTextWidth + labelPadX * 2));
      const collapsedHeight = collapsedIconSize + collapsedLabelHeight + 6;
      const width = collapsed ? collapsedWidth : Math.round(screenRect.width);
      const height = collapsed ? collapsedHeight : Math.round(screenRect.height);
      const visualLeft = collapsed ? Math.round(screenRect.x + screenRect.width / 2 - width / 2) : left;
      // 折叠态：rect 以 element 中心为对称中心，按 rect center 反推图标顶部
      const visualTop = collapsed ? Math.round(screenRect.y + screenRect.height / 2 - collapsedIconSize / 2) : top;
      const headerTop = -this.getGroupOverlayHeaderScreenOuterGap();
      const titleVarsArr = [
        '--group-header-top:' + headerTop + 'px',
        '--group-header-height:' + headerHeight + 'px',
        '--group-header-side:' + headerSide + 'px',
        '--group-header-gap:' + headerGap + 'px',
        '--group-toggle-size:' + Math.max(12, Math.round(20 * titleScale)) + 'px',
        '--group-toggle-line-height:' + Math.max(10, Math.round(18 * titleScale)) + 'px',
        '--group-toggle-radius:' + Math.max(3, Math.round(4 * titleScale)) + 'px',
        '--group-label-pad-y:' + Math.max(1, Math.round(2 * titleScale)) + 'px',
        '--group-label-pad-x:' + labelPadX + 'px',
        '--group-label-radius:' + Math.max(3, Math.round(4 * titleScale)) + 'px',
        '--group-label-font-size:' + labelFontSize + 'px'
      ];
      // IGP 进程组 / 设备组 / 城市组 都按各自标识哈希染色
      // 注: group.hierarchyLevel=3 是 adapter 给的数据字段; 实际 CSS class 是 getGroupLevel()=2, 不能按数字 level 选择, 必须用 marker class
      let procGroupClass = '';
      // v89: 配色全面降饱和 — 用户反馈"色彩搭配有点深"
      //   - 卡片背景: 进程组 0A (4%), 城市/设备 06 (2.5%) — 几乎只剩淡淡色调暗示
      //   - 边框: 加 80% 透明度变成软色, 不再是浓重的纯色
      //   - 标签底色: 主色 + DD (~87%) 而非纯色, 顺便降饱和
      const tintBorder = function (hex) { return hex + 'B8'; };       // ~72% 不透明
      const tintBg     = function (hex, isProc) { return hex + (isProc ? '0A' : '06'); };
      const tintLabel  = function (hex) { return hex + 'DD'; };       // ~87% 不透明
      if ((group.hierarchyLevel === 3 || group.processKey) && typeof pickProcessTint === 'function') {
        const pid = group.processId != null ? group.processId : (String(group.processKey || '').split('-').pop() || '');
        if (pid !== '') {
          const t = pickProcessTint(pid);
          titleVarsArr.push('--proc-border:' + tintBorder(t.primary));
          titleVarsArr.push('--proc-bg:'     + tintBg(t.primary, true));
          titleVarsArr.push('--proc-label-bg:' + tintLabel(t.primary));
          titleVarsArr.push('--proc-label-fg:#ffffff');
          procGroupClass = ' is-proc-group pid-' + String(pid).replace(/[^a-zA-Z0-9_-]/g, '');
        }
      } else if (typeof pickProcessTint === 'function' && (group.hierarchyLevel === 1 || group.hierarchyLevel === 2)) {
        const t = pickProcessTint(group.pointId || group.pointName || '');
        titleVarsArr.push('--proc-border:' + tintBorder(t.primary));
        titleVarsArr.push('--proc-bg:'     + tintBg(t.primary, false));
        titleVarsArr.push('--proc-label-bg:' + tintLabel(t.primary));
        titleVarsArr.push('--proc-label-fg:#ffffff');
        procGroupClass = ' is-proc-group is-' + (group.hierarchyLevel === 1 ? 'city-group' : 'device-group');
      }
      // 多选高亮 (进程 Tab 点击进程号分组时, 把同进程号的多张卡片同时点亮)
      //   主进程组 → 蓝色 is-multi-highlight; 经链路关联到的其它进程组 → 橙色 is-multi-highlight-linked
      if (this._highlightedGroupIds && this._highlightedGroupIds.has(group.pointId)) {
        procGroupClass += ' is-multi-highlight';
      } else if (this._linkedGroupIds && this._linkedGroupIds.has(group.pointId)) {
        procGroupClass += ' is-multi-highlight-linked';
      }
      const titleVars = titleVarsArr.join(';');
      // 用户视图：对承载用户的分组（UP 组 / 云资源池组）追加"用户 N人"醒目徽章
      let userBadgeHtml = '';
      if (this._activeView === 'user' && this.computeGroupUserCount) {
        const total = this.computeGroupUserCount(group.pointId) || 0;
        if (total > 0) {
          const tier = total >= 30000 ? 'xl' : total >= 10000 ? 'l' : total >= 3000 ? 'm' : 's';
          const txt = total >= 1e4 ? (total / 1e4).toFixed(1) + '万 用户' : total + ' 用户';
          userBadgeHtml = '<span class="bnc-group-overlay-user-badge tier-' + tier + '">' + escapeHtml(txt) + '</span>';
        }
      }
      if (collapsed) {
        // ① 该分组内所有 points 的最高告警等级（用于图标变体 + 边框染色）
        const innerLevel = this.computeGroupMaxAlarmLevel(group.pointId);
        // 优先级：
        //   ① 分组本身的 status（主用 → CPMaster / 备用 → CPSlave）
        //   ② 设计规则里指定的 iconKey（用户手动覆盖）
        //   ③ 自动匹配：地市/MAR/机房/同类设备群组
        //   ④ 兜底 routerImg
        let iconUrl = null;
        if (group.status === '主用')      iconUrl = ASSETS.cpMaster;
        else if (group.status === '备用') iconUrl = ASSETS.cpSlave;
        if (!iconUrl) {
          let key = this.findGroupCardIconKey(group.pointId);
          if (!key) key = this.autoDetectGroupIconKey(group.pointId);
          if (key) iconUrl = resolveIconUrl(key, innerLevel);
        }
        if (!iconUrl) iconUrl = ASSETS.routerImg;
        const alarmAttr = innerLevel ? ' data-alarm-level="' + innerLevel + '"' : '';
        overlays.push(
          // 折叠卡片自身挂上 .bnc-group-overlay-drag-handle，让 handleGroupOverlayMouseDown
          // 的 closest('.bnc-group-overlay-drag-handle') 能命中整张图标卡片——之前只有 4
          // 条 12px 边缘条带支持拖动，用户点击图标中央时找不到 handle 拖不动。
          '<div class="bnc-group-overlay-card collapsed collapsed-icon bnc-group-overlay-drag-handle level-' + Math.min(level, 4) + procGroupClass + '" data-group-id="' + escapeHtml(group.pointId || '') + '"' + alarmAttr + ' style="left:' + visualLeft + 'px;top:' + visualTop + 'px;width:' + width + 'px;height:' + height + 'px;' + titleVars + ';--group-collapsed-icon-size:' + collapsedIconSize + 'px;cursor:move;">' +
          '<div class="bnc-group-overlay-edge edge-top" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
          '<div class="bnc-group-overlay-edge edge-right" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
          '<div class="bnc-group-overlay-edge edge-bottom" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
          '<div class="bnc-group-overlay-edge edge-left" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
          '<button class="bnc-group-overlay-toggle collapsed-toggle" type="button" data-group-id="' + escapeHtml(group.pointId || '') + '" title="展开分组">+</button>' +
          '<img class="bnc-group-overlay-collapsed-icon" src="' + escapeHtml(iconUrl) + '" alt="" />' +
          '<div class="bnc-group-overlay-collapsed-label">' + escapeHtml(displayName) + userBadgeHtml + '</div>' +
          '</div>'
        );
        return;
      }
      overlays.push(
        '<div class="bnc-group-overlay-card level-' + Math.min(level, 4) + procGroupClass + '" data-group-id="' + escapeHtml(group.pointId || '') + '" style="left:' + visualLeft + 'px;top:' + visualTop + 'px;width:' + width + 'px;height:' + height + 'px;' + titleVars + ';">' +
        '<div class="bnc-group-overlay-edge edge-top" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
        '<div class="bnc-group-overlay-edge edge-right" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
        '<div class="bnc-group-overlay-edge edge-bottom" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
        '<div class="bnc-group-overlay-edge edge-left" data-group-id="' + escapeHtml(group.pointId || '') + '"></div>' +
        '<div class="bnc-group-overlay-header bnc-group-overlay-drag-handle" data-group-id="' + escapeHtml(group.pointId || '') + '">' +
        '<button class="bnc-group-overlay-toggle" type="button" data-group-id="' + escapeHtml(group.pointId || '') + '" title="' + (collapsed ? '展开分组' : '收缩分组') + '">' + (collapsed ? '+' : '−') + '</button>' +
        '<span class="bnc-group-overlay-label">' + escapeHtml(displayName) + '</span>' +
        userBadgeHtml +
        '</div>' +
        '</div>'
      );
    });
    this.$refs.groupOverlayLayer.innerHTML = overlays.join('');
    // 位置写完后：把 ticker 在该层的 baseline 对齐到当前 viewport，
    // 这样平移快通道的 delta 重新从 0 开始累积，不与刚写入的绝对位置叠加。
    if (this._resetPanLayerBaseline) this._resetPanLayerBaseline(this.$refs.groupOverlayLayer);
  };

  StandaloneBncTwaverTopo.prototype.initTopoNodes = async function () {
    const topoNodes = [];
    const savedPos = {};
    let autoLayoutPos = new Map();
    try {
      if (this.buildAutoLayoutPlan) {
        const plan = this.buildAutoLayoutPlan();
        autoLayoutPos = plan.locations || new Map();
        this._collapsedCenters = plan.collapsedCenters || new Map();
      }
    } catch (error) {
      console.warn('初始自动布局位置计算失败，使用原始坐标：', error);
    }
    if (this.positions && this.positions.length) {
      this.positions.forEach(function (item) {
        if (item.pointId && item.pos && typeof item.pos.logicalX === 'number') {
          savedPos[item.pointId] = { x: item.pos.logicalX, y: item.pos.logicalY };
        }
      });
    }
    // 用户手动拖拽的持久化位置（最高优先级，但需在 setParent 之后修正坐标偏移再应用）
    const manualPos = this.loadSavedPositions();

    // 统计每个 pointId 在 links（含 sameLinks/diffLinks）里出现的次数：
    // 没有任何连线的孤立设备先默认隐藏，避免画面被无关元素填满
    const linkedIds = new Set();
    const noteEndpoint = function (id) { if (id) linkedIds.add(id); };
    (this.topoData.links || []).forEach(function (link) {
      noteEndpoint(link.fId || link.fromId || link.sourceId || link.aPointId);
      noteEndpoint(link.tId || link.toId || link.targetId || link.zPointId);
      (link.sameLinks || []).forEach(function (sl) {
        noteEndpoint(sl.fId || sl.fromId || sl.sourceId || sl.aPointId);
        noteEndpoint(sl.tId || sl.toId || sl.targetId || sl.zPointId);
      });
      (link.diffLinks || []).forEach(function (dl) {
        noteEndpoint(dl.fId || dl.fromId || dl.sourceId || dl.aPointId);
        noteEndpoint(dl.tId || dl.toId || dl.targetId || dl.zPointId);
      });
    });

    (this.topoData.points || []).forEach((item) => {
      const pointBg = this.genPointBg(item);
      const node = new twaver.Node(item.pointId);
      node.setName(this.getTopoPointDisplayName(item));
      try {
        if (node.setMovable) node.setMovable(true);
        if (node.setSelectable) node.setSelectable(true);
        node.setStyle('label.position', 'bottom');
        node.setStyle('label.yoffset', (this._styleTokens && this._styleTokens.node && this._styleTokens.node.labelGap) || 10);
        node.setStyle('label.color', '#334155');
        node.setStyle('label.font', '14px Microsoft YaHei');
        node.setStyle('select.style', 'shadow');
        node.setStyle('outer.style', 'round');
        node.setStyle('shadow.blur', 6);
        node.setStyle('shadow.color', 'rgba(0,0,0,0.18)');
      } catch (error) {}
      if (node.setSize) node.setSize(pointBg.width || 60, pointBg.height || 60);
      // setNodeIconSafely：未注册的变体（实际 404）自动回退到基础 URL
      setNodeIconSafely(node, pointBg.img || ASSETS.routerImg);
      try { if (node.setLayerId) node.setLayerId('node'); } catch (error) {}
      this.applyNodeVisualState(node, item);
      // Pre-setParent: use session savedPos > auto-layout > YAML (manualPos applied AFTER setParent with drift correction)
      const location = savedPos[item.pointId] || autoLayoutPos.get(item.pointId) || { x: item.x, y: item.y };
      if (node.setCenterLocation) node.setCenterLocation({ x: location.x || 0, y: location.y || 0 });
      else node.setLocation(location.x || 0, location.y || 0);
      // 孤立设备（无任何连线）：是否隐藏由"设计规则 → 全局 → 隐藏孤立网元"控制，默认隐藏
      if (this._hideOrphans === undefined) {
        const cfg = this.groupRuleConfig || {};
        this._hideOrphans = (cfg.hideOrphans !== false);
      }
      // 例外：云资源池四件套（DCGW / FW / SW / HOST）在 mock 数据里没有内部链路，
      // 但它们是有业务意义的池成员，始终显示——不让 orphan-hide 把它们藏掉
      const uc = item.userCarrying || {};
      const isPoolMember = !!(uc.isDCGW || uc.isFW || uc.isSW || uc.isHOST);
      if (!linkedIds.has(item.pointId) && node.setVisible && this._hideOrphans && !isPoolMember) {
        node.setVisible(false);
      }
      this.box.add(node);
      topoNodes.push(node);
      this.originalPointLocations[item.pointId] = { x: item.x, y: item.y };
    });

    if (this.network.setDefaultInteractions) this.network.setDefaultInteractions();
    this.updateTwaverGroupCards();
    // Apply manual drag positions AFTER setParent, with coordinate drift correction.
    // Twaver Group auto-sizing shifts each node's getCenterLocation by a group offset after setParent.
    // We measure that drift via a reference sibling node (expected autoLayoutPos vs actual getCenterLocation),
    // then apply: setCenterLocation(manualPos - drift) so getCenterLocation returns the correct global position.
    if (Object.keys(manualPos).length > 0) {
      this._applyManualPositionsWithDriftCorrection(manualPos, autoLayoutPos);
    }
    if (this.box.addDataPropertyChangeListener) {
      this._twaverGroupOverlayHandler = (event) => {
        const data = event && event.source;
        if (data && data.getClient && data.getClient('isGroupCard')) {
          if (event && event.property === 'expanded') {
            const groupId = data.getClient('groupPointId');
            if (groupId && data.isExpanded) this.collapsedGroupCards[groupId] = !data.isExpanded();
          }
          return;
        }
        if (event && event.property && event.property !== 'location' && event.property !== 'centerLocation') return;
        this.scheduleTwaverGroupCardUpdate();
      };
      this.box.addDataPropertyChangeListener(this._twaverGroupOverlayHandler);
    }
    this.topoPointObj = topoNodes;
    // 拓扑节点 / 链路加载完成后失效缓存，下次访问时按新状态重建
    this._invalidateElCache && this._invalidateElCache();
  };

  // Apply manually dragged positions after Twaver setParent hierarchy is established.
  // Strategy: for each group that has a manualPos node, find a reference sibling that
  // used auto-layout, compare its actual getCenterLocation vs expected autoLayoutPos to
  // compute the coordinate drift introduced by setParent.  Then set each manualPos node
  // to (manualPos - drift) so getCenterLocation() returns the correct global position.
  StandaloneBncTwaverTopo.prototype._applyManualPositionsWithDriftCorrection = function (manualPos, autoLayoutPos) {
    if (!this.box || !manualPos || !autoLayoutPos) return;
    // Build group → YAML children lookup for sibling search
    const groupChildren = new Map();
    (this.topoData.points || []).forEach((point) => {
      const gid = point.pPointId || '';
      if (!groupChildren.has(gid)) groupChildren.set(gid, []);
      groupChildren.get(gid).push(point);
    });
    // For each group, compute the drift = getCenterLocation(ref) - autoLayoutPos(ref).
    // If Twaver doesn't shift coords, drift == 0 and we apply manualPos directly.
    // If it does shift, subtracting the drift cancels the offset.
    const driftCache = new Map();
    const getDrift = (groupId) => {
      if (driftCache.has(groupId)) return driftCache.get(groupId);
      const siblings = groupChildren.get(groupId) || [];
      for (const sibling of siblings) {
        if (manualPos[sibling.pointId]) continue; // skip manualPos nodes as reference
        const expected = autoLayoutPos.get(sibling.pointId);
        if (!expected) continue;
        const node = this.box.getDataById(sibling.pointId);
        if (!node || !node.getCenterLocation) continue;
        const actual = node.getCenterLocation();
        const drift = { dx: actual.x - expected.x, dy: actual.y - expected.y };
        driftCache.set(groupId, drift);
        return drift;
      }
      const zeroDrift = { dx: 0, dy: 0 };
      driftCache.set(groupId, zeroDrift);
      return zeroDrift;
    };
    (this.topoData.points || []).forEach((point) => {
      const saved = manualPos[point.pointId];
      if (!saved) return;
      const node = this.box.getDataById(point.pointId);
      if (!node || !node.setCenterLocation) return;
      const drift = getDrift(point.pPointId || '');
      node.setCenterLocation({ x: saved.x - drift.dx, y: saved.y - drift.dy });
    });
  };

  StandaloneBncTwaverTopo.prototype.calcLineAlarm = function (item) {
    return alarmLevelColor(item.alarmlevel || 0);
  };

  StandaloneBncTwaverTopo.prototype.genLineDash = function (item) {
    if (item.flag === 'mcr-cp') return [4, 4];
    return '';
  };

  StandaloneBncTwaverTopo.prototype.initTopoLines = function () {
    const topoLines = [];
    this.getRenderableTopoLinks(this.topoData.links || []).forEach((item) => {
      const from = this.box.getDataById(item.fId);
      const to = this.box.getDataById(item.tId);
      if (!from || !to) return;
      const line = this.createTopoLine(item, from, to);
      this.box.add(line);
      topoLines.push(line);
    });
    this.topoLinkObj = topoLines;
  };

  StandaloneBncTwaverTopo.prototype.getRenderableTopoLinks = function (links) {
    return (links || []).map(function (item) {
      return Object.assign({}, item);
    });
  };

  StandaloneBncTwaverTopo.prototype.createTopoLine = function (raw, from, to) {
    const line = new twaver.Link(from, to);
    try { if (line.setLayerId) line.setLayerId('link'); } catch (error) {}
    line.setClient('raw', raw);
    try {
      line.setStyle('label.color', 'rgba(71,85,105,0.45)');
      line.setStyle('label.font', '11px Microsoft YaHei');
      line.setStyle('link.bundle.expanded', false);
      line.setStyle('link.bundle.offset', 24);
      line.setStyle('link.bundle.gap', 10);
    } catch (error) {}
    this.applyLinkVisualState(line, raw);
    return line;
  };

  StandaloneBncTwaverTopo.prototype.initTopoTooltips = function () {
        if (!this.network) return;

        // Twaver 原生 tooltip 需要同步返回字符串；异步性能数据走缓存刷新（standalone 中不调用真实后端，但保留缓存逻辑）
        if (!this._tooltipCache) {
            this._tooltipCache = {
                devPerf: new Map(),
                linkPerf: new Map(),
                pending: new Set(),
            };
        }
        if (!this._tooltipCache.seededFromYaml) {
            const performanceData = (this.mockSourceData && this.mockSourceData.performanceData) || {};
            const devPerf = performanceData.devPerf || {};
            const linkPerf = performanceData.linkPerf || {};
            Object.keys(devPerf).forEach((pointId) => {
                this._tooltipCache.devPerf.set(pointId, devPerf[pointId]);
            });
            Object.keys(linkPerf).forEach((circuitId) => {
                this._tooltipCache.linkPerf.set(circuitId, linkPerf[circuitId]);
            });
            this._tooltipCache.seededFromYaml = true;
        }

        const esc = (v) => {
            return escapeHtml(v === null || v === undefined || v === '' ? '-' : v);
        };
        const toNum = (v, fallback = '-') => {
            const n = Number(v);
            return Number.isFinite(n) ? n : fallback;
        };
    const wrap = (rows) => '<div class="uni-topo-tooltip" style="background-color: lightyellow;">' + rows.join('') + '</div>';
        const row = (label, value) => '<li class="topo-tooltip-content">' + esc(label) + '：' + esc(value) + '</li>';

        const scheduleDevPerf = (pointId) => {
            const key = 'dev:' + pointId;
            if (this._tooltipCache.pending.has(key)) return;
            this._tooltipCache.pending.add(key);
            // In standalone mode we don't have service.getDevPerf; simulate empty result and refresh UI
            setTimeout(() => {
                try {
                    // try to populate with any available mock data from store (if present)
                    const mock = (this.$store && this.$store.state && this.$store.state.mcn && this.$store.state.mcn.chanStatusList) || [];
                    // no real mapping available here; store an empty object to indicate fetched
                    this._tooltipCache.devPerf.set(pointId, {});
                } catch (e) {
                    this._tooltipCache.devPerf.set(pointId, {});
                } finally {
                    this._tooltipCache.pending.delete(key);
                    try { this.network && this.network.invalidateElementUIs && this.network.invalidateElementUIs(); } catch (e) {}
                }
            }, 300);
        };

        const scheduleLinkPerf = (linkData) => {
            const circuitId = (linkData && linkData.circuit && linkData.circuit.circuitId) || linkData && linkData.linkId;
            if (!circuitId) return;
            const key = 'link:' + circuitId;
            if (this._tooltipCache.pending.has(key)) return;
            this._tooltipCache.pending.add(key);
            // no topoPerf in standalone – simulate result
            setTimeout(() => {
                this._tooltipCache.linkPerf.set(circuitId, {});
                this._tooltipCache.pending.delete(key);
                try { this.network && this.network.invalidateElementUIs && this.network.invalidateElementUIs(); } catch (e) {}
            }, 300);
        };

        const buildCpTooltip = (pointData) => {
            const cpDevId = pointData && pointData.pointId;
            const cpList = (this.$store && this.$store.state && this.$store.state.mcn && this.$store.state.mcn.cpDevList) || [];
            const upList = (this.$store && this.$store.state && this.$store.state.mcn && this.$store.state.mcn.upDevList) || [];
            const chanList = (this.$store && this.$store.state && this.$store.state.mcn && this.$store.state.mcn.chanStatusList) || [];
            const cpDev = cpList.find(item => item.cpDevId === cpDevId);
            if (!cpDev) {
                return wrap([
                    row('类型', 'CP设备信息'),
                    row('设备ID', cpDevId),
                    row('状态', '设备信息未找到')
                ]);
            }
            const matchedUpDevs = upList.filter(upDev => upDev.cpDevIdMaster === cpDevId || upDev.cpDevIdSlave === cpDevId);
            let masterSlaveStatus = '未知';
            if (matchedUpDevs.length > 0) {
                const isMaster = matchedUpDevs.some(upDev => upDev.cpDevIdMaster === cpDevId);
                masterSlaveStatus = isMaster ? '主用' : '备用';
            }
            const managementUpCount = matchedUpDevs.length;
            const cuChannel = chanList.find(chan => chan.chanClass === 'CU' && chan.cpDevId === cpDevId) || {};
            const cuStatusList = cuChannel.statusList || [];
            const cuNormalCount = cuStatusList.filter(chan => chan.status === 'connected').length;
            const cuAbnormalCount = cuStatusList.filter(chan => chan.status === 'disconnected').length;
            const ccChannels = chanList.filter(chan => chan.chanClass === 'CC' && chan.cpDevId === cpDevId) || [];
            let ccStatus = '未知';
            let latency = '-';
            let pkgLossRatio = '-';
            if (ccChannels.length > 0) {
                const cc = ccChannels[0];
                if (cc.status === 'connected') ccStatus = '正常';
                if (cc.status === 'disconnected') ccStatus = '异常';
                latency = cc.latency ?? '-';
                pkgLossRatio = cc.pkgLossRatio ?? '-';
            }
            let backupCpName = '-';
            if (matchedUpDevs.length > 0) {
                const upDev = matchedUpDevs[0];
                if (upDev.cpDevIdMaster === cpDevId) {
                    backupCpName = cpList.find(cp => cp.cpDevId === upDev.cpDevIdSlave) && cpList.find(cp => cp.cpDevId === upDev.cpDevIdSlave).cpDevName || '-';
                } else if (upDev.cpDevIdSlave === cpDevId) {
                    backupCpName = cpList.find(cp => cp.cpDevId === upDev.cpDevIdMaster) && cpList.find(cp => cp.cpDevId === upDev.cpDevIdMaster).cpDevName || '-';
                }
            }
            return wrap([
                row('类型', 'CP设备信息'),
                row('资源名称', cpDev.cpDevName || '-'),
                row('主备状态', masterSlaveStatus),
                row('云内资源', cpDev.cResNum || '-'),
                row('承载用户数', cpDev.userNum || '-'),
                row('管理UP数', managementUpCount),
                row('CU通道', '正常 ' + cuNormalCount + '，异常 ' + cuAbnormalCount),
                row('备用CP', backupCpName),
                row('CC通道', ccStatus + ' (时延：' + latency + 'ms，丢包率：' + pkgLossRatio + '%)')
            ]);
        };

        const buildPointTooltip = (pointData) => {
            if (!pointData) return '';
            if (pointData.flag === 'cpDev') return buildCpTooltip(pointData);
            const pointId = pointData.pointId;
            const perf = this._tooltipCache.devPerf.get(pointId) || {};
            if (!this._tooltipCache.devPerf.has(pointId)) {
                scheduleDevPerf(pointId);
            }
            const devOffAlarmType = (this.$store && this.$store.state && this.$store.state.mcn && this.$store.state.mcn.devOffAlarmType || '').split(',').filter(Boolean);
            const alarmList = (this.$store && this.$store.state && this.$store.state.mcn && this.$store.state.mcn.alarmData && this.$store.state.mcn.alarmData.alarmList) || [];
            const alarmFlag = alarmList.find(alarm => alarm && alarm.k_resid === (pointData && pointData.device && pointData.device.devId) && devOffAlarmType.includes(alarm && alarm.k_alarmtypeid));
            const connectivity = alarmFlag ? '离线' : '在线';
            return wrap([
                row('设备名称', pointData && pointData.device && pointData.device.devName || '-'),
                row('设备IP', pointData && pointData.device && pointData.device.mgmtIp || '-'),
                row('IP池', pointData && pointData.device && (pointData.device.ipPoolInfo || pointData.device.ipPoolGroup) || '-'),
                row('机房名称', pointData && pointData.device && pointData.device.dcLocationName || '-'),
                row('设备类型', pointData && pointData.device && pointData.device.devProp || '-'),
                row('CPU利用率', (perf && perf.cpuRatio !== undefined) ? (toNum(perf.cpuRatio, '-') + ' %') : (this._tooltipCache.pending.has('dev:' + pointId) ? '加载中...' : '-')),
                row('内存利用率', (perf && perf.memRatio !== undefined) ? (toNum(perf.memRatio, '-') + ' %') : (this._tooltipCache.pending.has('dev:' + pointId) ? '加载中...' : '-')),
                row('连通性状态', connectivity),
                row('最新采集时间', perf && perf.cTime || (this._tooltipCache.pending.has('dev:' + pointId) ? '加载中...' : '-'))
            ]);
        };

        const buildLinkTooltip = (linkData, linkElement) => {
            if (!linkData && !linkElement) return '';
            const fromName = (linkElement && linkElement.getFromNode && linkElement.getFromNode() && linkElement.getFromNode().getName && linkElement.getFromNode().getName()) || '-';
            const toName = (linkElement && linkElement.getToNode && linkElement.getToNode() && linkElement.getToNode().getName && linkElement.getToNode().getName()) || '-';
            const rows = [row('起点', linkData && linkData.circuit && linkData.circuit.aDevName || fromName), row('终点', linkData && linkData.circuit && linkData.circuit.bDevName || toName)];
            const isCircuitLink = !!(linkData && linkData.circuit && linkData.circuit.circuitId);
            if (!isCircuitLink) return wrap(rows);
            const circuitId = (linkData && linkData.circuit && linkData.circuit.circuitId) || linkData && linkData.linkId;
            const linkInfo = this._tooltipCache.linkPerf.get(circuitId) || {};
            if (circuitId && !this._tooltipCache.linkPerf.has(circuitId)) {
                scheduleLinkPerf(linkData);
            }
            rows.push(
                row('A端端口名称', linkInfo && linkInfo.aIntfDescr || (linkData && linkData.circuit && linkData.circuit.aIntfDescr) || '-'),
                row('A端端口状态（管理/协议）', (linkInfo && linkInfo.portStaus && linkInfo.portStaus.aIfAdminStatus || '-') + ' / ' + (linkInfo && linkInfo.portStaus && linkInfo.portStaus.aIfOperStatus || '-')),
                row('A端流量利用率（流入/流出）', (linkInfo && linkInfo.portFlux && linkInfo.portFlux.aInAvgRatio !== undefined ? linkInfo.portFlux.aInAvgRatio : '-') + ' / ' + (linkInfo && linkInfo.portFlux && linkInfo.portFlux.aOutAvgRatio !== undefined ? linkInfo.portFlux.aOutAvgRatio : '-') + ' %'),
                row('A端收发光功率（TX/RX）', (linkInfo && linkInfo.portPerf && linkInfo.portPerf.aTxOpticalPower !== undefined ? linkInfo.portPerf.aTxOpticalPower + ' dBm' : '-') + ' / ' + (linkInfo && linkInfo.portPerf && linkInfo.portPerf.aRxOpticalPower !== undefined ? linkInfo.portPerf.aRxOpticalPower + ' dBm' : '-')),
                row('Z端端口名称', linkInfo && linkInfo.bIntfDescr || (linkData && linkData.circuit && linkData.circuit.bIntfDescr) || '-'),
                row('Z端端口状态（管理/协议）', (linkInfo && linkInfo.portStaus && linkInfo.portStaus.bIfAdminStatus || '-') + ' / ' + (linkInfo && linkInfo.portStaus && linkInfo.portStaus.bIfOperStatus || '-')),
                row('Z端流量利用率（流入/流出）', (linkInfo && linkInfo.portFlux && linkInfo.portFlux.bInAvgRatio !== undefined ? linkInfo.portFlux.bInAvgRatio : '-') + ' / ' + (linkInfo && linkInfo.portFlux && linkInfo.portFlux.bOutAvgRatio !== undefined ? linkInfo.portFlux.bOutAvgRatio : '-') + ' %'),
                row('Z端收发光功率（TX/RX）', (linkInfo && linkInfo.portPerf && linkInfo.portPerf.bTxOpticalPower !== undefined ? linkInfo.portPerf.bTxOpticalPower + ' dBm' : '-') + ' / ' + (linkInfo && linkInfo.portPerf && linkInfo.portPerf.bRxOpticalPower !== undefined ? linkInfo.portPerf.bRxOpticalPower + ' dBm' : '-')),
                row('最新采集时间', linkInfo && linkInfo.maxTime || (this._tooltipCache.pending.has('link:' + circuitId) ? '加载中...' : '-'))
            );
            return wrap(rows);
        };

        try {
            this.network.setToolTipEnabled(true);
            this.network.getToolTip = (data) => {
                try {
                    if (this.contextMenu && this.contextMenu.visible) return '';
                    if (data instanceof twaver.Link || (data && typeof data.getFromNode === 'function' && typeof data.getToNode === 'function')) {
                        const raw = (data.getClient && data.getClient('raw')) || ((this.topoData && this.topoData.links) ? this.topoData.links.find(item => item.linkId === (data.getId && data.getId())) : null) || (this.topoData && this.topoData.links && this.topoData.links.find(item => {
                            try {
                                const f = data.getFromNode && data.getFromNode() && data.getFromNode().getId && data.getFromNode().getId();
                                const t = data.getToNode && data.getToNode() && data.getToNode().getId && data.getToNode().getId();
                                return (item.fId === f && item.tId === t) || (item.fId === t && item.tId === f);
                            } catch (e) { return false; }
                        })) || {};
                        return buildLinkTooltip(raw, data);
                    }
                    if (data instanceof twaver.Group) {
                        return wrap([row('分组', data.getName ? (data.getName() || '-') : '-')]);
                    }
                    if (data instanceof twaver.Node) {
                        const pointId = data.getId && data.getId();
                        const pointData = (this.topoData && this.topoData.points) ? this.topoData.points.find(item => item.pointId === pointId) : null;
                        if (pointData) return buildPointTooltip(pointData);
                        return wrap([row('节点', (data.getName ? (data.getName() || '-') : '-'))]);
                    }
                    return '';
                } catch (e) {
                    return '';
                }
            };
        } catch (e) {
            // ignore
        }
  };

  StandaloneBncTwaverTopo.prototype.attachHoverCardHandlers = function () {
    if (!this.network || !this.network.getView) return;
    const view = this.network.getView();
    const HOVER_DELAY = 800; // 两段式：Twaver 原生 tooltip 立即出，HTML hover-card 800ms 后升级
    let pendingTimer = null;
    let pendingTargetId = null;

    const cancelPending = () => {
      if (pendingTimer) { window.clearTimeout(pendingTimer); pendingTimer = null; }
      pendingTargetId = null;
    };

    const scheduleShow = (targetId, builder, x, y) => {
      // 同一目标且已在显示，仅更新位置；不同目标则重新计时
      if (this.hoverCard.visible && this.hoverCard.targetId === targetId) {
        cancelPending();
        this.showHoverCard(builder(), { x: x, y: y });
        return;
      }
      if (pendingTargetId === targetId && pendingTimer) return; // 已在等
      cancelPending();
      pendingTargetId = targetId;
      pendingTimer = window.setTimeout(() => {
        pendingTimer = null;
        pendingTargetId = null;
        this.showHoverCard(builder(), { x: x, y: y });
      }, HOVER_DELAY);
    };

    const moveHandler = (event) => {
      if (this.hoverCard.pinned) return;
      const element = this.network.getElementAt ? this.network.getElementAt(event) : null;
      if (!element) {
        cancelPending();
        this.hideHoverCard();
        return;
      }
      const x = (event.clientX || 0) + 16;
      const y = (event.clientY || 0) + 16;
      if (element instanceof twaver.Node && !(element instanceof twaver.Group)) {
        const point = (this.topoData.points || []).find((item) => item.pointId === element.getId());
        if (!point) { cancelPending(); this.hideHoverCard(); return; }
        scheduleShow('point:' + point.pointId, () => this.buildPointHoverCard(point), x, y);
      } else if (element instanceof twaver.Link) {
        const raw = element.getClient('raw') || {};
        const linkId = raw.linkId || (raw.circuit && raw.circuit.circuitId) || ('link:' + (element.getId && element.getId()));
        scheduleShow('link:' + linkId, () => this.buildLinkHoverCard(raw, element), x, y);
      } else {
        cancelPending();
        this.hideHoverCard();
      }
    };
    const leaveHandler = () => { cancelPending(); this.hideHoverCard(); };
    const overlayMoveHandler = (event) => {
      if (this.hoverCard.pinned) return;
      const card = event.target && event.target.closest && event.target.closest('.bnc-group-overlay-card');
      if (!card) return;
      const gid = card.getAttribute('data-group-id');
      const x = (event.clientX || 0) + 16;
      const y = (event.clientY || 0) + 16;
      scheduleShow('group:' + gid, () => this.buildGroupHoverCard(gid), x, y);
    };
    view.addEventListener('mousemove', moveHandler, true);
    view.addEventListener('mouseleave', leaveHandler, true);
    if (this.$refs.groupOverlayLayer) {
      this.$refs.groupOverlayLayer.addEventListener('mousemove', overlayMoveHandler);
      this.$refs.groupOverlayLayer.addEventListener('mouseleave', leaveHandler);
    }
    this._bnc_hover_move_handler = moveHandler;
    this._bnc_hover_leave_handler = leaveHandler;
    this._bnc_group_hover_move_handler = overlayMoveHandler;
  };

  StandaloneBncTwaverTopo.prototype.attachViewClickHandlers = function () {
    if (!this.network || !this.network.getView) return;
    const view = this.network.getView();
    const clickHandler = (event) => {
      this.hideContextMenu();
      const element = this.network.getElementAt ? this.network.getElementAt(event) : null;
      if (!element) {
        this.hideHoverCard(true);
        return;
      }
      if (element instanceof twaver.Node) {
        const point = (this.topoData.points || []).find((item) => item.pointId === element.getId());
        this.onNodeClick(event, point, element);
      } else if (element instanceof twaver.Link) {
        this.addLineClickEvent(event, element.getClient('raw') || {}, element);
      }
    };
    const dblclickHandler = (event) => {
      const element = this.network.getElementAt ? this.network.getElementAt(event) : null;
      if (!element) {
        // 双击空白 → 先尝试分组折叠，失败则适配视图
        const handled = this.handleTwaverViewDoubleClickForGroupToggle(event);
        if (!handled) this.fitAllNodes();
        return;
      }
      if (element instanceof twaver.Group) {
        this.handleTwaverViewDoubleClickForGroupToggle(event);
        return;
      }
      if (element instanceof twaver.Node) {
        const point = (this.topoData.points || []).find((item) => item.pointId === element.getId());
        this.onNodeDblClick(event, point, element);
      } else if (element instanceof twaver.Link) {
        this.addLineDblClickEvent(event, element.getClient('raw') || {}, element);
      }
    };
    const contextMenuHandler = (event) => {
      // 按需求: 拓扑中对象的右键菜单整体去掉, 这里仅吞掉浏览器默认菜单, 不弹自定义菜单
      const element = this.network.getElementAt ? this.network.getElementAt(event) : null;
      if (!element) {
        this.hideContextMenu();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      this.hideContextMenu();
    };
    view.addEventListener('click', clickHandler, true);
    view.addEventListener('dblclick', dblclickHandler, true);
    view.addEventListener('contextmenu', contextMenuHandler, true);
    this._bnc_node_click_handler = clickHandler;
    this._bnc_node_dbl_handler = dblclickHandler;
    this._bnc_contextmenu_handler = contextMenuHandler;
  };

  StandaloneBncTwaverTopo.prototype.emitEventBus = function (eventName, payload) {
    this.$eventbus.$emit(eventName, payload);
  };

  StandaloneBncTwaverTopo.prototype.showContextMenu = function (x, y, menu) {
    this.contextMenu.visible = true;
    this.contextMenu.x = x;
    this.contextMenu.y = y;
    this.contextMenu.menu = Array.isArray(menu) ? menu : [];
    this.renderContextMenu();
  };

  StandaloneBncTwaverTopo.prototype.hideContextMenu = function () {
    if (!this.contextMenu.visible) return;
    this.contextMenu.visible = false;
    this.contextMenu.menu = [];
    this.renderContextMenu();
  };

  StandaloneBncTwaverTopo.prototype.runContextMenuAction = async function (menuItem) {
    this.hideContextMenu();
    if (!menuItem || typeof menuItem.handler !== 'function') return;
    try {
      await menuItem.handler();
    } catch (error) {
      this.$message.error(error && error.message ? error.message : '右键菜单操作失败');
    }
  };

  StandaloneBncTwaverTopo.prototype.buildPointContextMenu = function (pointData) {
    const rightMenus = [];
    if (!pointData) return rightMenus;
    const alarmCount = ((this.$store.state.mcn.alarmData && this.$store.state.mcn.alarmData.alarmList) || [])
      .filter((a) => a && a.k_resid === (pointData.device && pointData.device.devId)).length;

    // 内联 SVG 图标（线性，跟随 currentColor）—— 比 emoji 在所有系统上都稳定
    const ICON = {
      detail: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="4.5"/><path d="M11 11l3 3"/></svg>',
      alarm:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1.5l6 11H2z"/><path d="M8 6v3.5"/><circle cx="8" cy="11.5" r="0.6" fill="currentColor"/></svg>',
      panel:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="1.5" y="2.5" width="13" height="11" rx="1"/><line x1="3.5" y1="4.5" x2="3.5" y2="11.5"/><line x1="5.5" y1="4.5" x2="5.5" y2="11.5"/><line x1="7.5" y1="4.5" x2="7.5" y2="11.5"/><line x1="9.5" y1="4.5" x2="9.5" y2="11.5"/><line x1="11.5" y1="4.5" x2="11.5" y2="11.5"/><circle cx="13" cy="6" r="0.6" fill="currentColor"/><circle cx="13" cy="8" r="0.6" fill="currentColor"/><circle cx="13" cy="10" r="0.6" fill="currentColor"/></svg>',
      trace:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="3.5" cy="12.5" r="1.4"/><circle cx="12.5" cy="3.5" r="1.4"/><path d="M5 11l2-2.5h3l-1-3 4-3" stroke-dasharray="1.6 1.6"/></svg>'
    };

    rightMenus.push({
      label: '查看详情', iconHtml: ICON.detail,
      handler: () => this.openDeviceDetail(pointData)
    });
    rightMenus.push({
      label: '查看告警', iconHtml: ICON.alarm, badge: alarmCount > 0 ? alarmCount : undefined,
      handler: () => this.openAlarmForTarget({ resId: [pointData.pointId], circuitId: [] })
    });
    rightMenus.push({
      label: '设备面板', iconHtml: ICON.panel,
      handler: () => this.openDevicePanel(pointData)
    });
    // 仅 UP 设备：CU 通道（追踪 UP → 主用CP 绿 / 备用CP 蓝）
    if (pointData.userCarrying && pointData.userCarrying.isUP) {
      rightMenus.push({ divider: true });
      rightMenus.push({
        label: 'CU 通道', iconHtml: ICON.trace,
        handler: () => this.runCUChannel(pointData)
      });
    }
    return rightMenus;
  };

  // 分组右键菜单：仅"云资源池"（pointName 形如 ...-BNC-XXCPnn）暴露 CC 通道入口
  StandaloneBncTwaverTopo.prototype.buildGroupContextMenu = function (groupId) {
    const rightMenus = [];
    if (!groupId || !this.topoData) return rightMenus;
    const group = (this.topoData.nodes || []).find(function (g) { return g.pointId === groupId; });
    if (!group) return rightMenus;
    const ICON = {
      trace: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="3.5" cy="12.5" r="1.4"/><circle cx="12.5" cy="3.5" r="1.4"/><path d="M5 11l2-2.5h3l-1-3 4-3" stroke-dasharray="1.6 1.6"/></svg>'
    };
    if (/-BNC-(?:JN|QD|ZZ)CP(?:001|002)$/i.test(group.pointName || '')) {
      rightMenus.push({
        label: 'CC 通道', iconHtml: ICON.trace,
        handler: () => this.runCCChannel(groupId)
      });
    }
    return rightMenus;
  };

  StandaloneBncTwaverTopo.prototype.buildLinkContextMenu = function (linkData) {
    const rightMenus = [];
    if (!linkData) return rightMenus;
    const linkId = linkData.circuit && linkData.circuit.circuitId || linkData.linkId;
    const alarmLevel = Number(linkData.alarmlevel) || 0;
    const ICON = {
      detail: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="4.5"/><path d="M11 11l3 3"/></svg>',
      alarm:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1.5l6 11H2z"/><path d="M8 6v3.5"/><circle cx="8" cy="11.5" r="0.6" fill="currentColor"/></svg>',
      trace:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="3.5" cy="12.5" r="1.4"/><circle cx="12.5" cy="3.5" r="1.4"/><path d="M5 11l2-2.5h3l-1-3 4-3" stroke-dasharray="1.6 1.6"/></svg>',
      copy:   '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="3" y="3" width="9" height="11" rx="1"/><path d="M5 1.5h6a1 1 0 0 1 1 1V3"/></svg>'
    };
    rightMenus.push({
      label: '查看详情', iconHtml: ICON.detail,
      handler: () => this.openLinkDetail(linkData)
    });
    rightMenus.push({
      label: '查看告警', iconHtml: ICON.alarm, badge: alarmLevel > 0 ? alarmLevel : undefined,
      handler: () => this.openAlarmForTarget({ resId: [], circuitId: [linkId] })
    });
    return rightMenus;
  };

  StandaloneBncTwaverTopo.prototype.onNodeClick = function (event, point) {
    if (!point || !point.pointId) return;
    // 路径追踪模式优先
    if (this._pathTraceMode) {
      this.pathTraceNodeClick(point.pointId);
      return;
    }
    this.$store.commit('updateNodeId', point.pointId);
    this.highlightResTreeNode(point.pointId);
    // 告警路径高亮：点击同节点则切换，点击不同节点则切换到新节点
    const alarmLevel = this.getPointAlarmLevel(point.pointId);
    if (alarmLevel > 0) {
      if (this._alarmPathHighlightId === point.pointId) {
        this.clearAlarmPathHighlight();
      } else {
        this.highlightAlarmPath(point.pointId);
      }
    } else {
      this.clearAlarmPathHighlight();
    }
    const _card = this.buildPointHoverCard(point);
    // RouteGuard 对象 (进程/接口/策略/前缀) → 统一对象卡 (RG.buildObjectCardSpec 取合集数据 + RG.openObjectCard 渲染),
    // 与 单机/邻接/互引/重分发/设备详情 完全同一张卡; 普通设备节点仍用带运行指标的悬浮卡。
    if (_card && _card.layout === 'obj-modal' && window.RG && window.RG.openObjectCard) {
      const rg = point.routeguard || {};
      const kindMap = { process: 'igp', interface: 'iface', policy: 'policy', prefix: 'prefix' };
      const kc = kindMap[String(point.objectKind || rg.objectKind || '').toLowerCase()] || 'igp';
      const nm = kc === 'igp'
        ? (String(rg.processKind || 'isis').toUpperCase() + ' ' + (rg.processId || ''))
        : (rg.interfaceName || rg.policyName || rg.prefixName || point.pointName || '');
      if (window.RG.buildObjectCardSpec && rg.deviceId) {
        window.RG.openObjectCard(window.RG.buildObjectCardSpec({ deviceId: rg.deviceId, kindCls: kc, name: nm, kind: rg.processKind, processId: rg.processId }));
      } else {
        window.RG.openObjectCard({ tagCls: _card.tagCls, tagLabel: _card.tagLabel, title: _card.title, subtitle: _card.subtitle, bodyHtml: _card.bodyHtml,
          actions: _card.deviceId ? [{ label: '进入完整明细 →', href: 'detail.html?id=' + encodeURIComponent(_card.deviceId) + '&from=topology', primary: true }] : [] });
      }
      return;
    }
    this.showHoverCard(_card, {
      x: (event && event.clientX || 0) + 16,
      y: (event && event.clientY || 0) + 16,
      pinned: true,
      force: true
    });
  };

  StandaloneBncTwaverTopo.prototype.onNodeDblClick = function (event, point) {
    if (!point) return;
    // RouteGuard 模式: IGP进程/接口/路由策略/路由前缀 对象 — 双击弹"对象图谱"弹窗 (iframe 加载 detail.html graph 模式)
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const rg = point.routeguard || {};
      const kind = (point.objectKind || rg.objectKind || '').toLowerCase();
      const deviceId = rg.deviceId;
      if (deviceId && (kind === 'process' || kind === 'interface' || kind === 'policy' || kind === 'prefix')) {
        let focusId = '';
        if (kind === 'process')   focusId = 'proc:' + (rg.processKind || 'isis') + '-' + (rg.processId || '');
        else if (kind === 'interface') focusId = 'iface:' + (rg.interfaceName || point.pointName || '');
        else if (kind === 'policy')    focusId = 'policy:' + (rg.policyName || point.pointName || '');
        else if (kind === 'prefix')    focusId = 'prefix:' + (rg.prefixName || point.pointName || '');
        this.openDetailGraphModal(deviceId, focusId, point.pointName || '');
        return;
      }
    }
    if (point.flag === 'cpDev') {
      this.$message.info(point.pointName + ' CP 详情已保留为静态弹层占位。');
      return;
    }
    if (point.pointName === 'OLT' || (point.pointName && point.pointName.indexOf('OLT') >= 0)) {
      this.toggleNodeFold(point.pointId);
    }
  };

  StandaloneBncTwaverTopo.prototype.addLineClickEvent = function (event, raw, linkElement) {
    this.showHoverCard(this.buildLinkHoverCard(raw || {}, linkElement), {
      x: (event && event.clientX || 0) + 16,
      y: (event && event.clientY || 0) + 16,
      pinned: true,
      force: true
    });
  };

  StandaloneBncTwaverTopo.prototype.addLineDblClickEvent = function (event, raw, linkElement) {
    if (!raw) return;
    if (this.isRouteGuardTopology && this.isRouteGuardTopology()) {
      const rgSrc = (raw.routeguard && raw.routeguard.source) || raw.source || {};
      const linkType = raw.linkType || (raw.routeguard && raw.routeguard.type);
      // 端口-端口链路: 直接展示两端邻接关系对象图谱, 便于核对 A/Z 端接口配置。
      if (linkType === '邻接端口') {
        this.openAdjacencyGraphModal(rgSrc, raw);
        return;
      }
      // 进程-进程链路: 展示源进程 import-route 到目标进程的互引关系图谱。
      if (linkType === '进程互引') {
        const fromPt = (this.topoData.points || []).find(function (p) { return p.pointId === (raw.fId || raw.aPointId); });
        const toPt = (this.topoData.points || []).find(function (p) { return p.pointId === (raw.tId || raw.zPointId); });
        this.openProcessImportGraphModal(fromPt, toPt, rgSrc, raw);
        return;
      }
    }
    if (raw && raw.linkName) this.$message.info('双击链路：' + raw.linkName);
  };

  /**
   * 端口-端口链路双击 — iframe 嵌入 links.html 的"完整邻接关系"弹窗
   *   rgSrc: 原始 RG_LINKS.links 数据 (含 a_ 与 z_ 前缀的字段)
   *   raw:   topoData.links 中的 link (兜底用)
   */
  StandaloneBncTwaverTopo.prototype.openAdjacencyGraphModal = function (rgSrc, raw) {
    // 端口-端口链路双击: 复用 links.html 的 "完整邻接关系" 弹窗 (openDeviceAdjacencyBundle)
    // 直接以 iframe 嵌入 links.html?peerBundle=<A端设备名>&embed=1, 保持与"互联稽核"页一致的视觉效果。
    const aDev = rgSrc.a_device || (raw && raw.circuit && raw.circuit.aDevName) || '';
    const zDev = rgSrc.z_device || (raw && raw.circuit && raw.circuit.bDevName) || '';
    const aPort = rgSrc.a_port || (raw && raw.circuit && raw.circuit.aIntfDescr) || '';
    const zPort = rgSrc.z_port || (raw && raw.circuit && raw.circuit.bIntfDescr) || '';
    if (!aDev) {
      this.$message && this.$message.warn && this.$message.warn('链路缺少 A 端设备名, 无法打开邻接关系');
      return;
    }
    const url = 'links.html?peerBundle=' + encodeURIComponent(aDev) +
      '&embed=1&from=topology';
    const subtitle = (aPort || aDev) + ' ↔ ' + (zPort || zDev || '对端');
    this._openIframeGraphModal('完整邻接关系', aDev + '  ·  ' + subtitle, url);
  };

  /**
   * 进程-进程链路双击 — iframe 嵌入 igp.html 的"重分发流向"弹窗 (showRedistDetail)
   */
  StandaloneBncTwaverTopo.prototype.openProcessImportGraphModal = function (fromPt, toPt, rgSrc, raw) {
    // 进程-进程链路双击: 复用 igp.html 的 "重分发流向" 弹窗 (showRedistDetail)
    // 拼出 igp.html 节点 ID 格式: <device_id>/<kind>-<pid>, 通过 URL 自动触发该弹窗。
    // 优先用富化字段 (_imp*) — 因为链路现在视觉上可能指向 route-policy 而非目标进程,
    // toPt 可能是策略点而非进程点; 富化字段始终携带真正的源/目标进程标识。
    rgSrc = rgSrc || {};
    const fromRg = (fromPt && fromPt.routeguard) || {};
    const toRg   = (toPt && toPt.routeguard) || {};
    const fromKind = String(rgSrc._impFromKind || fromRg.processKind || rgSrc.source_kind || '').toLowerCase();
    const toKind   = String(rgSrc._impToKind   || toRg.processKind   || '').toLowerCase();
    const fromPid  = String(rgSrc._impFromPid  || fromRg.processId  || rgSrc.source_pid || '');
    const toPid    = String(rgSrc._impToPid    || toRg.processId    || '');
    const fromDev  = rgSrc._impDeviceId || fromRg.deviceId || '';
    const toDev    = rgSrc._impDeviceId || toRg.deviceId   || fromRg.deviceId || '';
    if (!fromDev || !toDev || !fromKind || !toKind || !fromPid || !toPid) {
      this.$message && this.$message.warn && this.$message.warn('进程链路缺少必要标识, 无法打开重分发流向');
      return;
    }
    const fromId = fromDev + '/' + fromKind + '-' + fromPid;
    const toId   = toDev   + '/' + toKind   + '-' + toPid;
    const policy = rgSrc._impPolicy || rgSrc.policy || '';
    const fromName = (fromPt && fromPt.pointName) || (fromKind.toUpperCase() + ' ' + fromPid);
    const toName   = toKind.toUpperCase() + ' ' + toPid;
    const url = 'igp.html?redistFrom=' + encodeURIComponent(fromId) +
      '&redistTo=' + encodeURIComponent(toId) +
      (policy ? '&redistPolicy=' + encodeURIComponent(policy) : '') +
      '&embed=1&from=topology';
    this._openIframeGraphModal('重分发流向', fromName + ' → ' + toName, url);
  };

  /**
   * 通用 "对象图谱弹窗" 渲染 (custom HTML body, 非 iframe)
   */
  StandaloneBncTwaverTopo.prototype._openCustomGraphModal = function (tagLabel, titleText, bodyHtml) {
    const oldModal = document.getElementById('rg-detail-graph-modal');
    if (oldModal) oldModal.remove();
    const modal = document.createElement('div');
    modal.id = 'rg-detail-graph-modal';
    modal.className = 'rg-detail-graph-modal rg-detail-graph-modal-custom';
    modal.innerHTML =
      '<div class="rg-dgm-mask" data-rg-dgm-close></div>' +
      '<div class="rg-dgm-panel">' +
        '<div class="rg-dgm-head">' +
          '<span class="rg-dgm-tag">' + escapeHtml(tagLabel) + '</span>' +
          '<span class="rg-dgm-title">' + escapeHtml(titleText) + '</span>' +
          '<button class="rg-dgm-close" data-rg-dgm-close type="button" title="关闭">×</button>' +
        '</div>' +
        '<div class="rg-dgm-body">' + bodyHtml + '</div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (ev) {
      if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-rg-dgm-close')) {
        modal.remove();
      }
    });
    const escHandler = function (ev) {
      if (ev.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  };

  /**
   * 在拓扑页面弹出"对象图谱"弹窗 — iframe 加载 detail.html graph 模式
   *   deviceId: 设备 ID (detail.html?id=...)
   *   focusGraphId: 对象 ID (proc:isis-31 / iface:NAME / policy:NAME / prefix:NAME)
   *   titleSuffix: 弹窗标题尾缀
   */
  StandaloneBncTwaverTopo.prototype.openDetailGraphModal = function (deviceId, focusGraphId, titleSuffix) {
    if (!deviceId) return;
    let url = 'detail.html?id=' + encodeURIComponent(deviceId) + '&from=topology&view=graph&embed=1';
    if (focusGraphId) url += '&focus=' + encodeURIComponent(focusGraphId);
    // 先关掉旧弹窗
    const oldModal = document.getElementById('rg-detail-graph-modal');
    if (oldModal) oldModal.remove();
    const modal = document.createElement('div');
    modal.id = 'rg-detail-graph-modal';
    modal.className = 'rg-detail-graph-modal';
    modal.innerHTML =
      '<div class="rg-dgm-mask" data-rg-dgm-close></div>' +
      '<div class="rg-dgm-panel">' +
        '<div class="rg-dgm-head">' +
          '<span class="rg-dgm-tag">对象图谱</span>' +
          '<span class="rg-dgm-title">' + escapeHtml(titleSuffix || deviceId) + '</span>' +
          '<button class="rg-dgm-close" data-rg-dgm-close type="button" title="关闭">×</button>' +
        '</div>' +
        '<iframe class="rg-dgm-frame" src="' + escapeHtml(url) + '"></iframe>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (ev) {
      if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-rg-dgm-close')) {
        modal.remove();
      }
    });
    // ESC 关闭
    const escHandler = function (ev) {
      if (ev.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  };

  /**
   * 通用 iframe 弹窗 — 用于双击链路时复用 links.html / igp.html 既有页面
   *   tagLabel:  弹窗 tag (例如 "完整邻接关系" / "重分发流向")
   *   titleText: 弹窗标题
   *   url:       iframe 加载地址 (内含 ?embed=1 隐藏 chrome)
   */
  StandaloneBncTwaverTopo.prototype._openIframeGraphModal = function (tagLabel, titleText, url) {
    const oldModal = document.getElementById('rg-detail-graph-modal');
    if (oldModal) oldModal.remove();
    const modal = document.createElement('div');
    modal.id = 'rg-detail-graph-modal';
    modal.className = 'rg-detail-graph-modal';
    modal.innerHTML =
      '<div class="rg-dgm-mask" data-rg-dgm-close></div>' +
      '<div class="rg-dgm-panel">' +
        '<div class="rg-dgm-head">' +
          '<span class="rg-dgm-tag">' + escapeHtml(tagLabel) + '</span>' +
          '<span class="rg-dgm-title">' + escapeHtml(titleText || '') + '</span>' +
          '<button class="rg-dgm-close" data-rg-dgm-close type="button" title="关闭">×</button>' +
        '</div>' +
        '<iframe class="rg-dgm-frame" src="' + escapeHtml(url) + '"></iframe>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (ev) {
      if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-rg-dgm-close')) {
        modal.remove();
      }
    });
    const escHandler = function (ev) {
      if (ev.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  };

  StandaloneBncTwaverTopo.prototype.getAlarmPointImg = function (item, defaultImg) {
    const alarmNode = (this.$store.state.mcn.alarmData.nodeData || []).find((node) => node.pointId === item.pointId);
    return alarmNode ? variantPath(defaultImg, alarmNode.alarmlevel) : defaultImg;
  };

  StandaloneBncTwaverTopo.prototype.genPointBg = function (item) {
    // ① 设计规则：网元属性图标规则 优先（先到先得）
    // (objectKind=process/interface/policy/prefix → igpProcess/interfaceObj/routePolicy/routePrefix)
    const ruleIconKey = this.matchPropertyIconKey(item);
    if (ruleIconKey) {
      const url = resolveIconUrl(ruleIconKey, this.getPointAlarmLevel(item.pointId));
      if (url) return { img: url };
    }
    // ② objectKind 兜底（设计规则没命中时）— 简易内联 SVG 占位徽章
    const objectKind = String(item && item.objectKind || item && item.routeguard && item.routeguard.objectKind || '').toLowerCase();
    if (objectKind) {
      const palette = {
        process:   { bg: '#dbeafe', stroke: '#2563eb', text: '#1e3a8a', label: 'IGP' },
        interface: { bg: '#e0f2fe', stroke: '#0284c7', text: '#075985', label: 'IF' },
        policy:    { bg: '#fef3c7', stroke: '#d97706', text: '#92400e', label: 'RP' },
        prefix:    { bg: '#dcfce7', stroke: '#16a34a', text: '#166534', label: 'PFX' }
      };
      const p = palette[objectKind] || { bg: '#f1f5f9', stroke: '#64748b', text: '#334155', label: 'OBJ' };
      const svg = '' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="48" viewBox="0 0 72 48">' +
          '<rect x="4" y="6" width="64" height="36" rx="8" fill="' + p.bg + '" stroke="' + p.stroke + '" stroke-width="2"/>' +
          '<circle cx="16" cy="24" r="5" fill="' + p.stroke + '" opacity=".9"/>' +
          '<path d="M22 24h11" stroke="' + p.stroke + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<text x="40" y="27" text-anchor="middle" font-family="Arial,Microsoft YaHei,sans-serif" font-size="13" font-weight="700" fill="' + p.text + '">' + p.label + '</text>' +
        '</svg>';
      return {
        img: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
        width: objectKind === 'interface' ? 58 : 64,
        height: 44
      };
    }
    // ② 既有 imgFlag / flag 启发式（保留兜底）
    if (item.flag && item.flag.indexOf('FW') >= 0) return { img: this.getAlarmPointImg(item, ASSETS.fhqDev) };
    if (item.pointName && item.pointName.indexOf('-MAR') >= 0) return { img: this.getAlarmPointImg(item, ASSETS.marDev) };
    if (item.imgFlag === 'CR') return { img: this.getAlarmPointImg(item, ASSETS.crDev) };
    if (item.imgFlag === 'CP') return { img: item.masterSlaveStatus === '主用' ? ASSETS.cpMaster : ASSETS.cpSlave, width: 46, height: 46 };
    if (item.imgFlag === 'UP') return { img: this.getAlarmPointImg(item, item.device && item.device.devAlias && item.device.devAlias.indexOf('未使用') >= 0 ? ASSETS.upDevG : ASSETS.upDev) };
    if (item.imgFlag === 'SERVER') return { img: this.getAlarmPointImg(item, ASSETS.serverDev) };
    if (item.flag && item.flag.indexOf('oltExpand') >= 0) return { img: this.getAlarmPointImg(item, ASSETS.oltExpand) };
    if (item.imgFlag === 'olt') return { img: this.getAlarmPointImg(item, ASSETS.oltDev) };
    if (item.imgFlag === 'sw') return { img: this.getAlarmPointImg(item, ASSETS.jhjDev) };
    return { img: this.getAlarmPointImg(item, ASSETS.routerImg) };
  };

  /**
   * 在 propertyIconRules 中按 property=value 匹配 item，返回首条命中的 iconKey 或 null。
   * 用 readPointPropertyForRule 从 item 中取属性值（与设计规则字段口径一致）。
   */
  StandaloneBncTwaverTopo.prototype.matchPropertyIconKey = function (item) {
    if (!item || !this.groupRuleConfig || !Array.isArray(this.groupRuleConfig.propertyIconRules)) return null;
    const rules = this.groupRuleConfig.propertyIconRules;
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      if (!rule || !rule.iconKey || !rule.property) continue;
      const value = this.readPointPropertyForRule(item, rule.property);
      if (value === null || value === undefined || value === '') continue;
      // contains 语义：值包含规则值（与设计规则的"contains"匹配方式语义一致）；规则值空字符串视为通配
      const target = String(rule.value || '').trim();
      const actual = String(value).toLowerCase();
      if (!target) return rule.iconKey;
      if (actual === target.toLowerCase() || actual.indexOf(target.toLowerCase()) >= 0) return rule.iconKey;
    }
    return null;
  };

  /**
   * 从 point 中读取设计规则字段值（city / devProp / dcLocationName / ipPoolGroup / devName）
   */
  StandaloneBncTwaverTopo.prototype.readPointPropertyForRule = function (item, property) {
    if (!item || !property) return null;
    const dev = item.device || {};
    switch (property) {
      case 'city':           return item.city || dev.city || '';
      case 'devProp':        return item.devProp || dev.devProp || item.imgFlag || '';
      case 'dcLocationName': return item.dcLocationName || dev.dcLocationName || '';
      case 'ipPoolGroup':    return item.ipPoolGroup || dev.ipPoolGroup || '';
      case 'devName':        return item.pointName || dev.devName || '';
      default:               return item[property] || dev[property] || '';
    }
  };

  StandaloneBncTwaverTopo.prototype.updateAlarmNodeImages = function () {
    if (!this.box) return;
    const pointMap = new Map((this.topoData.points || []).map(function (item) { return [item.pointId, item]; }));
    const datas = this.box.getDatas();
    datas.forEach((data) => {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      const point = pointMap.get(data.getId());
      if (!point) return;
      this.applyNodeVisualState(data, point);
    });
    datas.forEach((data) => {
      if (!(data instanceof twaver.Link)) return;
      this.applyLinkVisualState(data, data.getClient && data.getClient('raw'));
    });
    if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
  };

  StandaloneBncTwaverTopo.prototype.updatePerfNodeLabels = function () {
    if (!this.box) return;
    const devPerf = (this._tooltipCache && this._tooltipCache.devPerf) || new Map();
    const points = (this.topoData && this.topoData.points) || [];
    const mockMap = new Map(points.map(function (p) { return [p.pointId, p.mockPerf]; }));
    const datas = this.box.getDatas();
    datas.forEach((data) => {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      if (data.getClient && data.getClient('isGroupCard')) return;
      const pointId = data.getId && data.getId();
      if (!pointId) return;
      const real = devPerf.get(pointId);
      const perf = (real && Object.keys(real).length ? real : mockMap.get(pointId)) || {};
      const cpu = perf.cpuRatio;
      const mem = perf.memRatio;
      if (cpu === undefined && mem === undefined) return;
      const label2 = 'CPU ' + cpu + '% | MEM ' + mem + '%';
      try {
        data.setStyle('label2.text', label2);
        data.setStyle('label2.yoffset', 28);
        data.setStyle('label2.font', '10px Microsoft YaHei');
        // 显式设置浅色背景与圆角，避免 twaver 默认深色背景影响可读性
        data.setStyle('label2.background.color', 'rgba(255, 255, 255, 0.94)');
        data.setStyle('label2.padding', 2);
        data.setStyle('label2.border.color', 'rgba(148, 163, 184, 0.45)');
        data.setStyle('label2.border.width', 1);
        data.setStyle('label2.border.radius', 4);
        if (cpu >= 85) {
          data.setStyle('label2.color', '#b91c1c');
        } else if (cpu >= 60) {
          data.setStyle('label2.color', '#b45309');
        } else {
          data.setStyle('label2.color', '#334155');
        }
        data.setStyle('label2.position', 'bottom');
      } catch (e) {}
      const point = (this.topoData.points || []).find((item) => item.pointId === pointId);
      if (point) this.applyNodeVisualState(data, point);
    });
    if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
  };

  StandaloneBncTwaverTopo.prototype.getStorageKey = function () {
    return this.storageKey + '::' + (this.$store.state.topo.city || 'all');
  };

  StandaloneBncTwaverTopo.prototype.getAllNodePositionsPercent = async function () {
    if (!this.box) return [];
    const positions = [];
    this.box.getDatas().forEach((data) => {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      if (data.getClient && data.getClient('isGroupCard')) return;
      const location = data.getCenterLocation ? data.getCenterLocation() : data.getLocation();
      positions.push({
        topoId: this.topoId,
        vgId: this.vgId,
        netUserId: this.getNetUserId(),
        pointId: data.getId(),
        pos: {
          logicalX: Number(location.x),
          logicalY: Number(location.y),
          scale: this.network && this.network.getZoom ? this.network.getZoom() : this.zoom
        }
      });
    });
    this.positions = positions;
    window.localStorage.setItem(this.getStorageKey(), JSON.stringify(positions));
    this.$message.success('节点位置已保存到本地浏览器。');
    return positions;
  };

  StandaloneBncTwaverTopo.prototype.applySavedPosition = async function () {
    const saved = window.localStorage.getItem(this.getStorageKey());
    if (!saved) {
      this.$message.warning('当前没有已保存的位置。');
      return;
    }
    this.positions = JSON.parse(saved);
    const map = new Map(this.positions.map(function (item) {
      return [item.pointId, item];
    }));
    this.box.getDatas().forEach((data) => {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      if (data.getClient && data.getClient('isGroupCard')) return;
      const savedItem = map.get(data.getId());
      if (!savedItem || !savedItem.pos) return;
      if (data.setCenterLocation) data.setCenterLocation({ x: savedItem.pos.logicalX, y: savedItem.pos.logicalY });
      else data.setLocation(savedItem.pos.logicalX, savedItem.pos.logicalY);
    });
    if (this.network && this.network.setZoom && this.positions[0] && this.positions[0].pos && this.positions[0].pos.scale) {
      this.network.setZoom(this.positions[0].pos.scale, false);
    }
    this.$message.success('已应用本地保存的位置。');
  };

  StandaloneBncTwaverTopo.prototype.resetTopoPosition = function () {
    if (!this.box) return;
    this.box.getDatas().forEach((data) => {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      if (data.getClient && data.getClient('isGroupCard')) return;
      const original = this.originalPointLocations[data.getId()];
      if (!original) return;
      if (data.setCenterLocation) data.setCenterLocation({ x: original.x, y: original.y });
      else data.setLocation(original.x, original.y);
    });
    this.applyInitialViewport();
    this.$message.success('已恢复默认节点位置。');
  };

  // 地市DX 设备层次 (自上而下): WPE / BLeaf / MCN·VRR·CR / Spine / ALeaf
  // 返回 [primaryRank, secondaryRank] — primary 决定行号, secondary 决定行内顺序; null = 不匹配
  function getDxDeviceRoleRank(name) {
    if (!name) return null;
    const s = String(name);
    const u = s.toUpperCase();
    if (/WPE/.test(u))   return [1, 0];      // 网PE
    if (/BLEAF/.test(u)) return [2, 0];      // B 叶子
    // 同一行 (rank 3): MCN → VRR → CR
    if (/\.MCN\.NE40E$/i.test(s) || /(^|[-_])M-\d/i.test(s)) return [3, 0];   // MCN/MER 媒体核心
    if (/VRR/.test(u))   return [3, 1];      // VRR 反射器
    if (/(^|[-_])CR(-|$)/.test(u))      return [3, 2];   // CR 核心路由器
    if (/SPINE/.test(u)) return [4, 0];      // Spine
    if (/ALEAF/.test(u)) return [5, 0];      // A 叶子
    return null;
  }

  // 通用层级规则: RT(核心/汇聚路由器) 在 接入层设备 之上, 自上而下 RT > BNG > CE。
  //   - RT  核心/汇聚路由器
  //   - BNG 宽带接入网关
  //   - CE  用户边缘设备 (级别最低, 排在 RT 之下)
  // 仅在"同一父分组下 RT 与 接入层设备(BNG 或 CE) 同时存在"时生效 (见 buildAutoLayoutPlan
  // 里的 rtBngParents), 因此对只有其一(或都没有)的地市完全无影响。返回越小越靠上; null = 其它设备。
  function getRtBngTierRank(name) {
    if (!name) return null;
    const u = String(name).toUpperCase();
    if (/(^|[-_])RT\d/.test(u))  return -60;   // RT  最上
    if (/(^|[-_])BNG\d?/.test(u)) return -50;  // BNG 居中
    if (/(^|[-_])CE\d/.test(u))   return -40;  // CE  最下
    return null;
  }

  StandaloneBncTwaverTopo.prototype.getAutoLayoutRank = function (item, isPoint) {
    const objectKind = String(item && item.objectKind || item && item.routeguard && item.routeguard.objectKind || '').toLowerCase();
    if (objectKind === 'process') return 1;
    if (objectKind === 'policy') return 2;
    if (objectKind === 'prefix') return 3;
    if (objectKind === 'interface') return 4;
    const pointName = String(item && item.pointName || '').toUpperCase();
    const device = item && item.device || {};
    const devProp = String(device.devProp || '').toUpperCase();
    const devAlias = String(device.devAlias || device.devName || '').toUpperCase();
    const pointId = String(item && item.pointId || '').toUpperCase();
    if (pointName.indexOf('CP') >= 0 || devProp.indexOf('CP') >= 0 || devAlias.indexOf('CP') >= 0) return 1;
    if (pointName === 'CR' || pointName.indexOf('-CR') >= 0) return 1.5;
    if (pointName === 'MCR') return 2;
    if (pointName === 'MER' || pointName === 'UMER' || /(^|[-_])U?MER($|[-_])/.test(pointName)) return 3;
    if (pointName === 'UP' || /(^|[-_])UP($|[-_])/.test(pointName) || /_UP$/.test(pointId)) return 4;
    if (pointName === 'SW' || pointName.indexOf('-SW') >= 0 || devProp.indexOf('交换机') >= 0 || devAlias.indexOf('-SW') >= 0) return 5;
    // MAR / OLT 设备的真实型号（ATN980C / C600 等）名字里不带 "MAR" / "OLT"，必须靠
    // devProp 区分；includeAdjacent 把 OLT 设备吸收进 MAR 子组后，同子组内两类共存，
    // 此处保证 MAR 排在 OLT 上面（rank 5 < 6）。
    if (pointName.indexOf('MAR') >= 0 || devProp.indexOf('MAR') >= 0) return 5;
    if (pointName.indexOf('OLT') >= 0 || devProp.indexOf('OLT') >= 0) return 6;
    return isPoint ? 4 : 9;
  };

  StandaloneBncTwaverTopo.prototype.buildAutoLayoutPlan = function () {
    const nodes = this.topoData && this.topoData.nodes || [];
    const points = this.topoData && this.topoData.points || [];
    const fullVgId = this.topoData && this.topoData.fullVgId;
    // ★ 隐藏孤立网元启用时，把"无 link 且不是池成员"的设备从布局里剔除——
    //    否则它们仍占父组的槽位，分组卡片里会留下大片空白。
    //    这些 orphan 单独 parked 在所有城市块右侧，开关关掉时仍能复位显示。
    const hideOrphans = !!this._hideOrphans;
    const orphanIdsForLayout = new Set();
    if (hideOrphans) {
      const linkedIds = new Set();
      const note = function (id) { if (id) linkedIds.add(id); };
      (this.topoData && this.topoData.links || []).forEach(function (l) {
        note(l.fId || l.fromId || l.sourceId || l.aPointId);
        note(l.tId || l.toId   || l.targetId || l.zPointId);
        (l.sameLinks || []).forEach(function (sl) {
          note(sl.fId || sl.fromId || sl.sourceId || sl.aPointId);
          note(sl.tId || sl.toId   || sl.targetId || sl.zPointId);
        });
        (l.diffLinks || []).forEach(function (dl) {
          note(dl.fId || dl.fromId || dl.sourceId || dl.aPointId);
          note(dl.tId || dl.toId   || dl.targetId || dl.zPointId);
        });
      });
      points.forEach(function (p) {
        if (linkedIds.has(p.pointId)) return;
        const uc = p.userCarrying || {};
        const isPoolMember = !!(uc.isDCGW || uc.isFW || uc.isSW || uc.isHOST);
        if (isPoolMember) return; // 池成员即使无 link 也要参与布局
        orphanIdsForLayout.add(p.pointId);
      });
    }
    const directGroups = new Map();
    const directPoints = new Map();
    const groupRecordMap = new Map(nodes.map(function (item) { return [item.pointId, item]; }));
    const groupLevelCache = new Map();
    const groupLevelPads = [24, 20, 18, 18, 16];
    // 级别相关缩放——
    //   呈现 2/3 级：分组之间的连线长度 × 0.8（通过收紧 siblingGapX / wrappedRowGapY /
    //   cityGapX 实现）；city 高度 × 0.9（见后面 topBlocks 处理）。
    //   全部展开：city 高度 × 1.2，内部分组按 top-align 自动调整位置。
    const _displayLevel = this._displayLevel;
    const _isExpandAll  = _displayLevel == null;
    const _isLevel2     = Number(_displayLevel) === 2;
    const _isLevel3     = Number(_displayLevel) === 3;
    // v97: 呈现 2 级显示设备级折叠卡, 标签很长 (例 "TEST-034-VRR-1.MCN.CX600-X8A"),
    //   原 _linkScale=0.8 (level 2) + siblingGapX=150 → 同行三个设备卡严重重叠.
    //   level 2 单独保留 1.0 系数 + 在下方 metrics 再放大 siblingGapX, 防止挤压.
    const _linkScale    = _isLevel3 ? 0.8 : (_isLevel2 ? 1.0 : 1.0);
    const _cityHScale   = _isExpandAll ? 1.2 : ((_isLevel2 || _isLevel3) ? 0.9 : 1.0);
    // v83: 呈现 3 级时全面收紧度量, 让进程 atom 之间不留巨大空白
    // v94: collapsedBlock 从 240+ 缩到 96~110, 总 slot 宽度缩水 45%; 这里把 siblingGapX
    //   等度量按比例补回去, 防止"卡片挤到一起"
    // v100: 呈现 3 级时进程标签较短, 0.7 系数即可; 不再压到更紧, 避免同行 5 个进程
    //   卡互相挤压 (上一轮 spread pass 把它们推乱了, 已回退)
    const _isLevel3Tight = _isLevel3 ? 0.8 : 1.0;
    // v97/v100: 呈现 2 级标签横向占位很大 (~260 屏幕像素), 把 siblingGapX × 2.0 提升到
    //   ~300 logical, 保证同行设备卡之间 ≥ 5px 视觉间距, 不再依赖 spread pass 二次纠正。
    const _isLevel2Wide  = _isLevel2 ? 2.0 : 1.0;
    const metrics = {
      pointWidth: 104,
      pointHeight: 96,
      groupTitleHeight: 34,
      groupTitleGap: 28,
      // groupHeaderOuterGap: 父分组顶上预留给 header 标签的空间; collapsedBlock 变小后这里需要更大
      groupHeaderOuterGap: Math.round(90 * _isLevel3Tight),
      groupPadExtraX: Math.round(54 * _isLevel3Tight),
      groupPadExtraY: Math.round(40 * _isLevel3Tight),
      // siblingGapX/Y: 同行/同列兄弟间距; 之前 76 适配 240+ 大卡, 现在卡片 96 要拉大 gap 才不挤
      siblingGapX: Math.round(150 * _linkScale * _isLevel3Tight * _isLevel2Wide),
      siblingGapY: Math.round(120 * _linkScale * _isLevel3Tight),
      // wrappedRowGapY 在呈现 3 级时也参与收紧, 否则单进程 atom 的 2 行布局过于拉胯
      wrappedRowGapY: Math.round(140 * _isLevel3Tight),
      cityGapX: Math.round(180 * _linkScale),
      canvasLeft: 140,
      canvasTop: 140
    };

    nodes.forEach(function (item) {
      const parentId = item.pPointId || '';
      if (!directGroups.has(parentId)) directGroups.set(parentId, []);
      directGroups.get(parentId).push(item);
    });
    // 收集 orphan，单独 parked；非 orphan 才进入正常布局
    const parkedOrphans = [];
    points.forEach(function (item) {
      if (orphanIdsForLayout.has(item.pointId)) { parkedOrphans.push(item); return; }
      const parentId = item.pPointId || '';
      if (!directPoints.has(parentId)) directPoints.set(parentId, []);
      directPoints.get(parentId).push(item);
    });

    const sortByName = function (a, b) {
      return String(a.pointName || '').localeCompare(String(b.pointName || ''), 'zh-CN') ||
        String(a.pointId || '').localeCompare(String(b.pointId || ''));
    };
    // 是否是 "地市DX" 城市下的直系子分组 (用于自定义层次)
    const isDxCityChild = (parentId) => {
      if (!parentId) return false;
      const par = groupRecordMap.get(parentId);
      if (!par) return false;
      // 城市 level=0 (pPointId === fullVgId 或 空); 名字精确等于 '地市DX'
      const isCity = !par.pPointId || par.pPointId === fullVgId;
      if (!isCity) return false;
      return String(par.pointName || '').trim() === '地市DX';
    };
    const compareGroupByRuleLayout = (a, b, parentId) => {
      // 地市DX 下的设备分组按"WPE/BLeaf/MCN·VRR·CR/Spine/ALeaf"排序优先
      if (isDxCityChild(parentId)) {
        const aR = getDxDeviceRoleRank(a && a.pointName);
        const bR = getDxDeviceRoleRank(b && b.pointName);
        if (aR && bR) {
          if (aR[0] !== bR[0]) return aR[0] - bR[0];
          if (aR[1] !== bR[1]) return aR[1] - bR[1];
        } else if (aR && !bR) {
          return -1;       // 已知角色排在前面
        } else if (!aR && bR) {
          return 1;
        }
      }
      const aCitySeq = Number(a && a.citySeq);
      const bCitySeq = Number(b && b.citySeq);
      if (parentId === fullVgId && Number.isFinite(aCitySeq) && Number.isFinite(bCitySeq) && aCitySeq !== bCitySeq) {
        return aCitySeq - bCitySeq;
      }
      // 几何位置优先（用户拖拽的真实意图）：
      //   1) Y 差 > 40px 视为不同行，按 Y 升序
      //   2) 同行按 X 升序（左→右）
      // layoutRow/layoutCol 是 prepareCardLayoutMeta 派生的间接索引，
      // 边界条件下可能与几何位置不一致，作为兜底放后面
      const aY = Number(a && a.layoutY);
      const bY = Number(b && b.layoutY);
      if (Number.isFinite(aY) && Number.isFinite(bY) && Math.abs(aY - bY) > 40) return aY - bY;
      const aX = Number(a && a.layoutX);
      const bX = Number(b && b.layoutX);
      if (Number.isFinite(aX) && Number.isFinite(bX) && aX !== bX) return aX - bX;
      // 兜底：行/列索引
      const aRow = Number(a && a.layoutRow);
      const bRow = Number(b && b.layoutRow);
      if (Number.isFinite(aRow) && Number.isFinite(bRow) && aRow !== bRow) return aRow - bRow;
      const aCol = Number(a && a.layoutCol);
      const bCol = Number(b && b.layoutCol);
      if (Number.isFinite(aCol) && Number.isFinite(bCol) && aCol !== bCol) return aCol - bCol;
      const aOrder = Number(a && a.layoutOrder);
      const bOrder = Number(b && b.layoutOrder);
      if (Number.isFinite(aOrder) && Number.isFinite(bOrder) && aOrder !== bOrder) return aOrder - bOrder;
      return sortByName(a, b);
    };
    const compareChildWithinRank = (parentId, a, b) => {
      if (a.type === 'group' && b.type === 'group') return compareGroupByRuleLayout(a.item, b.item, parentId);
      if (a.type === 'group') return -1;
      if (b.type === 'group') return 1;
      return sortByName(a.item, b.item);
    };
    directGroups.forEach(function (items) { items.sort(sortByName); });
    directPoints.forEach(function (items) { items.sort(sortByName); });

    // ★ 一个分组若递归地没有任何可见内容（既没直接 point，也没"有可见内容"的子分组），
    //    则在布局里整张跳过——否则会在父组里留下 260×180 的"ghost slot"，把
    //    兄弟分组挤到一边（用户看到的 DCGW 不居中就是这导致的）。
    const groupHasVisibleContentCache = new Map();
    const groupHasVisibleContent = (groupId) => {
      if (groupHasVisibleContentCache.has(groupId)) return groupHasVisibleContentCache.get(groupId);
      // 直接 point（已经过 orphan 过滤）→ 有就算可见
      const directPts = directPoints.get(groupId) || [];
      if (directPts.length > 0) {
        groupHasVisibleContentCache.set(groupId, true);
        return true;
      }
      // 递归子组：任何一个子组有可见内容就算可见
      const subGroups = directGroups.get(groupId) || [];
      for (let i = 0; i < subGroups.length; i++) {
        if (groupHasVisibleContent(subGroups[i].pointId)) {
          groupHasVisibleContentCache.set(groupId, true);
          return true;
        }
      }
      groupHasVisibleContentCache.set(groupId, false);
      return false;
    };

    const getChildItems = (groupId) => {
      const children = [];
      (directGroups.get(groupId) || []).forEach(function (item) {
        if (!groupHasVisibleContent(item.pointId)) return; // 跳过空架子
        children.push({ type: 'group', item: item, id: item.pointId });
      });
      (directPoints.get(groupId) || []).forEach(function (item) {
        children.push({ type: 'point', item: item, id: item.pointId });
      });
      return children;
    };

    // blockCache 现在挂在 cacheByMode.current 上（见 measureGroup 实现）。
    const measurePoint = function () {
      return { width: metrics.pointWidth, height: metrics.pointHeight };
    };
    const getGroupLevel = (groupId) => {
      if (groupLevelCache.has(groupId)) return groupLevelCache.get(groupId);
      let level = 0;
      let current = groupRecordMap.get(groupId);
      while (current && current.pPointId && current.pPointId !== fullVgId) {
        level += 1;
        current = groupRecordMap.get(current.pPointId);
      }
      const safeLevel = Math.min(level, groupLevelPads.length - 1);
      groupLevelCache.set(groupId, safeLevel);
      return safeLevel;
    };
    const getGroupPadding = (groupId) => {
      const level = getGroupLevel(groupId);
      const basePad = groupLevelPads[level] || groupLevelPads[groupLevelPads.length - 1];
      // 顶层 city（level=0）：内顶距收紧到 8 logical，让"地市内的云资源池"贴近卡片
      // 上沿（用户要求"分组内的云资源池离顶部距离 8 像素"）。配合 measureGroup 里
      // 给 city 的直系子分组 headerGap 归零，确保 padding.top + headerGap = 8。
      const topPad = level === 0 ? 8 : (basePad + metrics.groupPadExtraY);
      return {
        x: basePad + metrics.groupPadExtraX,
        top: topPad,
        bottom: basePad + metrics.groupPadExtraY
      };
    };
    const getMaxRowWidth = (groupId) => {
      const level = getGroupLevel(groupId);
      if (level === 0) return 3600;
      if (level === 1) return 2200;
      return 1600;
    };
    // RT 层级规则: 找出"直接子分组里 RT 与 接入层设备(BNG/CE) 同时存在"的父分组集合,
    // 仅这些父分组内才应用 RT(上)/BNG/CE(下) 分行, 避免影响只有其一的地市。
    const rtBngParents = (function () {
      const byParent = new Map();   // parentId → {rt:bool, lower:bool}  (lower = BNG 或 CE)
      nodes.forEach(function (g) {
        if (!g || !g.pPointId) return;
        const r = getRtBngTierRank(g.pointName);
        if (r == null) return;
        const rec = byParent.get(g.pPointId) || { rt: false, lower: false };
        if (r === -60) rec.rt = true; else rec.lower = true;
        byParent.set(g.pPointId, rec);
      });
      const set = new Set();
      byParent.forEach(function (rec, pid) { if (rec.rt && rec.lower) set.add(pid); });
      return set;
    })();
    const getItemRank = (child, parentId) => {
      if (child.type === 'point') return this.getAutoLayoutRank(child.item, true);
      // 地市DX 设备分组按 WPE/BLeaf/MCN·VRR·CR/Spine/ALeaf 自上而下分行
      if (isDxCityChild(parentId)) {
        const role = getDxDeviceRoleRank(child.item && child.item.pointName);
        if (role) return role[0];
      }
      // RT 分层: 仅在该父分组同时含 RT 与 接入层设备(BNG/CE) 时生效 (RT 行在 BNG/CE 行之上)
      if (rtBngParents.has(parentId)) {
        const tr = getRtBngTierRank(child.item && child.item.pointName);
        if (tr != null) return tr;
      }
      const layoutRow = Number(child.item && child.item.layoutRow);
      return Number.isFinite(layoutRow) ? (-100 + layoutRow) : 0;
    };
    // 测量模式：'current' = 用真实 collapsedGroupCards；其它模式仅用于仿真测高，
    // 为"呈现 2 / 3 级 / 全部展开"统一城市高度服务（不影响实际布局）。
    //   - 'expanded' : 所有分组视为展开（city 高度的下限）
    //   - 'level2'   : 模拟"呈现 2 级"——深度 ≥ 1 的分组折叠（city 自身保持展开）
    //   - 'level3'   : 模拟"呈现 3 级"——深度 ≥ 2 的分组折叠
    const cacheByMode = {
      current:  new Map(),
      expanded: new Map(),
      level2:   new Map(),
      level3:   new Map()
    };
    const isCollapsedInMode = (groupId, mode) => {
      if (mode === 'expanded') return false;
      if (mode === 'level2' || mode === 'level3') {
        const lvl = getGroupLevel(groupId);
        const threshold = (mode === 'level2') ? 1 : 2;
        return lvl >= threshold;
      }
      return !!(this.collapsedGroupCards && this.collapsedGroupCards[groupId]);
    };
    const measureGroup = (groupId, mode) => {
      const useMode = mode || 'current';
      const cache = cacheByMode[useMode] || cacheByMode.current;
      if (cache.has(groupId)) return cache.get(groupId);
      const padding = getGroupPadding(groupId);
      // 折叠态分组的 logical layout slot：
      //   - 子分组（池/devProp 等）= 560×520（v69 把卡片整体放大一倍），匹配 4× 图标，
      //     让"呈现 2/3 级"下 city 内多个 atom 排开不挤。
      //   - 顶层 city 自身折叠（"呈现 1 级"）= 280×280：city atom 没有兄弟池/devProp
      //     竞争，561 太宽会让 3 个城市的中心间距高达 ~700 logical、城市之间出现大量
      //     空白，城市间链路在画布上拉成长长的横线穿过中间城市。
      if (isCollapsedInMode(groupId, useMode)) {
        const groupRec = groupRecordMap.get(groupId);
        const isCity = !groupRec || !groupRec.pPointId || groupRec.pPointId === fullVgId;
        // v92: 折叠 atom 卡片继续瘦到几乎贴住 icon — 用户反馈"连线离图标太远"
        //   block 尺寸 = node bounds → 决定 twaver link 端点。把 block 收到 icon 外圈仅留 ~3 logical,
        //   连线视觉端点就贴着 icon 边缘
        //   - 城市级折叠: 110x100
        //   - 内层 (lvl>=2, 进程组) 折叠: 96x95 (icon 90, label 在外, 内边距 ~3)
        //   - 其它折叠: 110x100
        const lvl = getGroupLevel(groupId);
        const isInnerSubgroupAtLevel3 = _isLevel3 && lvl >= 2;
        const collapsedBlock = {
          width:  isCity ? 110 : (isInnerSubgroupAtLevel3 ? 96 : 110),
          height: isCity ? 100 : (isInnerSubgroupAtLevel3 ? 95 : 100),
          rows: [],
          padding: padding,
          collapsed: true             // 标记，placeGroup 看到不再递归
        };
        cache.set(groupId, collapsedBlock);
        return collapsedBlock;
      }
      const children = getChildItems(groupId);
      if (!children.length) {
        const emptyBlock = { width: 260, height: 180, rows: [], padding: padding };
        cache.set(groupId, emptyBlock);
        return emptyBlock;
      }
      const rankMap = new Map();
      children.forEach((child) => {
        const rank = getItemRank(child, groupId);
        if (!rankMap.has(rank)) rankMap.set(rank, []);
        rankMap.get(rank).push(child);
      });

      const rows = [];
      Array.from(rankMap.keys()).sort(function (a, b) { return a - b; }).forEach((rank) => {
        const sizedItems = rankMap.get(rank).sort((a, b) => {
          return compareChildWithinRank(groupId, a, b);
        }).map((child) => {
          const size = child.type === 'group' ? measureGroup(child.id, useMode) : measurePoint(child.item);
          // 顶层 city 的直系子分组（如云资源池 QDCP002 / ZZCP001 ...）headerGap 归零，
          // 配合 city 的 padding.top = 8，保证子分组离 city 顶部 8 logical。其它层级
          // 保持原 24 的呼吸间隙。
          const parentLevel = getGroupLevel(groupId);
          const headerGap = child.type === 'group'
            ? (parentLevel === 0 ? 0 : metrics.groupHeaderOuterGap)
            : 0;
          return { child: child, width: size.width, height: size.height + headerGap, headerGap: headerGap };
        });
        // 换行策略：
        //   行内全是折叠 atom → 按容器层级 maxRowWidth 换行（让池内 3 个 device-type
        //   atom 不再硬挤一行变成 2700+ logical 宽，改成 2+1 排）。
        //   行内全是展开子组 → 不换行（保持单行视觉，与全部展开时风格一致）。
        //   含 point 的行 → 按 maxRowWidth 标准换行。
        const containsOnlyGroups = sizedItems.length > 0 && sizedItems.every(function (item) {
          return item.child && item.child.type === 'group';
        });
        const allCollapsedAtoms = containsOnlyGroups && sizedItems.every(function (item) {
          const cb = cache.get(item.child.id);
          return cb && cb.collapsed;
        });
        const maxRowWidth = (containsOnlyGroups && !allCollapsedAtoms)
          ? Number.MAX_SAFE_INTEGER
          : getMaxRowWidth(groupId);
        let currentItems = [];
        let currentWidth = 0;
        let currentHeight = 0;
        const flushRow = function () {
          if (!currentItems.length) return;
          rows.push({ rank: rank, items: currentItems, width: currentWidth, height: currentHeight });
          currentItems = [];
          currentWidth = 0;
          currentHeight = 0;
        };
        sizedItems.forEach(function (item) {
          const nextWidth = currentItems.length ? currentWidth + metrics.siblingGapX + item.width : item.width;
          if (currentItems.length && nextWidth > maxRowWidth) flushRow();
          currentWidth = currentItems.length ? currentWidth + metrics.siblingGapX + item.width : item.width;
          currentHeight = Math.max(currentHeight, item.height);
          currentItems.push(item);
        });
        flushRow();
      });
      const contentWidth = rows.reduce(function (max, row) { return Math.max(max, row.width); }, 0);
      const contentHeight = rows.reduce(function (sum, row) { return sum + row.height; }, 0) +
        Math.max(0, rows.length - 1) * metrics.wrappedRowGapY;
      // v83: 最小 block 尺寸大幅缩小, 之前 260×180 让 1-子对象进程组留巨大空白
      //   呈现 3 级时子对象隐藏后, 只剩 process-self 一个点, 卡片明显过大
      const block = {
        width:  Math.max(140, contentWidth + padding.x * 2),
        height: Math.max(110, contentHeight + padding.top + padding.bottom),
        rows: rows,
        padding: padding
      };
      cache.set(groupId, block);
      return block;
    };
    const locations = new Map();
    const placePoint = function (pointId, x, y) {
      locations.set(pointId, { x: Math.round(x), y: Math.round(y) });
    };
    const placeRow = (row, rowY, slotHeight, block, x) => {
      // 行内各 item 整体在 block 里水平居中——保证池里 HOST/SW/DCGW/FW 等子分组
      // 视觉上对齐到一个共同中线。v62 曾改成"统一左对齐"试图修 ZZCP001 收缩后位置
      // 偏移问题，但那个问题真正的根因是 twaver group bounds 计算被隐藏点带偏（已在
      // v63-v65 通过 layout planned-center + setCenterLocation 解决），不是行错位。
      let itemX = x + (block.width - row.width) / 2;
      row.items.forEach((rowItem) => {
        const itemY = rowY + (slotHeight - rowItem.height) / 2;
        if (rowItem.child.type === 'group') {
          placeGroup(rowItem.child.id, itemX, itemY + (rowItem.headerGap || 0));
        } else {
          placePoint(rowItem.child.id, itemX + rowItem.width / 2, itemY + rowItem.height / 2);
        }
        itemX += rowItem.width + metrics.siblingGapX;
      });
    };
    // 收集 group 下递归所有 point id —— collapsed 时把它们都聚到中心
    const collectAllPointIds = (groupId) => {
      const ids = [];
      (directPoints.get(groupId) || []).forEach(function (p) { ids.push(p.pointId); });
      (directGroups.get(groupId) || []).forEach((cg) => {
        collectAllPointIds(cg.pointId).forEach(function (id) { ids.push(id); });
      });
      return ids;
    };
    const collapsedCenters = new Map();
    const placeGroup = (groupId, x, y, options) => {
      const block = measureGroup(groupId);
      // 折叠态：把所有内部 point 聚到 group 中心，让 group bbox 收紧。
      // 同时记录这个 group 的中心点（以及 STABLE 尺寸），让 overlay 渲染绕开
      // twaver 的 group.getRect()——后者会把所有子节点（包括隐藏的孤立点、
      // 偶尔残留的"未被本轮 placePoint 移动的子组"）的位置都算进 bounds 里，
      // 导致折叠图标位置跑偏（用户报告的 QDCP002 / ZZCP001 等收缩后跑到画
      // 布最左/最右的根因）。
      if (block.collapsed) {
        const cx = x + block.width / 2;
        const cy = y + block.height / 2;
        collapsedCenters.set(groupId, { cx: cx, cy: cy, width: block.width, height: block.height });
        collectAllPointIds(groupId).forEach(function (pid) { placePoint(pid, cx, cy); });
        return;
      }
      // 当 block.height 被外部撑高（city 高度统一到 max(level2, level3, expanded)）时，
      // 内容**顶部对齐**放置——曾经的"垂直居中"会让不同 city 因内部 rows 总高不同
      // 而出现起始 y 不同，跨城市的子分组顶端不齐（用户报告："三个地市分组下的
      // 子分组没有顶部对齐"）。改为顶对齐后，所有 city 内容都从 padding.top 开始，
      // 跨城市子分组顶端对齐；高度差额留在 city 卡片底部，符合"上对齐 / 底部留白"
      // 这一通用看板视觉。
      void block.rows; // (保留显式 placeholder，便于未来调试看到 rowsHeight)
      let rowY = y + block.padding.top;
      if (options && options.rankOrder && options.rowHeights) {
        const rowMap = new Map();
        block.rows.forEach(function (row) {
          if (!rowMap.has(row.rank)) rowMap.set(row.rank, []);
          rowMap.get(row.rank).push(row);
        });
        options.rankOrder.forEach((rank) => {
          const slotHeight = options.rowHeights.get(rank) || 0;
          const rows = rowMap.get(rank) || [];
          const rowsHeight = rows.reduce(function (sum, row) { return sum + row.height; }, 0) +
            Math.max(0, rows.length - 1) * metrics.wrappedRowGapY;
          let localY = rowY + Math.max(0, (slotHeight - rowsHeight) / 2);
          rows.forEach(function (row) {
            placeRow(row, localY, row.height, block, x);
            localY += row.height + metrics.wrappedRowGapY;
          });
          rowY += slotHeight + metrics.siblingGapY;
        });
        return;
      }
      block.rows.forEach((row) => {
        placeRow(row, rowY, row.height, block, x);
        rowY += row.height + metrics.wrappedRowGapY;
      });
    };

    const topGroups = (directGroups.get(fullVgId) || []).slice().sort((a, b) => compareGroupByRuleLayout(a, b, fullVgId));
    // 级别相关 city 高度缩放：全部展开 × 1.2、呈现 2/3 级 × 0.9、其它 × 1.0。
    //   - 内部分组保持自然高度，城市卡片高度由 _cityHScale 直接拉伸或压缩；
    //   - placeGroup 顶部对齐放置内容，城市卡片底部由空白占位（× 1.2）或自然贴
    //     底（× 0.9）。城市自身折叠的 level 1 不缩放。
    this._cityExpandedHeights = new Map();
    const topBlocks = topGroups.map((city) => {
      const block = measureGroup(city.pointId);
      if (!block.collapsed && _cityHScale !== 1.0) {
        block.height = Math.round(block.height * _cityHScale);
        this._cityExpandedHeights.set(city.pointId, block.height);
      }
      return { city: city, block: block };
    });
    let cursorX = metrics.canvasLeft;
    const cursorY = metrics.canvasTop;
    // 顶层地市强制一字排开（左→右），不再按 maxCanvasRowWidth 换行；
    // 同一行 cursorY 固定，城市卡片视觉高度由后续 renderHtmlGroupOverlays
    // 在 overlay 层统一拉齐
    topBlocks.forEach((cityBlock) => {
      placeGroup(cityBlock.city.pointId, cursorX, cursorY);
      cursorX += cityBlock.block.width + metrics.cityGapX;
    });

    let orphanX = cursorX;
    (directPoints.get(fullVgId) || []).slice().sort(sortByName).forEach(function (point) {
      placePoint(point.pointId, orphanX + metrics.pointWidth / 2, metrics.canvasTop + metrics.pointHeight / 2);
      orphanX += metrics.pointWidth + metrics.siblingGapX;
    });
    // 被剔出布局的 orphan 也 parked 到右侧（每 12 个一行换列），让 hide 关掉时也是整齐
    // 队列，而不是散落在原位置造成重叠
    if (parkedOrphans.length) {
      parkedOrphans.sort(sortByName);
      const perRow = 12;
      parkedOrphans.forEach(function (point, idx) {
        const col = idx % perRow;
        const row = Math.floor(idx / perRow);
        const px = orphanX + col * (metrics.pointWidth + metrics.siblingGapX) + metrics.pointWidth / 2;
        const py = metrics.canvasTop + row * (metrics.pointHeight + metrics.siblingGapY) + metrics.pointHeight / 2;
        placePoint(point.pointId, px, py);
      });
    }

    return { locations: locations, collapsedCenters: collapsedCenters };
  };

  StandaloneBncTwaverTopo.prototype.autoLayoutTopology = function (options) {
    if (!this.box || !this.topoData) return;
    options = options || {};
    // 清除手动拖拽的持久化位置，让自动布局完全接管
    try { localStorage.removeItem(this._positionStorageKey()); } catch (e) {}
    try {
      const plan = this.buildAutoLayoutPlan();
      const locations = plan.locations;
      // 持久化"折叠分组的几何中心 + STABLE 尺寸"到 instance，让 overlay 渲染（v51 起
      // STABLE_W=280/H=260）拿到 layout 实际算出的位置，而不是 twaver group.getRect()
      // 报的——后者受隐藏孤立点 / 残留子组影响，对折叠后的池位置定位错误。
      this._collapsedCenters = plan.collapsedCenters || new Map();
      if (!locations.size) {
        if (!options.silent) this.$message.warning('当前拓扑没有可自动布局的网元。');
        return;
      }
      const pointMap = new Map((this.topoData.points || []).map(function (item) { return [item.pointId, item]; }));
      let appliedCount = 0;
      locations.forEach((location, pointId) => {
        const element = this.box.getDataById(pointId);
        if (!element) return;
        if (element.setMovable) element.setMovable(true);
        if (element.setSelectable) element.setSelectable(true);
        if (element.setCenterLocation) element.setCenterLocation({ x: location.x, y: location.y });
        else element.setLocation(location.x, location.y);
        appliedCount += 1;
        const point = pointMap.get(pointId);
        if (point) {
          point.x = location.x;
          point.y = location.y;
        }
      });
      this.updateTwaverGroupCards();
      if (this.network && this.network.validate) this.network.validate();
      else if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
      // silent 模式：跳过视口重置 / 成功提示，方便折叠/展开动画与定位场景中复用
      if (!options.silent) {
        this.applyInitialViewport();
        if (this.network && this.network.setDefaultInteractions) this.network.setDefaultInteractions();
        this.$message.success('已按地市分组和层级完成自动布局（' + appliedCount + ' 个网元）。');
      }
    } catch (error) {
      console.error(error);
      if (!options.silent) this.$message.error('自动布局执行失败：' + (error && error.message ? error.message : '未知错误'));
    }
  };

  // 沿父链向上展开所有折叠的祖先，让 targetId 在画布上可见
  StandaloneBncTwaverTopo.prototype.expandCollapsedAncestors = function (targetId) {
    if (!targetId || !this.topoData) return false;
    const map = new Map();
    (this.topoData.nodes || []).forEach(function (g) { map.set(g.pointId, g); });
    (this.topoData.points || []).forEach(function (p) { map.set(p.pointId, p); });
    let changed = false;
    let cur = map.get(targetId);
    while (cur && cur.pPointId) {
      const parent = map.get(cur.pPointId);
      if (!parent) break;
      if (this.collapsedGroupCards && this.collapsedGroupCards[parent.pointId]) {
        this.collapsedGroupCards[parent.pointId] = false;
        const groupElement = this.box && this.box.getDataById('__group__' + parent.pointId);
        if (groupElement && groupElement.setExpanded) groupElement.setExpanded(true);
        changed = true;
      }
      cur = parent;
    }
    return changed;
  };

  // 用动画方式触发布局变化：先快照旧位置，运行 mutator 拿到新位置，
  // 再把元素拨回旧位置、用 requestAnimationFrame 平滑过渡到新位置。
  // 用于 toggle expand/collapse、定位时祖先展开等场景的"丝滑展开/收缩"。
  StandaloneBncTwaverTopo.prototype.animateLayoutTransition = function (mutator) {
    if (!this.box) {
      if (typeof mutator === 'function') mutator();
      return;
    }
    if (this._layoutAnimRaf) {
      try { cancelAnimationFrame(this._layoutAnimRaf); } catch (e) {}
      this._layoutAnimRaf = null;
    }
    const before = new Map();
    this.box.getDatas().forEach(function (data) {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      const loc = data.getCenterLocation && data.getCenterLocation();
      if (loc) before.set(data.getId(), { x: loc.x, y: loc.y });
    });
    if (typeof mutator === 'function') mutator();
    const after = new Map();
    this.box.getDatas().forEach(function (data) {
      if (!(data instanceof twaver.Node) || data instanceof twaver.Group) return;
      const loc = data.getCenterLocation && data.getCenterLocation();
      if (loc) after.set(data.getId(), { x: loc.x, y: loc.y });
    });
    // 把元素拨回 before 起点
    before.forEach((pos, id) => {
      const data = this.box.getDataById(id);
      if (data && data.setCenterLocation) data.setCenterLocation({ x: pos.x, y: pos.y });
    });
    if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
    this.scheduleTwaverGroupCardUpdate();
    // 动画过渡
    const start = performance.now();
    const duration = 320;
    const ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const k = ease(t);
      after.forEach((toPos, id) => {
        const fromPos = before.get(id);
        if (!fromPos) return;
        const data = this.box.getDataById(id);
        if (data && data.setCenterLocation) {
          data.setCenterLocation({
            x: fromPos.x + (toPos.x - fromPos.x) * k,
            y: fromPos.y + (toPos.y - fromPos.y) * k
          });
        }
      });
      if (this.network && this.network.invalidateElementUIs) this.network.invalidateElementUIs();
      this.scheduleTwaverGroupCardUpdate();
      if (t < 1) {
        this._layoutAnimRaf = requestAnimationFrame(tick);
      } else {
        this._layoutAnimRaf = null;
      }
    };
    this._layoutAnimRaf = requestAnimationFrame(tick);
  };

  StandaloneBncTwaverTopo.prototype.toggleNodeFold = function (pointId) {
    this.collapsedGroups[pointId] = !this.collapsedGroups[pointId];
    this.$message.info('OLT 折叠/展开在独立页中保留为静态交互提示。');
  };

  StandaloneBncTwaverTopo.prototype.exportTopoImg = function () {
    if (!this.network || typeof this.network.toCanvas !== 'function') {
      this.$message.warning('当前 Twaver 运行时未暴露导出接口。');
      return;
    }
    const rect = this.$refs.canvas.getBoundingClientRect();
    const canvas = this.network.toCanvas(Math.max(1, Math.floor(rect.width)), Math.max(1, Math.floor(rect.height)));
    downloadUri('bnctwavertopo.png', canvas.toDataURL('image/png'));
    this.$message.success('已导出 PNG 图片。');
  };

  StandaloneBncTwaverTopo.prototype.refresh = async function () {
    await this.bootstrap();
  };

  // 切换地市的轻量刷新：地市无关的一次性加载(规则 YAML / 位置 / 运行配置 / 源数据)在首次
  // bootstrap 已完成且结果不随 city 变化, 这里只重建依赖 city 的数据与画布, 避免每次切城都
  // 重新 fetch 规则 YAML(network round-trip) + 重跑全量加载链。首次未 bootstrap 时退回全量。
  StandaloneBncTwaverTopo.prototype.refreshCityView = async function () {
    if (!this.mockSourceData || !this.network) {
      return this.bootstrap();
    }
    this.loading = true;
    this.renderLoading();
    try {
      await this.loadTopoData();
      await this.initTopo();
    } catch (error) {
      this.$message.error(error && error.message ? error.message : 'BNC 拓扑加载失败');
      console.error(error);
    } finally {
      this.loading = false;
      this.render();
    }
  };

  StandaloneBncTwaverTopo.prototype.refreshTopoData = function () {
    this.refresh();
  };

  StandaloneBncTwaverTopo.prototype.resetTopoRules = function () {
    const key = this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules';
    const backupKey = key + '::backup';
    const userDefaultKey = key + '::user-default';
    // 1. 重置前先把当前 localStorage 备份到 ::backup（覆盖式，只保留最近一次）
    try {
      const current = window.localStorage.getItem(key);
      if (current) window.localStorage.setItem(backupKey, current);
    } catch (e) {}
    // 2. 清主 key
    try { window.localStorage.removeItem(key); } catch (e) {}
    // 3. 内存里规则的恢复策略：
    //    a) 若有用户保存的 ::user-default 快照 → 用它（用户更想要这份）
    //    b) 否则退回内置 getDefaultGroupRuleConfig
    let restoredFromUserDefault = false;
    try {
      const ud = window.localStorage.getItem(userDefaultKey);
      if (ud) {
        const parsed = JSON.parse(ud);
        if (parsed && Array.isArray(parsed.groups) && parsed.groups.length) {
          this.groupRuleConfig = this.normalizeGroupRuleConfig
            ? this.normalizeGroupRuleConfig(parsed)
            : parsed;
          // 同时把这份写回主 key，让后续渲染走正常流程
          window.localStorage.setItem(key, JSON.stringify(this.groupRuleConfig));
          restoredFromUserDefault = true;
        }
      }
    } catch (e) {}
    if (!restoredFromUserDefault) {
      this.groupRuleConfig = this.getDefaultGroupRuleConfig();
    }
    this.groupRuleSelection = { cardPath: '0' };
    // 4. 重置城市 / 刷新
    this.$store.state.topo.city = '';
    this.isActiveP = 0;
    this.activeCityIndex = 0;
    if (this.$message && this.$message.success) {
      const tip = restoredFromUserDefault
        ? '设计规则已恢复到「用户默认」（旧配置已备份）'
        : '设计规则已重置为内置默认（旧配置已备份，topoLib.restoreDesignRules() 可还原）';
      this.$message.success(tip);
    }
    this.refresh();
  };

  /**
   * 把当前 localStorage 主 key 的设计规则快照保存为「用户默认」
   * 之后任何 resetTopoRules 都会优先恢复到这份快照（而非内置默认）
   * 控制台一行：topoLib.saveCurrentAsDefault()
   */
  StandaloneBncTwaverTopo.prototype.saveCurrentAsDefault = function () {
    const key = this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules';
    const userDefaultKey = key + '::user-default';
    try {
      // 优先取内存中的当前规则（包括尚未持久化的小改动）；若为空再从 localStorage 取
      const memJson = this.groupRuleConfig ? JSON.stringify(this.groupRuleConfig) : null;
      const lsJson = window.localStorage.getItem(key);
      const payload = memJson || lsJson;
      if (!payload) {
        if (this.$message && this.$message.warning) this.$message.warning('当前没有设计规则可保存为默认');
        return false;
      }
      // 校验 JSON
      const parsed = JSON.parse(payload);
      if (!parsed || !Array.isArray(parsed.groups) || !parsed.groups.length) {
        if (this.$message && this.$message.error) this.$message.error('当前规则结构不合法，未保存');
        return false;
      }
      window.localStorage.setItem(userDefaultKey, payload);
      if (this.$message && this.$message.success) this.$message.success('已将当前规则设为用户默认（' + parsed.groups.length + ' 个根分组），后续重置规则会优先恢复到这份');
      return true;
    } catch (e) {
      if (this.$message && this.$message.error) this.$message.error('保存失败：' + (e && e.message || e));
      return false;
    }
  };

  /** 清除用户默认快照，让重置规则回到内置默认 */
  StandaloneBncTwaverTopo.prototype.clearUserDefaultRules = function () {
    const key = this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules';
    const userDefaultKey = key + '::user-default';
    try { window.localStorage.removeItem(userDefaultKey); } catch (e) {}
    if (this.$message && this.$message.success) this.$message.success('用户默认快照已清除，下次重置将回到内置默认');
  };

  /**
   * 在控制台打印当前设计规则的 JSON（便于复制给开发者编入源码）
   * 控制台一行：topoLib.printDesignRules()  → 复制控制台输出 JSON 给我即可
   */
  StandaloneBncTwaverTopo.prototype.printDesignRules = function () {
    const key = this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules';
    const json = (this.groupRuleConfig && JSON.stringify(this.groupRuleConfig, null, 2))
      || window.localStorage.getItem(key)
      || '(空)';
    /* eslint-disable no-console */
    console.log('=== 当前设计规则 JSON（复制下方内容）===');
    console.log(json);
    console.log('=== END ===');
    return json;
  };

  /**
   * 一站式诊断：城市分组未生效问题
   * 控制台手敲：topoLib.diagnose()
   * 不需要粘贴大段脚本，避免 Chrome 反粘保护拦截
   */
  StandaloneBncTwaverTopo.prototype.diagnose = function () {
    /* eslint-disable no-console */
    const out = [];
    const log = function (s) { out.push(s); };
    try {
      const selectedCity = (this.$store && this.$store.state && this.$store.state.topo && this.$store.state.topo.city) || '';
      log('1. 当前选中城市: ' + (selectedCity ? '"' + selectedCity + '"  ⚠ 非全省→拓扑只会装这一个城市的数据' : '(全省)  ✓'));
      const key = this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules';
      let cfg = null;
      try { cfg = JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) {}
      if (!cfg) {
        log('2. localStorage 规则: (空 → 用内置默认)');
      } else {
        const root = (cfg.groups || []).map(function (g) {
          return g.name + ' | autoGroup=' + (g.autoGroup !== false) + ' | field=' + (g.field || '-') + ' | children=' + ((g.children || []).length);
        });
        log('2. localStorage 根级卡片 (' + root.length + ' 个): ' + JSON.stringify(root));
      }
      const mem = this.groupRuleConfig;
      const memRoot = mem ? (mem.groups || []).map(function (g) {
        return g.name + ' | autoGroup=' + (g.autoGroup !== false) + ' | field=' + (g.field || '-');
      }) : null;
      log('3. 内存根级卡片: ' + (memRoot ? JSON.stringify(memRoot) : '(无)'));
      const td = this.topoData;
      if (!td) { log('4. ❌ topoData 为空'); console.log(out.join('\n')); return out.join('\n'); }
      const fullVgId = td.fullVgId;
      const cityGroups = (td.nodes || []).filter(function (n) { return n.pPointId === fullVgId; });
      log('4. 当前画布根级分组 (期望是各城市): ' + cityGroups.length + ' 个 → ' + JSON.stringify(cityGroups.map(function (g) { return g.pointName; })));
      const pts = td.points || [];
      log('5. points 总数: ' + pts.length + '；直接挂根 fullVgId 的: ' + pts.filter(function (p) { return p.pPointId === fullVgId; }).length);
      // 数据健康
      const cityVals = Array.from(new Set(pts.map(function (p) { return p.city || (p.device && p.device.city) || ''; }).filter(Boolean)));
      log('6. 当前 topoData 的 points city 字段值: ' + JSON.stringify(cityVals));
    } catch (e) {
      log('诊断失败: ' + (e && e.message || e));
    }
    const result = out.join('\n');
    console.log('\n========== 诊断结果 ==========\n' + result + '\n==============================\n');
    return result;
  };

  /**
   * 把上一次「重置规则」前的设计规则配置从 ::backup 还原回主 key，并刷新拓扑
   * 暴露在 window.topoLib.restoreDesignRules，使用方式：
   *   topoLib.restoreDesignRules()  → 控制台一行还原
   */
  StandaloneBncTwaverTopo.prototype.restoreDesignRules = function () {
    const key = this.groupRuleStorageKey || 'routeguard-twaver-topology::group-rules';
    const backupKey = key + '::backup';
    let backup = null;
    try { backup = window.localStorage.getItem(backupKey); } catch (e) {}
    if (!backup) {
      if (this.$message && this.$message.warning) this.$message.warning('没有找到可还原的备份（::backup 为空）');
      return false;
    }
    try {
      JSON.parse(backup); // 校验合法 JSON
      window.localStorage.setItem(key, backup);
    } catch (e) {
      if (this.$message && this.$message.error) this.$message.error('备份内容损坏，无法还原');
      return false;
    }
    if (this.$message && this.$message.success) this.$message.success('已还原到上一次重置前的设计规则，正在刷新…');
    this.refresh();
    return true;
  };

  StandaloneBncTwaverTopo.prototype.toPrevTopo = function () {
    this.$message.info('当前独立版仅保留一级拓扑，无上一层可返回。');
  };

  StandaloneBncTwaverTopo.prototype.goView = function (item) {
    if (!item) return;
    if (item.url && item.url.charAt(0) === '/') {
      this.$message.warning('独立文件模式下不跳转到站点内路由：' + item.url);
      return;
    }
    window.location.href = item.url;
  };

  StandaloneBncTwaverTopo.prototype.btnProClick = function (index, value) {
    const _city = value.city === '全省' ? '' : value.city;
    this.$store.state.topo.city = _city;
    // 与其它页面共享地市选择 (写入 localStorage rg.cityFilter), 切城市后其它页面同步生效
    try { if (window.RG && window.RG.setCityFilter) window.RG.setCityFilter(_city); } catch (e) {}
    this.$store.commit('updateNodeId', value.nodeId || '');
    this.isActiveP = index;
    this.activeCityIndex = index;
    this.refreshCityView();
  };

  StandaloneBncTwaverTopo.prototype.openAlarmDialog = function (level) {
    this.selectedLevel = level || null;
    this.currentPage = 1;
    this.filterMap = {};
    this.filterResId = [];
    this.filterCircuitId = [];
    this.alarmDialogVisible = true;
    this.renderAlarmModule();
  };

  StandaloneBncTwaverTopo.prototype.openAlarmForTarget = function (payload) {
    this.selectedLevel = null;
    this.currentPage = 1;
    this.filterMap = {};
    this.filterResId = payload && payload.resId ? payload.resId : [];
    this.filterCircuitId = payload && payload.circuitId ? payload.circuitId : [];
    this.alarmDialogVisible = true;
    this.renderAlarmModule();
  };

  StandaloneBncTwaverTopo.prototype.toggleSort = function (field) {
    if (this.sortField !== field) {
      this.sortField = field;
      this.sortOrder = 'asc';
    } else if (this.sortOrder === 'asc') {
      this.sortOrder = 'desc';
    } else {
      this.sortField = '';
      this.sortOrder = '';
    }
    this.renderAlarmModule();
  };

  StandaloneBncTwaverTopo.prototype.getSortIcon = function (field) {
    if (this.sortField !== field) return '';
    return this.sortOrder === 'asc' ? ' ▲' : ' ▼';
  };

  StandaloneBncTwaverTopo.prototype.changePage = function (page) {
    const totalPages = Math.max(1, Math.ceil(this.getFilteredAlarmList().length / this.pageSize) || 1);
    this.currentPage = Math.max(1, Math.min(totalPages, page));
    this.renderAlarmModule();
  };

  const root = document.getElementById('app');
  if (!root) return;
  const app = new StandaloneBncTwaverTopo(root);
  app.init();
})();
