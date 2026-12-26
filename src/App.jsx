import { useEffect, useMemo, useState } from 'react'
import './App.css'
import backpackCharcoal from './assets/products/backpack-charcoal-rolltop.jpg'
import backpackHeritage from './assets/products/backpack-heritage-olive.jpg'
import coffeeMaker from './assets/products/coffee-maker-steel.jpg'
import earbuds from './assets/products/earbuds-pearl-white.jpg'
import headphones from './assets/products/headphones-graphite.jpg'
import smartwatch from './assets/products/smartwatch-titanium.jpg'
import sneakers from './assets/products/sneakers-cream-orange.jpg'
import speaker from './assets/products/speaker-teal-compact.jpg'
import sunglasses from './assets/products/sunglasses-gold-aviator.jpg'

const TOKEN_KEY = 'luxeretail.accessToken'
const productImages = {
  'wireless earbuds': [earbuds],
  smartwatch: [smartwatch],
  'bluetooth speaker': [speaker],
  'luxe runner sneakers': [sneakers],
  'aviator sunglasses': [sunglasses],
  'coffee maker': [coffeeMaker],
  'canvas backpack': [backpackHeritage, backpackCharcoal],
  'charcoal rolltop commuter backpack': [backpackCharcoal],
  'noise cancelling headphones': [headphones],
}

const demoProducts = [
  { id: 1, name: 'Wireless Earbuds', description: 'Immersive sound. Compact charging case.', price: 129, salePrice: 79, categoryName: 'Electronics', flashSaleActive: true, imageUrl: '' },
  { id: 2, name: 'Smartwatch', description: 'Fitness, notifications and all-day battery.', price: 249, salePrice: 169, categoryName: 'Electronics', flashSaleActive: true, imageUrl: '' },
  { id: 3, name: 'Bluetooth Speaker', description: 'Portable sound with waterproof design.', price: 89, categoryName: 'Electronics', flashSaleActive: false, imageUrl: '' },
  { id: 4, name: 'Luxe Runner Sneakers', description: 'Lightweight comfort for every day.', price: 120, salePrice: 79, categoryName: 'Fashion', flashSaleActive: true, imageUrl: '' },
  { id: 5, name: 'Aviator Sunglasses', description: 'Metal frame. UV protected lenses.', price: 95, salePrice: 59, categoryName: 'Fashion', flashSaleActive: true, imageUrl: '' },
  { id: 6, name: 'Coffee Maker', description: 'Fresh coffee in just a few minutes.', price: 159, categoryName: 'Home', flashSaleActive: false, imageUrl: '' },
  { id: 7, name: 'Canvas Backpack', description: 'Durable 20L everyday backpack.', price: 75, salePrice: 49, categoryName: 'Accessories', flashSaleActive: true, imageUrl: '' },
  { id: 8, name: 'Noise Cancelling Headphones', description: 'Deep focus with over-ear comfort.', price: 299, salePrice: 199, categoryName: 'Electronics', flashSaleActive: true, imageUrl: '' },
]

const productIcons = ['🎧', '⌚', '🔊', '👟', '🕶️', '☕', '🎒', '🎧']
const categories = ['All', 'Electronics', 'Fashion', 'Home', 'Accessories']

function getProductImages(product) {
  const localImages = productImages[product.name?.trim().toLowerCase()]
  return localImages || (product.imageUrl ? [product.imageUrl] : [])
}

