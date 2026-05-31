package com.routeguard.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.routeguard.entity.ScanRun;
import org.apache.ibatis.annotations.Mapper;

/**
 * 扫描批次 Mapper
 */
@Mapper
public interface ScanRunMapper extends BaseMapper<ScanRun> {
}