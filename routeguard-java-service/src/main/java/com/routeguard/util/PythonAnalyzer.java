package com.routeguard.util;

import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Python 配置分析脚本调用器
 * 集成 RouteGuard 原生的 analyze_configs.py
 *
 * 原脚本工作方式:
 * - 通过环境变量 DATA_MODE=db 控制数据库双写
 * - 通过 RG_DB_DSN 配置数据库连接
 * - 自动读取 configfiles/{今天日期}/ 目录下的配置文件
 * - 生成 data/*.js 静态文件 + 写入 MySQL
 */
@Component
@Slf4j
public class PythonAnalyzer {

    @Value("${routeguard.analyzer.script-path:/Users/fuyingfei/Documents/work_projects/routeguard/scripts/analyze_configs.py}")
    private String scriptPath;

    @Value("${routeguard.analyzer.config-dir:/Users/fuyingfei/Documents/work_projects/routeguard}")
    private String baseDir;

    @Value("${routeguard.analyzer.timeout.full-scan:120000}")
    private long fullScanTimeout;

    @Value("${routeguard.analyzer.retry.max-attempts:2}")
    private int maxRetries;

    @Value("${spring.datasource.url:jdbc:mysql://192.168.5.186:3306/res_rg}")
    private String dbUrl;

    @Value("${spring.datasource.username:root}")
    private String dbUsername;

    @Value("${spring.datasource.password:}")
    private String dbPassword;

    private static final Pattern ANALYZED_PATTERN = Pattern.compile("analyzed\\s+(.+)");
    private static final Pattern SKIP_PATTERN = Pattern.compile("跳过分析");
    private static final Pattern DB_WRITE_PATTERN = Pattern.compile("DB 双写完成");

    /**
     * 执行配置分析
     *
     * @param configDate 配置日期（格式：YYYYMMDD），为 null 时使用当天
     * @return 分析结果
     */
    public AnalyzeResult execute(String configDate) {
        int attempts = 0;
        while (attempts <= maxRetries) {
            try {
                return doExecute(configDate);
            } catch (Exception e) {
                attempts++;
                log.warn("分析执行失败 (attempt {}/{}): {}", attempts, maxRetries + 1, e.getMessage());

                if (attempts > maxRetries) {
                    return AnalyzeResult.error("Max retries exceeded: " + e.getMessage());
                }

                // 递增等待
                try {
                    Thread.sleep(attempts * 5000L);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    return AnalyzeResult.error("Interrupted");
                }
            }
        }
        return AnalyzeResult.error("Unknown error");
    }

