import { createApiService, proposed } from "../service-factory";
export const scamRadarApi = createApiService({ publishedPatterns: proposed("GET", "published patterns only", ["scam_patterns"]), submitReport: proposed("POST", "authenticated reporter; private by default", ["scam_reports"]), reportStatus: proposed("GET", "report owner only", ["scam_reports"]) });
