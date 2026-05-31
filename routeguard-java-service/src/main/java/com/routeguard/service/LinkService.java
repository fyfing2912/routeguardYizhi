package com.routeguard.service;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.routeguard.entity.Link;
import com.routeguard.entity.ScanRun;
import com.routeguard.mapper.LinkMapper;
import com.routeguard.mapper.ScanRunMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * 链路管理 Service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LinkService {

    private final LinkMapper linkMapper;
    private final ScanRunMapper scanRunMapper;

    /**
     * 链路列表
     */
    public Map<String, Object> listLinks(Map<String, Object> params) {
        Long scanRunId = params.get("scanRunId") != null
                ? Long.valueOf(params.get("scanRunId").toString()) : null;
        String riskLevel = (String) params.get("riskLevel");
        Boolean crossProcess = (Boolean) params.get("crossProcess");

        Map<String, Object> pageMap = (Map<String, Object>) params.get("page");
        int pageNum = pageMap != null ? (int) pageMap.get("pageNum") : 1;
        int pageSize = pageMap != null ? (int) pageMap.get("pageSize") : 10;

        // 获取扫描批次
        if (scanRunId == null) {
            ScanRun latestScan = scanRunMapper.selectOne(
                    new LambdaQueryWrapper<ScanRun>()
                            .eq(ScanRun::getIsLatest, 1)
                            .last("LIMIT 1")
            );
            if (latestScan != null) {
                scanRunId = latestScan.getId();
            }
        }

        LambdaQueryWrapper<Link> wrapper = new LambdaQueryWrapper<>();
        if (scanRunId != null) {
            wrapper.eq(Link::getScanRunId, scanRunId);
        }
        if (riskLevel != null && !riskLevel.isEmpty()) {
            wrapper.eq(Link::getRiskLevel, riskLevel);
        }
        wrapper.eq(Link::getIsReal, 1); // 只显示真实链路

        Page<Link> page = linkMapper.selectPage(new Page<>(pageNum, pageSize), wrapper);

        // 处理链路属性，判断是否跨进程
        List<Map<String, Object>> list = new ArrayList<>();
        for (Link link : page.getRecords()) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", link.getId());
            item.put("linkKey", link.getLinkKey());
            item.put("subnet", link.getSubnet());
            item.put("circuitName", link.getCircuitName());
            item.put("aDevice", link.getADevice());
            item.put("aIntf", link.getAIntf());
            item.put("zDevice", link.getZDevice());
            item.put("zIntf", link.getZIntf());
            item.put("riskLevel", link.getRiskLevel());
            item.put("attrs", link.getAttrs());

            // 判断是否跨进程
            boolean isCrossProcess = false;
            if (link.getAttrs() != null) {
                try {
                    JSONObject attrs = JSON.parseObject(link.getAttrs());
                    String aKind = attrs.getString("a_kind");
                    String zKind = attrs.getString("z_kind");
                    String aPid = attrs.getString("a_process_id");
                    String zPid = attrs.getString("z_process_id");

                    if (aKind != null && zKind != null && aPid != null && zPid != null) {
                        isCrossProcess = !(aKind.equals(zKind) && aPid.equals(zPid));
                    }
                } catch (Exception e) {
                    log.warn("解析链路属性失败: {}", link.getLinkKey(), e);
                }
            }
            item.put("crossProcess", isCrossProcess);

            // 按跨进程筛选
            if (crossProcess != null && crossProcess != isCrossProcess) {
                continue;
            }

            list.add(item);
        }

        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "pageNum", pageNum,
                "pageSize", pageSize
        );
    }

    /**
     * 链路详情
     */
    public Map<String, Object> getLinkDetail(Long linkId) {
        Link link = linkMapper.selectById(linkId);
        if (link == null) {
            return Collections.emptyMap();
        }

        Map<String, Object> detail = new HashMap<>();
        detail.put("id", link.getId());
        detail.put("linkKey", link.getLinkKey());
        detail.put("subnet", link.getSubnet());
        detail.put("circuitName", link.getCircuitName());
        detail.put("aDevice", link.getADevice());
        detail.put("aIntf", link.getAIntf());
        detail.put("zDevice", link.getZDevice());
        detail.put("zIntf", link.getZIntf());
        detail.put("riskLevel", link.getRiskLevel());

        // 解析属性
        if (link.getAttrs() != null) {
            try {
                detail.put("attrs", JSON.parseObject(link.getAttrs()));
            } catch (Exception e) {
                detail.put("attrs", Collections.emptyMap());
            }
        }

        return detail;
    }
}