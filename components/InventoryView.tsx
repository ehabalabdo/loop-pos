import React, { useState, useMemo } from 'react';
import {
  Package, Search, Plus, Minus, Edit3, Archive, RefreshCw,
  X, Save, Image, Barcode, Tag, AlertTriangle, Check, RotateCcw
} from 'lucide-react';
import { Product, Organization } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  products: Product[];
  organization: Organization;
  onUpdateProducts: (products: Product[]) => void;
}

const InventoryView: React.FC<Props> = ({ products, organization, onUpdateProducts }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'archived'>('all');
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (filter === 'low') list = list.filter(p => p.stock <= p.minStock && !p.isArchived);
    else if (filter === 'archived') list = list.filter(p => p.isArchived);
    else list = list.filter(p => !p.isArchived);

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.category.toLowerCase().includes(q));
    }
    return list;
  }, [products, search, filter]);

  const stats = useMemo(() => ({
    total: products.filter(p => !p.isArchived).length,
    lowStock: products.filter(p => p.stock <= p.minStock && !p.isArchived).length,
    archived: products.filter(p => p.isArchived).length,
    totalValue: products.filter(p => !p.isArchived).reduce((s, p) => s + p.price * p.stock, 0),
  }), [products]);

  const openNew = () => {
    setEditProduct({
      id: crypto.randomUUID(),
      name: '',
      barcode: '',
      price: 0,
      cost: 0,
      taxRate: organization.taxRate,
      stock: 0,
      minStock: 5,
      category: '',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200',
      isArchived: false,
      status: 'Active',
    });
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct({ ...p });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!editProduct || !editProduct.name || !editProduct.barcode) return;
    const existing = products.find(p => p.id === editProduct.id);
    if (existing) {
      onUpdateProducts(products.map(p => p.id === editProduct.id ? editProduct : p));
    } else {
      onUpdateProducts([...products, editProduct]);
    }
    setShowForm(false);
    setEditProduct(null);
  };

  const toggleArchive = (id: string) => {
    onUpdateProducts(products.map(p => p.id === id ? { ...p, isArchived: !p.isArchived, status: p.isArchived ? 'Active' as const : 'Inactive' as const } : p));
  };

  const adjustStock = (id: string, delta: number) => {
    onUpdateProducts(products.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
  };

  const filterTabs = [
    { key: 'all' as const, label: 'الكل', count: stats.total },
    { key: 'low' as const, label: 'مخزون منخفض', count: stats.lowStock },
    { key: 'archived' as const, label: 'مؤرشف', count: stats.archived },
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 lg:px-12 py-6 border-b border-slate-200 dark:border-white/5 bg-white/40 dark:bg-black/20 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">إدارة المخزون</h1>
            <p className="text-[10px] font-bold text-slate-500 mt-1">
              قيمة المخزون: {stats.totalValue.toFixed(2)} {organization.currencySymbol}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input value={search} onChange={e => setSearch(e.target.value)} className="w-full pr-9 pl-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold outline-none focus:border-loop transition-colors" placeholder="بحث بالاسم أو الباركود..." />
            </div>
            <button onClick={openNew} className="px-5 py-2.5 bg-loop text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-lg hover:shadow-xl transition-all">
              <Plus size={16} /> منتج جديد
            </button>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          {filterTabs.map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${filter === tab.key ? 'bg-loop text-white shadow-lg' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 hover:border-loop/30'}`}>
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-6 lg:p-12">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 opacity-30">
            <Package size={48} className="mx-auto mb-4" />
            <p className="text-xs font-black uppercase tracking-widest">لا توجد منتجات</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProducts.map(p => (
              <motion.div key={p.id} layout className={`p-5 rounded-2xl bg-white dark:bg-white/[0.03] border transition-all ${p.stock <= p.minStock && !p.isArchived ? 'border-amber-500/30' : 'border-slate-100 dark:border-white/5'}`}>
                <div className="flex items-center gap-4">
                  <img src={p.image} className="w-12 h-12 rounded-xl object-cover" alt="" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-slate-900 dark:text-white truncate">{p.name}</p>
                      {p.stock <= p.minStock && !p.isArchived && <AlertTriangle size={14} className="text-amber-500 flex-shrink-0" />}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-400">
                      <span className="flex items-center gap-1"><Barcode size={10} /> {p.barcode}</span>
                      <span className="flex items-center gap-1"><Tag size={10} /> {p.category}</span>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-center">
                    <div>
                      <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{p.price.toFixed(2)}</p>
                      <p className="text-[9px] font-bold text-slate-400">سعر البيع</p>
                    </div>
                    <div>
                      <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{p.cost.toFixed(2)}</p>
                      <p className="text-[9px] font-bold text-slate-400">التكلفة</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => adjustStock(p.id, -1)} className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors"><Minus size={12} /></button>
                        <p className={`text-lg font-mono font-black w-10 text-center ${p.stock <= p.minStock ? 'text-amber-500' : 'text-slate-900 dark:text-white'}`}>{p.stock}</p>
                        <button onClick={() => adjustStock(p.id, 1)} className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-400 hover:text-loop transition-colors"><Plus size={12} /></button>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 mt-1">المخزون</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(p)} className="p-2 text-slate-400 hover:text-loop transition-colors"><Edit3 size={16} /></button>
                    <button onClick={() => toggleArchive(p.id)} className="p-2 text-slate-400 hover:text-amber-500 transition-colors">
                      {p.isArchived ? <RotateCcw size={16} /> : <Archive size={16} />}
                    </button>
                  </div>
                </div>
                {/* Mobile stock controls */}
                <div className="md:hidden flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-white/5">
                  <span className="text-xs font-bold text-loop">{p.price.toFixed(2)} {organization.currencySymbol}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => adjustStock(p.id, -1)} className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center"><Minus size={12} /></button>
                    <span className={`text-sm font-mono font-black ${p.stock <= p.minStock ? 'text-amber-500' : ''}`}>{p.stock}</span>
                    <button onClick={() => adjustStock(p.id, 1)} className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center"><Plus size={12} /></button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {showForm && editProduct && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative w-full max-w-xl bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-white/5">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">{products.find(p => p.id === editProduct.id) ? 'تعديل المنتج' : 'منتج جديد'}</h3>
                <button onClick={() => setShowForm(false)} className="p-2"><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">اسم المنتج *</label>
                    <input value={editProduct.name} onChange={e => setEditProduct({ ...editProduct, name: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" placeholder="مثال: قهوة عربية" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الباركود *</label>
                    <input value={editProduct.barcode} onChange={e => setEditProduct({ ...editProduct, barcode: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" placeholder="مثال: 1234567890" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">التصنيف</label>
                    <input value={editProduct.category} onChange={e => setEditProduct({ ...editProduct, category: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" placeholder="مثال: مشروبات" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">سعر البيع</label>
                    <input type="number" step="0.01" value={editProduct.price} onChange={e => setEditProduct({ ...editProduct, price: parseFloat(e.target.value) || 0 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">التكلفة</label>
                    <input type="number" step="0.01" value={editProduct.cost} onChange={e => setEditProduct({ ...editProduct, cost: parseFloat(e.target.value) || 0 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">نسبة الضريبة %</label>
                    <input type="number" step="0.01" value={editProduct.taxRate * 100} onChange={e => setEditProduct({ ...editProduct, taxRate: (parseFloat(e.target.value) || 0) / 100 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الكمية</label>
                    <input type="number" value={editProduct.stock} onChange={e => setEditProduct({ ...editProduct, stock: parseInt(e.target.value) || 0 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الحد الأدنى</label>
                    <input type="number" value={editProduct.minStock} onChange={e => setEditProduct({ ...editProduct, minStock: parseInt(e.target.value) || 0 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">رابط الصورة</label>
                    <input value={editProduct.image} onChange={e => setEditProduct({ ...editProduct, image: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" placeholder="https://..." />
                  </div>
                </div>
              </div>
              <div className="p-8 border-t border-slate-100 dark:border-white/5">
                <button onClick={handleSave} className="w-full py-4 bg-loop text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg">
                  <Save size={18} /> حفظ المنتج
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InventoryView;
