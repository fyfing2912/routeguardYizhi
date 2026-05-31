package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 扫描批次
 * cm_res_routeguard_scan_run
 */
@Data
@TableName("cm_res_routeguard_scan_run")
public class ScanRun {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 批次时间戳 20260525-010744 */
    private String tsCompact;

    /** 生成时间 */
    private LocalDateTime generatedAt;

    /** 配置数量 */
    private Integer configCount;

    /** 来源 */
    private String source;

    /** 是否最新批次 */
    private Integer isLatest;

    private LocalDateTime createdAt;

    /** 状态: PENDING / RUNNING / COMPLETED / FAILED / PARTIAL_SUCCESS */
    private String status;

    /** 已处理设备数 */
    private Integer processedCount;

    /** 总设备数 */
    private Integer totalCount;
}