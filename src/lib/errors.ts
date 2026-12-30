import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./api-client";

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>
) {
  if (!(error instanceof ApiError) || !error.fields) return false;
  for (const [field, message] of Object.entries(error.fields)) {
    setError(field as Path<T>, { message });
  }
  return true;
}