async function apiRequest(path, { token, ...options } = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`
    try {
      const body = await response.json()
      message = body.message || body.error || message
    } catch {
      // Keep the HTTP status as the visible error when the response has no JSON body.
    }
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return response.status === 204 ? null : response.json()
}

function readCart() {
  try {
    const items = JSON.parse(localStorage.getItem('luxeretail.cart') || '[]')
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

function Icon({ name, size = 20 }) {
  const icons = {
    bag: <><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    search: <><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></>,
    arrow: <><path d="M5 12h14"/><path d="m14 7 5 5-5 5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

function Countdown() {
  const [remaining, setRemaining] = useState(5 * 60 * 60 + 42 * 60 + 18)
  useEffect(() => {
    const timer = setInterval(() => setRemaining((value) => (value > 0 ? value - 1 : 0)), 1000)
    return () => clearInterval(timer)
  }, [])
  const parts = [
    Math.floor(remaining / 3600),
    Math.floor((remaining % 3600) / 60),
    remaining % 60,
  ]
  return (
    <div className="countdown" aria-label="Flash sale countdown">
      {parts.map((part, index) => (
        <div className="countdown-item" key={index}>
          <strong>{String(part).padStart(2, '0')}</strong>
          <span>{['HRS', 'MIN', 'SEC'][index]}</span>
        </div>
      ))}
    </div>
  )
}

function ProductCard({ product, index, cartCount, stock, onAdd, disabled }) {
  const images = getProductImages(product)
  const [activeImage, setActiveImage] = useState(0)
  const imageUrl = images.length ? images[activeImage % images.length] : null
  const salePrice = product.salePrice ?? product.effectivePrice
  const price = salePrice ?? product.price
  const discount = salePrice ? Math.round((1 - Number(salePrice) / Number(product.price)) * 100) : 0
  return (
    <article className="product-card">
      <div className={`product-image product-tone-${index % 4}`}>
        {discount > 0 && <span className="discount">-{discount}%</span>}
        {imageUrl
          ? <img className="product-photo" src={imageUrl} alt={product.name} loading="lazy" />
          : <span className="product-emoji" role="img" aria-label={product.name}>{productIcons[index % productIcons.length]}</span>}
        {images.length > 1 && (
          <div className="product-gallery-controls" aria-label={`${product.name} photos`}>
            <button type="button" onClick={() => setActiveImage((current) => (current + images.length - 1) % images.length)} aria-label="Previous backpack photo">‹</button>
            <span>{activeImage + 1} / {images.length}</span>
            <button type="button" onClick={() => setActiveImage((current) => (current + 1) % images.length)} aria-label="Next backpack photo">›</button>
          </div>
        )}
        <button className="quick-add" type="button" onClick={() => onAdd(product)} disabled={disabled} aria-label={`Add ${product.name} to cart`}>
          {cartCount ? `Added ${cartCount}` : 'Quick add'}
        </button>
      </div>
      <div className="product-info">
        <p className="product-category">{product.categoryName || 'Collection'}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-stock">
          {stock === undefined ? 'Stock status unavailable' : `${stock} in stock`}
        </div>
        <div className="product-bottom">
          <div className="price">
            <strong>${Number(price).toFixed(2)}</strong>
            {salePrice && <del>${Number(product.price).toFixed(2)}</del>}
          </div>
          <button className="add-button" type="button" onClick={() => onAdd(product)} disabled={disabled || stock === 0} aria-label={`Add ${product.name}`}>
            +
          </button>
        </div>
      </div>
    </article>
  )
}

function AuthDialog({ mode, onModeChange, onClose, onSubmit, busy, error }) {
  const [fields, setFields] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' })
  const update = (event) => setFields((current) => ({ ...current, [event.target.name]: event.target.value }))
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow"><span></span> YOUR LUXERETAIL ACCOUNT</p>
        <h2 id="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="dialog-intro">Sign in to view your orders and check out securely.</p>
        <form onSubmit={(event) => { event.preventDefault(); onSubmit(fields) }}>
          {mode === 'register' && (
            <div className="form-row">
              <label>First name<input name="firstName" autoComplete="given-name" value={fields.firstName} onChange={update} required /></label>
              <label>Last name<input name="lastName" autoComplete="family-name" value={fields.lastName} onChange={update} required /></label>
            </div>
          )}
          <label>Email<input name="email" type="email" autoComplete="email" value={fields.email} onChange={update} required /></label>
          {mode === 'register' && <label>Phone <span className="optional-label">(optional)</span><input name="phone" autoComplete="tel" value={fields.phone} onChange={update} /></label>}
          <label>Password<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 8 : undefined} value={fields.password} onChange={update} required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button dialog-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="auth-switch">
          {mode === 'login' ? 'New to LuxeRetail?' : 'Already have an account?'}
          <button type="button" onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </div>
  )
}

function CartDialog({ items, subtotal, token, pendingOrder, busy, error, onClose, onQuantityChange, onCheckout, onRetryPayment }) {
  const itemCount = items.reduce((count, item) => count + item.quantity, 0)
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog cart-dialog" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow"><span></span> YOUR SELECTION</p>
        <h2 id="cart-title">Shopping bag <span className="cart-title-count">({itemCount})</span></h2>
        {items.length === 0 ? (
          <div className="empty-cart">
            <p>Your bag is waiting for something special.</p>
            <button className="primary-button" type="button" onClick={onClose}>Continue shopping</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map(({ product, quantity }) => {
                const price = Number(product.effectivePrice ?? product.salePrice ?? product.price)
                const imageUrl = getProductImages(product)[0]
                return (
                  <article className="cart-item" key={product.id}>
                    <div className="cart-item-image" aria-hidden="true">
                      {imageUrl
                        ? <img src={imageUrl} alt="" />
                        : productIcons[(Number(product.id) - 1) % productIcons.length] || '🛍️'}
                    </div>
                    <div className="cart-item-details">
                      <h3>{product.name}</h3>
                      <p>${price.toFixed(2)} each</p>
                      <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                        <button type="button" onClick={() => onQuantityChange(product.id, -1)} disabled={Boolean(pendingOrder)} aria-label="Decrease quantity">−</button>
                        <span>{quantity}</span>
                        <button type="button" onClick={() => onQuantityChange(product.id, 1)} disabled={Boolean(pendingOrder)} aria-label="Increase quantity">+</button>
                      </div>
                    </div>
                    <strong className="cart-item-total">${(price * quantity).toFixed(2)}</strong>
                  </article>
                )
              })}
            </div>
            <div className="cart-summary">
              <span>Estimated subtotal</span><strong>${subtotal.toFixed(2)}</strong>
            </div>
            <p className="cart-note">Final prices and stock are verified by the services at checkout. Your bag is saved in this browser.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            {pendingOrder ? (
              <div className="pending-payment">
                <p>Order {pendingOrder.id} is awaiting payment.</p>
                <button className="primary-button dialog-submit" type="button" onClick={onRetryPayment} disabled={busy}>
                  {busy ? 'Processing…' : 'Retry demo payment'}
                </button>
              </div>
            ) : (
              <button className="primary-button dialog-submit" type="button" onClick={onCheckout} disabled={busy}>
                {busy ? 'Placing order…' : token ? 'Proceed to checkout' : 'Sign in to checkout'}
              </button>
            )}
          </>
        )}
      </section>
    </div>
  )
}

function AccountDialog({ user, orders, ordersError, onClose, onSignOut }) {
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow"><span></span> ACCOUNT</p>
        <h2 id="account-title">Hello, {user.firstName}</h2>
        <p className="account-email">{user.email}</p>
        <div className="order-history">
          <h3>Recent orders</h3>
          {ordersError ? <p className="form-error">{ordersError}</p> : orders === null ? <p>Loading orders…</p> : orders.length === 0 ? <p>No orders yet. Your first find is waiting.</p> : (
            orders.map((order) => (
              <article className="order-row" key={order.id}>
                <div><strong>Order {String(order.id).slice(0, 8)}</strong><span>{new Date(order.createdAt).toLocaleDateString()}</span></div>
                <div><strong>${Number(order.totalAmount).toFixed(2)}</strong><span>{String(order.status).replaceAll('_', ' ')}</span></div>
              </article>
            ))
          )}
        </div>
        <button className="secondary-button dialog-submit" type="button" onClick={onSignOut}>Sign out</button>
      </section>
    </div>
  )
}

export default function App() {
  const [products, setProducts] = useState(demoProducts)
  const [activeCategory, setActiveCategory] = useState('All')
  const [cart, setCart] = useState(readCart)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [apiStatus, setApiStatus] = useState('connecting')
  const [stockByProduct, setStockByProduct] = useState({})
  const [inventoryStatus, setInventoryStatus] = useState('connecting')
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [cartBusy, setCartBusy] = useState(false)
  const [cartError, setCartError] = useState('')
  const [pendingOrder, setPendingOrder] = useState(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [orders, setOrders] = useState(null)
  const [ordersError, setOrdersError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    localStorage.setItem('luxeretail.cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await apiRequest('/api/products/flash-sale?page=0&size=12')
        if (data.content?.length) {
          setProducts(data.content)
          setApiStatus('live')
          return
        }
        setApiStatus('demo')
      } catch {
        setApiStatus('demo')
      }
    }
    loadProducts()
  }, [])

  useEffect(() => {
    if (apiStatus !== 'live') return
    let active = true
    Promise.all(products.map(async (product) => {
      try {
        const result = await apiRequest(`/api/inventory/${product.id}`)
        return [product.id, Number(result.availableStock)]
      } catch {
        return [product.id, null]
      }
    })).then((entries) => {
      if (!active) return
      const available = entries.filter(([, stock]) => stock !== null)
      setStockByProduct(Object.fromEntries(available))
      setInventoryStatus(available.length === 0 ? 'unavailable' : available.length === entries.length ? 'live' : 'partial')
    })
    return () => { active = false }
  }, [apiStatus, products])

  useEffect(() => {
    if (!token) return
    apiRequest('/api/users/me', { token })
      .then(setUser)
      .catch((error) => {
        if (error.status === 401 || error.status === 403) {
          localStorage.removeItem(TOKEN_KEY)
          setToken('')
          setUser(null)
          setNotice('Your session has expired. Please sign in again.')
        } else {
          setNotice(`Could not verify your session: ${error.message}`)
        }
      })
  }, [token])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch = activeCategory === 'All' || product.categoryName === activeCategory
      const searchMatch = !query || `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase())
      return categoryMatch && searchMatch
    })
  }, [products, activeCategory, query])

  const cartCount = cart.reduce((count, item) => count + item.quantity, 0)
  const subtotal = cart.reduce((total, { product, quantity }) => {
    return total + Number(product.effectivePrice ?? product.salePrice ?? product.price) * quantity
  }, 0)

  const addToCart = (product) => {
    if (pendingOrder) return
    const existing = cart.find((item) => item.product.id === product.id)
    if (existing?.quantity >= 1000) {
      setNotice('The maximum quantity for this item is 1,000.')
      return
    }
    setCart((items) => {
      if (existing) return items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...items, { product, quantity: 1 }]
    })
    setNotice(`${product.name} added to your bag.`)
  }

  const changeQuantity = (productId, change) => {
    setCart((items) => items
      .map((item) => item.product.id === productId
        ? { ...item, quantity: change > 0 ? Math.min(1000, item.quantity + change) : item.quantity + change }
        : item)
      .filter((item) => item.quantity > 0 && item.quantity <= 1000))
  }

  const openAuth = (mode = 'login') => {
    setAuthMode(mode)
    setAuthError('')
    setAuthOpen(true)
  }

  const submitAuth = async (fields) => {
    setAuthBusy(true)
    setAuthError('')
    try {
      if (authMode === 'register') {
        await apiRequest('/api/users/register', {
          method: 'POST',
          body: JSON.stringify({
            firstName: fields.firstName,
            lastName: fields.lastName,
            email: fields.email,
            phone: fields.phone || null,
            password: fields.password,
          }),
        })
      }
      const response = await apiRequest('/api/users/login', {
        method: 'POST',
        body: JSON.stringify({ email: fields.email, password: fields.password }),
      })
      localStorage.setItem(TOKEN_KEY, response.token)
      setToken(response.token)
      setUser(response.user)
      setAuthOpen(false)
      setNotice(`Welcome${response.user.firstName ? `, ${response.user.firstName}` : ''}.`)
    } catch (error) {
      setAuthError(error.message || 'Unable to authenticate. Please try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  const loadOrders = async () => {
    setOrders(null)
    setOrdersError('')
    try {
      const page = await apiRequest('/api/orders?page=0&size=5', { token })
      setOrders(page.content || [])
    } catch (error) {
      setOrdersError(error.message || 'Could not load your orders.')
      setOrders([])
    }
  }

  const openAccount = () => {
    if (!token || !user) {
      openAuth()
      return
    }
    setAccountOpen(true)
    loadOrders()
  }

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
    setOrders(null)
    setAccountOpen(false)
    setNotice('You have signed out.')
  }

  const submitPayment = async (order) => {
    if (!user) {
      setCartError('Sign in again before making a payment.')
      return
    }
    setCartBusy(true)
    setCartError('')
    try {
      const payment = await apiRequest('/api/payments', {
        method: 'POST',
        body: JSON.stringify({
          orderId: order.id,
          customerId: user.email,
          amount: order.totalAmount,
          currency: order.currency,
        }),
      })
      setCart([])
      setPendingOrder(null)
      setNotice(`Demo payment ${payment.status.toLowerCase()} for order ${String(order.id).slice(0, 8)} (ref. ${payment.transactionReference}). The order service still shows PENDING_PAYMENT because it is not updated by the payment service.`)
      setCartOpen(false)
    } catch (error) {
      setCartError(`Order created, but payment could not be recorded: ${error.message}`)
    } finally {
      setCartBusy(false)
    }
  }

  const checkout = async () => {
    if (!token || !user) {
      setCartOpen(false)
      openAuth()
      return
    }
    if (apiStatus !== 'live') {
      setCartError('Checkout needs the live product and inventory services. Start the backend and try again.')
      return
    }
    setCartBusy(true)
    setCartError('')
    try {
      const idempotencyKey = sessionStorage.getItem('luxeretail.checkoutKey') || crypto.randomUUID()
      sessionStorage.setItem('luxeretail.checkoutKey', idempotencyKey)
      const order = await apiRequest('/api/orders', {
        method: 'POST',
        token,
        headers: { 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify({
          items: cart.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        }),
      })
      if (order.status === 'CANCELLED') {
        sessionStorage.removeItem('luxeretail.checkoutKey')
        throw new Error(order.failureReason || 'The order could not be reserved because an item is unavailable.')
      }
      if (order.status === 'RESERVING_STOCK') {
        throw new Error('Your order was created, but stock reservation is still pending. Please try checkout again shortly.')
      }
      if (order.status === 'CONFIRMED') {
        setCart([])
        sessionStorage.removeItem('luxeretail.checkoutKey')
        setNotice(`Order ${String(order.id).slice(0, 8)} is confirmed.`)
        setCartOpen(false)
        return
      }
      sessionStorage.removeItem('luxeretail.checkoutKey')
      setPendingOrder(order)
      await submitPayment(order)
    } catch (error) {
      setCartError(error.message || 'Checkout failed. Please try again.')
    } finally {
      setCartBusy(false)
    }
  }

  const retryPayment = async () => {
    if (pendingOrder) await submitPayment(pendingOrder)
  }

  return (
    <div className="app-shell">
      <div className="sale-bar">
        <span>Global Flash Sale</span>
        <span className="sale-bar-divider">•</span>
        <strong>Up to 50% off</strong>
        <span className="sale-bar-divider">•</span>
        <span>Free delivery over $75</span>
      </div>

      <header className="header">
        <a className="brand" href="#" aria-label="LuxeRetail home">
          <span className="brand-mark">LR</span>
          <span>LUXERETAIL</span>
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a className="active" href="#shop">Shop</a>
          <a href="#sale">Flash sale</a>
          <a href="#architecture">Cloud architecture</a>
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-button" onClick={() => setSearchOpen((open) => !open)} aria-label="Search">
            <Icon name="search" />
          </button>
          <button type="button" className="icon-button account-button" onClick={openAccount} aria-label={user ? `Account for ${user.firstName}` : 'Sign in or create an account'}>
            <Icon name="user" />
            <span>{user ? user.firstName : 'Account'}</span>
          </button>
          <button type="button" className="cart-button" onClick={() => { setCartError(''); setCartOpen(true) }} aria-label={`View cart with ${cartCount} items`}>
            <Icon name="bag" />
            {cartCount > 0 && <span>{cartCount}</span>}
          </button>
        </div>
      </header>

      {searchOpen && (
        <div className="search-panel">
          <Icon name="search" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection..." />
        </div>
      )}

      {notice && <div className="store-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}

      <main>
        <section className="hero" id="sale">
          <div className="hero-copy">
            <p className="eyebrow"><span></span> 24-HOUR FLASH SALE</p>
            <h1>Style that moves.<br /><em>Prices that fly.</em></h1>
            <p className="hero-description">Discover curated essentials and statement pieces—now at exceptional prices.</p>
            <a className="hero-button" href="#shop">Shop the sale <Icon name="arrow" /></a>
          </div>
          <div className="hero-product">
            <div className="hero-glow"></div>
            <div className="hero-watch">
              <div className="watch-band"></div>
              <div className="watch-face"><span>10</span><small>08</small></div>
            </div>
            <span className="hero-sale-tag">SAVE<br /><strong>32%</strong></span>
          </div>
          <div className="hero-countdown">
            <p>Sale ends in</p>
            <Countdown />
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span></span> LIMITED-TIME OFFERS</p>
              <h2>Trending now</h2>
            </div>
            <div className="category-tabs" aria-label="Product categories">
              {categories.map((category) => (
                <button type="button" key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>
                  {category}
                </button>
              ))}
            </div>
          </div>

          {apiStatus === 'connecting' ? (
            <p className="status-message">Loading collection...</p>
          ) : (
            <p className={`api-status ${apiStatus}`}>
              <span></span>{apiStatus === 'live' ? `Product service live · Inventory ${inventoryStatus}` : 'Demo catalog • Backend services are unavailable'}
            </p>
          )}

          <div className="product-grid">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                cartCount={cart.find((item) => item.product.id === product.id)?.quantity || 0}
                stock={stockByProduct[product.id]}
                onAdd={addToCart}
                disabled={Boolean(pendingOrder)}
              />
            ))}
          </div>
          {filteredProducts.length === 0 && <p className="status-message">No products match your search.</p>}
        </section>

        <section className="architecture-section" id="architecture">
          <div className="architecture-heading">
            <p className="eyebrow"><span></span> STOREFRONT EXPERIENCE</p>
            <h2>One store, connected services</h2>
            <p>This storefront calls the existing microservices through the API gateway.</p>
          </div>
          <div className="architecture-grid">
            <article>
              <span className="card-number">01</span>
              <h3>Customers</h3>
              <p>Register, sign in, and load your profile and recent orders from the user and order services.</p>
              <div className="metric-row"><span>API</span><strong>/api/users</strong></div>
            </article>
            <article>
              <span className="card-number">02</span>
              <h3>Products &amp; stock</h3>
              <p>Browse flash-sale products and check current availability through the product and inventory services.</p>
              <div className="metric-row"><span>API</span><strong>/api/inventory/{'{productId}'}</strong></div>
            </article>
            <article>
              <span className="card-number">03</span>
              <h3>Orders &amp; payments</h3>
              <p>Authenticated checkout creates a stock-reserved order, then records a demo payment. Payment is not a real card charge.</p>
              <div className="metric-row"><span>APIs</span><strong>/api/orders · /api/payments</strong></div>
            </article>
          </div>
        </section>
      </main>

      <footer>
        <div className="brand footer-brand"><span className="brand-mark">LR</span><span>LUXERETAIL</span></div>
        <p>Global shopping, reimagined.</p>
        <p>© 2026 LuxeRetail Group</p>
      </footer>

      {authOpen && (
        <AuthDialog
          mode={authMode}
          onModeChange={(mode) => { setAuthMode(mode); setAuthError('') }}
          onClose={() => setAuthOpen(false)}
          onSubmit={submitAuth}
          busy={authBusy}
          error={authError}
        />
      )}
      {cartOpen && (
        <CartDialog
          items={cart}
          subtotal={subtotal}
          token={token}
          pendingOrder={pendingOrder}
          busy={cartBusy}
          error={cartError}
          onClose={() => setCartOpen(false)}
          onQuantityChange={changeQuantity}
          onCheckout={checkout}
          onRetryPayment={retryPayment}
        />
      )}
      {accountOpen && user && (
        <AccountDialog
          user={user}
          orders={orders}
          ordersError={ordersError}
          onClose={() => setAccountOpen(false)}
          onSignOut={signOut}
        />
      )}
    </div>
  )
}
