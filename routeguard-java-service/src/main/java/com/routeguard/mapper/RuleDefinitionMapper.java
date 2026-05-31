package com.routeguard.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.routeguard.entity.RuleDefinition;
import org.apache.ibatis.annotations.Mapper;

/**
 * 规则定义 Mapper
 */
@Mapper
public interface RuleDefinitionMapper extends BaseMapper<RuleDefinition> {
}