    /**
     * 实际执行
     */
    private AnalyzeResult doExecute(String configDate) throws Exception {
        // 确定配置日期
        String targetDate = configDate != null ? configDate
                : LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        log.info("开始执行配置分析: configDate={}, baseDir={}", targetDate, baseDir);

        // 检查配置目录是否存在
        Path configDir = Paths.get(baseDir, "configfiles", targetDate);
        if (!Files.exists(configDir)) {
            return AnalyzeResult.error("配置文件目录不存在: " + configDir);
        }

        // 检查是否有配置文件
        long fileCount = Files.list(configDir)
                .filter(p -> p.toString().endsWith(".cfg") || p.toString().endsWith(".txt") || p.toString().endsWith(".conf"))
                .count();
        if (fileCount == 0) {
            return AnalyzeResult.error("配置目录为空: " + configDir);
        }

        // 构建环境变量
        Map<String, String> env = new HashMap<>(System.getenv());
        env.put("DATA_MODE", "db");
        env.put("RG_DB_DSN", buildDbDsn());
        env.put("ROUTEGUARD_CITY", "");  // 清空，使用文件中的城市定义

        // 执行脚本
        ProcessBuilder pb = new ProcessBuilder("python3", scriptPath);
        pb.environment().putAll(env);
        pb.directory(new File(baseDir));
        pb.redirectErrorStream(true);

        log.info("执行命令: python3 {} (目录: {})", scriptPath, baseDir);

        Process process = pb.start();

        // 用于跟踪进度
        final AtomicInteger analyzedCount = new AtomicInteger(0);

        // 读取输出
        StringBuilder output = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
                log.debug("[PYTHON] {}", line);

                // 解析处理进度
                Matcher matcher = ANALYZED_PATTERN.matcher(line);
                if (matcher.find()) {
                    int count = analyzedCount.incrementAndGet();
                    log.info("已分析 {}/{} 台设备: {}", count, fileCount, matcher.group(1));
                }

                // 检查是否跳过
                if (SKIP_PATTERN.matcher(line).find()) {
                    log.info("配置文件无变化，跳过分析");
                    return AnalyzeResult.success(0, (int) fileCount);
                }

                // 检查数据库双写完成
                if (DB_WRITE_PATTERN.matcher(line).find()) {
                    log.info("数据库双写完成");
                }
            }
        }

        // 等待进程结束
        boolean finished = process.waitFor(fullScanTimeout, TimeUnit.MILLISECONDS);
        if (!finished) {
            process.destroyForcibly();
            return AnalyzeResult.timeout();
        }

        int exitCode = process.exitValue();
        log.info("分析完成: exitCode={}, analyzed={}", exitCode, analyzedCount.get());

        if (exitCode != 0) {
            // 检查是否是"无变化"导致的正常退出
            String outputStr = output.toString();
            if (outputStr.contains("无变化")) {
                return AnalyzeResult.success(analyzedCount.get(), (int) fileCount);
            }
            return AnalyzeResult.error("Script failed with exit code " + exitCode + ": " + outputStr);
        }

        return AnalyzeResult.success(analyzedCount.get(), (int) fileCount);
    }

    /**
     * 构建数据库连接字符串
     */
    private String buildDbDsn() {
        // 从 JDBC URL 解析数据库连接信息
        // jdbc:mysql://192.168.5.186:3306/res_rg -> mysql+pymysql://root:密码@192.168.5.186:3306/res_rg
        String dsn = dbUrl
                .replace("jdbc:mysql://", "mysql+pymysql://")
                .replace(":3306/", ":3306/");
        return dsn;
    }

    /**
     * 检查配置目录
     */
    public boolean checkConfigDir(String configDate) {
        String targetDate = configDate != null ? configDate
                : LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        Path configDir = Paths.get(baseDir, "configfiles", targetDate);
        return Files.exists(configDir);
    }

    /**
     * 获取配置目录下的文件数
     */
    public int getConfigFileCount(String configDate) {
        String targetDate = configDate != null ? configDate
                : LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        Path configDir = Paths.get(baseDir, "configfiles", targetDate);
        try {
            if (!Files.exists(configDir)) {
                return 0;
            }
            return (int) Files.list(configDir)
                    .filter(p -> p.toString().endsWith(".cfg") || p.toString().endsWith(".txt") || p.toString().endsWith(".conf"))
                    .count();
        } catch (Exception e) {
            log.error("获取配置文件数量失败", e);
            return 0;
        }
    }

    /**
     * 分析结果
     */
    @Data
    public static class AnalyzeResult {
        private boolean success;
        private String message;
        private int successCount;
        private int totalCount;
        private ErrorType errorType;

        public enum ErrorType {
            NONE,
            TIMEOUT,
            MEMORY_ERROR,
            SCRIPT_ERROR,
            OUTPUT_ERROR,
            NO_CHANGES
        }

        public static AnalyzeResult success(int successCount, int totalCount) {
            AnalyzeResult result = new AnalyzeResult();
            result.success = true;
            result.successCount = successCount;
            result.totalCount = totalCount;
            result.errorType = ErrorType.NONE;
            return result;
        }

        public static AnalyzeResult noChanges(int totalCount) {
            AnalyzeResult result = new AnalyzeResult();
            result.success = true;
            result.successCount = 0;
            result.totalCount = totalCount;
            result.message = "配置文件无变化，跳过分析";
            result.errorType = ErrorType.NO_CHANGES;
            return result;
        }

        public static AnalyzeResult error(String message) {
            AnalyzeResult result = new AnalyzeResult();
            result.success = false;
            result.message = message;
            result.errorType = ErrorType.SCRIPT_ERROR;
            return result;
        }

        public static AnalyzeResult timeout() {
            AnalyzeResult result = new AnalyzeResult();
            result.success = false;
            result.message = "Analysis timeout";
            result.errorType = ErrorType.TIMEOUT;
            return result;
        }

        public boolean isSuccess() {
            return success;
        }

        public boolean isRetryable() {
            return errorType == ErrorType.TIMEOUT || errorType == ErrorType.MEMORY_ERROR;
        }
    }
}