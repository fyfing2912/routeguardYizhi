package com.routeguard.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.routeguard.entity.Device;
import com.routeguard.entity.DeviceConfig;
import com.routeguard.entity.Finding;
import com.routeguard.entity.ScanRun;
import com.routeguard.mapper.DeviceConfigMapper;
import com.routeguard.mapper.DeviceMapper;
import com.routeguard.mapper.FindingMapper;
import com.routeguard.mapper.ScanRunMapper;
import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.alibaba.fastjson2.TypeReference;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 设备管理 Service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DeviceService {

    private final DeviceMapper deviceMapper;
    private final DeviceConfigMapper deviceConfigMapper;
    private final FindingMapper findingMapper;
    private final ScanRunMapper scanRunMapper;

    /**
     * 设备列表
     */
    public Map<String, Object> listDevices(Map<String, Object> params) {
        String keyword = (String) params.get("keyword");
        String vendor = (String) params.get("vendor");
        String city = (String) params.get("city");

        Map<String, Object> pageMap = (Map<String, Object>) params.get("page");
        int pageNum = pageMap != null ? (int) pageMap.get("pageNum") : 1;
        int pageSize = pageMap != null ? (int) pageMap.get("pageSize") : 10;

        // 获取最新扫描批次
        ScanRun latestScan = getLatestScanRun();
        if (latestScan == null) {
            return Map.of("list", Collections.emptyList(), "total", 0L, "pageNum", pageNum, "pageSize", pageSize);
        }

        // 查询设备列表
        LambdaQueryWrapper<Device> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Device::getScanRunId, latestScan.getId());

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Device::getDeviceName, keyword)
                    .or().like(Device::getDeviceKey, keyword));
        }
        if (vendor != null && !vendor.isEmpty()) {
            wrapper.eq(Device::getVendor, vendor);
        }
        if (city != null && !city.isEmpty()) {
            wrapper.like(Device::getCity, city);
        }

        IPage<Device> page = deviceMapper.selectPage(new Page<>(pageNum, pageSize), wrapper);

        // 补充问题数
        for (Device device : page.getRecords()) {
            Long findingCount = findingMapper.selectCount(
                    new LambdaQueryWrapper<Finding>()
                            .eq(Finding::getScanRunId, latestScan.getId())
                            .eq(Finding::getDeviceKey, device.getDeviceKey())
            );
            device.setFindingCount(findingCount.intValue());
            device.setRiskScore(calculateRiskScore(device, findingCount.intValue()));
        }

        return Map.of(
                "list", page.getRecords(),
                "total", page.getTotal(),
                "pageNum", pageNum,
                "pageSize", pageSize
        );
    }

    /**
     * 设备详情
     */
    public Map<String, Object> getDeviceDetail(String deviceKey, Long scanRunId, Boolean highlight) {
        if (scanRunId == null) {
            ScanRun latestScan = getLatestScanRun();
            scanRunId = latestScan != null ? latestScan.getId() : null;
        }

        Map<String, Object> result = new HashMap<>();

        // 设备基本信息
        Device device = deviceMapper.selectOne(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getScanRunId, scanRunId)
                        .eq(Device::getDeviceKey, deviceKey)
        );
        if (device != null) {
            result.put("info", Map.of(
                    "deviceName", device.getDeviceName() != null ? device.getDeviceName() : "",
                    "vendor", device.getVendor() != null ? device.getVendor() : "",
                    "city", device.getCity() != null ? device.getCity() : "",
                    "lineCount", device.getLineCount() != null ? device.getLineCount() : 0,
                    "isisCount", device.getIsisCount() != null ? device.getIsisCount() : 0,
                    "ospfCount", device.getOspfCount() != null ? device.getOspfCount() : 0
            ));
        }

        // 配置全文
        DeviceConfig config = deviceConfigMapper.selectOne(
                new LambdaQueryWrapper<DeviceConfig>()
                        .eq(DeviceConfig::getScanRunId, scanRunId)
                        .eq(DeviceConfig::getDeviceKey, deviceKey)
        );

        List<Map<String, Object>> lines = new ArrayList<>();
        if (config != null && config.getPayload() != null) {
            try {
                JSONObject payload = JSON.parseObject(config.getPayload());
                JSONObject meta = payload.getJSONObject("meta");
                result.put("meta", meta);

                if (highlight == null || highlight) {
                    // 解析配置行高亮分类
                    lines = parseConfigLines(payload);
                }
            } catch (Exception e) {
                log.error("解析配置失败: {}", deviceKey, e);
            }
        }
        result.put("lines", lines);

        return result;
    }

    /**
     * 解析配置行为高亮分类
     */
    private List<Map<String, Object>> parseConfigLines(JSONObject payload) {
        List<Map<String, Object>> lines = new ArrayList<>();

        // 尝试从 payload 解析 lines
        String linesJson = payload.getString("lines");
        if (linesJson != null) {
            try {
                List<JSONObject> rawLines = JSON.parseArray(linesJson, JSONObject.class);
                for (JSONObject lineObj : rawLines) {
                    Map<String, Object> line = new HashMap<>();
                    line.put("lineNo", lineObj.getIntValue("lineNo"));
                    line.put("text", lineObj.getString("text"));
                    line.put("categories", parseCategories(lineObj.getString("text")));
                    lines.add(line);
                }
            } catch (Exception e) {
                log.error("解析配置行失败", e);
            }
        }

        // 如果没有预定义的高亮，从文本内容自动分析
        if (lines.isEmpty()) {
            String configText = payload.getString("configText");
            if (configText != null) {
                String[] configLines = configText.split("\n");
                for (int i = 0; i < configLines.length; i++) {
                    Map<String, Object> line = new HashMap<>();
                    line.put("lineNo", i + 1);
                    line.put("text", configLines[i]);
                    line.put("categories", parseCategories(configLines[i]));
                    lines.add(line);
                }
            }
        }

        return lines;
    }

    /**
     * 根据配置行内容分析高亮分类
     */
    private String[] parseCategories(String text) {
        if (text == null || text.trim().isEmpty()) {
            return new String[0];
        }
        String trimmed = text.trim();
        List<String> categories = new ArrayList<>();

        if (trimmed.matches("^isis\\s+\\d+.*") || trimmed.matches("^process-ids.*isis.*")) {
            categories.add("isis-process");
        } else if (trimmed.matches("^ospf.*") || trimmed.matches("^area\\s+.*")) {
            categories.add("ospf-process");
        } else if (trimmed.matches("^interface\\s+.*") || trimmed.matches("^\\s+(ip\\s+address|isis\\s+enable|ospf\\s+area).*")) {
            categories.add("interface");
        } else if (trimmed.matches("^route-policy\\s+.*") || trimmed.matches("^\\s+if-match.*")) {
            categories.add("route-policy");
        } else if (trimmed.matches("^ip\\s+prefix-list\\s+.*") || trimmed.matches("^\\s+ip\\s+address.*")) {
            categories.add("prefix-list");
        }

        return categories.toArray(new String[0]);
    }

    /**
     * 上传配置文件
     */
    public Map<String, Object> uploadConfigs(MultipartFile[] files) {
        String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        Path uploadDir = Paths.get("/Users/fuyingfei/Documents/work_projects/routeguard/configfiles", today);
        try {
            Files.createDirectories(uploadDir);
        } catch (IOException e) {
            log.error("创建上传目录失败", e);
            throw new RuntimeException("创建上传目录失败");
        }

        int uploaded = 0;
        List<Map<String, Object>> fileInfos = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;

            try {
                Path targetPath = uploadDir.resolve(file.getOriginalFilename());
                file.transferTo(targetPath);
                uploaded++;
                fileInfos.add(Map.of(
                        "filename", file.getOriginalFilename(),
                        "size", file.getSize()
                ));
            } catch (IOException e) {
                log.error("保存文件失败: {}", file.getOriginalFilename(), e);
            }
        }

        return Map.of("uploaded", uploaded, "files", fileInfos);
    }

    /**
     * 删除设备
     */
    public void deleteDevice(String deviceKey) {
        // 获取最新批次
        ScanRun latestScan = getLatestScanRun();
        if (latestScan != null) {
            // 删除设备及关联数据（级联删除由外键处理）
            deviceMapper.delete(new LambdaQueryWrapper<Device>()
                    .eq(Device::getScanRunId, latestScan.getId())
                    .eq(Device::getDeviceKey, deviceKey));
            deviceConfigMapper.delete(new LambdaQueryWrapper<DeviceConfig>()
                    .eq(DeviceConfig::getScanRunId, latestScan.getId())
                    .eq(DeviceConfig::getDeviceKey, deviceKey));
        }
    }

    /**
     * 计算风险分数
     */
    private int calculateRiskScore(Device device, int findingCount) {
        if (findingCount == 0) return 0;

        // 基于问题数计算风险分
        int score = Math.min(100, findingCount * 5);

        // ISIS/OSPF 进程数越多风险越高
        if (device.getIsisCount() != null && device.getIsisCount() > 2) {
            score += 10;
        }
        if (device.getOspfCount() != null && device.getOspfCount() > 2) {
            score += 10;
        }

        return Math.min(100, score);
    }

    /**
     * 获取最新扫描批次
     */
    private ScanRun getLatestScanRun() {
        return scanRunMapper.selectOne(
                new LambdaQueryWrapper<ScanRun>()
                        .eq(ScanRun::getIsLatest, 1)
                        .orderByDesc(ScanRun::getGeneratedAt)
                        .last("LIMIT 1")
        );
    }

    /**
     * 路由对象列表
     * 从设备配置中解析 route-policy、prefix-list、acl 等路由对象
     */
    public Map<String, Object> listRouteObjects(Map<String, Object> params) {
        String deviceId = (String) params.get("deviceId");
        String type = (String) params.get("type");
        String keyword = (String) params.get("keyword");

        Map<String, Object> pageMap = (Map<String, Object>) params.get("page");
        int pageNum = pageMap != null && pageMap.get("pageNum") != null ? (int) pageMap.get("pageNum") : 1;
        int pageSize = pageMap != null && pageMap.get("pageSize") != null ? (int) pageMap.get("pageSize") : 10;

        ScanRun latestScan = getLatestScanRun();
        if (latestScan == null) {
            return Map.of("list", Collections.emptyList(), "total", 0L, "pageNum", pageNum, "pageSize", pageSize);
        }

        List<Map<String, Object>> routeObjects = new ArrayList<>();

        // 获取所有设备的配置，解析路由对象
        LambdaQueryWrapper<DeviceConfig> configWrapper = new LambdaQueryWrapper<>();
        configWrapper.eq(DeviceConfig::getScanRunId, latestScan.getId());
        if (deviceId != null && !deviceId.isEmpty()) {
            configWrapper.eq(DeviceConfig::getDeviceKey, deviceId);
        }

        List<DeviceConfig> configs = deviceConfigMapper.selectList(configWrapper);

        Set<String> seenObjects = new HashSet<>();
        for (DeviceConfig config : configs) {
            if (config.getPayload() == null) continue;

            try {
                JSONObject payload = JSON.parseObject(config.getPayload());
                String configText = payload.getString("configText");
                if (configText == null) continue;

                Device device = deviceMapper.selectOne(
                        new LambdaQueryWrapper<Device>()
                                .eq(Device::getScanRunId, latestScan.getId())
                                .eq(Device::getDeviceKey, config.getDeviceKey())
                );
                String deviceName = device != null ? device.getDeviceName() : config.getDeviceKey();

                // 解析 route-policy
                if (type == null || "route-policy".equals(type)) {
                    parseRoutePolicies(configText, config.getDeviceKey(), deviceName, routeObjects, seenObjects, keyword);
                }

                // 解析 prefix-list
                if (type == null || "prefix-list".equals(type)) {
                    parsePrefixLists(configText, config.getDeviceKey(), deviceName, routeObjects, seenObjects, keyword);
                }

                // 解析 acl
                if (type == null || "acl".equals(type)) {
                    parseAcls(configText, config.getDeviceKey(), deviceName, routeObjects, seenObjects, keyword);
                }

            } catch (Exception e) {
                log.error("解析设备配置失败: {}", config.getDeviceKey(), e);
            }
        }

        // 分页
        int total = routeObjects.size();
        int fromIndex = (pageNum - 1) * pageSize;
        int toIndex = Math.min(fromIndex + pageSize, total);
        List<Map<String, Object>> pageData = fromIndex < total
                ? routeObjects.subList(fromIndex, toIndex)
                : Collections.emptyList();

        return Map.of(
                "list", pageData,
                "total", total,
                "pageNum", pageNum,
                "pageSize", pageSize
        );
    }

    /**
     * 解析 route-policy
     */
    private void parseRoutePolicies(String configText, String deviceKey, String deviceName,
                                     List<Map<String, Object>> result, Set<String> seen, String keyword) {
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
                "route-policy\\s+(\\S+)\\s+.*?(?=route-policy|\\Z)", java.util.regex.Pattern.DOTALL);
        java.util.regex.Matcher matcher = pattern.matcher(configText);
        while (matcher.find()) {
            String name = matcher.group(1);
            String key = deviceKey + ":" + name;
            if (seen.contains(key)) continue;

            if (keyword == null || keyword.isEmpty() || name.contains(keyword)) {
                seen.add(key);
                // 统计 clause 数量
                int clauseCount = (int) java.util.regex.Pattern.compile("node\\s+\\d+")
                        .matcher(matcher.group()).results().count();

                // 统计引用次数
                int refCount = (int) java.util.regex.Pattern.compile("if-match\\s+route-policy\\s+" + java.util.regex.Pattern.quote(name))
                        .matcher(configText).results().count();

                result.add(Map.of(
                        "id", "RO-" + key.hashCode(),
                        "deviceId", deviceKey,
                        "deviceName", deviceName,
                        "type", "route-policy",
                        "name", name,
                        "clauseCount", clauseCount,
                        "referenceCount", refCount
                ));
            }
        }
    }

    /**
     * 解析 ip prefix-list
     */
    private void parsePrefixLists(String configText, String deviceKey, String deviceName,
                                   List<Map<String, Object>> result, Set<String> seen, String keyword) {
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
                "ip\\s+prefix-list\\s+(\\S+)\\s+.*?(?=ip\\s+prefix-list|\\Z)", java.util.regex.Pattern.DOTALL);
        java.util.regex.Matcher matcher = pattern.matcher(configText);
        while (matcher.find()) {
            String name = matcher.group(1);
            String key = deviceKey + ":" + name;
            if (seen.contains(key)) continue;

            if (keyword == null || keyword.isEmpty() || name.contains(keyword)) {
                seen.add(key);

                // 提取 ip-prefix
                String ipPrefix = "";
                java.util.regex.Matcher ipMatcher = java.util.regex.Pattern.compile("ip-prefix\\s+([\\d\\./]+)").matcher(matcher.group());
                if (ipMatcher.find()) {
                    ipPrefix = ipMatcher.group(1);
                }

                result.add(Map.of(
                        "id", "RO-" + key.hashCode(),
                        "deviceId", deviceKey,
                        "deviceName", deviceName,
                        "type", "prefix-list",
                        "name", name,
                        "ipPrefix", ipPrefix,
                        "referenceCount", 0
                ));
            }
        }
    }

    /**
     * 解析 ACL
     */
    private void parseAcls(String configText, String deviceKey, String deviceName,
                            List<Map<String, Object>> result, Set<String> seen, String keyword) {
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
                "acl\\s+(\\S+)\\s+.*?(?=acl\\s+|\\Z)", java.util.regex.Pattern.DOTALL);
        java.util.regex.Matcher matcher = pattern.matcher(configText);
        while (matcher.find()) {
            String name = matcher.group(1);
            String key = deviceKey + ":" + name;
            if (seen.contains(key)) continue;

            if (keyword == null || keyword.isEmpty() || name.contains(keyword)) {
                seen.add(key);
                result.add(Map.of(
                        "id", "RO-" + key.hashCode(),
                        "deviceId", deviceKey,
                        "deviceName", deviceName,
                        "type", "acl",
                        "name", name,
                        "referenceCount", 0
                ));
            }
        }
    }

    /**
     * 路由对象详情
     */
    public Map<String, Object> getRouteObjectDetail(String id) {
        // 路由对象详情需要重新解析配置文件
        // id 格式: RO-deviceKey:name 的 hashCode
        // 这里简化处理，返回基本信息
        Map<String, Object> result = new HashMap<>();
        result.put("id", id);
        result.put("content", "");
        result.put("clauses", Collections.emptyList());
        result.put("references", Collections.emptyList());
        return result;
    }
}