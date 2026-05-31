package com.routeguard.service;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.routeguard.entity.*;
import com.routeguard.mapper.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 域内稽核 Service
 * 实现 IGP 进程参数对比、进程互引关系、重分发流向等分析
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DomainService {

    private final DeviceMapper deviceMapper;
    private final IgpProcessMapper igpProcessMapper;
    private final DeviceConfigMapper deviceConfigMapper;
    private final LinkMapper linkMapper;
    private final FindingMapper findingMapper;
    private final ScanRunMapper scanRunMapper;

    /**
     * 7.7.1 全域对比数据
     * 获取 IGP 进程参数对比视图
     */
    public Map<String, Object> getProcessComparison(Long scanRunId, String viewType, String protocol) {
        scanRunId = getEffectiveScanRunId(scanRunId);
        if (scanRunId == null) {
            return emptyResult();
        }

        // 获取所有 IGP 进程
        LambdaQueryWrapper<IgpProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(IgpProcess::getScanRunId, scanRunId);
        if (protocol != null && !protocol.equals("all")) {
            wrapper.eq(IgpProcess::getKind, protocol);
        }
        List<IgpProcess> processes = igpProcessMapper.selectList(wrapper);

        // 提取参数列表
        Set<String> paramKeys = new LinkedHashSet<>();
        paramKeys.add("level");
        paramKeys.add("cost_style");
        paramKeys.add("authentication");
        paramKeys.add("network_type");
        paramKeys.add("priority");

        List<Map<String, Object>> processList = new ArrayList<>();
        List<Map<String, Object>> paramList = new ArrayList<>();
        List<Map<String, Object>> valueList = new ArrayList<>();
        List<Map<String, Object>> inconsistencies = new ArrayList<>();

        for (IgpProcess proc : processes) {
            // 进程信息
            Map<String, Object> procInfo = new HashMap<>();
            procInfo.put("processId", proc.getProcessId());
            procInfo.put("deviceId", proc.getDeviceKey());
            procInfo.put("deviceName", getDeviceName(proc.getDeviceKey(), scanRunId));
            procInfo.put("protocol", proc.getKind());
            procInfo.put("level", proc.getIsLevel());
            procInfo.put("sysId", proc.getSysId());
            processList.add(procInfo);

            // 参数值
            Map<String, Object> values = new HashMap<>();
            values.put("processId", proc.getProcessId());
            values.put("deviceId", proc.getDeviceKey());
            values.put("level", proc.getIsLevel() != null ? proc.getIsLevel() : "");
            values.put("cost_style", proc.getCostStyle() != null ? proc.getCostStyle() : "");
            values.put("authentication", proc.getAuthMode() != null ? proc.getAuthMode() : "");
            valueList.add(values);
        }

        // 参数定义
        paramList.add(Map.of("key", "level", "label", "ISIS Level", "applicableTo", List.of("isis")));
        paramList.add(Map.of("key", "cost_style", "label", "Cost Style", "applicableTo", List.of("isis", "ospf")));
        paramList.add(Map.of("key", "authentication", "label", "认证方式", "applicableTo", List.of("isis", "ospf")));

        // 检测不一致
        detectInconsistencies(processes, inconsistencies);

        return Map.of(
                "processes", processList,
                "parameters", paramList,
                "values", valueList,
                "inconsistencies", inconsistencies
        );
    }

    /**
     * 7.7.2 进程互引关系
     * 获取进程间的 import/export 关系
     */
    public Map<String, Object> getMutualRelations(Long scanRunId, String deviceId) {
        scanRunId = getEffectiveScanRunId(scanRunId);
        if (scanRunId == null) {
            return emptyResult();
        }

        List<Map<String, Object>> nodes = new ArrayList<>();
        List<Map<String, Object>> edges = new ArrayList<>();
        List<Map<String, Object>> bidirectionalPairs = new ArrayList<>();

        // 获取设备配置，解析 import-route
        LambdaQueryWrapper<DeviceConfig> configWrapper = new LambdaQueryWrapper<>();
        configWrapper.eq(DeviceConfig::getScanRunId, scanRunId);
        if (deviceId != null && !deviceId.isEmpty()) {
            configWrapper.eq(DeviceConfig::getDeviceKey, deviceId);
        }
        List<DeviceConfig> configs = deviceConfigMapper.selectList(configWrapper);

        Map<String, Set<String>> importRelations = new HashMap<>();
        Set<String> nodeIds = new HashSet<>();

        for (DeviceConfig config : configs) {
            if (config.getPayload() == null) continue;

            try {
                JSONObject payload = JSON.parseObject(config.getPayload());
                String deviceKey = config.getDeviceKey();
                String deviceName = getDeviceName(deviceKey, scanRunId);

                // 解析 IGP 进程
                JSONObject meta = payload.getJSONObject("meta");
                if (meta != null) {
                    JSONObject processes = meta.getJSONObject("processes");
                    if (processes != null) {
                        for (String processId : processes.keySet()) {
                            String nodeId = deviceKey + "/isis-" + processId;
                            nodeIds.add(nodeId);

                            JSONObject procInfo = processes.getJSONObject(processId);
                            if (procInfo != null) {
                                nodes.add(Map.of(
                                        "id", nodeId,
                                        "deviceId", deviceKey,
                                        "deviceName", deviceName,
                                        "protocol", "isis",
                                        "processId", processId,
                                        "importCount", 0,
                                        "exportCount", 0
                                ));
                            }
                        }
                    }
                }

                // 解析 import-route
                String configText = payload.getString("configText");
                if (configText != null) {
                    parseImportRoutes(configText, deviceKey, importRelations, edges);
                }

            } catch (Exception e) {
                log.error("解析设备配置失败: {}", config.getDeviceKey(), e);
            }
        }

        // 检测双向环路对
        detectBidirectionalPairs(importRelations, bidirectionalPairs);

        return Map.of(
                "nodes", nodes,
                "edges", edges,
                "bidirectionalPairs", bidirectionalPairs
        );
    }

    /**
     * 7.7.3 全网重分发流向
     */
    public Map<String, Object> getRedistributionFlow(Long scanRunId, String statusFilter,
                                                      String protocol, String groupBy) {
        scanRunId = getEffectiveScanRunId(scanRunId);
        if (scanRunId == null) {
            return Map.of("flows", Collections.emptyList(), "statistics", Map.of(
                    "total", 0, "normal", 0, "abnormal", 0, "bidirectional", 0
            ));
        }

        List<Map<String, Object>> flows = new ArrayList<>();
        int normalCount = 0;
        int abnormalCount = 0;
        int bidirectionalCount = 0;

        // 获取设备配置
        LambdaQueryWrapper<DeviceConfig> configWrapper = new LambdaQueryWrapper<>();
        configWrapper.eq(DeviceConfig::getScanRunId, scanRunId);
        List<DeviceConfig> configs = deviceConfigMapper.selectList(configWrapper);

        Set<String> seenFlows = new HashSet<>();
        for (DeviceConfig config : configs) {
            if (config.getPayload() == null) continue;

            try {
                JSONObject payload = JSON.parseObject(config.getPayload());
                String deviceKey = config.getDeviceKey();
                String deviceName = getDeviceName(deviceKey, scanRunId);

                // 解析重分发配置
                String configText = payload.getString("configText");
                if (configText != null) {
                    List<Map<String, Object>> parsedFlows = parseRedistributionFlows(
                            configText, deviceKey, deviceName, seenFlows);
                    flows.addAll(parsedFlows);

                    for (Map<String, Object> flow : parsedFlows) {
                        String status = (String) flow.get("status");
                        if ("normal".equals(status)) {
                            normalCount++;
                        } else {
                            abnormalCount++;
                        }
                        String type = (String) flow.get("type");
                        if ("mutual".equals(type)) {
                            bidirectionalCount++;
                        }
                    }
                }

            } catch (Exception e) {
                log.error("解析设备配置失败: {}", config.getDeviceKey(), e);
            }
        }

        return Map.of(
                "flows", flows,
                "statistics", Map.of(
                        "total", flows.size(),
                        "normal", normalCount,
                        "abnormal", abnormalCount,
                        "bidirectional", bidirectionalCount
                )
        );
    }

    /**
     * 7.7.4 域内总览
     */
    public Map<String, Object> getOverview(Long scanRunId, String city) {
        scanRunId = getEffectiveScanRunId(scanRunId);
        if (scanRunId == null) {
            return Map.of(
                    "deviceStats", Map.of("total", 0, "isis", 0, "ospf", 0, "mixed", 0),
                    "processStats", Map.of("total", 0, "isis", 0, "ospf", 0),
                    "linkStats", Map.of("total", 0, "intraProcess", 0, "crossProcess", 0),
                    "redistributionStats", Map.of("totalEdges", 0, "bidirectional", 0, "withProtection", 0, "withoutProtection", 0),
                    "protocolDistribution", Collections.emptyList()
            );
        }

        // 设备统计
        LambdaQueryWrapper<Device> deviceWrapper = new LambdaQueryWrapper<>();
        deviceWrapper.eq(Device::getScanRunId, scanRunId);
        if (city != null && !city.isEmpty()) {
            deviceWrapper.like(Device::getCity, city);
        }
        List<Device> devices = deviceMapper.selectList(deviceWrapper);

        int isisDeviceCount = 0, ospfDeviceCount = 0, mixedCount = 0;
        for (Device d : devices) {
            boolean hasIsis = d.getIsisCount() != null && d.getIsisCount() > 0;
            boolean hasOspf = d.getOspfCount() != null && d.getOspfCount() > 0;
            if (hasIsis && hasOspf) mixedCount++;
            else if (hasIsis) isisDeviceCount++;
            else if (hasOspf) ospfDeviceCount++;
        }

        // 进程统计
        LambdaQueryWrapper<IgpProcess> procWrapper = new LambdaQueryWrapper<>();
        procWrapper.eq(IgpProcess::getScanRunId, scanRunId);
        List<IgpProcess> processes = igpProcessMapper.selectList(procWrapper);

        long isisProcessCount = processes.stream().filter(p -> "isis".equalsIgnoreCase(p.getKind())).count();
        long ospfProcessCount = processes.stream().filter(p -> "ospf".equalsIgnoreCase(p.getKind())).count();

        // 链路统计
        LambdaQueryWrapper<Link> linkWrapper = new LambdaQueryWrapper<>();
        linkWrapper.eq(Link::getScanRunId, scanRunId);
        List<Link> links = linkMapper.selectList(linkWrapper);

        long crossProcessCount = links.stream().filter(l -> l.getCrossProcess() != null && l.getCrossProcess()).count();

        return Map.of(
                "deviceStats", Map.of(
                        "total", devices.size(),
                        "isis", isisDeviceCount,
                        "ospf", ospfDeviceCount,
                        "mixed", mixedCount
                ),
                "processStats", Map.of(
                        "total", processes.size(),
                        "isis", isisProcessCount,
                        "ospf", ospfProcessCount
                ),
                "linkStats", Map.of(
                        "total", links.size(),
                        "intraProcess", links.size() - crossProcessCount,
                        "crossProcess", crossProcessCount
                ),
                "redistributionStats", Map.of(
                        "totalEdges", 0,
                        "bidirectional", 0,
                        "withProtection", 0,
                        "withoutProtection", 0
                ),
                "protocolDistribution", List.of(
                        Map.of("protocol", "isis", "deviceCount", isisDeviceCount, "processCount", isisProcessCount),
                        Map.of("protocol", "ospf", "deviceCount", ospfDeviceCount, "processCount", ospfProcessCount)
                )
        );
    }

    /**
     * 7.7.5 OSPF架构
     */
    public Map<String, Object> getOspfArchitecture(Long scanRunId) {
        scanRunId = getEffectiveScanRunId(scanRunId);
        if (scanRunId == null) {
            return Map.of(
                    "areas", Collections.emptyList(),
                    "devices", Collections.emptyList(),
                    "connections", Collections.emptyList()
            );
        }

        List<Map<String, Object>> areas = new ArrayList<>();
        List<Map<String, Object>> devices = new ArrayList<>();
        List<Map<String, Object>> connections = new ArrayList<>();

        // 获取 OSPF 进程
        LambdaQueryWrapper<IgpProcess> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(IgpProcess::getScanRunId, scanRunId)
               .eq(IgpProcess::getKind, "ospf");
        List<IgpProcess> ospfProcesses = igpProcessMapper.selectList(wrapper);

        // 按 Area 分组
        Map<String, List<IgpProcess>> areaGroups = new HashMap<>();
        for (IgpProcess proc : ospfProcesses) {
            String areaId = proc.getAreaId() != null ? proc.getAreaId() : "0.0.0.0";
            areaGroups.computeIfAbsent(areaId, k -> new ArrayList<>()).add(proc);
        }

        for (Map.Entry<String, List<IgpProcess>> entry : areaGroups.entrySet()) {
            areas.add(Map.of(
                    "areaId", entry.getKey(),
                    "type", "0.0.0.0".equals(entry.getKey()) ? "backbone" : "standard",
                    "deviceCount", entry.getValue().size(),
                    "interfaceCount", 0
            ));
        }

        return Map.of("areas", areas, "devices", devices, "connections", connections);
    }

    /**
     * 7.7.6 VPN承载推断
     */
    public Map<String, Object> getVpnInference(Long scanRunId) {
        scanRunId = getEffectiveScanRunId(scanRunId);
        if (scanRunId == null) {
            return Map.of(
                    "vpnInstances", Collections.emptyList(),
                    "bearings", Collections.emptyList(),
                    "inferenceRules", List.of(
                            Map.of("rule", "三层口子口+VLANIF", "description", "通过子接口配置推断VPN承载关系", "confidence", "high")
                    )
            );
        }

        // VPN 推断逻辑（基于配置分析）
        List<Map<String, Object>> vpnInstances = new ArrayList<>();
        List<Map<String, Object>> bearings = new ArrayList<>();

        // 获取设备配置
        LambdaQueryWrapper<DeviceConfig> configWrapper = new LambdaQueryWrapper<>();
        configWrapper.eq(DeviceConfig::getScanRunId, scanRunId);
        List<DeviceConfig> configs = deviceConfigMapper.selectList(configWrapper);

        Set<String> detectedVpns = new HashSet<>();
        for (DeviceConfig config : configs) {
            if (config.getPayload() == null) continue;
            try {
                JSONObject payload = JSON.parseObject(config.getPayload());
                String configText = payload.getString("configText");
                if (configText != null && configText.contains("vpn-instance")) {
                    // 简单检测 VPN 实例
                    java.util.regex.Pattern vpnPattern = java.util.regex.Pattern.compile(
                            "vpn-instance\\s+(\\S+)");
                    java.util.regex.Matcher matcher = vpnPattern.matcher(configText);
                    while (matcher.find()) {
                        String vpnName = matcher.group(1);
                        if (detectedVpns.add(vpnName)) {
                            vpnInstances.add(Map.of(
                                    "vpnName", vpnName,
                                    "rd", "auto-detected",
                                    "deviceCount", 1,
                                    "processCount", 0
                            ));
                        }
                    }
                }
            } catch (Exception e) {
                log.error("VPN推断失败: {}", config.getDeviceKey(), e);
            }
        }

        return Map.of(
                "vpnInstances", vpnInstances,
                "bearings", bearings,
                "inferenceRules", List.of(
                        Map.of("rule", "三层口子口+VLANIF", "description", "通过子接口配置推断VPN承载关系", "confidence", "high")
                )
        );
    }

    // ========== 私有辅助方法 ==========

    private Long getEffectiveScanRunId(Long scanRunId) {
        if (scanRunId != null) return scanRunId;
        ScanRun latest = scanRunMapper.selectOne(
                new LambdaQueryWrapper<ScanRun>()
                        .eq(ScanRun::getIsLatest, 1)
                        .orderByDesc(ScanRun::getGeneratedAt)
                        .last("LIMIT 1")
        );
        return latest != null ? latest.getId() : null;
    }

    private String getDeviceName(String deviceKey, Long scanRunId) {
        Device device = deviceMapper.selectOne(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getScanRunId, scanRunId)
                        .eq(Device::getDeviceKey, deviceKey)
        );
        return device != null && device.getDeviceName() != null ? device.getDeviceName() : deviceKey;
    }

    private Map<String, Object> emptyResult() {
        return Map.of(
                "processes", Collections.emptyList(),
                "parameters", Collections.emptyList(),
                "values", Collections.emptyList(),
                "inconsistencies", Collections.emptyList()
        );
    }

    private void detectInconsistencies(List<IgpProcess> processes, List<Map<String, Object>> inconsistencies) {
        // 按参数分组，检测不一致
        Map<String, List<IgpProcess>> byLevel = processes.stream()
                .filter(p -> p.getIsLevel() != null)
                .collect(Collectors.groupingBy(IgpProcess::getIsLevel));
        if (byLevel.size() > 1) {
            inconsistencies.add(Map.of(
                    "parameter", "level",
                    "affectedProcesses", byLevel.values().stream()
                            .map(list -> Map.of("processId", list.get(0).getProcessId(), "value", list.get(0).getIsLevel()))
                            .collect(Collectors.toList()),
                    "severity", "high",
                    "ruleId", "DM-LEVEL"
            ));
        }
    }

    private void parseImportRoutes(String configText, String deviceKey,
                                    Map<String, Set<String>> importRelations,
                                    List<Map<String, Object>> edges) {
        // 解析 import-route 配置
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
                "import-route\\s+(isis|ospf)\\s+(\\d+)");
        java.util.regex.Matcher matcher = pattern.matcher(configText);

        int edgeId = 1;
        while (matcher.find()) {
            String targetProtocol = matcher.group(1);
            String targetProcessId = matcher.group(2);
            String fromKey = deviceKey;
            String toKey = deviceKey + ":" + targetProtocol + "-" + targetProcessId;

            // 记录双向关系
            importRelations.computeIfAbsent(fromKey, k -> new HashSet<>()).add(toKey);
            importRelations.computeIfAbsent(toKey, k -> new HashSet<>()).add(fromKey);

            edges.add(Map.of(
                    "id", "RE-" + (edgeId++),
                    "from", deviceKey + "/isis-unknown",
                    "to", deviceKey + "/" + targetProtocol + "-" + targetProcessId,
                    "type", "import",
                    "direction", "unidirectional",
                    "hasLoopProtection", false,
                    "policies", Collections.emptyList(),
                    "tags", Collections.emptyList()
            ));
        }
    }

    private List<Map<String, Object>> parseRedistributionFlows(String configText, String deviceKey,
                                                                  String deviceName, Set<String> seen) {
        List<Map<String, Object>> flows = new ArrayList<>();

        // 解析 import-route
        java.util.regex.Pattern importPattern = java.util.regex.Pattern.compile(
                "import-route\\s+(isis|ospf)\\s+(\\d+)");
        java.util.regex.Matcher importMatcher = importPattern.matcher(configText);

        int flowId = 1;
        while (importMatcher.find()) {
            String targetProtocol = importMatcher.group(1);
            String targetProcessId = importMatcher.group(2);

            String flowKey = deviceKey + ":any->" + targetProtocol + "-" + targetProcessId;
            if (seen.contains(flowKey)) continue;
            seen.add(flowKey);

            flows.add(Map.of(
                    "id", "RF-" + (flowId++),
                    "from", Map.of(
                            "deviceId", deviceKey,
                            "deviceName", deviceName,
                            "processId", "any",
                            "protocol", "any"
                    ),
                    "to", Map.of(
                            "deviceId", deviceKey,
                            "deviceName", deviceName,
                            "processId", targetProcessId,
                            "protocol", targetProtocol
                    ),
                    "type", "import",
                    "status", "normal",
                    "hasLoopProtection", false,
                    "policies", Collections.emptyList(),
                    "city", ""
            ));
        }

        return flows;
    }

    private void detectBidirectionalPairs(Map<String, Set<String>> importRelations,
                                           List<Map<String, Object>> bidirectionalPairs) {
        for (Map.Entry<String, Set<String>> entry : importRelations.entrySet()) {
            String from = entry.getKey();
            for (String to : entry.getValue()) {
                Set<String> reverseSet = importRelations.get(to);
                if (reverseSet != null && reverseSet.contains(from)) {
                    String pairKey = from.compareTo(to) < 0 ? from + ":" + to : to + ":" + from;
                    if (bidirectionalPairs.stream().noneMatch(p ->
                            (p.get("nodeA").equals(from) && p.get("nodeB").equals(to)) ||
                            (p.get("nodeA").equals(to) && p.get("nodeB").equals(from)))) {
                        bidirectionalPairs.add(Map.of(
                                "nodeA", from,
                                "nodeB", to,
                                "hasProtection", false,
                                "riskLevel", "high"
                        ));
                    }
                }
            }
        }
    }
}