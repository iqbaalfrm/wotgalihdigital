export async function safeQuery<T>(
  query: Promise<T>,
  fallback: T,
  label: string
): Promise<T> {
  try {
    return await query;
  } catch (error) {
    console.error(`[safeQuery:${label}]`, error);
    return fallback;
  }
}
