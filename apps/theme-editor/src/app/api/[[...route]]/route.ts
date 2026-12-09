import { createApi } from '../../../server/api';
import { getStore } from '../../../server/db';

/** Every /api request goes to the Hono app. SQLite needs the Node runtime. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const api = createApi(getStore);
const handle = (request: Request) => api.fetch(request);

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
