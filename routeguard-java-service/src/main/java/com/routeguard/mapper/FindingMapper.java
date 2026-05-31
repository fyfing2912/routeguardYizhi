package com.routeguard.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.routeguard.entity.Finding;
import org.apache.ibatis.annotations.Mapper;

/**
 * 稽核问题 Mapper
 */
@Mapper
public interface FindingMapper extends BaseMapper<Finding> {
}