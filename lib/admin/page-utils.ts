export type RawSearchParams = Record<string, string | string[] | undefined>

/** Normalises Next.js searchParams (Promise of arrays/strings) into plain strings. */
export async function readParams(
  promise: Promise<RawSearchParams>,
): Promise<Record<string, string | undefined>> {
  const raw = await promise
  const result: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(raw)) {
    result[key] = Array.isArray(value) ? value[0] : value
  }
  return result
}
