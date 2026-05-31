package com.routeguard;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * RouteGuard 企业版后端服务启动类
 */
@SpringBootApplication
@MapperScan("com.routeguard.mapper")
public class RouteGuardApplication {

    public static void main(String[] args) {
        SpringApplication.run(RouteGuardApplication.class, args);
    }
}