package com.routeguard.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.routeguard.entity.Finding;
import com.routeguard.entity.FindingState;
import com.routeguard.entity.ScanRun;
import com.routeguard.mapper.FindingMapper;
import com.routeguard.mapper.ScanRunMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 稽核数据 Service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final FindingMapper findingMapper;
    private final ScanRunMapper scanRunMapper;

    /**
     * 看板汇总
     */
    public Map<String, Object> getSummary(Long scanRunId) {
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
            result.put("scanRunId", null);
            result.put("totalFindings", 0);
            result.put("bySeverity", Collections.emptyMap());
            result.put("byRule", Collections.emptyList());
            result.put("byDevice", Collections.emptyList());
            result.put("agingBuckets", Collections.emptyMap());
            return result;
        }

        // 统计数据
        List<Finding> findings = findingMapper.selectList(
                new LambdaQueryWrapper<Finding>().eq(Finding::getScanRunId, scanRunId)
        );

        result.put("scanRunId", scanRunId);
        result.put("totalFindings", findings.size());

        // 按严重度统计
        Map<String, Long> bySeverity = findings.stream()
                .collect(Collectors.groupingBy(f -> f.getSeverity() != null ? f.getSeverity() : "unknown",
                        Collectors.counting()));
        result.put("bySeverity", Map.of(
                "critical", bySeverity.getOrDefault("critical", 0L),
                "high", bySeverity.getOrDefault("high", 0L),
                "medium", bySeverity.getOrDefault("medium", 0L),
                "low", bySeverity.getOrDefault("low", 0L)
        ));

        // 按规则统计（Top 10）
        Map<String, Long> byRuleMap = findings.stream()
                .collect(Collectors.groupingBy(f -> f.getRule() != null ? f.getRule() : "unknown",
                        Collectors.counting()));
        List<Map<String, Object>> byRule = byRuleMap.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .map(e -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("rule", e.getKey());
                    item.put("count", e.getValue());
                    // 获取规则标题
                    item.put("title", getRuleTitle(e.getKey()));
                    return item;
                })
                .collect(Collectors.toList());
        result.put("byRule", byRule);

        // 按设备统计（Top 10）
        Map<String, List<Finding>> byDeviceMap = findings.stream()
                .collect(Collectors.groupingBy(f -> f.getDeviceKey() != null ? f.getDeviceKey() : "unknown"));
        List<Map<String, Object>> byDevice = byDeviceMap.entrySet().stream()
                .sorted((a, b) -> Integer.compare(b.getValue().size(), a.getValue().size()))
                .limit(10)
                .map(e -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("deviceKey", e.getKey());
                    item.put("deviceName", e.getValue().get(0).getDeviceName());
                    item.put("count", e.getValue().size());
                    // 计算风险分
                    int riskScore = calculateRiskScore(e.getValue());
                    item.put("riskScore", riskScore);
                    return item;
                })
                .collect(Collectors.toList());
        result.put("byDevice", byDevice);

        // 老化分布（基于 last_seen 计算）
        Map<String, Object> agingBuckets = calculateAgingBuckets(findings);
        result.put("agingBuckets", agingBuckets);

        return result;
    }

    /**
     * 问题列表
     */
    public Map<String, Object> listFindings(Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        String severity = (String) params.get("severity");
        String rule = (String) params.get("rule");
        String deviceKey = (String) params.get("deviceKey");
        String scope = (String) params.get("scope");

        Map<String, Object> pageMap = (Map<String, Object>) params.get("page");
        int pageNum = pageMap != null ? (int) pageMap.get("pageNum") : 1;
        int pageSize = pageMap != null ? (int) pageMap.get("pageSize") : 10;

        // 获取扫描批次
        if (scanRunId == null) {
            ScanRun latestScan = scanRunMapper.selectOne(
                    new LambdaQueryWrapper<ScanRun>()
                            .eq(ScanRun::getIsLatest, 1)
                            .last("LIMIT 1")
            );
            if (latestScan != null) {
                scanRunId = latestScan.getId();
            }
        }

        LambdaQueryWrapper<Finding> wrapper = new LambdaQueryWrapper<>();
        if (scanRunId != null) {
            wrapper.eq(Finding::getScanRunId, scanRunId);
        }
        if (severity != null && !severity.isEmpty()) {
            wrapper.eq(Finding::getSeverity, severity);
        }
        if (rule != null && !rule.isEmpty()) {
            wrapper.eq(Finding::getRule, rule);
        }
        if (deviceKey != null && !deviceKey.isEmpty()) {
            wrapper.eq(Finding::getDeviceKey, deviceKey);
        }
        if (scope != null && !scope.isEmpty()) {
            wrapper.eq(Finding::getScope, scope);
        }

        Page<Finding> page = findingMapper.selectPage(new Page<>(pageNum, pageSize), wrapper);

        return Map.of(
                "list", page.getRecords(),
                "total", page.getTotal(),
                "pageNum", pageNum,
                "pageSize", pageSize
        );
    }

    /**
     * 问题详情
     */
    public Map<String, Object> getFindingDetail(Long id) {
        Finding finding = findingMapper.selectById(id);
        if (finding == null) {
            return Collections.emptyMap();
        }

        Map<String, Object> detail = new HashMap<>();
        detail.put("id", finding.getId());
        detail.put("rule", finding.getRule());
        detail.put("severity", finding.getSeverity());
        detail.put("scope", finding.getScope());
        detail.put("deviceKey", finding.getDeviceKey());
        detail.put("deviceName", finding.getDeviceName());
        detail.put("message", finding.getMessage());
        detail.put("interface", finding.getInterfaceName());
        detail.put("processKey", finding.getProcessKey());
        detail.put("processKind", finding.getProcessKind());

        return detail;
    }

    /**
     * 计算设备风险分
     */
    private int calculateRiskScore(List<Finding> findings) {
        int score = findings.size() * 3;
        for (Finding f : findings) {
            if ("critical".equals(f.getSeverity())) {
                score += 20;
            } else if ("high".equals(f.getSeverity())) {
                score += 10;
            } else if ("medium".equals(f.getSeverity())) {
                score += 5;
            }
        }
        return Math.min(100, score);
    }

    /**
     * 计算老化分布
     */
    private Map<String, Object> calculateAgingBuckets(List<Finding> findings) {
        // 简化实现：假设所有问题都是最近发现的
        Map<String, Object> buckets = new HashMap<>();
        buckets.put("lessThan1d", 0);
        buckets.put("oneTo7d", 0);
        buckets.put("sevenTo30d", (long) findings.size()); // 暂时放在这个桶
        buckets.put("thirtyTo90d", 0);
        buckets.put("moreThan90d", 0);
        return buckets;
    }

    /**
     * 获取规则标题
     */
    private String getRuleTitle(String ruleId) {
        // 简化：返回规则ID作为标题
        return ruleId;
    }
}