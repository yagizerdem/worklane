export function toFieldErrors(messages?: string[]) {
  return messages?.map((message) => ({ message }));
}
