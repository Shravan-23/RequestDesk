import { NextResponse } from "next/server";
import { AppError, errorBody } from "@/lib/errors";
import { ZodError } from "zod";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function handleRouteError(err: unknown) {
  if (err instanceof AppError) {
    return NextResponse.json(errorBody(err), { status: err.status });
  }

  if (err instanceof ZodError) {
    const appErr = new AppError(
      400,
      "VALIDATION_ERROR",
      "Request body failed validation.",
      err.flatten(),
    );
    return NextResponse.json(errorBody(appErr), { status: 400 });
  }

  console.error(err);
  const appErr = new AppError(
    500,
    "INTERNAL_ERROR",
    "Something went wrong on the server.",
  );
  return NextResponse.json(errorBody(appErr), { status: 500 });
}
