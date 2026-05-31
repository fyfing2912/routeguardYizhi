package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.service.TopologyService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 拓扑数据 Controller
 * 基础路径: /api/rg/audit/topology
 */
@RestController
@RequestMapping("/api/rg/audit/topology")
@RequiredArgsConstructor
public class TopologyController {

    private final TopologyService topologyService;

    /**
     * 获取完整拓扑数据
     */
    @PostMapping
    public ApiResponse<Map<String, Object>> getTopology(@RequestBody(required = false) Map<String, Object> params) {
        Long scanRunId = params != null && params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        Map<String, Object> topology = topologyService.getTopology(scanRunId);
        return ApiResponse.success(topology);
    }

    /**
     * 获取拓扑节点
     */
    @PostMapping("/nodes")
    public ApiResponse<Map<String, Object>> getNodes(@RequestBody(required = false) Map<String, Object> params) {
        String deviceId = params != null ? (String) params.get("deviceId") : null;
        Map<String, Object> nodes = topologyService.getNodes(deviceId);
        return ApiResponse.success(nodes);
    }

    /**
     * 获取拓扑边
     */
    @PostMapping("/edges")
    public ApiResponse<Map<String, Object>> getEdges(@RequestBody(required = false) Map<String, Object> params) {
        Boolean crossProcess = params != null ? (Boolean) params.get("crossProcess") : null;
        Map<String, Object> edges = topologyService.getEdges(crossProcess);
        return ApiResponse.success(edges);
    }
}