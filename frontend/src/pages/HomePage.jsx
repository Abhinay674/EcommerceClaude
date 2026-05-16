import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield, Truck, RotateCcw } from 'lucide-react';
import { getProducts } from '../api/products';
import ProductCard from '../components/ui/ProductCard';

const categories = [
  { id: 'shoes', label: 'Shoes', emoji: '👟', desc: '10 premium styles', color: 'from-orange-500 to-red-600' },
  { id: 'shirts', label: 'Shirts', emoji: '👔', desc: 'Classic & modern cuts', color: 'from-blue-500 to-indigo-600' },
  { id: 'watches', label: 'Watches', emoji: '⌚', desc: 'Swiss-inspired luxury', color: 'from-yellow-500 to-amber-600' },
  { id: 'pants', label: 'Pants', emoji: '👖', desc: 'Perfect fit guaranteed', color: 'from-green-500 to-emerald-600' },
];

const features = [
  { icon: Shield, label: 'Authentic Products', desc: '100% genuine items' },
  { icon: Truck, label: 'Free Shipping', desc: 'On orders over $75' },
  { icon: RotateCcw, label: 'Easy Returns', desc: '30-day return policy' },
  { icon: Sparkles, label: 'Premium Quality', desc: 'Curated collections' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    getProducts({ featured: 'true' })
      .then((res) => setFeatured(res.data.products.slice(0, 8)))
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1920')] bg-cover bg-center opacity-5" />
        <div className="relative max-w-7xl mx-auto px-6 py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-primary-500/20 border border-primary-500/30 rounded-full px-4 py-2 text-sm text-primary-500 font-medium mb-6">
            <Sparkles size={14} /> New arrivals available now
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Style That Speaks{' '}
            <span className="bg-gradient-to-r from-primary-500 to-yellow-400 bg-clip-text text-transparent">
              For You
            </span>
          </h1>
          <p className="text-white/60 text-xl max-w-2xl mx-auto mb-10">
            Discover premium shoes, shirts, watches, and pants. Every product features an interactive 3D preview.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/shop" className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2">
              Shop Now <ArrowRight size={20} />
            </Link>
            <Link to="/shop?featured=true" className="btn-secondary text-lg px-8 py-4">
              View Featured
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-3">Shop by Category</h2>
        <p className="text-white/50 text-center mb-10">Click any category to explore with 3D product views</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="group relative overflow-hidden rounded-2xl p-6 text-center hover:scale-105 transition-all duration-300 card"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
              <div className="text-5xl mb-3">{cat.emoji}</div>
              <h3 className="text-white font-bold text-lg">{cat.label}</h3>
              <p className="text-white/50 text-sm mt-1">{cat.desc}</p>
              <div className="mt-3 text-primary-500 text-sm font-medium flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Explore <ArrowRight size={14} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white">Featured Products</h2>
              <p className="text-white/50 mt-1">Click any product to see its 3D view</p>
            </div>
            <Link
              to="/shop"
              className="text-primary-500 hover:text-primary-400 font-medium flex items-center gap-1 text-sm"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="border-t border-white/10 bg-white/2">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          {features.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="text-center">
              <div className="inline-flex p-3 rounded-xl bg-primary-500/10 text-primary-500 mb-3">
                <Icon size={24} />
              </div>
              <h3 className="text-white font-semibold text-sm">{label}</h3>
              <p className="text-white/50 text-xs mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
