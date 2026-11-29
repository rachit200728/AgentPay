import './style.css'

const demoProducts = [
  { id: 'boat', name: 'boAt Rockerz 450', merchant: 'Demo catalogue', price: 1499, rating: 4.2, reviews: 1842, category: 'Audio', icon: '🎧', color: 'purple', note: 'Wireless headphones for study and music.' },
  { id: 'jbl', name: 'JBL Tune 510BT', merchant: 'Demo catalogue', price: 2999, rating: 4.4, reviews: 930, category: 'Audio', icon: '🎵', color: 'orange', note: 'Lightweight headphones with long battery life.' },
  { id: 'sony', name: 'Sony WH-CH520', merchant: 'Demo catalogue', price: 3990, rating: 4.5, reviews: 711, category: 'Audio', icon: '🎶', color: 'blue', note: 'Comfortable Bluetooth headphones with balanced sound.' },
  { id: 'band', name: 'Mi Smart Band', merchant: 'Demo catalogue', price: 2499, rating: 4.1, reviews: 624, category: 'Wearables', icon: '⌚', color: 'green', note: 'Fitness and sleep tracking for everyday routines.' },
  { id: 'mouse', name: 'Logitech M331', merchant: 'Demo catalogue', price: 1295, rating: 4.3, reviews: 503, category: 'Accessories', icon: '🖱️', color: 'pink', note: 'Quiet wireless mouse for daily work and study.' },
  { id: 'keyboard', name: 'Portronics Key5', merchant: 'Demo catalogue', price: 1699, rating: 4.0, reviews: 248, category: 'Accessories', icon: '⌨️', color: 'yellow', note: 'Compact wireless keyboard for a clean desk.' },
]

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const state = { products: demoProducts, query: '', budget: '', category: 'All', source: 'demo', selected: null, liveMessage: '' }
const app = document.querySelector('#app')

app.innerHTML = `
  <header class="topbar"><a class="brand" href="#top"><img src="/logo.svg" alt="" class="brand-logo" /><span>AgentPay</span></a><nav><a href="#discover">Discover</a><a href="#how">How it works</a></nav><button id="saved" class="saved">Saved <b>0</b></button></header>
  <main id="top">
    <section class="hero"><div><p class="eyebrow">SMART PRODUCT DISCOVERY</p><h1>Find the right thing.<br><em>Not just more things.</em></h1><p class="intro">Describe what you need and set a budget. AgentPay makes it easier to narrow the options and make a clear choice.</p></div><div class="orb"><img src="/logo.svg" alt="AgentPay" class="orb-logo" /></div></section>
    <section class="search-box"><form id="search-form"><label class="query"><span>⌕</span><input id="query" placeholder="Try “headphones for study”" autocomplete="off"></label><label class="budget"><span>Under</span><input id="budget" placeholder="₹ Budget" inputmode="numeric"></label><button class="primary">Search products <span>→</span></button></form><div class="chips"><span>Quick picks</span><button data-q="headphones for study" data-budget="3000">Headphones under ₹3,000</button><button data-q="wireless keyboard" data-budget="2000">Study desk setup</button><button data-q="fitness band" data-budget="3000">Fitness essentials</button></div></section>
    <section class="catalogue" id="discover"><aside><p class="eyebrow">BROWSE BY CATEGORY</p><div id="categories" class="categories"><button class="active" data-category="All">All picks <small>6</small></button><button data-category="Audio">Audio <small>3</small></button><button data-category="Wearables">Wearables <small>1</small></button><button data-category="Accessories">Accessories <small>2</small></button></div><div class="side-note"><i>i</i><p><b>Live-search ready</b>Add a supported data-provider key for current merchant offers.</p></div></aside>
      <div class="results"><div class="result-top"><div><p class="eyebrow">CURATED FOR YOU</p><h2>Popular picks, <em>sorted simply.</em></h2></div><label>Sort<select id="sort"><option value="relevance">Best match</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Highest rated</option></select></label></div><div class="status" id="status"></div><div class="grid" id="grid"></div></div>
    </section>
    <section class="how" id="how"><div><p class="eyebrow">A SIMPLE FLOW</p><h2>Less searching.<br><em>Better choosing.</em></h2></div><ol><li><span>01</span><div><h3>Describe your need</h3><p>Use everyday language and set a realistic budget.</p></div></li><li><span>02</span><div><h3>Review the options</h3><p>See price, merchant, rating, and product details.</p></div></li><li><span>03</span><div><h3>Choose where to buy</h3><p>Live results open the verified merchant listing.</p></div></li></ol></section>
  </main><div id="drawer" hidden></div><footer>AgentPay · Product discovery prototype <span>Built for thoughtful shopping</span></footer>
`

const grid = document.querySelector('#grid')
const status = document.querySelector('#status')
const query = document.querySelector('#query')
const budget = document.querySelector('#budget')
const sort = document.querySelector('#sort')
const drawer = document.querySelector('#drawer')

function matches(product) {
  const text = `${product.name} ${product.category} ${product.note}`.toLowerCase()
  const terms = state.query.toLowerCase().split(/\s+/).filter(Boolean)
  const searchMatch = !terms.length || terms.some((term) => text.includes(term))
  const categoryMatch = state.category === 'All' || product.category === state.category
  const max = Number(state.budget.replace(/[^\d]/g, ''))
  return searchMatch && categoryMatch && (!max || product.price <= max)
}

