package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 稽核数据 Controller
 */
@RestController
@RequestMapping("/api/rg/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;

    /**
     * 看板汇总
     */
    @PostMapping("/summary")
    public ApiResponse<Map<String, Object>> summary(@RequestBody(required = false) Map<String, Object> params) {
        Long scanRunId = params != null && params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        Map<String, Object> result = auditService.getSummary(scanRunId);
        return ApiResponse.success(result);
    }

    /**
     * 问题列表
     */
    @PostMapping("/findings/list")
    public ApiResponse<Map<String, Object>> findingsList(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = auditService.listFindings(params);
        return ApiResponse.success(result);
    }

    /**
     * 问题详情
     */
    @GetMapping("/findings/{id}")
    public ApiResponse<Map<String, Object>> getFinding(@PathVariable Long id) {
        Map<String, Object> finding = auditService.getFindingDetail(id);
        return ApiResponse.success(finding);
    }
}