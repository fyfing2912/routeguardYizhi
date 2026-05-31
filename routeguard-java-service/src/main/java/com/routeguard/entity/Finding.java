package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 稽核问题 (Finding)
 * cm_res_routeguard_finding
 */
@Data
@TableName("cm_res_routeguard_finding")
public class Finding {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long scanRunId;

    /** 问题指纹（用于老化追踪） */
    private String fingerprint;

    private String rule;

    /** 问题标题（非数据库字段） */
    @TableField(exist = false)
    private String title;

    private String severity;  // critical, high, medium, low

    private String scope;  // link, domain, single

    private String deviceKey;

    private String deviceName;

    private String processKey;

    private String processKind;

    private String processId;

    /** 接口名 */
    @TableField("interface")
    private String interfaceName;

    /** pair: {a_*, z_*} 链路两端信息 */
    private String pair;

    private String message;

    /** evidence: [{type, value}] */
    private String evidence;

    /** 处置状态 */
    @TableField(exist = false)
    private String status;

    /** 老化状态 */
    @TableField(exist = false)
    private FindingState findingState;
}