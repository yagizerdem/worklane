export function toFieldErrors(message?: string) {
  return message ? [{ message }] : undefined;
}
