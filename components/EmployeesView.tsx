import React, { useState, useMemo } from 'react';
import {
  Users, Search, Plus, Phone, Mail, Calendar,
  Clock, DollarSign, X, Save, Edit3, UserCheck, UserX,
  Briefcase, Award
} from 'lucide-react';
import { Employee, Organization } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  employees: Employee[];
  organization: Organization;
  onUpdateEmployees: (employees: Employee[]) => void;
}

const EmployeesView: React.FC<Props> = ({ employees, organization, onUpdateEmployees }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const filteredEmployees = useMemo(() => {
    let list = employees;
    if (filter === 'active') list = list.filter(e => e.isActive);
    if (filter === 'inactive') list = list.filter(e => !e.isActive);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e => e.name.toLowerCase().includes(q) || e.phone.includes(q) || e.role.toLowerCase().includes(q));
    }
    return list;
  }, [employees, search, filter]);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter(e => e.isActive).length,
    totalSalaries: employees.filter(e => e.isActive).reduce((s, e) => s + e.salary, 0),
  }), [employees]);

  const openNew = () => {
    setEditEmployee({
      id: crypto.randomUUID(),
      name: '',
      phone: '',
      email: '',
      role: 'كاشير',
      salary: 0,
      hireDate: new Date().toISOString(),
      isActive: true,
      // FIXED: Proper attendance structure
      attendance: [],
    });
    setShowForm(true);
  };

  const openEdit = (e: Employee) => {
    setEditEmployee({ ...e });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!editEmployee || !editEmployee.name || !editEmployee.phone) return;
    const existing = employees.find(e => e.id === editEmployee.id);
    if (existing) {
      onUpdateEmployees(employees.map(e => e.id === editEmployee.id ? editEmployee : e));
    } else {
      onUpdateEmployees([...employees, editEmployee]);
    }
    setShowForm(false);
    setEditEmployee(null);
  };

  const toggleActive = (id: string) => {
    onUpdateEmployees(employees.map(e => e.id === id ? { ...e, isActive: !e.isActive } : e));
  };

  // FIXED: Calculate actual attendance hours from check-in/check-out records
  const getAttendanceStats = (employee: Employee) => {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const monthAttendance = (employee.attendance || []).filter(a => new Date(a.date) >= thisMonth);
    const daysWorked = monthAttendance.length;

    // FIXED: Calculate hours from actual check-in/out times
    const totalHours = monthAttendance.reduce((sum, a) => {
      if (a.checkIn && a.checkOut) {
        const checkIn = new Date(`${a.date}T${a.checkIn}`);
        const checkOut = new Date(`${a.date}T${a.checkOut}`);
        return sum + (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
      }
      return sum;
    }, 0);

    return { daysWorked, totalHours: Math.round(totalHours * 10) / 10 };
  };

  const roleColors: Record<string, string> = {
    'مدير': 'bg-violet-500/10 text-violet-500',
    'كاشير': 'bg-blue-500/10 text-blue-500',
    'محاسب': 'bg-emerald-500/10 text-emerald-500',
    'مخزني': 'bg-amber-500/10 text-amber-500',
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 lg:px-12 py-6 border-b border-slate-200 dark:border-white/5 bg-white/40 dark:bg-black/20 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">إدارة الموظفين</h1>
            <p className="text-[10px] font-bold text-slate-500 mt-1">
              {stats.active} نشط من {stats.total} • إجمالي الرواتب: {stats.totalSalaries.toFixed(2)} {organization.currencySymbol}/شهر
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input value={search} onChange={e => setSearch(e.target.value)} className="w-full pr-9 pl-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold outline-none focus:border-loop" placeholder="بحث..." />
            </div>
            <button onClick={openNew} className="px-5 py-2.5 bg-loop text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-lg">
              <Plus size={16} /> موظف جديد
            </button>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          {[
            { key: 'all' as const, label: 'الكل', count: stats.total },
            { key: 'active' as const, label: 'نشط', count: stats.active },
            { key: 'inactive' as const, label: 'غير نشط', count: stats.total - stats.active },
          ].map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${filter === tab.key ? 'bg-loop text-white shadow-lg' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500'}`}>
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Employee List */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-6 lg:p-12 space-y-3">
        {filteredEmployees.length === 0 ? (
          <div className="text-center py-20 opacity-30">
            <Users size={48} className="mx-auto mb-4" />
            <p className="text-xs font-black uppercase tracking-widest">لا يوجد موظفون</p>
          </div>
        ) : (
          filteredEmployees.map(emp => {
            const attStats = getAttendanceStats(emp);
            return (
              <div key={emp.id} className={`p-5 rounded-2xl bg-white dark:bg-white/[0.03] border transition-all ${emp.isActive ? 'border-slate-100 dark:border-white/5' : 'border-slate-100 dark:border-white/5 opacity-60'}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-lg ${emp.isActive ? 'bg-loop/10 text-loop' : 'bg-slate-200 dark:bg-white/10 text-slate-400'}`}>
                    {emp.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-slate-900 dark:text-white truncate">{emp.name}</p>
                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black ${roleColors[emp.role] || 'bg-slate-100 text-slate-500'}`}>{emp.role}</span>
                      {!emp.isActive && <span className="px-2 py-0.5 rounded-md text-[8px] font-black bg-rose-500/10 text-rose-500">غير نشط</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-slate-400">
                      <span className="flex items-center gap-1"><Phone size={10} /> {emp.phone}</span>
                      <span className="flex items-center gap-1"><Calendar size={10} /> منذ {new Date(emp.hireDate).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-center">
                    <div>
                      <p className="text-lg font-mono font-black text-loop">{emp.salary.toFixed(0)}</p>
                      {/* FIXED: Show the correct unit for salary */}
                      <p className="text-[9px] font-bold text-slate-400">{organization.currencySymbol}/شهر</p>
                    </div>
                    <div>
                      <p className="text-lg font-mono font-black text-slate-900 dark:text-white">{attStats.daysWorked}</p>
                      <p className="text-[9px] font-bold text-slate-400">يوم هذا الشهر</p>
                    </div>
                    <div>
                      {/* FIXED: Show actual calculated hours */}
                      <p className="text-lg font-mono font-black text-amber-500">{attStats.totalHours}</p>
                      <p className="text-[9px] font-bold text-slate-400">ساعة</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(emp)} className="p-2 text-slate-400 hover:text-loop transition-colors"><Edit3 size={16} /></button>
                    <button onClick={() => toggleActive(emp.id)} className="p-2 text-slate-400 hover:text-amber-500 transition-colors">
                      {emp.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                    </button>
                  </div>
                </div>
                {/* Mobile stats */}
                <div className="md:hidden flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-white/5 text-xs font-bold">
                  <span className="text-loop">{emp.salary.toFixed(0)} {organization.currencySymbol}/شهر</span>
                  <span className="text-slate-400">{attStats.daysWorked} يوم • {attStats.totalHours} ساعة</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && editEmployee && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative w-full max-w-xl bg-white dark:bg-slate-950 rounded-[3rem] shadow-2xl overflow-hidden border border-white/5">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-black">{employees.find(e => e.id === editEmployee.id) ? 'تعديل الموظف' : 'موظف جديد'}</h3>
                <button onClick={() => setShowForm(false)}><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الاسم الكامل *</label>
                    <input value={editEmployee.name} onChange={e => setEditEmployee({ ...editEmployee, name: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الهاتف *</label>
                    <input value={editEmployee.phone} onChange={e => setEditEmployee({ ...editEmployee, phone: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">البريد الإلكتروني</label>
                    <input value={editEmployee.email || ''} onChange={e => setEditEmployee({ ...editEmployee, email: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الوظيفة</label>
                    <select value={editEmployee.role} onChange={e => setEditEmployee({ ...editEmployee, role: e.target.value })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop">
                      <option value="مدير">مدير</option>
                      <option value="كاشير">كاشير</option>
                      <option value="محاسب">محاسب</option>
                      <option value="مخزني">مخزني</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">الراتب الشهري ({organization.currencySymbol})</label>
                    <input type="number" step="1" value={editEmployee.salary} onChange={e => setEditEmployee({ ...editEmployee, salary: parseFloat(e.target.value) || 0 })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop font-mono" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block">تاريخ التعيين</label>
                    <input type="date" value={editEmployee.hireDate.split('T')[0]} onChange={e => setEditEmployee({ ...editEmployee, hireDate: new Date(e.target.value).toISOString() })} className="w-full p-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-bold outline-none focus:border-loop" />
                  </div>
                </div>
              </div>
              <div className="p-8 border-t border-slate-100 dark:border-white/5">
                <button onClick={handleSave} className="w-full py-4 bg-loop text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg">
                  <Save size={18} /> حفظ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmployeesView;
