package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;
import java.util.List;

/**
 * 规则定义
 * cm_res_routeguard_rule_definition
 */
@Data
@TableName("cm_res_routeguard_rule_definition")
public class RuleDefinition {

    @TableId(type = IdType.AUTO)
    private String ruleId;

    private String title;

    private String severity;

    /** link, domain, single */
    private String category;

    /** ["isis", "ospf"] 或 ["link"] */
    private String appliesTo;

    private String description;

    /** 规则内容/定义（YAML格式或JSON格式） */
    @TableField(exist = false)
    private String content;

    /** 是否启用（来自 rule_config 表，非 rule_definition 表字段） */
    @TableField(exist = false)
    private Boolean enabled = true;
}