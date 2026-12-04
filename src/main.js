import './style.css'
import { mountScrollExpand } from './ScrollExpand.js'

const demoProducts = [
  { id: 'boat', name: 'boAt Rockerz 450', merchant: 'Demo catalogue', price: 1499, rating: 4.2, reviews: 1842, category: 'Audio', icon: '🎧', color: 'purple', note: 'Wireless headphones for study and music.' },
  { id: 'jbl', name: 'JBL Tune 510BT', merchant: 'Demo catalogue', price: 2999, rating: 4.4, reviews: 930, category: 'Audio', icon: '🎵', color: 'orange', note: 'Lightweight headphones with long battery life.' },
  { id: 'sony', name: 'Sony WH-CH520', merchant: 'Demo catalogue', price: 3990, rating: 4.5, reviews: 711, category: 'Audio', icon: '🎶', color: 'blue', note: 'Comfortable Bluetooth headphones with balanced sound.' },
  { id: 'band', name: 'Mi Smart Band', merchant: 'Demo catalogue', price: 2499, rating: 4.1, reviews: 624, category: 'Wearables', icon: '⌚', color: 'green', note: 'Fitness and sleep tracking for everyday routines.' },
  { id: 'mouse', name: 'Logitech M331', merchant: 'Demo catalogue', price: 1295, rating: 4.3, reviews: 503, category: 'Accessories', icon: '🖱️', color: 'pink', note: 'Quiet wireless mouse for daily work and study.' },
  { id: 'keyboard', name: 'Portronics Key5', merchant: 'Demo catalogue', price: 1699, rating: 4.0, reviews: 248, category: 'Accessories', icon: '⌨️', color: 'yellow', note: 'Compact wireless keyboard for a clean desk.' },
]

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const state = { products: demoProducts, query: '', budget: '', category: 'All', source: 'demo', selected: null, liveMessage: '', compareList: [], viewMode: 'grid' }
const app = document.querySelector('#app')

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#top"><img src="/logo.svg" alt="" class="brand-logo" /><span>AgentPay</span></a>
    <nav><a href="#discover">Discover</a><a href="#how">How it works</a></nav>
    <div class="topbar-right">
      <button id="compare-btn" class="compare-btn" title="Compare selected products">Compare <b>0</b></button>
      <button id="saved" class="saved">Saved <b>0</b></button>
    </div>
  </header>
  <main id="top">
    <section class="scroll-hero" id="scroll-hero"></section>
    <section class="hero">
      <p class="eyebrow">Smart Product Discovery</p>
      <h1>Find the best product,<br><em>not just more results.</em></h1>
      <p class="intro">Search by what you need, set your budget, compare options side by side, and pick the right one.</p>
    </section>
    <section class="search-box">
      <form id="search-form">
        <label class="query"><span>⌕</span><input id="query" placeholder='Try "headphones under 3000"' autocomplete="off"></label>
        <label class="budget"><span>Max ₹</span><input id="budget" placeholder="Budget" inputmode="numeric"></label>
        <button class="primary">Search →</button>
      </form>
      <div class="chips"><span>Try:</span><button data-q="headphones for study" data-budget="3000">Headphones ≤₹3k</button><button data-q="wireless keyboard" data-budget="2000">Keyboards ≤₹2k</button><button data-q="fitness band" data-budget="3000">Fitness bands</button></div>
      <p class="kbd-hint">Press <kbd>/</kbd> to search · <kbd>Esc</kbd> to clear</p>
    </section>
    <section class="catalogue" id="discover">
      <aside>
        <p class="eyebrow">Categories</p>
        <div id="categories" class="categories">
          <button class="active" data-category="All">All <small>6</small></button>
          <button data-category="Audio">Audio <small>3</small></button>
          <button data-category="Wearables">Wearables <small>1</small></button>
          <button data-category="Accessories">Accessories <small>2</small></button>
        </div>
      </aside>
      <div class="results">
        <div class="result-top">
          <h2>Results <em id="result-count"></em></h2>
          <div class="result-controls">
            <label>Sort <select id="sort"><option value="relevance">Best match</option><option value="low">Price ↑</option><option value="high">Price ↓</option><option value="rating">Top rated</option></select></label>
            <div class="view-toggle"><button id="grid-view" class="active" title="Grid view">▦</button><button id="list-view" title="List view">≡</button></div>
          </div>
        </div>
        <div class="status" id="status"></div>
        <div class="grid" id="grid"></div>
      </div>
    </section>
    <section class="how" id="how">
      <div>
        <p class="eyebrow">How it works</p>
        <h2>Three steps to<br><em>the right choice.</em></h2>
      </div>
      <ol>
        <li><span>01</span><div><h3>Describe what you need</h3><p>Use natural language and set a realistic budget.</p></div></li>
        <li><span>02</span><div><h3>Compare your options</h3><p>Select products to see price, rating, and details side by side.</p></div></li>
        <li><span>03</span><div><h3>Choose confidently</h3><p>Pick the best match and go directly to the merchant.</p></div></li>
      </ol>
    </section>
  </main>
  <div id="drawer" hidden></div>
  <div id="compare-panel" hidden></div>
  <div id="toast" class="toast"></div>
  <footer>AgentPay <span>Built for thoughtful shopping</span></footer>
