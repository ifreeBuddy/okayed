import { auth } from "@/lib/auth";

const handlers = auth.handler();

type AllParams = { params: Promise<{ all: string[] }> };
type PathHandler = (
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) => Promise<Response>;

function adaptHandler(fn: PathHandler) {
  return async (request: Request, context: AllParams) => {
    const { all } = await context.params;
    return fn(request, { params: Promise.resolve({ path: all }) });
  };
}

export const GET = adaptHandler(handlers.GET);
export const POST = adaptHandler(handlers.POST);
export const PUT = adaptHandler(handlers.PUT);
export const DELETE = adaptHandler(handlers.DELETE);
export const PATCH = adaptHandler(handlers.PATCH);
