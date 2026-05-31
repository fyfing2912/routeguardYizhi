package com.routeguard.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.routeguard.entity.ScanRun;
import com.routeguard.mapper.ScanRunMapper;
import com.routeguard.util.PythonAnalyzer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 扫描管理 Service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ScanService {

    private final ScanRunMapper scanRunMapper;
    private final PythonAnalyzer pythonAnalyzer;

    @Value("${routeguard.analyzer.base-dir:/Users/fuyingfei/Documents/work_projects/routeguard}")
    private String baseDir;

    // 存储扫描进度
    private static final Map<Long, ScanProgress> SCAN_PROGRESS = new ConcurrentHashMap<>();

    /**
     * 触发扫描分析
     */
    public Map<String, Object> triggerScan(String configDate) {
        // 确定配置日期目录
        String targetDate = configDate != null ? configDate
                : LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        // 检查配置目录是否存在
        int configFileCount = pythonAnalyzer.getConfigFileCount(targetDate);
        if (configFileCount == 0) {
            return Map.of(
                    "error", "配置文件目录为空或不存在: configfiles/" + targetDate,
                    "status", "FAILED"
            );
        }

        // 生成批次号
        String tsCompact = generateTsCompact();
        LocalDateTime now = LocalDateTime.now();

        // 创建扫描批次记录
        ScanRun scanRun = new ScanRun();
        scanRun.setTsCompact(tsCompact);
        scanRun.setGeneratedAt(now);
        scanRun.setConfigCount(configFileCount);
        scanRun.setSource("api");
        scanRun.setIsLatest(1);
        scanRun.setStatus("RUNNING");
        scanRun.setProcessedCount(0);
        scanRun.setTotalCount(configFileCount);
        scanRun.setCreatedAt(now);

        // 取消之前的最新标记
        scanRunMapper.update(null,
                new com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper<ScanRun>()
                        .eq(ScanRun::getIsLatest, 1)
                        .set(ScanRun::getIsLatest, 0));

        scanRunMapper.insert(scanRun);

        // 初始化进度
        ScanProgress progress = new ScanProgress(scanRun.getId(), "RUNNING", 0, configFileCount, "");
        progress.setTotal(configFileCount);
        SCAN_PROGRESS.put(scanRun.getId(), progress);

        // 异步执行 Python 分析脚本
        final Long scanRunId = scanRun.getId();
        final String finalTargetDate = targetDate;

        executeScanAsync(scanRunId, finalTargetDate);

        return Map.of(
                "scanRunId", scanRun.getId(),
                "configCount", configFileCount,
                "status", "RUNNING",
                "generatedAt", now.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        );
    }

    /**
     * 异步执行扫描
     */
    @Async
    public void executeScanAsync(Long scanRunId, String configDate) {
        try {
            PythonAnalyzer.AnalyzeResult result = pythonAnalyzer.execute(configDate);

            // 更新批次状态到数据库
            ScanRun updateRun = new ScanRun();
            updateRun.setId(scanRunId);
            if (result.isSuccess()) {
                updateRun.setStatus("COMPLETED");
                updateRun.setProcessedCount(result.getSuccessCount());
            } else {
                updateRun.setStatus("FAILED");
                updateRun.setProcessedCount(result.getSuccessCount());
            }
            scanRunMapper.updateById(updateRun);

            // 更新内存进度
            ScanProgress progress = SCAN_PROGRESS.get(scanRunId);
            if (progress != null) {
                progress.setStatus(result.isSuccess() ? "COMPLETED" : "FAILED");
                progress.setProcessed(result.getSuccessCount());
                progress.setMessage(result.getMessage());
            }

            log.info("扫描完成: scanRunId={}, result={}", scanRunId, result);

        } catch (Exception e) {
            log.error("扫描执行失败: scanRunId={}", scanRunId, e);

            // 更新数据库状态
            ScanRun updateRun = new ScanRun();
            updateRun.setId(scanRunId);
            updateRun.setStatus("FAILED");
            scanRunMapper.updateById(updateRun);

            // 更新内存进度
            ScanProgress progress = SCAN_PROGRESS.get(scanRunId);
            if (progress != null) {
                progress.setStatus("FAILED");
                progress.setMessage(e.getMessage());
            }
        }
    }

    /**
     * 扫描批次列表
     */
    public Map<String, Object> listScans(Map<String, Object> params) {
        Map<String, Object> pageMap = (Map<String, Object>) params.get("page");
        int pageNum = pageMap != null ? (int) pageMap.get("pageNum") : 1;
        int pageSize = pageMap != null ? (int) pageMap.get("pageSize") : 10;

        Page<ScanRun> page = scanRunMapper.selectPage(
                new Page<>(pageNum, pageSize),
                new LambdaQueryWrapper<ScanRun>()
                        .orderByDesc(ScanRun::getGeneratedAt)
        );

        return Map.of(
                "list", page.getRecords(),
                "total", page.getTotal(),
                "pageNum", pageNum,
                "pageSize", pageSize
        );
    }

    /**
     * 获取最新扫描批次
     */
    public ScanRun getLatestScanRun() {
        return scanRunMapper.selectOne(
                new LambdaQueryWrapper<ScanRun>()
                        .eq(ScanRun::getIsLatest, 1)
                        .orderByDesc(ScanRun::getGeneratedAt)
                        .last("LIMIT 1")
        );
    }

    /**
     * 获取扫描批次
     */
    public ScanRun getScanRun(Long scanRunId) {
        return scanRunMapper.selectById(scanRunId);
    }

    /**
     * 获取扫描进度
     */
    public Map<String, Object> getScanProgress(Long scanRunId) {
        ScanProgress progress = SCAN_PROGRESS.get(scanRunId);
        if (progress == null) {
            // 内存中无记录，从数据库查询
            ScanRun scanRun = scanRunMapper.selectById(scanRunId);
            if (scanRun == null) {
                return Map.of("status", "NOT_FOUND");
            }
            return Map.of(
                    "processed", scanRun.getProcessedCount() != null ? scanRun.getProcessedCount() : 0,
                    "total", scanRun.getTotalCount() != null ? scanRun.getTotalCount() : 0,
                    "status", scanRun.getStatus() != null ? scanRun.getStatus() : "UNKNOWN"
            );
        }

        return Map.of(
                "processed", progress.getProcessed(),
                "total", progress.getTotal(),
                "status", progress.getStatus(),
                "message", progress.getMessage() != null ? progress.getMessage() : ""
        );
    }

    /**
     * 生成批次号
     */
    private String generateTsCompact() {
        return LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-"
                + String.format("%06d", (int) (System.currentTimeMillis() % 1000000));
    }

    /**
     * 扫描进度
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    private static class ScanProgress {
        private Long scanRunId;
        private String status;
        private int processed = 0;
        private int total = 0;
        private String message;
    }
}