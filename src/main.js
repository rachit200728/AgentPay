import './style.css'

const products = [
  {
    name: 'boAt Rockerz 450',
    price: 1499,
    type: 'Headphones',
    note: 'Budget-friendly wireless headphones for daily study and music.',
  },
  {
    name: 'JBL Tune 510BT',
    price: 2999,
    type: 'Headphones',
    note: 'Lightweight headphones with strong battery life and clear sound.',
  },
  {
    name: 'Sony WH-CH520',
    price: 3990,
    type: 'Headphones',
    note: 'Comfortable headphones with balanced audio and long battery life.',
  },
]

document.querySelector('#app').innerHTML = `
  <main style="max-width: 900px; margin: 40px auto; padding: 24px; font-family: Arial, sans-serif;">
    <p style="color: #2563eb; font-weight: bold;">AGENTPAY</p>

    <h1 style="font-size: 42px; margin-bottom: 12px;">Shop with a payment-ready agent.</h1>

    <p style="font-size: 18px; color: #4b5563; margin-bottom: 28px;">
      Tell AgentPay what you need. It will suggest matching products from our demo catalogue.
    </p>

    <section style="border: 1px solid #d1d5db; border-radius: 14px; padding: 20px; background: white;">
      <p style="margin-top: 0; color: #6b7280;">Try an example:</p>

      <button id="example-btn" style="padding: 10px 14px; border: 0; border-radius: 8px; background: #e0e7ff; cursor: pointer;">
        I need headphones under ₹3,000 for study and music
      </button>

      <div style="display: flex; gap: 10px; margin-top: 20px;">
        <input
          id="user-input"
          placeholder="Describe what you want to buy..."
          style="flex: 1; padding: 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 16px;"
        />
        <button id="send-btn" style="padding: 14px 18px; border: 0; border-radius: 8px; background: #2563eb; color: white; cursor: pointer;">
          Ask AgentPay
        </button>
      </div>
    </section>

    <section id="result" style="margin-top: 24px;"></section>
  </main>
`

const input = document.querySelector('#user-input')
const result = document.querySelector('#result')

function showRecommendations() {
  const query = input.value.trim()

  if (!query) {
    result.innerHTML = `<p style="color: #dc2626;">Please describe what you want to buy first.</p>`
    return
  }

  const budgetMatch = query.match(/under\s*₹?\s*([\d,]+)/i)
  const budget = budgetMatch
    ? Number(budgetMatch[1].replaceAll(',', ''))
    : null

  const recommendedProducts = budget
    ? products.filter((product) => product.price <= budget)
    : products

  if (recommendedProducts.length === 0) {
    result.innerHTML = `
      <p style="color: #dc2626;">
        We do not have a matching demo product within this budget yet.
      </p>
    `
    return
  }

  result.innerHTML = `
    <p style="font-weight: bold; color: #2563eb;">AgentPay understood your request:</p>
    <p style="margin-bottom: 20px;">“${query}”</p>
    <h2>Recommended for you</h2>

    ${recommendedProducts
      .map(
        (product) => `
          <article style="background: white; border: 1px solid #dbeafe; border-radius: 12px; padding: 18px; margin: 12px 0;">
            <p style="margin: 0; color: #2563eb; font-weight: bold;">${product.type}</p>
            <h3 style="margin: 8px 0;">${product.name}</h3>
            <p style="margin: 8px 0; color: #4b5563;">${product.note}</p>
            <strong>₹${product.price.toLocaleString('en-IN')}</strong>
          </article>
          <button
  class="select-btn"
  data-product="${product.name}"
  style="display: block; margin-top: 14px; padding: 10px 14px; border: 0; border-radius: 8px; background: #2563eb; color: white; cursor: pointer;"
>
  Select this product
</button>
        `,
      )
      .join('')}
  `
}

document.querySelector('#example-btn').addEventListener('click', () => {
  input.value = 'I need headphones under ₹3,000 for study and music'
  showRecommendations()
})

document.querySelector('#send-btn').addEventListener('click', showRecommendations)

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') showRecommendations()
})
result.addEventListener('click', (event) => {
  const payButton = event.target.closest('.pay-btn')

  if (payButton) {
    const selectedProduct = products.find(
      (product) => product.name === payButton.dataset.product,
    )

    result.innerHTML = `
      <section style="background: #ecfdf5; border: 1px solid #86efac; border-radius: 12px; padding: 20px;">
        <p style="margin-top: 0; color: #15803d; font-weight: bold;">DEMO PAYMENT SUCCESSFUL</p>
        <h2 style="margin: 8px 0;">Order confirmed: ${selectedProduct.name}</h2>
        <p>Demo amount: <strong>₹${selectedProduct.price.toLocaleString('en-IN')}</strong></p>
        <p style="color: #4b5563;">
          This is a simulated checkout only. No real payment was made.
        </p>
      </section>
    `
    return
  }

  const selectButton = event.target.closest('.select-btn')

  if (!selectButton) return

  const selectedProduct = products.find(
    (product) => product.name === selectButton.dataset.product,
  )

  result.innerHTML = `
    <section style="background: #ecfdf5; border: 1px solid #86efac; border-radius: 12px; padding: 20px;">
      <p style="margin-top: 0; color: #15803d; font-weight: bold;">PRODUCT SELECTED</p>
      <h2 style="margin: 8px 0;">${selectedProduct.name}</h2>
      <p>${selectedProduct.note}</p>
      <h3>Amount: ₹${selectedProduct.price.toLocaleString('en-IN')}</h3>

      <button
        class="pay-btn"
        data-product="${selectedProduct.name}"
        style="padding: 12px 16px; border: 0; border-radius: 8px; background: #2563eb; color: white; cursor: pointer;"
      >
        Proceed to demo payment
      </button>

      <p style="color: #4b5563; margin-bottom: 0; margin-top: 14px;">
        This is a demo checkout—no real payment will be processed.
      </p>
    </section>
  `
})