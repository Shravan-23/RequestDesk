import { handleRouteError, jsonOk } from "@/lib/api";
import { addNote } from "@/lib/requests";
import { serializeRequest } from "@/lib/serialize";
import { noteSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = noteSchema.parse(body);
    const updated = await addNote(id, input.body, input.author);
    return jsonOk({ data: serializeRequest(updated) }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
