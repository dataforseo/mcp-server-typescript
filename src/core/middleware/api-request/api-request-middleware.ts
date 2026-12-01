export interface ApiRequestMiddlewareContext {
  method: string;
  path: string;
  body: string | undefined;
}

export interface ApiRequestMiddlewareResult {
  path?: string;
  body: string | undefined;
  warnings: string[];
}

/**
 * Pre-request middleware for api_request. Each middleware may rewrite the path
 * and/or body and emit warnings that are prepended to the tool response.
 */
export interface ApiRequestMiddleware {
  readonly name: string;
  apply(ctx: ApiRequestMiddlewareContext): ApiRequestMiddlewareResult;
}
