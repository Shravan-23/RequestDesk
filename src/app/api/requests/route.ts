import { handleRouteError, jsonOk } from "@/lib/api";
import { createRequest, listRequests } from "@/lib/requests";
import { serializeRequest } from "@/lib/serialize";
import { createRequestSchema, listQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = Object.fromEntries(searchParams.entries());
    const query = listQuerySchema.parse(raw);
    const result = await listRequests(query);

    return jsonOk({
      data: result.data.map((row) => {
        const { notes: _notes, ...rest } = row;
        return {
          ...serializeRequest(rest),
          noteCount: _notes.length,
        };
      }),
      meta: result.meta,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = createRequestSchema.parse(body);
    const created = await createRequest(input);
    return jsonOk({ data: serializeRequest(created) }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
