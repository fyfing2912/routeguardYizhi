package com.routeguard.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.routeguard.entity.RuleDefinition;
import com.routeguard.entity.RuleExample;
import com.routeguard.mapper.RuleDefinitionMapper;
import com.routeguard.mapper.RuleExampleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 规则管理 Service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RuleService {

    private final RuleDefinitionMapper ruleDefinitionMapper;
    private final RuleExampleMapper ruleExampleMapper;

    /**
     * 规则列表
     */
    public Map<String, Object> listRules(Map<String, Object> params) {
        String category = (String) params.get("category");
        Boolean enabled = (Boolean) params.get("enabled");

        Map<String, Object> pageMap = (Map<String, Object>) params.get("page");
        int pageNum = pageMap != null ? (int) pageMap.get("pageNum") : 1;
        int pageSize = pageMap != null ? (int) pageMap.get("pageSize") : 50;

        LambdaQueryWrapper<RuleDefinition> wrapper = new LambdaQueryWrapper<>();
        if (category != null && !category.isEmpty()) {
            wrapper.eq(RuleDefinition::getCategory, category);
        }

        Page<RuleDefinition> page = ruleDefinitionMapper.selectPage(new Page<>(pageNum, pageSize), wrapper);

        // 获取所有启用的规则配置
        // 注意：这里简化处理，实际应该关联 rule_config 表

        return Map.of(
                "items", page.getRecords(),
                "total", page.getTotal(),
                "pageNum", pageNum,
                "pageSize", pageSize
        );
    }

    /**
     * 启用/停用规则
     */
    @Transactional
    public void configRule(String ruleId, Boolean enabled) {
        // 实际应该操作 rule_config 表
        // 这里简化为直接更新 rule_definition 表的某个字段，或记录到 rule_config

        log.info("配置规则: ruleId={}, enabled={}", ruleId, enabled);

        // TODO: 实际实现应该：
        // 1. 插入或更新 rule_config 表
        // 2. 或者在内存/缓存中维护规则启用状态
    }

    /**
     * 获取规则配置示例
     */
    public Map<String, Object> getRuleExamples(String ruleId) {
        RuleExample example = ruleExampleMapper.selectOne(
                new LambdaQueryWrapper<RuleExample>()
                        .eq(RuleExample::getRuleId, ruleId)
        );

        if (example == null) {
            return Map.of(
                    "correctExample", "# 正确配置示例",
                    "wrongExample", "# 错误配置示例"
            );
        }

        return Map.of(
                "correctExample", example.getCorrectExample() != null ? example.getCorrectExample() : "",
                "wrongExample", example.getWrongExample() != null ? example.getWrongExample() : ""
        );
    }

    /**
     * 更新规则定义
     */
    @Transactional
    public void updateRule(String ruleId, Map<String, Object> params) {
        RuleDefinition rule = ruleDefinitionMapper.selectOne(
                new LambdaQueryWrapper<RuleDefinition>()
                        .eq(RuleDefinition::getRuleId, ruleId)
        );

        if (rule == null) {
            throw new RuntimeException("规则不存在: " + ruleId);
        }

        // 更新允许修改的字段
        if (params.containsKey("description")) {
            rule.setDescription((String) params.get("description"));
        }
        if (params.containsKey("severity")) {
            rule.setSeverity((String) params.get("severity"));
        }
        if (params.containsKey("enabled")) {
            // 更新启用状态到 rule_config 或直接更新 rule_definition
            log.info("更新规则启用状态: ruleId={}, enabled={}", ruleId, params.get("enabled"));
        }
        if (params.containsKey("content")) {
            rule.setContent((String) params.get("content"));
        }

        ruleDefinitionMapper.updateById(rule);
        log.info("更新规则: ruleId={}", ruleId);
    }
}