import { AppError } from "../utils/response.js";

export function validate(schema, target = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || target,
        issue: issue.message
      }));
      return next(new AppError(400, "VALIDATION_ERROR", "Invalid request data.", details));
    }
    req[target] = result.data;
    return next();
  };
}
