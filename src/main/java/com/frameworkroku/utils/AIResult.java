package com.frameworkroku.utils;

public class AIResult {
    private final boolean passed;
    private final String reason;

    public AIResult(boolean passed, String reason) {
        this.passed = passed;
        this.reason = reason;
    }

    public boolean isPassed() {
        return passed;
    }

    public String getReason() {
        return reason;
    }
}
