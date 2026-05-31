package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.service.RuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 规则管理 Controller
 * 基础路径: /api/rg/audit/rules
 */
@RestController
@RequestMapping("/api/rg/audit/rules")
@RequiredArgsConstructor
public class RuleController {

    private final RuleService ruleService;

    /**
     * 规则列表
     */
    @PostMapping("/list")
    public ApiResponse<Map<String, Object>> list(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = ruleService.listRules(params);
        return ApiResponse.success(result);
    }

    /**
     * 启用/停用规则
     */
    @PostMapping("/config")
    public ApiResponse<Void> configRule(@RequestBody Map<String, Object> params) {
        String ruleId = (String) params.get("ruleId");
        Boolean enabled = (Boolean) params.get("enabled");
        ruleService.configRule(ruleId, enabled);
        return ApiResponse.success(null);
    }

    /**
     * 规则配置示例
     */
    @GetMapping("/{ruleId}/examples")
    public ApiResponse<Map<String, Object>> getExamples(@PathVariable String ruleId) {
        Map<String, Object> examples = ruleService.getRuleExamples(ruleId);
        return ApiResponse.success(examples);
    }

    /**
     * 规则编辑
     */
    @PutMapping("/{ruleId}")
    public ApiResponse<Void> updateRule(@PathVariable String ruleId, @RequestBody Map<String, Object> params) {
        ruleService.updateRule(ruleId, params);
        return ApiResponse.success(null);
    }
}