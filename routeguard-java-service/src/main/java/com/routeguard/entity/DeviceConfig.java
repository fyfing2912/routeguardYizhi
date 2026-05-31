package com.routeguard.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.TableField;
import lombok.Data;
import java.util.List;

/**
 * 设备配置全文
 * cm_res_routeguard_device_config
 */
@Data
@TableName("cm_res_routeguard_device_config")
public class DeviceConfig {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long scanRunId;

    private String deviceKey;

    /** JSON: {meta: {...}, lines: [{lineNo, text, categories}]} */
    private String payload;
}