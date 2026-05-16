import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, CreditCard, Lock } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { createOrder } from '../api/products';
import toast from 'react-hot-toast';

const steps = ['Shipping', 'Payment', 'Confirm'];

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = total >= 75 ? 0 : 9.99;
  const tax = total * 0.08;
  const grandTotal = total + shipping + tax;

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    street: '', city: '', state: '', zip: '', country: 'US',
    cardName: '', cardNumber: '', expiry: '', cvv: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const orderData = {
        customer: {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
        },
        shippingAddress: {
          street: form.street,
          city: form.city,
          state: form.state,
          zip: form.zip,
          country: form.country,
        },
        items: items.map((i) => ({
          product: i.product._id,
          name: i.product.name,
          price: i.price,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
          image: i.product.images?.[0],
        })),
        subtotal: total,
        shipping,
        tax,
        total: grandTotal,
        paymentStatus: 'paid',
        status: 'processing',
      };

      const res = await createOrder(orderData);
      setOrderNumber(res.data.order.orderNumber);
      clearCart();
      setStep(3);
    } catch (err) {
      toast.error('Order failed. Please try again.');
      console.error(err);
    }
    setLoading(false);
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl text-white mb-4">Your cart is empty</h2>
        <Link to="/shop" className="btn-primary">Go Shopping</Link>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <div className="card p-10">
          <CheckCircle2 size={64} className="text-green-400 mx-auto mb-4" />
          <h1 className="text-3xl font-black text-white mb-2">Order Placed!</h1>
          <p className="text-white/60 mb-4">Thank you for your purchase. Your order is being processed.</p>
          <div className="bg-white/5 rounded-xl p-4 mb-6">
            <p className="text-white/40 text-sm">Order Number</p>
            <p className="text-primary-500 font-mono font-bold text-lg">{orderNumber}</p>
          </div>
          <Link to="/shop" className="btn-primary w-full flex justify-center">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/cart" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <div className="flex items-center gap-2 mb-10">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              i < step ? 'bg-green-500 text-white' : i === step ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/40'
            }`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm hidden sm:block ${i === step ? 'text-white font-medium' : 'text-white/40'}`}>{s}</span>
            {i < steps.length - 1 && <div className="h-px w-8 bg-white/20 mx-1" />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 0: Shipping */}
          {step === 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-6">Shipping Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { name: 'firstName', label: 'First Name', placeholder: 'John' },
                  { name: 'lastName', label: 'Last Name', placeholder: 'Doe' },
                  { name: 'email', label: 'Email', placeholder: 'john@example.com', type: 'email', col: 'sm:col-span-2' },
                  { name: 'phone', label: 'Phone', placeholder: '+1 555-0100' },
                  { name: 'street', label: 'Street Address', placeholder: '123 Main St', col: 'sm:col-span-2' },
                  { name: 'city', label: 'City', placeholder: 'New York' },
                  { name: 'state', label: 'State', placeholder: 'NY' },
                  { name: 'zip', label: 'ZIP Code', placeholder: '10001' },
                ].map(({ name, label, placeholder, type = 'text', col = '' }) => (
                  <div key={name} className={col}>
                    <label className="text-white/60 text-sm block mb-2">{label}</label>
                    <input
                      type={type}
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      placeholder={placeholder}
                      className="input w-full"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  if (!form.firstName || !form.email || !form.street) {
                    toast.error('Please fill all required fields');
                    return;
                  }
                  setStep(1);
                }}
                className="btn-primary mt-6 w-full"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-6">
                <Lock size={18} className="text-green-400" />
                <h2 className="text-xl font-bold text-white">Secure Payment</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-white/60 text-sm block mb-2">Name on Card</label>
                  <input name="cardName" value={form.cardName} onChange={handleChange} placeholder="John Doe" className="input w-full" />
                </div>
                <div>
                  <label className="text-white/60 text-sm block mb-2">Card Number</label>
                  <div className="relative">
                    <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                    <input
                      name="cardNumber"
                      value={form.cardNumber}
                      onChange={handleChange}
                      placeholder="4242 4242 4242 4242"
                      maxLength={19}
                      className="input w-full pl-11"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-white/60 text-sm block mb-2">Expiry</label>
                    <input name="expiry" value={form.expiry} onChange={handleChange} placeholder="MM/YY" maxLength={5} className="input w-full" />
                  </div>
                  <div>
                    <label className="text-white/60 text-sm block mb-2">CVV</label>
                    <input name="cvv" value={form.cvv} onChange={handleChange} placeholder="123" maxLength={4} type="password" className="input w-full" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(0)} className="btn-secondary flex-1">Back</button>
                <button
                  onClick={() => {
                    if (!form.cardName || !form.cardNumber) {
                      toast.error('Please fill payment details');
                      return;
                    }
                    setStep(2);
                  }}
                  className="btn-primary flex-1"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Confirm */}
          {step === 2 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-6">Order Review</h2>
              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.key} className="flex gap-3 items-center">
                    <img src={item.product.images?.[0]} alt="" className="w-14 h-14 object-cover rounded-lg" />
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{item.product.name}</p>
                      <p className="text-white/40 text-xs">Qty: {item.quantity} | Size: {item.size}</p>
                    </div>
                    <span className="text-white font-semibold text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="bg-white/5 rounded-xl p-4 mb-6 text-sm space-y-2">
                <p className="text-white/60">Shipping to: <span className="text-white">{form.street}, {form.city}, {form.state}</span></p>
                <p className="text-white/60">Card ending: <span className="text-white">••••{form.cardNumber.slice(-4)}</span></p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? 'Placing Order...' : `Place Order ($${grandTotal.toFixed(2)})`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="card p-5 h-fit sticky top-24">
          <h3 className="text-white font-bold mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm mb-4">
            {items.map((i) => (
              <div key={i.key} className="flex justify-between text-white/70">
                <span className="truncate pr-2">{i.product.name} ×{i.quantity}</span>
                <span className="flex-shrink-0">${(i.price * i.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-white/60"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
            <div className="flex justify-between text-white/60"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
            <div className="flex justify-between text-white/60"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-white border-t border-white/10 pt-2">
              <span>Total</span><span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
