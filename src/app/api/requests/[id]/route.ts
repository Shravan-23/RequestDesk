import { handleRouteError, jsonOk } from "@/lib/api";
import {
  getRequestOrThrow,
  removeRequest,
  updateRequest,
} from "@/lib/requests";
import { serializeRequest } from "@/lib/serialize";
import { updateRequestSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const request = await getRequestOrThrow(id);
    return jsonOk({ data: serializeRequest(request) });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = updateRequestSchema.parse(body);
    const updated = await updateRequest(id, input);
    return jsonOk({ data: serializeRequest(updated) });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const result = await removeRequest(id);
    return jsonOk({ data: result });
  } catch (err) {
    return handleRouteError(err);
  }
}
