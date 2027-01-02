import { createApiService, proposed } from "../service-factory";
export const calculatorApi = createApiService({ definitions: proposed("GET", "published definitions", ["financial_tool_definitions"]), calculate: proposed("POST", "authenticated user; server validation", ["financial_tool_definitions", "calculator_runs"]) });
