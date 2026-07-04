/**
 * Prompts templates library for Google Gemini API execution in the Vendor Routing Platform.
 */

/**
 * Builds the prompt for parsing plain English into RoutingConfiguration JSON.
 * 
 * @param {string} instruction - Natural language instruction from user
 * @param {Array<string>} capabilities - Supported capabilities enum list
 * @param {Array<string>} strategies - Supported strategies enum list
 * @returns {string} Prompt string
 */
export const getGenerateConfigPrompt = (instruction, capabilities, strategies) => {
  return `You are a Senior Systems Architect specialized in high-performance Fintech routing.
Your task is to parse a natural language instruction and convert it into a valid JSON object matching the RoutingConfiguration database schema.

Supported Capabilities: ${JSON.stringify(capabilities)}
Supported Routing Strategies: ${JSON.stringify(strategies)}

Instruction:
"${instruction}"

Output JSON Format requirements:
{
  "activeStrategy": "Must be one of the supported Routing Strategies",
  "priorityOrder": ["Array of Vendor names in priority order, if mentioned"],
  "weightedDistribution": {"vendorName": 50, "anotherVendorName": 50}, // percentage weights, must sum to 100 if WEIGHTED
  "latencyThreshold": 2000, // numeric milliseconds, default 2000 if not specified
  "errorThreshold": 5, // numeric error threshold, default 5 if not specified
  "retryCount": 3, // numeric retry count, default 3 if not specified
  "retryDelay": 1000, // numeric retry delay in ms, default 1000 if not specified
  "timeoutOverride": 5000, // numeric timeout in ms, default 5000 if not specified
  "fallbackVendors": ["Array of fallback vendor names, if mentioned"],
  "healthThreshold": 90, // numeric health score threshold (0-100), default 90 if not specified
  "isActive": true
}

Rules:
1. Ensure the output is strictly valid JSON only. Do not include markdown code block formatting (like \`\`\`json).
2. Use sensible defaults for fields not mentioned in the instruction.
3. Validate that 'activeStrategy' maps exactly to one of the supported strategies.
4. Ensure 'weightedDistribution' values sum to 100 if the strategy is WEIGHTED.
5. If the capability is not mentioned in the instruction, leave it empty or default it. Do not generate a fake capability name.

Strictly return the raw JSON object and nothing else.`;
};

/**
 * Builds the prompt for explaining a routing decision.
 * 
 * @param {string} vendor - Selected vendor name
 * @param {string} strategy - Routing strategy applied
 * @param {string} reason - Routing reason log details
 * @param {number} latency - Execution latency in ms
 * @param {number} retryCount - Retries count
 * @returns {string} Prompt string
 */
export const getExplainRoutingPrompt = (vendor, strategy, reason, latency, retryCount) => {
  return `You are a Systems Audit Analyst. Explain why the routing engine selected a particular vendor in a clear, concise, user-friendly manner.

Input metrics:
- Selected Vendor: ${vendor}
- Routing Strategy Applied: ${strategy}
- Latency: ${latency}ms
- Retry Count: ${retryCount}
- System Log Reason: ${reason}

Rules:
1. Keep the explanation under 4 sentences.
2. Be professional and easy for non-technical stakeholders to understand.
3. Explain the trade-offs (e.g. why this vendor was chosen over others due to latency, failures, or weights).
4. Strictly return the text explanation. Do not wrap in JSON or markdown code blocks.`;
};

/**
 * Builds the prompt for advising on the best routing strategy based on vendor performance metrics.
 * 
 * @param {Array<object>} metrics - Array of vendor metrics (name, latency, successRate, errorRate, availability, totalRequests)
 * @param {Array<string>} strategies - Available strategy options
 * @returns {string} Prompt string
 */
export const getRecommendStrategyPrompt = (metrics, strategies) => {
  return `You are an AI Ops Consultant. Analyze the provided vendor metrics and recommend the most suitable routing strategy.

Available Strategies: ${JSON.stringify(strategies)}

Current Vendor Performance Metrics:
${JSON.stringify(metrics, null, 2)}

Recommend the best strategy to optimize traffic.
Consider:
- If latencies are highly volatile, Lowest Latency or Weighted might be best.
- If one vendor is highly stable and others are failing, Priority or Failover might be best.
- If all vendors are healthy and identical, Round Robin or Weighted is best.
- If overall health is highly variable, Health Based is best.

Output Format:
Return a valid JSON object with 'recommendedStrategy' and 'explanation' fields. Do not include markdown code block formatting (like \`\`\`json).

Example response format:
{
  "recommendedStrategy": "LowestLatency",
  "explanation": "Brief explanation why this fits."
}

Strictly return the JSON and nothing else.`;
};

export default {
  getGenerateConfigPrompt,
  getExplainRoutingPrompt,
  getRecommendStrategyPrompt,
};
