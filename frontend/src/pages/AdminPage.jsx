/**
 * AdminPage
 *
 * Admin Product Upload page.
 * Contains the product form and the live WorkflowStatus tracker.
 *
 * Flow:
 *   1. Admin fills out the form and submits
 *   2. Frontend calls POST /api/admin/products (multipart)
 *   3. Backend returns workflowId immediately
 *   4. WorkflowStatus component polls /api/admin/workflow/:id every 1.5s
 *   5. Admin sees each agent light up in real time
 *   6. On completion, the new product appears in the shop
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { uploadProduct, listWorkflows } from '../api/admin';
import WorkflowStatus from '../components/admin/WorkflowStatus';
import {
  Upload, Plus, ArrowLeft, Package,
  DollarSign, Tag, Layers, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['shoes', 'shirts', 'watches', 'pants'];

// ── Reusable input components ──────────────────────────────────────────────
function Field({ label, required, children, hint }) {
  return (
    <div>
      <label className="block text-sm text-gray-400 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="text-gray-600 text-xs mt-1">{hint}</p>}
    </div>
  );
}

const inputClass =
  'w-full bg-[#0f0f0f] border border-gray-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-gray-600 placeholder-gray-700 transition';

// ── Main component ─────────────────────────────────────────────────────────
export default function AdminPage() {
  const [form, setForm] = useState({
    name: '', description: '', price: '', originalPrice: '',
    category: '', brand: '', stock: '', colors: '', sizes: '',
    imageUrls: '', featured: false,
  });
  const [files, setFiles]             = useState([]);
  const [workflowId, setWorkflowId]   = useState(null);
  const [loading, setLoading]         = useState(false);
  const [submitted, setSubmitted]     = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleFiles(e) {
    setFiles(Array.from(e.target.files));
  }

  function resetForm() {
    setForm({
      name: '', description: '', price: '', originalPrice: '',
      category: '', brand: '', stock: '', colors: '', sizes: '',
      imageUrls: '', featured: false,
    });
    setFiles([]);
    setWorkflowId(null);
    setSubmitted(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setWorkflowId(null);
    setSubmitted(false);

    try {
      // Build FormData — required for file uploads
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
      });

      // Append each image URL as separate field (backend reads array)
      if (form.imageUrls) {
        form.imageUrls.split('\n').forEach((url) => {
          const u = url.trim();
          if (u) fd.append('imageUrls', u);
        });
      }

      // Append uploaded files
      files.forEach((file) => fd.append('images', file));

      const result = await uploadProduct(fd);

      // Show the workflow tracker
      setWorkflowId(result.workflowId);
      setSubmitted(true);
      toast.success('Workflow started! Watch agents run below ↓');
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      toast.error(msg);

      // Even on error, if we got a workflowId show the status panel
      if (err.response?.data?.workflowId) {
        setWorkflowId(err.response.data.workflowId);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleWorkflowComplete(workflow) {
    if (workflow.finalProductId) {
      toast.success(`"${workflow.finalProductId.name}" is now live in the shop!`, { duration: 5000 });
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-16 px-4">
      <div className="max-w-3xl mx-auto">

        {/* ── Header ── */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-white text-sm mb-4 transition">
            <ArrowLeft className="w-4 h-4" /> Back to Store
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/5 border border-gray-800 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Admin — Upload Product</h1>
              <p className="text-gray-500 text-sm">
                Powered by multi-agent orchestration · 5 agents run in parallel
              </p>
            </div>
          </div>
        </div>

        {/* ── Architecture note ── */}
        <div className="mb-6 p-4 bg-blue-950/20 border border-blue-800/30 rounded-xl text-sm text-blue-300">
          <p className="font-medium mb-1">How this works</p>
          <p className="text-blue-400/70 text-xs leading-relaxed">
            When you submit, the backend <strong>Orchestrator</strong> launches 5 agents
            simultaneously using <code className="bg-black/30 px-1 rounded">Promise.allSettled</code>.
            Validation, Image processing, SEO generation, AI description, and Tag generation
            all run <strong>at the same time</strong>. Results are merged and saved to MongoDB.
            Watch the progress panel below after you submit.
          </p>
        </div>

        {/* ── Form ── */}
        {!submitted ? (
          <form onSubmit={handleSubmit} className="bg-[#161616] border border-gray-800 rounded-2xl p-6 space-y-5">

            {/* Row: name + category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Product Name" required>
                <input name="name" value={form.name} onChange={handleChange}
                  placeholder="e.g. Nike Air Max 90" className={inputClass} required />
              </Field>
              <Field label="Category" required>
                <select name="category" value={form.category} onChange={handleChange}
                  className={inputClass} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Description */}
            <Field label="Description" required hint="At least 10 characters. AI Agent will enhance this.">
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={3} placeholder="Basic product description…"
                className={`${inputClass} resize-none`} required />
            </Field>

            {/* Row: price + original price + brand */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Price ($)" required>
                <input name="price" type="number" step="0.01" min="0" value={form.price}
                  onChange={handleChange} placeholder="49.99" className={inputClass} required />
              </Field>
              <Field label="Original Price ($)" hint="For discount display">
                <input name="originalPrice" type="number" step="0.01" min="0"
                  value={form.originalPrice} onChange={handleChange}
                  placeholder="79.99" className={inputClass} />
              </Field>
              <Field label="Brand">
                <input name="brand" value={form.brand} onChange={handleChange}
                  placeholder="e.g. Nike" className={inputClass} />
              </Field>
            </div>

            {/* Row: stock + colors + sizes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Stock Quantity">
                <input name="stock" type="number" min="0" value={form.stock}
                  onChange={handleChange} placeholder="100" className={inputClass} />
              </Field>
              <Field label="Colors" hint="Comma-separated">
                <input name="colors" value={form.colors} onChange={handleChange}
                  placeholder="Black, White, Red" className={inputClass} />
              </Field>
              <Field label="Sizes" hint="Comma-separated">
                <input name="sizes" value={form.sizes} onChange={handleChange}
                  placeholder="S, M, L, XL" className={inputClass} />
              </Field>
            </div>

            {/* Image URLs */}
            <Field label="Image URLs" hint="One URL per line (Unsplash, etc.)">
              <textarea name="imageUrls" value={form.imageUrls} onChange={handleChange}
                rows={3} placeholder={"https://images.unsplash.com/photo-xxx\nhttps://..."}
                className={`${inputClass} resize-none font-mono text-xs`} />
            </Field>

            {/* File upload */}
            <Field label="Upload Images" hint="Up to 5 files, max 20MB each">
              <label className="flex items-center gap-3 border border-dashed border-gray-700 rounded-xl px-4 py-5 cursor-pointer hover:border-gray-500 transition group">
                <Upload className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition" />
                <span className="text-gray-500 group-hover:text-gray-300 text-sm transition">
                  {files.length > 0
                    ? `${files.length} file(s) selected: ${files.map(f => f.name).join(', ')}`
                    : 'Click to choose image files'}
                </span>
                <input type="file" multiple accept="image/*" onChange={handleFiles} className="hidden" />
              </label>
            </Field>

            {/* Featured toggle */}
            <label className="flex items-center gap-3 cursor-pointer">
              <div className={`relative w-10 h-5 rounded-full transition-colors ${form.featured ? 'bg-white' : 'bg-gray-700'}`}>
                <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-black rounded-full transition-transform ${form.featured ? 'translate-x-5' : ''}`} />
              </div>
              <input type="checkbox" name="featured" checked={form.featured}
                onChange={handleChange} className="sr-only" />
              <span className="text-sm text-gray-400">Mark as Featured Product</span>
            </label>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-white text-black font-semibold rounded-xl hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Starting Orchestrator…
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Upload Product via Orchestrator
                </>
              )}
            </button>
          </form>
        ) : (
          /* ── Success state ── */
          <div className="bg-[#161616] border border-gray-800 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-6 h-6 text-green-400" />
            </div>
            <h2 className="text-white font-semibold text-lg mb-1">Orchestrator Running</h2>
            <p className="text-gray-500 text-sm mb-4">All 5 agents launched in parallel. See live status below.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={resetForm}
                className="px-4 py-2 border border-gray-700 text-gray-300 rounded-xl text-sm hover:border-gray-500 transition">
                Upload Another
              </button>
              <Link to="/shop"
                className="px-4 py-2 bg-white text-black rounded-xl text-sm font-medium hover:bg-gray-100 transition">
                View Shop
              </Link>
            </div>
          </div>
        )}

        {/* ── Live Workflow Status Tracker ── */}
        <WorkflowStatus workflowId={workflowId} onComplete={handleWorkflowComplete} />

      </div>
    </div>
  );
}
