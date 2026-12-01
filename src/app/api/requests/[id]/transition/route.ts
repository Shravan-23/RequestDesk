import { handleRouteError, jsonOk } from "@/lib/api";
import { transitionRequest } from "@/lib/requests";
import { serializeRequest } from "@/lib/serialize";
import { transitionSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = transitionSchema.parse(body);
    const updated = await transitionRequest(id, input);
    return jsonOk({ data: serializeRequest(updated) });
  } catch (err) {
    return handleRouteError(err);
  }
}
