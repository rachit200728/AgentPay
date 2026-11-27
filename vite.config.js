import { defineConfig, loadEnv } from 'vite'

function productSearchApi(apiKey) {
  return {
    name: 'agentpay-product-search',
    configureServer(server) {
      server.middlewares.use('/api/products', async (request, response) => {
        response.setHeader('Content-Type', 'application/json')
        if (!apiKey) {
          response.statusCode = 503
          response.end(JSON.stringify({ error: 'Live product search is not configured.' }))
          return
        }
        try {
          const incoming = new URL(request.url, 'http://localhost')
          const query = incoming.searchParams.get('q')?.trim()
          const maxPrice = Number(incoming.searchParams.get('maxPrice'))
          if (!query) {
            response.statusCode = 400
            response.end(JSON.stringify({ error: 'A product query is required.' }))
            return
          }
          const url = new URL('https://serpapi.com/search.json')
          url.searchParams.set('engine', 'google_shopping')
          url.searchParams.set('q', query)
          url.searchParams.set('gl', 'in')
          url.searchParams.set('hl', 'en')
          url.searchParams.set('api_key', apiKey)
          const providerResponse = await fetch(url)
          if (!providerResponse.ok) throw new Error(`The provider rejected the request (${providerResponse.status}).`)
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
          response.end(JSON.stringify({ items }))
        } catch (error) {
          response.statusCode = 502
          response.end(JSON.stringify({ error: error.message || 'Live product search failed.' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [productSearchApi(env.SERPAPI_KEY)] }
})
