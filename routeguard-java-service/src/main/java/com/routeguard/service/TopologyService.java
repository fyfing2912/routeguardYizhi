package com.routeguard.service;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONArray;
import com.alibaba.fastjson2.JSONObject;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.routeguard.entity.Device;
import com.routeguard.entity.Finding;
import com.routeguard.entity.IgpProcess;
import com.routeguard.entity.Link;
import com.routeguard.entity.ScanRun;
import com.routeguard.mapper.DeviceMapper;
import com.routeguard.mapper.FindingMapper;
import com.routeguard.mapper.IgpProcessMapper;
import com.routeguard.mapper.LinkMapper;
import com.routeguard.mapper.ScanRunMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 拓扑数据 Service
 *
 * 返回数据格式适配 Twaver 拓扑组件 (BNCTWAVER_TOPO_DATA)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TopologyService {

    private final IgpProcessMapper igpProcessMapper;
    private final LinkMapper linkMapper;
    private final ScanRunMapper scanRunMapper;
    private final DeviceMapper deviceMapper;
    private final FindingMapper findingMapper;

    /**
     * 获取完整拓扑数据
     * 返回格式适配 Vue TopologyGraph 组件
     */
    public Map<String, Object> getTopology(Long scanRunId) {
        // 获取扫描批次
        if (scanRunId == null) {
            ScanRun latestScan = scanRunMapper.selectOne(
                    new LambdaQueryWrapper<ScanRun>()
                            .eq(ScanRun::getIsLatest, 1)
                            .orderByDesc(ScanRun::getGeneratedAt)
                            .last("LIMIT 1")
            );
            if (latestScan != null) {
                scanRunId = latestScan.getId();
            }
        }

        Map<String, Object> result = new HashMap<>();

        if (scanRunId == null) {
            result.put("nodes", Collections.emptyList());
            result.put("points", Collections.emptyList());
            result.put("links", Collections.emptyList());
            result.put("alarmData", Collections.emptyMap());
            return result;
        }

        // 获取设备信息（用于获取城市、厂商）
        Map<String, Device> deviceMap = deviceMapper.selectList(null).stream()
                .collect(Collectors.toMap(Device::getDeviceKey, d -> d, (a, b) -> a));

        // 获取 IGP 进程（拓扑节点 - 分组层级）
        List<IgpProcess> processes = igpProcessMapper.selectList(
                new LambdaQueryWrapper<IgpProcess>()
                        .eq(IgpProcess::getScanRunId, scanRunId)
        );

        // 按城市分组
        Map<String, List<IgpProcess>> processesByCity = processes.stream()
                .collect(Collectors.groupingBy(p -> {
                    Device d = deviceMap.get(p.getDeviceKey());
                    return d != null && d.getCity() != null ? d.getCity() : "其他";
                }));

        // 构建 Twaver 格式的节点（分组层级）
        List<Map<String, Object>> nodes = buildGroupNodes(processesByCity, deviceMap);

        // 构建 Twaver 格式的点（进程对象、接口对象等）
        List<Map<String, Object>> points = buildObjectPoints(processes, deviceMap);

        // 构建 Twaver 格式的链路
        List<Link> links = linkMapper.selectList(
                new LambdaQueryWrapper<Link>()
                        .eq(Link::getScanRunId, scanRunId)
        );
        List<Map<String, Object>> linkNodes = buildLinks(links, processes, deviceMap);

        // 获取稽核问题（告警数据）
        Map<String, Object> alarmData = buildAlarmData(scanRunId, processes);

        // 统计信息
        Map<String, Object> topoResStatInfo = new HashMap<>();
        topoResStatInfo.put("cityCount", processesByCity.size());
        topoResStatInfo.put("deviceCount", deviceMap.size());
        topoResStatInfo.put("processCount", processes.size());
        topoResStatInfo.put("objectCount", points.size());
        topoResStatInfo.put("linkCount", linkNodes.size());

        result.put("nodes", nodes);
        result.put("points", points);
        result.put("links", linkNodes);
        result.put("alarmData", alarmData);
        result.put("topoResStatInfo", topoResStatInfo);

        return result;
    }

    /**
     * 构建分组节点（城市、设备、进程层级）
     */
    private List<Map<String, Object>> buildGroupNodes(Map<String, List<IgpProcess>> processesByCity,
                                                       Map<String, Device> deviceMap) {
        List<Map<String, Object>> nodes = new ArrayList<>();

        // 添加根节点
        Map<String, Object> rootNode = new HashMap<>();
        rootNode.put("pointId", "routeguard_root");
        rootNode.put("pointName", "RouteGuard");
        rootNode.put("pointType", "np");
        rootNode.put("hierarchyLevel", 0);
        rootNode.put("pPointId", null);
        nodes.add(rootNode);

        int cityIndex = 0;
        for (Map.Entry<String, List<IgpProcess>> cityEntry : processesByCity.entrySet()) {
            String city = cityEntry.getKey();
            List<IgpProcess> cityProcesses = cityEntry.getValue();

            // 城市节点 (Level 1)
            String cityId = "rg_city_" + hashId(city);
            Map<String, Object> cityNode = new HashMap<>();
            cityNode.put("pointId", cityId);
            cityNode.put("pointName", city);
            cityNode.put("pointType", "np");
            cityNode.put("hierarchyLevel", 1);
            cityNode.put("pPointId", "routeguard_root");
            cityNode.put("appType", "RouteGuard");
            nodes.add(cityNode);

            // 按设备分组
            Map<String, List<IgpProcess>> processesByDevice = cityProcesses.stream()
                    .collect(Collectors.groupingBy(IgpProcess::getDeviceKey));

            int deviceIndex = 0;
            for (Map.Entry<String, List<IgpProcess>> deviceEntry : processesByDevice.entrySet()) {
                String deviceKey = deviceEntry.getKey();
                List<IgpProcess> deviceProcesses = deviceEntry.getValue();

                Device device = deviceMap.get(deviceKey);

                // 设备节点 (Level 2)
                String deviceId = "rg_dev_" + hashId(deviceKey);
                Map<String, Object> deviceNode = new HashMap<>();
                deviceNode.put("pointId", deviceId);
                deviceNode.put("pointName", device != null ? device.getDeviceName() : deviceKey);
                deviceNode.put("pointType", "np");
                deviceNode.put("hierarchyLevel", 2);
                deviceNode.put("pPointId", cityId);
                deviceNode.put("appType", "RouteGuard");
                deviceNode.put("city", city);
                deviceNode.put("deviceId", deviceKey);
                deviceNode.put("vendor", device != null ? device.getVendor() : null);
                deviceNode.put("cPointSize", deviceProcesses.size());
                nodes.add(deviceNode);

                // 进程节点 (Level 3)
                for (IgpProcess proc : deviceProcesses) {
                    String procKey = proc.getKind() + "-" + proc.getProcessId();
                    String processGroupId = "rg_proc_" + hashId(deviceKey + "|" + procKey);

                    Map<String, Object> processNode = new HashMap<>();
                    processNode.put("pointId", processGroupId);
                    processNode.put("pointName", proc.getKind().toUpperCase() + " " + proc.getProcessId());
                    processNode.put("pointType", "np");
                    processNode.put("hierarchyLevel", 3);
                    processNode.put("pPointId", deviceId);
                    processNode.put("appType", "RouteGuard");
                    processNode.put("city", city);
                    processNode.put("deviceId", deviceKey);
                    processNode.put("processKey", procKey);
                    processNode.put("processKind", proc.getKind());
                    processNode.put("processId", String.valueOf(proc.getProcessId()));
                    nodes.add(processNode);
                }

                deviceIndex++;
            }

            cityIndex++;
        }

        return nodes;
    }

    /**
     * 构建对象点（进程对象、接口对象等）
     */
    private List<Map<String, Object>> buildObjectPoints(List<IgpProcess> processes,
                                                         Map<String, Device> deviceMap) {
        List<Map<String, Object>> points = new ArrayList<>();

        for (IgpProcess proc : processes) {
            String deviceKey = proc.getDeviceKey();
            Device device = deviceMap.get(deviceKey);
            String city = device != null && device.getCity() != null ? device.getCity() : "其他";
            String vendor = device != null ? device.getVendor() : "huawei";
            String procKey = proc.getKind() + "-" + proc.getProcessId();
            String processGroupId = "rg_proc_" + hashId(deviceKey + "|" + procKey);

            // 进程对象点
            String selfId = "rg_obj_" + hashId(deviceKey + "|" + procKey + "|process");
            Map<String, Object> selfPoint = new HashMap<>();
            selfPoint.put("pointId", selfId);
            selfPoint.put("pointName", proc.getKind().toUpperCase() + " " + proc.getProcessId());
            selfPoint.put("pointType", "p");
            selfPoint.put("pPointId", processGroupId);
            selfPoint.put("appType", "RouteGuard");
            selfPoint.put("city", city);
            selfPoint.put("nodeServType", "IGP进程");
            selfPoint.put("devProp", "OBJ-PROCESS");
            selfPoint.put("routeguard", Map.of(
                    "objectKind", "process",
                    "deviceId", deviceKey,
                    "deviceName", device != null ? device.getDeviceName() : deviceKey,
                    "processKey", procKey,
                    "processKind", proc.getKind(),
                    "processId", String.valueOf(proc.getProcessId())
            ));
            selfPoint.put("device", Map.of(
                    "city", city,
                    "vendor", vendorCode(vendor),
                    "devName", device != null ? device.getDeviceName() : deviceKey,
                    "devProp", "OBJ-PROCESS"
            ));
            points.add(selfPoint);

            // 从 attrs 解析接口列表
            if (proc.getAttrs() != null) {
                try {
                    JSONObject attrs = JSON.parseObject(proc.getAttrs());
                    JSONArray interfaces = attrs.getJSONArray("interfaces");
                    if (interfaces != null) {
                        for (int i = 0; i < interfaces.size(); i++) {
                            String intfName = interfaces.getString(i);
                            if (intfName == null || intfName.isEmpty()) continue;

                            String intfId = "rg_obj_" + hashId(deviceKey + "|" + procKey + "|interface|" + intfName);
                            Map<String, Object> intfPoint = new HashMap<>();
                            intfPoint.put("pointId", intfId);
                            intfPoint.put("pointName", intfName);
                            intfPoint.put("pointType", "p");
                            intfPoint.put("pPointId", processGroupId);
                            intfPoint.put("appType", "RouteGuard");
                            intfPoint.put("city", city);
                            intfPoint.put("nodeServType", "接口");
                            intfPoint.put("devProp", "OBJ-INTERFACE");
                            intfPoint.put("routeguard", Map.of(
                                    "objectKind", "interface",
                                    "deviceId", deviceKey,
                                    "interfaceName", intfName
                            ));
                            intfPoint.put("device", Map.of(
                                    "city", city,
                                    "vendor", vendorCode(vendor),
                                    "devName", intfName
                            ));
                            points.add(intfPoint);
                        }
                    }
                } catch (Exception e) {
                    log.debug("解析进程接口失败: {}", proc.getNodeId(), e);
                }
            }
        }

        return points;
    }

    /**
     * 构建链路
     */
    private List<Map<String, Object>> buildLinks(List<Link> links, List<IgpProcess> processes,
                                                   Map<String, Device> deviceMap) {
        List<Map<String, Object>> linkNodes = new ArrayList<>();

        // 构建进程查找映射
        Map<String, String> procToPointId = new HashMap<>();
        for (IgpProcess proc : processes) {
            String deviceKey = proc.getDeviceKey();
            String procKey = proc.getKind() + "-" + proc.getProcessId();
            String processGroupId = "rg_proc_" + hashId(deviceKey + "|" + procKey);

            // 查找接口对象点
            if (proc.getAttrs() != null) {
                try {
                    JSONObject attrs = JSON.parseObject(proc.getAttrs());
                    JSONArray interfaces = attrs.getJSONArray("interfaces");
                    if (interfaces != null) {
                        for (int i = 0; i < interfaces.size(); i++) {
                            String intfName = interfaces.getString(i);
                            if (intfName != null && !intfName.isEmpty()) {
                                String intfId = "rg_obj_" + hashId(deviceKey + "|" + procKey + "|interface|" + intfName);
                                procToPointId.put(deviceKey + "|" + intfName, intfId);
                            }
                        }
                    }
                } catch (Exception e) {
                    // ignore
                }
            }
        }

        for (Link link : links) {
            if (link.getIsReal() != 1) continue;

            String aDevice = link.getADevice();
            String zDevice = link.getZDevice();
            String aPort = link.getAIntf();
            String zPort = link.getZIntf();

            // 查找链路两端的点ID
            String aPointId = findEndpointPointId(aDevice, aPort, procToPointId);
            String zPointId = findEndpointPointId(zDevice, zPort, procToPointId);

            if (aPointId == null || zPointId == null) continue;
            if (aPointId.equals(zPointId)) continue;

            // 解析链路属性判断风险
            int riskLevel = 0;
            List<String> riskReasons = new ArrayList<>();

            if (link.getAttrs() != null) {
                try {
                    JSONObject attrs = JSON.parseObject(link.getAttrs());
                    if (Boolean.TRUE.equals(attrs.getBoolean("cross_process"))) {
                        riskLevel = 4;
                        riskReasons.add("跨进程链路");
                    }
                } catch (Exception e) {
                    // ignore
                }
            }

            String linkId = "rg_link_" + hashId(link.getLinkKey());
            Map<String, Object> linkNode = new HashMap<>();
            linkNode.put("pointId", linkId);
            linkNode.put("linkId", linkId);
            linkNode.put("aPointId", aPointId);
            linkNode.put("zPointId", zPointId);
            linkNode.put("pointName", (aPort != null ? aPort : "A") + " ↔ " + (zPort != null ? zPort : "Z"));
            linkNode.put("linkType", "邻接端口");
            linkNode.put("lineType", riskLevel >= 3 ? "dashed" : "solid");
            linkNode.put("routeguard", Map.of(
                    "type", "邻接端口",
                    "source", Map.of(
                            "id", link.getId(),
                            "a_device_id", aDevice,
                            "z_device_id", zDevice,
                            "a_port", aPort,
                            "z_port", zPort
                    ),
                    "riskLevel", riskLevel,
                    "risk_reasons", riskReasons
            ));
            linkNode.put("circuit", Map.of(
                    "aDevId", aDevice,
                    "zDevId", zDevice,
                    "aIntfDescr", aPort,
                    "zIntfDescr", zPort,
                    "bandwidth", ""
            ));
            linkNodes.add(linkNode);
        }

        return linkNodes;
    }

    /**
     * 构建告警数据
     */
    private Map<String, Object> buildAlarmData(Long scanRunId, List<IgpProcess> processes) {
        // 获取该扫描批次的稽核问题
        List<Finding> findings = findingMapper.selectList(
                new LambdaQueryWrapper<Finding>()
                        .eq(Finding::getScanRunId, scanRunId)
        );

        List<Map<String, Object>> nodeData = new ArrayList<>();
        List<Map<String, Object>> alarmList = new ArrayList<>();
        Map<String, Integer> alarmStat = new HashMap<>();
        alarmStat.put("critical", 0);
        alarmStat.put("major", 0);
        alarmStat.put("minor", 0);
        alarmStat.put("warning", 0);
        alarmStat.put("info", 0);

        // 构建进程到点ID的映射
        Map<String, String> procToPointId = new HashMap<>();
        for (IgpProcess proc : processes) {
            String deviceKey = proc.getDeviceKey();
            String procKey = proc.getKind() + "-" + proc.getProcessId();
            String selfId = "rg_obj_" + hashId(deviceKey + "|" + procKey + "|process");
            procToPointId.put(deviceKey + "|" + procKey, selfId);
        }

        // 处理稽核问题
        for (Finding f : findings) {
            String severity = f.getSeverity();
            int level = severityRank(severity);
            String levelName = alarmName(level);

            // 统计
            if ("critical".equalsIgnoreCase(severity)) alarmStat.merge("critical", 1, Integer::sum);
            else if ("high".equalsIgnoreCase(severity)) alarmStat.merge("major", 1, Integer::sum);
            else if ("medium".equalsIgnoreCase(severity)) alarmStat.merge("minor", 1, Integer::sum);
            else if ("low".equalsIgnoreCase(severity)) alarmStat.merge("warning", 1, Integer::sum);
            else alarmStat.merge("info", 1, Integer::sum);

            // 节点告警
            String procKey = (f.getProcessKind() != null ? f.getProcessKind() : "isis") + "-" +
                    (f.getProcessId() != null ? f.getProcessId() : "0");
            String pointId = procToPointId.get(f.getDeviceKey() + "|" + procKey);
            if (pointId != null) {
                nodeData.add(Map.of(
                        "pointId", pointId,
                        "alarmlevel", level,
                        "alarmlevelname", levelName
                ));
            }

            // 告警列表
            alarmList.add(Map.of(
                    "alarmlevel", level,
                    "alarmlevelname", levelName,
                    "alarmtitle", f.getTitle() != null ? f.getTitle() : f.getMessage(),
                    "nodename", f.getDeviceName() != null ? f.getDeviceName() : f.getDeviceKey(),
                    "sourceType", "RouteGuard"
            ));
        }

        return Map.of(
                "nodeData", nodeData,
                "alarmList", alarmList,
                "alarmStat", alarmStat
        );
    }

    private String findEndpointPointId(String deviceKey, String port,
                                        Map<String, String> procToPointId) {
        if (deviceKey == null || port == null) return null;
        // 精确匹配
        String key = deviceKey + "|" + port.toLowerCase();
        if (procToPointId.containsKey(key)) {
            return procToPointId.get(key);
        }
        // 尝试模糊匹配（端口名可能略有不同）
        for (Map.Entry<String, String> entry : procToPointId.entrySet()) {
            String entryKey = entry.getKey();
            if (entryKey.startsWith(deviceKey + "|") &&
                    (entryKey.endsWith("|" + port) || entryKey.contains("|" + port))) {
                return entry.getValue();
            }
        }
        return null;
    }

    private String hashId(String input) {
        if (input == null || input.isEmpty()) return "0";
        int h = 0;
        for (char c : input.toCharArray()) {
            h = ((h << 5) - h) + c;
        }
        return Integer.toString(Math.abs(h), 36);
    }

    private String vendorCode(String vendor) {
        if (vendor == null) return "HU";
        String v = vendor.toUpperCase();
        if (v.contains("ZTE") || v.contains("中兴")) return "ZT";
        if (v.contains("H3C") || v.contains("新华三")) return "H3";
        if (v.contains("ALCATEL") || v.contains("NOKIA")) return "AL";
        return "HU";
    }

    private int severityRank(String severity) {
        if (severity == null) return 1;
        String s = severity.toLowerCase();
        if (s.equals("critical")) return 5;
        if (s.equals("high")) return 4;
        if (s.equals("medium")) return 3;
        if (s.equals("low")) return 2;
        return 1;
    }

    private String alarmName(int level) {
        return switch (level) {
            case 5 -> "紧急";
            case 4 -> "主要";
            case 3 -> "次要";
            case 2 -> "警告";
            default -> "不重要";
        };
    }

    /**
     * 获取拓扑节点
     */
    public Map<String, Object> getNodes(String deviceId) {
        // 获取最新扫描批次ID
        Long scanRunId = getLatestScanRunId();

        LambdaQueryWrapper<IgpProcess> wrapper = new LambdaQueryWrapper<>();
        if (scanRunId != null) {
            wrapper.eq(IgpProcess::getScanRunId, scanRunId);
        }
        if (deviceId != null && !deviceId.isEmpty()) {
            wrapper.eq(IgpProcess::getDeviceKey, deviceId);
        }

        List<IgpProcess> processes = igpProcessMapper.selectList(wrapper);
        List<Map<String, Object>> nodes = processes.stream().map(p -> {
            Map<String, Object> node = new HashMap<>();
            node.put("nodeId", p.getNodeId());
            node.put("deviceKey", p.getDeviceKey());
            node.put("kind", p.getKind());
            node.put("processId", p.getProcessId());
            node.put("label", p.getLabel());
            return node;
        }).collect(Collectors.toList());

        return Map.of("nodes", nodes);
    }

    /**
     * 获取拓扑边
     */
    public Map<String, Object> getEdges(Boolean crossProcess) {
        // 获取最新扫描批次ID
        Long scanRunId = getLatestScanRunId();

        LambdaQueryWrapper<Link> wrapper = new LambdaQueryWrapper<>();
        if (scanRunId != null) {
            wrapper.eq(Link::getScanRunId, scanRunId);
        }
        wrapper.eq(Link::getIsReal, 1);

        List<Link> links = linkMapper.selectList(wrapper);
        List<Map<String, Object>> edges = links.stream().map(link -> {
            Map<String, Object> edge = new HashMap<>();
            edge.put("id", link.getLinkKey());
            edge.put("aNode", link.getADevice());
            edge.put("zNode", link.getZDevice());
            edge.put("aPort", link.getAIntf());
            edge.put("zPort", link.getZIntf());
            edge.put("subnet", link.getSubnet());
            return edge;
        }).collect(Collectors.toList());

        return Map.of("edges", edges);
    }

    /**
     * 获取最新扫描批次ID
     */
    private Long getLatestScanRunId() {
        ScanRun latestScan = scanRunMapper.selectOne(
                new LambdaQueryWrapper<ScanRun>()
                        .eq(ScanRun::getIsLatest, 1)
                        .orderByDesc(ScanRun::getGeneratedAt)
                        .last("LIMIT 1")
        );
        return latestScan != null ? latestScan.getId() : null;
    }
}