import {client} from './client'

type QueryParams = Record<string, unknown>

export async function sanityFetch<T>({
  query,
  params,
}: {
  query: string
  params?: QueryParams
}) {
  const data = params
    ? await client.fetch<T>(query, params)
    : await client.fetch<T>(query)
  return {data}
}

export function SanityLive() {
  return null
}
