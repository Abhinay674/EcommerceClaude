import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeItem, updateQty } = useCartStore();
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const shipping = total >= 75 ? 0 : 9.99;
  const tax = total * 0.08;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-white/20 mb-6" />
        <h1 className="text-3xl font-bold text-white mb-3">Your cart is empty</h1>
        <p className="text-white/50 mb-8">Add some amazing products to get started</p>
        <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
          Continue Shopping <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-black text-white mb-2">Shopping Cart</h1>
      <p className="text-white/50 mb-8">{count} item{count !== 1 ? 's' : ''}</p>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.key} className="card p-4 flex gap-4">
              <Link to={`/product/${item.product._id}`}>
                <img
                  src={item.product.images?.[0] || 'https://via.placeholder.com/100'}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="text-primary-500 text-xs font-semibold">{item.product.brand}</p>
                    <Link
                      to={`/product/${item.product._id}`}
                      className="text-white font-semibold text-sm hover:text-primary-500 line-clamp-2 transition-colors"
                    >
                      {item.product.name}
                    </Link>
                  </div>
                  <button
                    onClick={() => {
                      removeItem(item.key);
                      toast.success('Item removed');
                    }}
                    className="text-white/30 hover:text-red-400 flex-shrink-0 p-1 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex gap-3 mt-1">
                  {item.size && (
                    <span className="text-white/40 text-xs px-2 py-0.5 bg-white/10 rounded">
                      Size: {item.size}
                    </span>
                  )}
                  {item.color && (
                    <span className="flex items-center gap-1 text-white/40 text-xs">
                      <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: item.color }} />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-2 py-1">
                    <button
                      onClick={() => updateQty(item.key, item.quantity - 1)}
                      className="text-white/60 hover:text-white p-0.5"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-white text-sm w-6 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.key, item.quantity + 1)}
                      className="text-white/60 hover:text-white p-0.5"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="text-white font-bold">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="text-white font-bold text-lg mb-5">Order Summary</h2>
            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-white/60">Subtotal ({count} items)</span>
                <span className="text-white">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/60">Shipping</span>
                <span className={shipping === 0 ? 'text-green-400' : 'text-white'}>
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/60">Tax (8%)</span>
                <span className="text-white">${tax.toFixed(2)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-yellow-400/70 text-xs">
                  Add ${(75 - total).toFixed(2)} more for free shipping!
                </p>
              )}
              <div className="border-t border-white/10 pt-3 flex justify-between font-bold">
                <span className="text-white">Total</span>
                <span className="text-white text-xl">${(total + shipping + tax).toFixed(2)}</span>
              </div>
            </div>

            <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2">
              Proceed to Checkout <ArrowRight size={18} />
            </Link>
            <Link to="/shop" className="block text-center text-white/50 hover:text-white text-sm mt-4 transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
