# Architecture — ToolGuard

## System Flow

```mermaid
flowchart LR
    MCP_Tool_JSON --> Static_Rule_Scanner --> Stylish_Risk_Report
```

## Deterministic Execution & Failure Modes
- Designed for local-first, low-latency deterministic execution with zero hidden network dependencies.
- Invalid inputs fail closed or return explicit structured error states without crashing the host pipeline.
