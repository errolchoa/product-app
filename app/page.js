'use client';
import React, { useEffect, useState } from 'react';
import { listProducts, createProduct, updateProduct, deleteProduct } from '../lib/products';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', description: '', category: '', inStock: true });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // load products
  async function load() {
    setLoading(true);
    try {
      const docs = await listProducts();
      setProducts(docs);
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  // CREATE
  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    if (!form.name || form.price === '') return setError('Name and price required');
    try {
      const created = await createProduct({
        name: form.name,
        price: parseFloat(form.price),
        description: form.description,
        category: form.category,
        inStock: !!form.inStock,
      });
      setProducts(prev => [created, ...prev]);
      setForm({ name: '', price: '', description: '', category: '', inStock: true });
    } catch (err) {
      setError(err?.message || String(err));
    }
  }

  // START EDIT
  function startEdit(p) {
    setEditingId(p.$id);
    setEditForm({
      name: p.name || '',
      price: p.price != null ? String(p.price) : '',
      description: p.description || '',
      category: p.category || '',
      inStock: !!p.inStock,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // UPDATE
  async function handleUpdate(e) {
    e.preventDefault();
    setError('');
    if (!editForm.name || editForm.price === '') return setError('Name and price required');
    try {
      const updated = await updateProduct(editingId, {
        name: editForm.name,
        price: parseFloat(editForm.price),
        description: editForm.description,
        category: editForm.category,
        inStock: !!editForm.inStock,
      });
      setProducts(prev => prev.map(x => (x.$id === editingId ? updated : x)));
      setEditingId(null);
      setEditForm({});
    } catch (err) {
      setError(err?.message || String(err));
    }
  }

  // DELETE
  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.$id !== id));
    } catch (err) {
      setError(err?.message || String(err));
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">🛍️ Products</h1>
        <p className="text-sm text-gray-600">Create, edit, and delete products — responsive layout.</p>
      </header>

      {/* FORM */}
      <section className="mb-8">
        <div className="card p-6">
          <h2 className="text-lg font-medium mb-4">{editingId ? 'Edit product' : 'Add product'}</h2>

          {error && <div className="mb-4 text-red-600">{error}</div>}

          <form onSubmit={editingId ? handleUpdate : handleCreate} className="grid gap-4 sm:grid-cols-2">
            <input
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Product name"
              value={editingId ? editForm.name : form.name}
              onChange={(e) => editingId ? setEditForm({ ...editForm, name: e.target.value }) : setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Price (e.g. 199.99)"
              value={editingId ? editForm.price : form.price}
              onChange={(e) => editingId ? setEditForm({ ...editForm, price: e.target.value }) : setForm({ ...form, price: e.target.value })}
              required
            />
            <input
              className="border rounded px-3 py-2 col-span-1 sm:col-span-2"
              placeholder="Category"
              value={editingId ? editForm.category : form.category}
              onChange={(e) => editingId ? setEditForm({ ...editForm, category: e.target.value }) : setForm({ ...form, category: e.target.value })}
            />
            <textarea
              className="border rounded px-3 py-2 col-span-1 sm:col-span-2 min-h-[80px]"
              placeholder="Description"
              value={editingId ? editForm.description : form.description}
              onChange={(e) => editingId ? setEditForm({ ...editForm, description: e.target.value }) : setForm({ ...form, description: e.target.value })}
            />
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editingId ? !!editForm.inStock : !!form.inStock}
                onChange={(e) => editingId ? setEditForm({ ...editForm, inStock: e.target.checked }) : setForm({ ...form, inStock: e.target.checked })}
                className="h-4 w-4"
              />
              <span className="text-sm">In stock</span>
            </label>

            <div className="flex gap-3 justify-end sm:col-span-2">
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setEditForm({}); }}
                  className="px-4 py-2 border rounded hover:bg-gray-100">
                  Cancel
                </button>
              )}

              <button
                type="submit"
                className={`px-4 py-2 rounded text-white ${editingId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
              >
                {editingId ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* PRODUCTS LIST */}
      <section>
        <h2 className="text-lg font-medium mb-4">Products {loading && '(loading...)'}</h2>
        {products.length === 0 && !loading ? (
          <div className="text-gray-600">No products yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map(p => (
              <article key={p.$id} className="card p-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <div className="text-sm text-gray-600 mb-2">Category: {p.category || '—'}</div>
                  <p className="text-sm mb-3 line-clamp-3">{p.description || 'No description'}</p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <div className="text-lg font-medium">₱{p.price}</div>
                    <div className="text-xs text-gray-500">{p.inStock ? 'In stock' : 'Out of stock'}</div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(p)}
                      className="px-3 py-1 border rounded hover:bg-gray-100"
                      aria-label={`Edit ${p.name}`}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(p.$id)}
                      className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                      aria-label={`Delete ${p.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}