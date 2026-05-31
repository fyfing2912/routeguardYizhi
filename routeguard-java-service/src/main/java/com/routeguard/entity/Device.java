package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;
import java.util.List;

/**
 * 设备主数据
 * cm_res_routeguard_device
 */
@Data
@TableName("cm_res_routeguard_device")
public class Device {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long scanRunId;

    /** 设备唯一标识 */
    private String deviceKey;

    private String deviceName;

    private String vendor;

    private String city;

    private String filename;

    private Integer lineCount;

    private Integer isisCount;

    private Integer ospfCount;

    /** 以下为计算字段，数据库无对应列 */
    @TableField(exist = false)
    private Integer findingCount;

    @TableField(exist = false)
    private Integer riskScore;

    @TableField(exist = false)
    private SeverityCounts severityCounts;

    /**
     * 严重度统计
     */
    @Data
    public static class SeverityCounts {
        private int critical;
        private int high;
        private int medium;
        private int low;
    }
}