`

const grid = document.querySelector('#grid')
const statusEl = document.querySelector('#status')
const queryEl = document.querySelector('#query')
const budgetEl = document.querySelector('#budget')
const sortEl = document.querySelector('#sort')
const drawer = document.querySelector('#drawer')
const toast = document.querySelector('#toast')
const comparePanel = document.querySelector('#compare-panel')
const compareBtn = document.querySelector('#compare-btn')
const resultCount = document.querySelector('#result-count')

/* ── Helpers ───────────────────────────────────────────── */
function showToast(message) {
  toast.textContent = message
  toast.classList.add('show')
  setTimeout(() => toast.classList.remove('show'), 2200)
}

function priceBadge(price, products) {
  const prices = products.map(p => p.price).sort((a, b) => a - b)
  if (prices.length < 2) return ''
  const rank = prices.indexOf(price) / (prices.length - 1)
  if (rank <= 0.33) return '<span class="price-badge great">Great price</span>'
  if (rank <= 0.66) return '<span class="price-badge good">Good value</span>'
  return ''
}

/* ── Core logic ────────────────────────────────────────── */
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
  if (sortEl.value === 'low') return products.sort((a, b) => a.price - b.price)
  if (sortEl.value === 'high') return products.sort((a, b) => b.price - a.price)
  if (sortEl.value === 'rating') return products.sort((a, b) => b.rating - a.rating)
  return products
}

function card(product, allProducts) {
  const visual = product.image ? `<img src="${product.image}" alt="${product.name}" loading="lazy">` : `<span class="product-icon ${product.color || 'green'}">${product.icon || '◆'}</span>`
  const badge = state.source === 'live' ? '<span class="live">Live</span>' : ''
  const isCompared = state.compareList.includes(product.id)
  const valueBadge = priceBadge(product.price, allProducts)
  return `<article class="card${isCompared ? ' selected' : ''}">
    <div class="visual ${product.image ? 'photo' : ''}">
      ${badge}${visual}${valueBadge}
      <div class="card-actions">
        <button data-share="${product.id}" class="share-btn" title="Copy details">↗</button>
        <button data-compare="${product.id}" class="heart" title="${isCompared ? 'Remove from compare' : 'Add to compare'}">${isCompared ? '✓' : '♡'}</button>
      </div>
    </div>
    <div class="card-copy">
      <p class="merchant">${product.merchant || 'Merchant'}</p>
      <h3>${product.name}</h3>
      <p class="note">${product.note || 'Product details from provider.'}</p>
      <p class="rating">★ ${Number(product.rating || 0).toFixed(1)} <small>${product.reviews ? `(${Number(product.reviews).toLocaleString('en-IN')})` : ''}</small></p>
      <div class="card-bottom">
        <strong>${money.format(product.price)}</strong>
        <button data-product="${product.id}" class="details">View →</button>
      </div>
    </div>
  </article>`
}

function renderProducts() {
  const products = selectedProducts()
  const live = state.source === 'live'
  const fallbackNote = state.liveMessage ? ` · ${state.liveMessage}` : ''
  statusEl.innerHTML = `<i class="${live ? '' : 'demo'}"></i><b>${live ? 'Live offers' : 'Demo'}</b><span>${products.length} result${products.length !== 1 ? 's' : ''}${state.query ? ` for "${state.query}"` : ''}${fallbackNote}</span>`
  resultCount.textContent = `· ${products.length}`
  grid.className = `grid${state.viewMode === 'list' ? ' list-view' : ''}`
  grid.innerHTML = products.length ? products.map(p => card(p, products)).join('') : `<div class="empty"><span>⌕</span><h3>No results</h3><p>Try a wider budget or different keywords.</p><button id="reset" class="outline">Reset filters</button></div>`
  updateCompareBtn()
}

/* ── Compare ───────────────────────────────────────────── */
function updateCompareBtn() {
  const count = state.compareList.length
  compareBtn.querySelector('b').textContent = count
  compareBtn.classList.toggle('active', count > 0)
}

function toggleCompare(productId) {
  const index = state.compareList.indexOf(productId)
  if (index > -1) {
    state.compareList.splice(index, 1)
    showToast('Removed from compare')
  } else {
    if (state.compareList.length >= 4) { showToast('Max 4 items to compare'); return }
    state.compareList.push(productId)
    showToast('Added to compare')
  }
  renderProducts()
}

function showCompare() {
  if (state.compareList.length < 2) { showToast('Select at least 2 products to compare'); return }
  const items = state.compareList.map(id => state.products.find(p => p.id === id)).filter(Boolean)
  const bestPrice = Math.min(...items.map(p => p.price))
  const bestRating = Math.max(...items.map(p => p.rating || 0))
  comparePanel.hidden = false
  comparePanel.innerHTML = `<div class="compare-panel"><div class="compare-inner">
    <div class="compare-header"><h2>Compare (${items.length})</h2><button class="compare-close" id="compare-close">✕</button></div>
    <div class="compare-grid">${items.map(p => `<div class="compare-item">
      <span class="product-icon ${p.color || 'green'}" style="width:60px;height:60px;font-size:28px;border-radius:16px;margin:0 auto 12px">${p.icon || '◆'}</span>
      <h3>${p.name}</h3>
      <div class="compare-row"><span>Price</span><strong class="${p.price === bestPrice ? 'compare-best' : ''}">${money.format(p.price)}${p.price === bestPrice ? ' ✓' : ''}</strong></div>
      <div class="compare-row"><span>Rating</span><strong class="${(p.rating || 0) === bestRating ? 'compare-best' : ''}">★ ${(p.rating || 0).toFixed(1)}${(p.rating || 0) === bestRating ? ' ✓' : ''}</strong></div>
      <div class="compare-row"><span>Reviews</span><strong>${(p.reviews || 0).toLocaleString('en-IN')}</strong></div>
      <div class="compare-row"><span>Category</span><strong>${p.category}</strong></div>
    </div>`).join('')}</div>
  </div></div>`
}

/* ── Share ──────────────────────────────────────────────── */
function shareProduct(productId) {
  const product = state.products.find(p => p.id === productId)
  if (!product) return
  const text = `${product.name} — ${money.format(product.price)} · ★${(product.rating||0).toFixed(1)} · ${product.merchant || 'Merchant'}`
  navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!')).catch(() => showToast('Could not copy'))
}

/* ── Skeleton ──────────────────────────────────────────── */
function skeletonCards(count = 6) {
  return Array.from({ length: count }, () =>
    `<div class="skeleton-card"><div class="skel-visual"></div><div class="skel-body"><div class="skel-line w30"></div><div class="skel-line w80"></div><div class="skel-line w100"></div><div class="skel-line w60"></div><div class="skel-line w40"></div></div></div>`
  ).join('')
}

function scrollToResults() {
  document.querySelector('#discover')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* ── Live search ───────────────────────────────────────── */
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
    state.liveMessage = error.message === 'No live items' ? 'No matching offers found.' : error.message
  }
}

function showProduct(product) {
  state.selected = product
  document.querySelector('#saved b').textContent = '1'
  drawer.hidden = false
  drawer.innerHTML = `<div class="drawer-content"><div><p class="eyebrow">SAVED</p><h2>${product.name}</h2><p>${money.format(product.price)} · ${product.merchant || 'Merchant'}</p></div><div class="drawer-actions">${product.url ? `<a class="primary" href="${product.url}" target="_blank" rel="noreferrer">Open offer ↗</a>` : '<span class="demo-text">Demo · no link</span>'}<button id="close" aria-label="Close">✕</button></div></div>`
}

/* ── Events ────────────────────────────────────────────── */
document.querySelector('#search-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  state.query = queryEl.value.trim(); state.budget = budgetEl.value
  grid.innerHTML = skeletonCards(); scrollToResults()
  await liveSearch(); renderProducts()
})

document.querySelectorAll('[data-q]').forEach((button) => button.addEventListener('click', async () => {
  queryEl.value = button.dataset.q; budgetEl.value = button.dataset.budget || ''
  state.query = queryEl.value; state.budget = budgetEl.value
  grid.innerHTML = skeletonCards(); scrollToResults()
  await liveSearch(); renderProducts()
}))

document.querySelector('#categories').addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]')
  if (!button) return
  state.category = button.dataset.category
  document.querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item === button))
  renderProducts()
})

sortEl.addEventListener('change', renderProducts)

grid.addEventListener('click', (event) => {
  const compareTarget = event.target.closest('[data-compare]')
  if (compareTarget) { toggleCompare(compareTarget.dataset.compare); return }
  const shareTarget = event.target.closest('[data-share]')
  if (shareTarget) { shareProduct(shareTarget.dataset.share); return }
  const detailTarget = event.target.closest('[data-product]')
  if (detailTarget) {
    const product = state.products.find((item) => item.id === detailTarget.dataset.product)
    if (product) showProduct(product)
  }
})

compareBtn.addEventListener('click', showCompare)
comparePanel.addEventListener('click', (event) => {
  if (event.target.id === 'compare-close' || event.target.classList.contains('compare-panel')) comparePanel.hidden = true
})

document.querySelector('#saved').addEventListener('click', () => { if (state.selected) showProduct(state.selected) })
drawer.addEventListener('click', (event) => { if (event.target.id === 'close') drawer.hidden = true })

document.addEventListener('click', (event) => {
  if (event.target.id !== 'reset') return
  Object.assign(state, { products: demoProducts, query: '', budget: '', category: 'All', source: 'demo', liveMessage: '' })
  queryEl.value = ''; budgetEl.value = ''
  document.querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item.dataset.category === 'All'))
  renderProducts()
})

/* ── View toggle ───────────────────────────────────────── */
document.querySelector('#grid-view').addEventListener('click', () => {
  state.viewMode = 'grid'
  document.querySelector('#grid-view').classList.add('active')
  document.querySelector('#list-view').classList.remove('active')
  renderProducts()
})
document.querySelector('#list-view').addEventListener('click', () => {
  state.viewMode = 'list'
  document.querySelector('#list-view').classList.add('active')
  document.querySelector('#grid-view').classList.remove('active')
  renderProducts()
})

/* ── Keyboard shortcuts ────────────────────────────────── */
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && document.activeElement.tagName !== 'INPUT') {
    event.preventDefault(); queryEl.focus()
  }
  if (event.key === 'Escape') {
    queryEl.blur(); drawer.hidden = true; comparePanel.hidden = true
  }
})

/* ── Init ──────────────────────────────────────────────── */
renderProducts()

/* ── ScrollExpand hero ─────────────────────────────────── */
mountScrollExpand(document.querySelector('#scroll-hero'), {
  src: '/hero.svg',
  title: 'AgentPay',
  scrollHint: 'Scroll to explore ↓',
  useWindowScroll: true,
  startWidth: 50,
  startHeight: 60,
  startRadius: 20,
  endRadius: 0,
  mediaZoom: 1.25,
  scrollDistance: 1.0,
  holdDistance: 0.2,
  smoothing: 0.08,
  overlayScrim: 0.5,
  overlayHTML: `
    <h2>Discover · Compare · Choose</h2>
    <p>The smarter way to find exactly what you need, within your budget.</p>
  `,
})
