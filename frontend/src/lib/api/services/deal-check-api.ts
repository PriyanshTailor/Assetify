import { createApiService, proposed } from "../service-factory";
export const dealCheckApi = createApiService({ create: proposed("POST", "authenticated owner", ["deal_checks"]), detail: proposed("GET", "record owner only", ["deal_checks", "deal_check_findings"]), report: proposed("GET", "record owner only", ["deal_checks", "deal_check_findings"]) });
