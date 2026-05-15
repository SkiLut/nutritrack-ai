export class HttpError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(
    status: number,
    message: string,
    options?: { code?: string; details?: unknown },
  ) {
    super(message);
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new HttpError(400, message, { code: "bad_request", details });
export const unauthorized = (message = "Unauthorized") =>
  new HttpError(401, message, { code: "unauthorized" });
export const forbidden = (message = "Forbidden") =>
  new HttpError(403, message, { code: "forbidden" });
export const notFound = (message = "Not found") =>
  new HttpError(404, message, { code: "not_found" });
export const conflict = (message: string) =>
  new HttpError(409, message, { code: "conflict" });
