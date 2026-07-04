# AI_USAGE.md

# AI Usage Documentation

## Overview

This project includes an optional **Agentic AI module** that uses the **Google Gemini API** to assist with routing configuration and decision support. The AI functionality is isolated from the core routing engine and does not affect the deterministic routing logic.

---

# AI Services Used in the Project

## Google Gemini API

The following AI-powered features are implemented:

### 1. Generate Routing Configuration

**Endpoint**

```
POST /api/v1/ai/generate-config
```

Converts natural language instructions into a structured routing configuration.

Example:

> "Use Vendor A for 70% traffic and Vendor B for 30%."

Output:

- Routing Strategy
- Vendor Weights
- Priority Order
- Retry Count
- Fallback Vendors
- Threshold Values

---

### 2. Explain Routing Decision

**Endpoint**

```
POST /api/v1/ai/explain-routing
```

Generates a concise explanation describing why a particular vendor was selected for a routing request.

---

### 3. Recommend Routing Strategy

**Endpoint**

```
POST /api/v1/ai/recommend-strategy
```

Analyzes vendor performance metrics (latency, availability, success/failure rates) and recommends the most appropriate routing strategy.

---

# AI Safety

- AI-generated responses are validated before use.
- Core routing decisions remain deterministic and are executed by the routing engine.
- If a Gemini API key is not configured, the application falls back to predefined mock responses, allowing the rest of the system to function normally.

---

# AI Usage During Development

AI-assisted tools were used to support development tasks such as:

- Brainstorming implementation approaches.
- Reviewing code for readability and consistency.
- Improving documentation.
- Drafting example API requests and responses.

All generated code, documentation, and configurations were reviewed, modified where necessary, integrated into the project, and tested manually before submission.

---

# Summary

AI is used in this project in two ways:

1. **As an application feature**, through the optional Google Gemini integration for routing assistance.
2. **As a development aid**, to improve productivity during implementation and documentation, with all outputs reviewed and validated before use.