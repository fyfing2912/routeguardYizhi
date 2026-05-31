package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;

/**
 * 互联链路
 * cm_res_routeguard_link
 */
@Data
@TableName("cm_res_routeguard_link")
public class Link {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long scanRunId;

    private String linkKey;

    private String subnet;

    private String circuitName;

    private String aDevice;

    private String aIntf;

    private String zDevice;

    private String zIntf;

    private Integer isReal;

    /** critical, high, medium, low */
    private String riskLevel;

    /** JSON: {a_kind, a_process_id, z_kind, z_process_id, a_cost, z_cost, a_bfd, z_bfd, ...} */
    private String attrs;

    /** 是否跨进程（非数据库字段） */
    @TableField(exist = false)
    private Boolean crossProcess;
}