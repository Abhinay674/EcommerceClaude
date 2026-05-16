import { useState, useEffect, Suspense, lazy } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, RotateCcw, Box, CheckCircle2, Minus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProduct, addReview } from '../api/products';
import { useCartStore } from '../store/cartStore';

const ProductModel3D = lazy(() => import('../components/3d/ProductModel3D'));

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [show3D, setShow3D] = useState(false);
  const [reviewForm, setReviewForm] = useState({ user: '', rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setLoading(true);
    getProduct(id)
      .then((res) => {
        setProduct(res.data.product);
        setSelectedSize(res.data.product.sizes?.[0] || '');
        setSelectedColor(res.data.product.colors?.[0] || '');
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Please select a size'); return; }
    addItem(product, selectedSize, selectedColor, qty);
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid #333' },
    });
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.user.trim() || !reviewForm.comment.trim()) {
      toast.error('Please fill all review fields');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await addReview(id, reviewForm);
      setProduct(res.data.product);
      setReviewForm({ user: '', rating: 5, comment: '' });
      toast.success('Review submitted!');
    } catch {
      toast.error('Failed to submit review');
    }
    setSubmittingReview(false);
  };

  const discount = product?.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/50">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl text-white mb-4">Product not found</h2>
        <Link to="/shop" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/shop" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Left: Image/3D viewer */}
        <div>
          <div className="relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 aspect-square">
            {show3D ? (
              <Suspense fallback={
                <div className="flex items-center justify-center h-full">
                  <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              }>
                <ProductModel3D
                  category={product.category}
                  modelConfig={product.modelConfig}
                  className="w-full h-full"
                />
              </Suspense>
            ) : (
              <img
                src={product.images?.[0] || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            )}

            {/* Toggle button */}
            <button
              onClick={() => setShow3D(!show3D)}
              className="absolute bottom-4 right-4 flex items-center gap-2 glass px-4 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/20 transition-all"
            >
              {show3D ? (
                <><RotateCcw size={16} /> View Photo</>
              ) : (
                <><Box size={16} /> View 3D Model</>
              )}
            </button>

            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-primary-500 text-white text-sm font-bold px-3 py-1 rounded-lg">
                -{discount}% OFF
              </span>
            )}
          </div>

          {show3D && (
            <p className="text-white/40 text-xs text-center mt-2">
              Drag to rotate • Scroll to zoom
            </p>
          )}
        </div>

        {/* Right: Product info */}
        <div className="space-y-6">
          <div>
            <p className="text-primary-500 font-semibold uppercase tracking-wider text-sm mb-1">
              {product.brand}
            </p>
            <h1 className="text-3xl font-black text-white mb-3">{product.name}</h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
                  />
                ))}
              </div>
              <span className="text-white/60 text-sm">{product.rating} ({product.reviewCount} reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black text-white">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-xl text-white/40 line-through">${product.originalPrice.toFixed(2)}</span>
            )}
            {discount > 0 && (
              <span className="text-primary-500 font-semibold text-sm">You save ${(product.originalPrice - product.price).toFixed(2)}</span>
            )}
          </div>

          <p className="text-white/70 leading-relaxed">{product.description}</p>

          {/* Colors */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <p className="text-white/60 text-sm mb-2 font-medium">Color</p>
              <div className="flex gap-3 flex-wrap">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`w-9 h-9 rounded-full border-2 transition-all ${
                      selectedColor === c ? 'border-primary-500 scale-110' : 'border-white/30 hover:border-white/60'
                    }`}
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <p className="text-white/60 text-sm mb-2 font-medium">Size</p>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                      selectedSize === s
                        ? 'bg-primary-500 border-primary-500 text-white'
                        : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty + Add to Cart */}
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2 card px-3 py-2">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="text-white/60 hover:text-white">
                <Minus size={16} />
              </button>
              <span className="text-white font-semibold w-8 text-center">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="text-white/60 hover:text-white">
                <Plus size={16} />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              className="btn-primary flex items-center gap-2 flex-1 justify-center"
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>
          </div>

          {/* Tags */}
          {product.tags && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="text-xs px-3 py-1 bg-white/10 rounded-full text-white/50">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Stock */}
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 size={16} className="text-green-400" />
            <span className="text-green-400 font-medium">In Stock</span>
            <span className="text-white/40">· {product.stockCount} available</span>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16 grid lg:grid-cols-2 gap-10">
        {/* Existing reviews */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>
          {product.reviews && product.reviews.length > 0 ? (
            <div className="space-y-4">
              {product.reviews.map((r, i) => (
                <div key={i} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{r.user}</span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star
                          key={j}
                          size={12}
                          className={j < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-white/70 text-sm">{r.comment}</p>
                  <p className="text-white/30 text-xs mt-2">{new Date(r.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-white/40">No reviews yet. Be the first!</p>
          )}
        </div>

        {/* Review form */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Write a Review</h2>
          <form onSubmit={handleReview} className="card p-6 space-y-4">
            <div>
              <label className="text-white/60 text-sm block mb-2">Your Name</label>
              <input
                type="text"
                value={reviewForm.user}
                onChange={(e) => setReviewForm({ ...reviewForm, user: e.target.value })}
                placeholder="John Doe"
                className="input w-full"
              />
            </div>
            <div>
              <label className="text-white/60 text-sm block mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: r })}
                  >
                    <Star
                      size={24}
                      className={r <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/30'}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-white/60 text-sm block mb-2">Review</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share your experience..."
                rows={4}
                className="input w-full resize-none"
              />
            </div>
            <button type="submit" disabled={submittingReview} className="btn-primary w-full">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
