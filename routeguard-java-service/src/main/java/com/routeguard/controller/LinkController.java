package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.service.LinkService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 链路管理 Controller
 * 基础路径: /api/rg/audit/links
 */
@RestController
@RequestMapping("/api/rg/audit/links")
@RequiredArgsConstructor
public class LinkController {

    private final LinkService linkService;

    /**
     * 链路列表
     */
    @PostMapping("/list")
    public ApiResponse<Map<String, Object>> list(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = linkService.listLinks(params);
        return ApiResponse.success(result);
    }

    /**
     * 链路详情
     */
    @GetMapping("/{linkId}")
    public ApiResponse<Map<String, Object>> getLink(@PathVariable Long linkId) {
        Map<String, Object> link = linkService.getLinkDetail(linkId);
        return ApiResponse.success(link);
    }
}