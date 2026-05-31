package com.routeguard.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.routeguard.entity.Device;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

/**
 * 设备 Mapper
 */
@Mapper
public interface DeviceMapper extends BaseMapper<Device> {

    @Select("SELECT d.*, " +
            "  (SELECT COUNT(*) FROM cm_res_routeguard_finding f WHERE f.scan_run_id = d.scan_run_id AND f.device_key = d.device_key) as findingCount " +
            "FROM cm_res_routeguard_device d " +
            "WHERE d.scan_run_id = #{scanRunId} " +
            "ORDER BY findingCount DESC")
    List<Device> selectByScanRunIdWithFindings(@Param("scanRunId") Long scanRunId);
}