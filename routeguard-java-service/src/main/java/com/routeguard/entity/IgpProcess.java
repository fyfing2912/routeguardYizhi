package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;

/**
 * IGP 进程节点（拓扑节点来源）
 * cm_res_routeguard_igp_process
 */
@Data
@TableName("cm_res_routeguard_igp_process")
public class IgpProcess {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long scanRunId;

    /** 节点ID: deviceKey/processKind-processId */
    private String nodeId;

    private String deviceKey;

    /** isis 或 ospf */
    private String kind;

    private String processId;

    private String label;

    /** ISIS Level: level-1 / level-2 / level-1-2 */
    @TableField("is_level")
    private String isLevel;

    /** JSON: {interfaces: [...], redistribute: [...]} */
    private String attrs;

    // ===== 以下字段数据库不存在，仅用于内存计算 =====

    /** ISIS SysID */
    @TableField(exist = false)
    private String sysId;

    /** Cost Style: narrow / wide / narrow-compatible / wide-compatible */
    @TableField(exist = false)
    private String costStyle;

    /** 认证方式: none / md5 / hmac-sha256 */
    @TableField(exist = false)
    private String authMode;

    /** OSPF Area ID */
    @TableField(exist = false)
    private String areaId;

    /** 网络类型: broadcast / p2p */
    @TableField(exist = false)
    private String networkType;

    /** 优先级 */
    @TableField(exist = false)
    private Integer priority;
}