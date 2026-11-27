// Vercel serverless function: keeps SERPAPI_KEY on the server.
export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey) {
    return response.status(503).json({ error: 'Live product search is not configured.' })
  }

  const query = String(request.query.q || '').trim()
  const maxPrice = Number(request.query.maxPrice)
  if (!query) {
    return response.status(400).json({ error: 'A product query is required.' })
  }

  try {
    const url = new URL('https://serpapi.com/search.json')
    url.searchParams.set('engine', 'google_shopping')
    url.searchParams.set('q', query)
    url.searchParams.set('gl', 'in')
    url.searchParams.set('hl', 'en')
    url.searchParams.set('api_key', apiKey)

    const providerResponse = await fetch(url)
    if (!providerResponse.ok) {
      throw new Error(`The provider rejected the request (${providerResponse.status}).`)
    }

    const payload = await providerResponse.json()
    const items = (payload.shopping_results || [])
      .map((item, index) => ({
        id: item.product_id || `live-${index}`,
        name: item.title,
        merchant: item.source || 'Merchant offer',
        price: Number(item.extracted_price),
        rating: Number(item.rating) || 0,
        reviews: Number(item.reviews) || 0,
        category: 'Live offers',
        image: item.thumbnail,
        url: item.product_link,
        note: item.snippet || 'Current product listing returned by the search provider.',
      }))
      .filter((item) => item.name && Number.isFinite(item.price))
      .filter((item) => !maxPrice || item.price <= maxPrice)

    return response.status(200).json({ items })
  } catch (error) {
    return response.status(502).json({ error: error.message || 'Live product search failed.' })
  }
}
