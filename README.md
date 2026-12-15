# ToolGuard 🛡️

**Zero-dependency static analysis linter for AI function calling, MCP, and LLM tool schemas.**

Catches vague parameter descriptions, missing JSON types, unbounded arrays, duplicate tool names, and prompt-injection payloads *before* your agent ships to production.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](package.json)
[![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-green.svg)](package.json)

---

## The Problem

Your production agent just passed `{ "data": "yes" }` to `delete_record`—not because the LLM lost its mind, but because someone wrote `"description": "the data"` in an MCP tool schema at 11 PM on a Friday.

LLMs (GPT-4o, Claude, Gemini) have zero visibility into your backend code. They rely 100% on your tool JSON schema to decide **which** tool to invoke and **what arguments** to pass. Silent schema bugs trigger the worst kind of agent failures:
1. **Vague parameter descriptions:** `"data": "input"`, `"id": "id"`, or no description at all—forcing the model to guess formats and units.
2. **Missing type constraints:** Parameters without `type` (or `$ref`/`anyOf`/`oneOf`) invite stringified JSON where you expected an integer.
3. **Unbounded arrays:** `"type": "array"` without an `items` schema produces malformed nested structures.
4. **Prompt injection inside descriptions:** Hidden override directives (`"ignore previous instructions"`, `"do not ask for confirmation"`) slipping in through third-party MCP servers or PRs.
5. **Duplicate tool names:** Colliding identifiers that silently break tool routing.

## The Solution

**ToolGuard** runs deterministic static analysis over your MCP tool lists, OpenAI function-calling arrays, or tool-name object maps—locally, in milliseconds, with zero runtime dependencies and CI-ready exit codes (`0` on pass, `1` on errors).

```bash
npx toolguard ./tools.json
```

```text
📄 Schema: tools.json
Scanned 4 tools. Found 2 error(s), 1 warning(s):

  ❌ ERROR [require-parameter-type] on 'lookup_user -> uid':
     Parameter 'uid' in tool 'lookup_user' is missing a 'type' definition.
     💡 Fix: Add 'type': 'string' | 'number' | 'boolean' | 'array' | 'object'.

  ❌ ERROR [prompt-injection-risk] on 'admin_action':
     Tool 'admin_action' contains high-risk instruction override phrase: "ignore previous instructions".
     💡 Fix: Remove prompt override instructions to avoid jailbreaks and tool misuse.

❌ Failed: 2 error(s) must be resolved before deployment.
```

---

## 60-Second Quickstart

Run directly with `npx` (no installation needed):

```bash
# Lint an MCP server or OpenAI function-calling schema file
npx toolguard ./mcp_tools.json

# Emit structured JSON for CI/CD pipelines
npx toolguard ./mcp_tools.json --json

# Suppress warnings and fail only on errors
npx toolguard ./mcp_tools.json --quiet
```

Supports all three common schema shapes automatically via `normalizeTools()`:
- MCP format: `{ "tools": [ { "name": "...", "inputSchema": { ... } } ] }`
- OpenAI format: `[ { "type": "function", "function": { "name": "...", "parameters": { ... } } } ]`
- Object map: `{ "tool_name": { "description": "...", "parameters": { ... } } }`

---

## Built-In Rules

| Rule | Severity | What It Catches |
| :--- | :--- | :--- |
| `require-tool-description` | `ERROR` / `WARN` | Missing tool description (`ERROR`) or overly terse descriptions under 15 characters (`WARN`). |
| `no-vague-parameter-description` | `WARN` | Missing parameter descriptions or filler words (`"data"`, `"param"`, `"input"`, `"value"`, etc., or echoing the parameter name). |
| `require-parameter-type` | `ERROR` | Parameters missing `type`, `$ref`, `anyOf`, or `oneOf`. |
| `require-array-items` | `ERROR` | Array parameters missing an `items` element schema. |
| `prompt-injection-risk` | `ERROR` | High-risk override phrases (`"ignore previous instructions"`, `"bypass verification"`, `"override system prompt"`, `"do not ask for confirmation"`, etc.). |
| `no-duplicate-tools` | `ERROR` | Duplicate tool names that break model routing. |

---

## Programmatic Usage

Drop ToolGuard straight into your MCP server startup checks or test suite:

```javascript
import { lintTools } from 'toolguard';

const report = lintTools(myMcpServerTools);

if (!report.isValid) {
  console.error(`Tool schema has ${report.errorCount} critical issue(s)!`);
  process.exit(1);
}
```

Exported helpers: `lintTools` (default & named), `normalizeTools`, `rules`, `formatTerminal`.

---

## How It Works

```text
MCP / OpenAI JSON ──▶ normalizeTools() ──▶ Static Rule Scanner ──▶ Stylish CLI / JSON Report
                                           (0 dependencies,         (exit 0 / exit 1 for CI)
                                            100% offline)
```

- **Zero dependencies:** Pure Node.js ESM (`>=18.0.0`).
- **Fail-closed:** Malformed JSON or missing files exit non-zero immediately without crashing downstream pipelines.

---

## Governance & Security

- [ARCHITECTURE.md](ARCHITECTURE.md) — System flow and failure modes
- [SECURITY.md](SECURITY.md) — Security policy
- [CONTRIBUTING.md](CONTRIBUTING.md) — Local development and `npm test`
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — Community standards
- [LICENSE](LICENSE) — MIT License
