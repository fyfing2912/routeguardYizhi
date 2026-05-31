package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 规则配置示例
 * cm_res_routeguard_rule_example
 */
@Data
@TableName("cm_res_routeguard_rule_example")
public class RuleExample {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String ruleId;

    /** 正确配置示例 */
    private String correctExample;

    /** 错误配置示例 */
    private String wrongExample;

    /** 描述说明 */
    private String description;
}