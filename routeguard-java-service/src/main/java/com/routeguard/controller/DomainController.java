package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.service.DomainService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 域内稽核 Controller
 * 基础路径: /api/rg/audit/domain
 */
@RestController
@RequestMapping("/api/rg/audit/domain")
@RequiredArgsConstructor
public class DomainController {

    private final DomainService domainService;

    /**
     * 7.7.1 查询全域对比数据
     * IGP进程参数对比数据
     */
    @PostMapping("/process-comparison")
    public ApiResponse<Map<String, Object>> processComparison(@RequestBody Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        String viewType = (String) params.getOrDefault("viewType", "horizontal");
        String protocol = (String) params.getOrDefault("protocol", "all");
        Map<String, Object> result = domainService.getProcessComparison(scanRunId, viewType, protocol);
        return ApiResponse.success(result);
    }

    /**
     * 7.7.2 查询进程互引关系
     * 进程间 import/export 关系
     */
    @PostMapping("/mutual-relations")
    public ApiResponse<Map<String, Object>> mutualRelations(@RequestBody Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        String deviceId = (String) params.get("deviceId");
        Map<String, Object> result = domainService.getMutualRelations(scanRunId, deviceId);
        return ApiResponse.success(result);
    }

    /**
     * 7.7.3 查询全网重分发流向
     * 重分发边的流式展示
     */
    @PostMapping("/redistribution-flow")
    public ApiResponse<Map<String, Object>> redistributionFlow(@RequestBody Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        String statusFilter = (String) params.getOrDefault("statusFilter", "all");
        String protocol = (String) params.getOrDefault("protocol", "all");
        String groupBy = (String) params.getOrDefault("groupBy", "none");
        Map<String, Object> result = domainService.getRedistributionFlow(scanRunId, statusFilter, protocol, groupBy);
        return ApiResponse.success(result);
    }

    /**
     * 7.7.4 查询域内总览
     * 设备/进程统计信息聚合
     */
    @PostMapping("/overview")
    public ApiResponse<Map<String, Object>> overview(@RequestBody Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        String city = (String) params.get("city");
        Map<String, Object> result = domainService.getOverview(scanRunId, city);
        return ApiResponse.success(result);
    }

    /**
     * 7.7.5 查询OSPF架构
     * Area展示、ABR/ASBR标识
     */
    @PostMapping("/ospf-architecture")
    public ApiResponse<Map<String, Object>> ospfArchitecture(@RequestBody Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        Map<String, Object> result = domainService.getOspfArchitecture(scanRunId);
        return ApiResponse.success(result);
    }

    /**
     * 7.7.6 查询VPN承载推断
     * VPN承载关系推断
     */
    @PostMapping("/vpn-inference")
    public ApiResponse<Map<String, Object>> vpnInference(@RequestBody Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        Map<String, Object> result = domainService.getVpnInference(scanRunId);
        return ApiResponse.success(result);
    }
}