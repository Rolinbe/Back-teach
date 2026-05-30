import type { Request, Response, RequestHandler } from "express";

export type HttpMethod = "get" | "post";

export const HttpMethod = {
    GET: "get" as HttpMethod,
    POST: "post" as HttpMethod,
    PATCH: "patch" as HttpMethod,
    DELETE: "delete" as HttpMethod
} as const;

export interface Route {

    getHandler(): RequestHandler;

    getPath(): string;

    getMethod(): HttpMethod;

    getMiddlewares?(): RequestHandler[];
}