function selectedProducts() {
  const products = state.products.filter(matches)
  if (sort.value === 'low') return products.sort((a, b) => a.price - b.price)
  if (sort.value === 'high') return products.sort((a, b) => b.price - a.price)
  if (sort.value === 'rating') return products.sort((a, b) => b.rating - a.rating)
  return products
}

function card(product) {
  const visual = product.image ? `<img src="${product.image}" alt="${product.name}" loading="lazy">` : `<span class="product-icon ${product.color || 'green'}">${product.icon || '✦'}</span>`
  const badge = state.source === 'live' ? '<span class="live">Live offer</span>' : ''
  return `<article class="card"><div class="visual ${product.image ? 'photo' : ''}">${badge}${visual}<button data-product="${product.id}" class="heart" aria-label="Save ${product.name}">♡</button></div><div class="card-copy"><p class="merchant">${product.merchant || 'Merchant offer'}</p><h3>${product.name}</h3><p class="note">${product.note || 'Current details returned by the product provider.'}</p><p class="rating">★ ${Number(product.rating || 0).toFixed(1)} <small>${product.reviews ? `(${Number(product.reviews).toLocaleString('en-IN')})` : ''}</small></p><div class="card-bottom"><strong>${money.format(product.price)}</strong><button data-product="${product.id}" class="details">View details →</button></div></div></article>`
}

function render() {
  const products = selectedProducts()
  const live = state.source === 'live'
  const fallbackNote = state.liveMessage ? ` · Live search: ${state.liveMessage}` : ' · Connect a provider for current web offers.'
  status.innerHTML = `<i class="${live ? '' : 'demo'}"></i><b>${live ? 'Live merchant offers' : 'Demo catalogue'}</b><span>${products.length} matches${state.query ? ` for “${state.query}”` : ''}${live ? '' : fallbackNote}</span>`
  grid.innerHTML = products.length ? products.map(card).join('') : `<div class="empty"><span>⌕</span><h3>No match yet</h3><p>Try a wider budget or fewer words.</p><button id="reset" class="outline">Reset filters</button></div>`
}

async function liveSearch() {
  const endpoint = new URL('/api/products', location.origin)
  endpoint.searchParams.set('q', state.query || 'popular products')
  if (state.budget) endpoint.searchParams.set('maxPrice', state.budget.replace(/[^\d]/g, ''))
  try {
    const response = await fetch(endpoint)
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(payload.error || 'Live product search failed.')
    if (!payload.items?.length) throw new Error('No live items')
    state.products = payload.items
    state.source = 'live'
    state.liveMessage = ''
  } catch (error) {
    state.products = demoProducts
    state.source = 'demo'
    state.liveMessage = error.message === 'No live items' ? 'No matching current offers found.' : error.message
  }
}

function showProduct(product) {
  state.selected = product
  document.querySelector('#saved b').textContent = '1'
  drawer.hidden = false
  drawer.innerHTML = `<div class="drawer-content"><div><p class="eyebrow">SAVED PICK</p><h2>${product.name}</h2><p>${money.format(product.price)} · ${product.merchant || 'Merchant offer'}</p></div><div class="drawer-actions">${product.url ? `<a class="primary open-offer" href="${product.url}" target="_blank" rel="noreferrer">Open merchant offer ↗</a>` : '<span class="demo-text">Demo item · no merchant link</span>'}<button id="close" aria-label="Close">×</button></div></div>`
}

function skeletonCards(count = 6) {
  return Array.from({ length: count }, () =>
    `<div class="skeleton-card"><div class="skel-visual"></div><div class="skel-body"><div class="skel-line w30"></div><div class="skel-line w80"></div><div class="skel-line w100"></div><div class="skel-line w60"></div><div class="skel-line w40"></div></div></div>`
  ).join('')
}

function scrollToResults() {
  document.querySelector('#discover')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

document.querySelector('#search-form').addEventListener('submit', async (event) => { event.preventDefault(); state.query = query.value.trim(); state.budget = budget.value; grid.innerHTML = skeletonCards(); scrollToResults(); await liveSearch(); render() })
document.querySelectorAll('[data-q]').forEach((button) => button.addEventListener('click', async () => { query.value = button.dataset.q; budget.value = button.dataset.budget; state.query = query.value; state.budget = budget.value; grid.innerHTML = skeletonCards(); scrollToResults(); await liveSearch(); render() }))
document.querySelector('#categories').addEventListener('click', (event) => { const button = event.target.closest('[data-category]'); if (!button) return; state.category = button.dataset.category; document.querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item === button)); render() })
sort.addEventListener('change', render)
grid.addEventListener('click', (event) => { const button = event.target.closest('[data-product]'); if (!button) return; const product = state.products.find((item) => item.id === button.dataset.product); if (product) showProduct(product) })
document.querySelector('#saved').addEventListener('click', () => { if (state.selected) showProduct(state.selected) })
drawer.addEventListener('click', (event) => { if (event.target.id === 'close') drawer.hidden = true })
document.addEventListener('click', (event) => { if (event.target.id !== 'reset') return; Object.assign(state, { products: demoProducts, query: '', budget: '', category: 'All', source: 'demo' }); query.value = ''; budget.value = ''; document.querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item.dataset.category === 'All')); render() })
render()
