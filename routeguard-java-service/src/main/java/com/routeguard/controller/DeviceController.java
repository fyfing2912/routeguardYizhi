package com.routeguard.controller;

import com.routeguard.dto.ApiResponse;
import com.routeguard.service.DeviceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/**
 * 设备管理 Controller
 * 基础路径: /api/rg/audit/devices
 */
@RestController
@RequestMapping("/api/rg/audit/devices")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceService deviceService;

    /**
     * 设备列表
     */
    @PostMapping("/list")
    public ApiResponse<Map<String, Object>> list(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = deviceService.listDevices(params);
        return ApiResponse.success(result);
    }

    /**
     * 设备详情（含配置全文）
     */
    @GetMapping("/{deviceId}")
    public ApiResponse<Map<String, Object>> getDevice(@PathVariable String deviceId,
                                                       @RequestParam(required = false) Boolean highlight,
                                                       @RequestParam(required = false) Long scanRunId) {
        Map<String, Object> detail = deviceService.getDeviceDetail(deviceId, scanRunId, highlight);
        return ApiResponse.success(detail);
    }

    /**
     * 路由对象列表
     */
    @PostMapping("/route-objects")
    public ApiResponse<Map<String, Object>> listRouteObjects(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = deviceService.listRouteObjects(params);
        return ApiResponse.success(result);
    }

    /**
     * 路由对象详情
     */
    @GetMapping("/route-objects/{id}")
    public ApiResponse<Map<String, Object>> getRouteObject(@PathVariable String id) {
        Map<String, Object> result = deviceService.getRouteObjectDetail(id);
        return ApiResponse.success(result);
    }

    /**
     * 上传配置文件
     */
    @PostMapping("/upload")
    public ApiResponse<Map<String, Object>> upload(@RequestParam("file") MultipartFile[] files) {
        Map<String, Object> result = deviceService.uploadConfigs(files);
        return ApiResponse.success("上传成功", result);
    }

    /**
     * 删除设备
     */
    @PostMapping("/delete")
    public ApiResponse<Void> delete(@RequestBody Map<String, String> params) {
        String deviceKey = params.get("deviceKey");
        deviceService.deleteDevice(deviceKey);
        return ApiResponse.success(null);
    }
}