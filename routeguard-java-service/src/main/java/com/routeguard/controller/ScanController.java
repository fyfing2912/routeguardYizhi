package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.dto.PageRequest;
import com.routeguard.entity.ScanRun;
import com.routeguard.service.ScanService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 扫描管理 Controller
 * 基础路径: /api/rg/audit/scans
 */
@RestController
@RequestMapping("/api/rg/audit/scans")
@RequiredArgsConstructor
public class ScanController {

    private final ScanService scanService;

    /**
     * 触发扫描分析
     */
    @PostMapping
    public ApiResponse<Map<String, Object>> triggerScan(@RequestBody(required = false) Map<String, String> params) {
        String configDate = params != null ? params.get("configDate") : null;
        Map<String, Object> result = scanService.triggerScan(configDate);
        return ApiResponse.success(result);
    }

    /**
     * 扫描批次列表
     */
    @PostMapping("/list")
    public ApiResponse<Map<String, Object>> list(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = scanService.listScans(params);
        return ApiResponse.success(result);
    }

    /**
     * 获取最新扫描结果
     */
    @GetMapping("/latest")
    public ApiResponse<ScanRun> getLatest() {
        ScanRun scanRun = scanService.getLatestScanRun();
        return ApiResponse.success(scanRun);
    }

    /**
     * 获取扫描批次详情
     */
    @GetMapping("/{scanRunId}")
    public ApiResponse<ScanRun> getScanRun(@PathVariable Long scanRunId) {
        ScanRun scanRun = scanService.getScanRun(scanRunId);
        return ApiResponse.success(scanRun);
    }

    /**
     * 获取扫描进度
     */
    @GetMapping("/{scanRunId}/progress")
    public ApiResponse<Map<String, Object>> getProgress(@PathVariable Long scanRunId) {
        Map<String, Object> progress = scanService.getScanProgress(scanRunId);
        return ApiResponse.success(progress);
    }
}