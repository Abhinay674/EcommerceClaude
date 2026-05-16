import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Eye } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const size = product.sizes?.[0] || 'One Size';
    const color = product.colors?.[0] || '#000000';
    addItem(product, size, color);
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid #333' },
    });
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link to={`/product/${product._id}`} className="product-card group block">
      <div className="card overflow-hidden hover:border-primary-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10">
        {/* Image */}
        <div className="relative overflow-hidden aspect-square bg-white/5">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/400'}
            alt={product.name}
            className="product-card-img w-full h-full object-cover transition-transform duration-500"
          />
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-primary-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
              -{discount}%
            </span>
          )}
          {product.featured && (
            <span className="absolute top-2 right-2 bg-yellow-500/90 text-black text-xs font-bold px-2 py-1 rounded-lg">
              Featured
            </span>
          )}
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button
              onClick={handleQuickAdd}
              className="p-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white transition-all transform scale-90 group-hover:scale-100"
            >
              <ShoppingCart size={18} />
            </button>
            <span className="p-3 rounded-full bg-white/20 text-white">
              <Eye size={18} />
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-primary-500 font-semibold uppercase tracking-wider mb-1">
            {product.brand}
          </p>
          <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2 leading-snug">
            {product.name}
          </h3>
          <div className="flex items-center gap-1 mb-3">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-white/70">
              {product.rating} ({product.reviewCount})
            </span>
          </div>

          {/* Color swatches */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex gap-1 mb-3">
              {product.colors.slice(0, 4).map((c, i) => (
                <span
                  key={i}
                  className="w-4 h-4 rounded-full border border-white/30 inline-block"
                  style={{ backgroundColor: c }}
                />
              ))}
              {product.colors.length > 4 && (
                <span className="text-xs text-white/40 self-center">+{product.colors.length - 4}</span>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-lg">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-white/40 text-sm line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
