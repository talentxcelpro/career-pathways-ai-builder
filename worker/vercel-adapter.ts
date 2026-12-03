import type { VercelRequest, VercelResponse } from '@vercel/node';

export function populateEnv(env: Record<string, unknown>) {
  if (typeof process === 'undefined' || !process.env) return;
  for (const [key, val] of Object.entries(env)) {
    if (typeof val === 'string' && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

export function toWebHandler(
  handler: (req: VercelRequest, res: VercelResponse) => unknown | Promise<unknown>
) {
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const query: Record<string, string | string[]> = {};
    for (const [k, v] of url.searchParams.entries()) {
      if (k in query) {
        const prev = query[k];
        query[k] = Array.isArray(prev) ? [...prev, v] : [prev, v];
      } else {
        query[k] = v;
      }
    }

    const cookies: Record<string, string> = {};
    const cookieHeader = request.headers.get('cookie') || '';
    for (const part of cookieHeader.split(';')) {
      const idx = part.indexOf('=');
      if (idx > 0) {
        cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
      }
    }

    const headersObj: Record<string, string> = {};
    request.headers.forEach((val, key) => {
      headersObj[key.toLowerCase()] = val;
    });

    let body: unknown = undefined;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const ct = (request.headers.get('content-type') || '').toLowerCase();
      const raw = await request.text();
      if (raw) {
        if (ct.includes('application/json')) {
          try {
            body = JSON.parse(raw);
          } catch {
            body = raw;
          }
        } else if (ct.includes('application/x-www-form-urlencoded')) {
          const params = new URLSearchParams(raw);
          const obj: Record<string, string> = {};
          params.forEach((v, k) => {
            obj[k] = v;
          });
          body = obj;
        } else {
          body = raw;
        }
      }
    }

    let statusCode = 200;
    const resHeaders = new Headers();
    let ended = false;
    let bodyChunk: string | Uint8Array | null = null;

    const req = {
      method: request.method,
      url: url.pathname + url.search,
      headers: headersObj,
      query,
      cookies,
      body,
    } as unknown as VercelRequest;

    const res: any = {
      statusCode: 200,
      status(code: number) {
        statusCode = code;
        this.statusCode = code;
        return this;
      },
      setHeader(name: string, value: string | string[]) {
        if (Array.isArray(value)) {
          resHeaders.delete(name);
          for (const v of value) resHeaders.append(name, v);
        } else {
          resHeaders.set(name, String(value));
        }
        return this;
      },
      getHeader(name: string) {
        return resHeaders.get(name) ?? undefined;
      },
      removeHeader(name: string) {
        resHeaders.delete(name);
      },
      json(data: unknown) {
        if (!resHeaders.has('Content-Type')) {
          resHeaders.set('Content-Type', 'application/json; charset=utf-8');
        }
        bodyChunk = JSON.stringify(data);
        ended = true;
        return this;
      },
      send(data: unknown) {
        if (data === undefined || data === null) {
          bodyChunk = '';
        } else if (typeof data === 'string' || data instanceof Uint8Array) {
          bodyChunk = data;
        } else {
          if (!resHeaders.has('Content-Type')) {
            resHeaders.set('Content-Type', 'application/json; charset=utf-8');
          }
          bodyChunk = JSON.stringify(data);
        }
        ended = true;
        return this;
      },
      end(data?: unknown) {
        if (data !== undefined && data !== null && bodyChunk === null) {
          bodyChunk = typeof data === 'string' || data instanceof Uint8Array ? data : String(data);
        }
        ended = true;
        return this;
      },
      redirect(statusOrUrl: number | string, maybeUrl?: string) {
        const code = typeof statusOrUrl === 'number' ? statusOrUrl : 307;
        const loc = typeof statusOrUrl === 'string' ? statusOrUrl : maybeUrl || '/';
        statusCode = code;
        resHeaders.set('Location', loc);
        ended = true;
        return this;
      },
    };

    const result = await handler(req, res);
    if (result instanceof Response) return result;
    if (!ended && res.statusCode) statusCode = res.statusCode;
    return new Response(bodyChunk ?? '', { status: statusCode, headers: resHeaders });
  };
}
