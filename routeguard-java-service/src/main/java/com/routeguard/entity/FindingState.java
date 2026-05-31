package com.routeguard.entity;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * 问题老化状态
 * cm_res_routeguard_finding_state
 */
@Data
public class FindingState {
    private String fingerprint;
    private String rule;
    private LocalDateTime firstSeen;
    private LocalDateTime lastSeen;
    private Integer seenRuns;
}