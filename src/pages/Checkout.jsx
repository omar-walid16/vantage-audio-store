import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, asset, money } from '../services/api.js'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: '',
  cardName: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
}

const onlyDigits = (value) => value.replace(/\D/g, '')

function formatCardNumber(value) {
  const digits = onlyDigits(value).slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = onlyDigits(value).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function cardBrand(number) {
  const digits = onlyDigits(number)
  if (digits.startsWith('4')) return 'Visa'
  if (/^5[1-5]/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'Amex'
  return 'Card'
}

export default function Checkout() {
  const { items, subtotal, shipping, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    name: user?.name || '',
    email: user?.email || '',
    cardName: user?.name || '',
  }))
  const [errors, setErrors] = useState({})
  const [processing, setProcessing] = useState(false)
  const [failure, setFailure] = useState('')

  const tax = useMemo(() => Math.round(subtotal * 0.08 * 100) / 100, [subtotal])
  const total = useMemo(() => Math.round((subtotal + shipping + tax) * 100) / 100, [subtotal, shipping, tax])

  const update = (field) => (event) => {
    let value = event.target.value
    if (field === 'cardNumber') value = formatCardNumber(value)
    if (field === 'expiry') value = formatExpiry(value)
    if (field === 'cvc') value = onlyDigits(value).slice(0, 4)
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Enter the name on the order.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email for the receipt.'
    if (!form.address.trim()) next.address = 'Enter a street address.'
    if (!form.city.trim()) next.city = 'Enter a city.'
    if (!form.postalCode.trim()) next.postalCode = 'Enter a postal code.'
    if (!form.country.trim()) next.country = 'Enter a country.'
    if (!form.cardName.trim()) next.cardName = 'Enter the name on the card.'
    if (onlyDigits(form.cardNumber).length < 15) next.cardNumber = 'Enter a 16-digit card number.'
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) next.expiry = 'Use MM/YY.'
    else {
      const [month, year] = form.expiry.split('/').map(Number)
      if (month < 1 || month > 12) next.expiry = 'Month must be 01–12.'
      const expires = new Date(2000 + year, month, 1)
      if (expires < new Date()) next.expiry = 'That card has expired.'
    }
    if (onlyDigits(form.cvc).length < 3) next.cvc = 'Enter the 3-digit code.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    setFailure('')
    if (!validate()) {
      const firstError = document.querySelector('.field-error')
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setProcessing(true)
    try {
      const order = await api.orders.create({
        items: items.map((item) => ({
          productId: item.productId,
          slug: item.slug,
          name: item.name,
          price: item.price,
          qty: item.qty,
          image: item.image,
        })),
        customer: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
        payment: { brand: cardBrand(form.cardNumber), last4: onlyDigits(form.cardNumber).slice(-4) },
        userId: user?.id || null,
      })
      clear()
      navigate(`/order/${order.id}`, { replace: true, state: { justPlaced: true } })
    } catch (error) {
      setFailure(error.message || 'Payment could not be completed. Try again.')
      setProcessing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="page-shell page-shell--narrow empty-state">
        <h1>Your bag is empty</h1>
        <p>Add something from the catalogue and come back.</p>
        <Link to="/shop" className="button button--dark">
          Browse products
        </Link>
      </div>
    )
  }

  const field = (id, label, props = {}) => (
    <label className={`field ${errors[id] ? 'has-error' : ''}`} htmlFor={id}>
      <span className="field__label">{label}</span>
      <input id={id} value={form[id]} onChange={update(id)} {...props} />
      {errors[id] && <span className="field-error">{errors[id]}</span>}
    </label>
  )

  return (
    <div className="page-shell">
      <header className="page-head page-head--tight">
        <p className="eyebrow">Checkout</p>
        <h1>Almost yours</h1>
        <p className="page-head__lede">
          This is a demo storefront: the payment step is simulated and no card is charged. Use any test number, such as
          4242 4242 4242 4242.
        </p>
      </header>

      <form className="checkout" onSubmit={submit} noValidate>
        <div className="checkout__form">
          <section className="checkout__section">
            <h2>
              <span className="step">1</span> Contact
            </h2>
            <div className="field-grid">
              {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Omar Walid' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
              {field('phone', 'Phone (optional)', { autoComplete: 'tel', placeholder: '+20 10 0000 0000' })}
            </div>
          </section>

          <section className="checkout__section">
            <h2>
              <span className="step">2</span> Shipping address
            </h2>
            <div className="field-grid">
              {field('address', 'Street address', { autoComplete: 'street-address', placeholder: '14 El Geish Street', className: 'span-2' })}
              {field('city', 'City', { autoComplete: 'address-level2', placeholder: 'Cairo' })}
              {field('postalCode', 'Postal code', { autoComplete: 'postal-code', placeholder: '11511' })}
              {field('country', 'Country', { autoComplete: 'country-name', placeholder: 'Egypt', className: 'span-2' })}
            </div>
          </section>

          <section className="checkout__section">
            <h2>
              <span className="step">3</span> Payment
            </h2>
            <p className="checkout__hint">Simulated card payment. Nothing is charged and no card data leaves this page.</p>
            <div className="field-grid">
              {field('cardName', 'Name on card', { autoComplete: 'cc-name', placeholder: 'OMAR WALID', className: 'span-2' })}
              <label className={`field span-2 ${errors.cardNumber ? 'has-error' : ''}`} htmlFor="cardNumber">
                <span className="field__label">Card number</span>
                <div className="field__with-tag">
                  <input
                    id="cardNumber"
                    value={form.cardNumber}
                    onChange={update('cardNumber')}
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="4242 4242 4242 4242"
                  />
                  <span className="card-tag">{cardBrand(form.cardNumber)}</span>
                </div>
                {errors.cardNumber && <span className="field-error">{errors.cardNumber}</span>}
              </label>
              {field('expiry', 'Expiry', { inputMode: 'numeric', autoComplete: 'cc-exp', placeholder: 'MM/YY' })}
              {field('cvc', 'CVC', { inputMode: 'numeric', autoComplete: 'cc-csc', placeholder: '123' })}
            </div>
          </section>

          {failure && <p className="form-alert">{failure}</p>}

          <button type="submit" className="button button--dark button--block button--lg" disabled={processing}>
            {processing ? (
              <>
                <span className="spinner spinner--light" /> Processing payment…
              </>
            ) : (
              `Pay ${money(total)}`
            )}
          </button>
          <p className="fine-print fine-print--center">
            By placing this order you agree to the demo terms. No real payment is taken.
          </p>
        </div>

        <aside className="checkout__summary">
          <h2>Order summary</h2>
          <ul className="summary-lines">
            {items.map((item) => (
              <li key={item.productId}>
                <img src={asset(item.image)} alt="" />
                <div>
                  <p>{item.name}</p>
                  <span className="fine-print">
                    Qty {item.qty} · {money(item.price)}
                  </span>
                </div>
                <strong>{money(item.price * item.qty)}</strong>
              </li>
            ))}
          </ul>
          <dl className="summary-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : money(shipping)}</dd>
            </div>
            <div>
              <dt>Estimated tax</dt>
              <dd>{money(tax)}</dd>
            </div>
            <div className="summary-totals__grand">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          <Link to="/shop" className="link-button">
            Continue shopping
          </Link>
        </aside>
      </form>
    </div>
  )
}
