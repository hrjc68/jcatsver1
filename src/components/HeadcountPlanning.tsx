import React, { useState } from 'react';
import { HeadcountPlan, Candidate } from '../types';
import { Plus, Edit2, Trash2, Building, Target, MapPin, TrendingUp, Users, DollarSign, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeadcountPlanningProps {
  plans: HeadcountPlan[];
  candidates: Candidate[];
  onAddPlan: (plan: HeadcountPlan) => void;
  onUpdatePlan: (plan: HeadcountPlan) => void;
  onDeletePlan: (id: string) => void;
}

export default function HeadcountPlanning({ plans, candidates, onAddPlan, onUpdatePlan, onDeletePlan }: HeadcountPlanningProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<HeadcountPlan | null>(null);
  const [formData, setFormData] = useState<Partial<HeadcountPlan>>({
    department: '',
    position: '',
    role: '',
    salaryRange: '',
    level: '',
    location: '',
    requiredCount: 0,
    currentCount: 0
  });

  const handleOpenModal = (plan?: HeadcountPlan) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData(plan);
    } else {
      setEditingPlan(null);
      setFormData({
        department: '',
        position: '',
        role: '',
        salaryRange: '',
        level: '',
        location: '',
        requiredCount: 0,
        currentCount: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const planData = {
      ...formData,
      id: editingPlan?.id || Math.random().toString(36).substr(2, 9),
    } as HeadcountPlan;

    if (editingPlan) {
      onUpdatePlan(planData);
    } else {
      onAddPlan(planData);
    }
    setIsModalOpen(false);
  };

  const getHiredCount = (plan: HeadcountPlan) => {
    return candidates.filter(c => 
      c.stage === 'Hired' && 
      c.jobPosition === plan.position && 
      c.department === plan.department &&
      c.location === plan.location &&
      c.proposedLevel === plan.level &&
      c.jobTitle === plan.role
    ).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Định biên nhân sự</h2>
          <p className="text-slate-500 text-sm">Quản lý kế hoạch và tiến độ tuyển dụng theo định biên.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Plus className="w-4 h-4" />
          Thêm định biên
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard 
          icon={<Target className="w-5 h-5 text-blue-600" />} 
          label="Tổng yêu cầu" 
          value={plans.reduce((acc, p) => acc + p.requiredCount, 0)} 
          color="bg-blue-50"
        />
        <SummaryCard 
          icon={<Users className="w-5 h-5 text-green-600" />} 
          label="Tổng hiện có" 
          value={plans.reduce((acc, p) => acc + p.currentCount, 0)} 
          color="bg-green-50"
        />
        <SummaryCard 
          icon={<TrendingUp className="w-5 h-5 text-purple-600" />} 
          label="Tổng đã tuyển" 
          value={plans.reduce((acc, p) => acc + getHiredCount(p), 0)} 
          color="bg-purple-50"
        />
        <SummaryCard 
          icon={<Users className="w-5 h-5 text-amber-600" />} 
          label="Tổng cần tuyển" 
          value={plans.reduce((acc, p) => acc + Math.max(0, p.requiredCount - (p.currentCount + getHiredCount(p))), 0)} 
          color="bg-amber-50"
        />
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Phòng ban</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Vị trí & Chức vụ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Mức lương & Level</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Khu vực</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Yêu cầu</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Đang có</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Đã tuyển</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Cần tuyển</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Hoàn thành</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {plans.map(plan => {
                const hired = getHiredCount(plan);
                const total = plan.currentCount + hired;
                const remaining = Math.max(0, plan.requiredCount - total);
                const rate = plan.requiredCount > 0 ? (total / plan.requiredCount) * 100 : 0;

                return (
                  <tr key={plan.id} className="group hover:bg-slate-50/50 transition-all">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-bold text-slate-900">{plan.department}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-slate-700 font-medium">{plan.position}</span>
                        <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">{plan.role}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-slate-600">
                          <DollarSign className="w-3 h-3 text-green-500" />
                          <span>{plan.salaryRange}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          <Award className="w-3 h-3 text-amber-500" />
                          <span>{plan.level}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs text-slate-600">
                        <MapPin className="w-3 h-3 text-blue-500" />
                        <span>{plan.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-bold text-slate-900">{plan.requiredCount}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-slate-600">{plan.currentCount}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-bold text-purple-600">{hired}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-sm font-bold ${remaining > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                        {remaining}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-[10px] font-bold ${rate >= 100 ? 'text-green-600' : 'text-blue-600'}`}>
                          {rate.toFixed(0)}%
                        </span>
                        <div className="w-16 bg-slate-100 h-1 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${rate >= 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                            style={{ width: `${Math.min(100, rate)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleOpenModal(plan)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm('Bạn có chắc chắn muốn xóa định biên này?')) {
                              onDeletePlan(plan.id);
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {plans.length === 0 && (
            <div className="text-center py-20 bg-slate-50/30">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">Chưa có kế hoạch định biên nào.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">
                  {editingPlan ? 'Chỉnh sửa định biên' : 'Thêm định biên mới'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <Plus className="w-6 h-6 text-slate-400 rotate-45" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phòng ban</label>
                    <select 
                      required
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="">Chọn phòng ban</option>
                      {['JCA 1', 'JCA 2', 'JCP 1', 'JCP 2', 'JCL', 'JCVIZ', 'Triển khai', 'Kế toán', 'HCNS', 'Marcom', 'Kinh doanh'].map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vị trí tuyển dụng</label>
                    <select 
                      required
                      value={formData.position}
                      onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="">Chọn vị trí</option>
                      {['Thiết kế Kiến trúc', 'Thiết kế Cảnh quan', 'Thiết kế Nội thất', 'Thiết kế Quy hoạch', 'Kết cấu', 'Dự toán', 'Triển khai Kiến trúc', 'Triển khai Cảnh quan', 'HCNS Tổng hợp', 'Graphic Designer', 'Marcom', 'Kế toán', 'Kinh doanh'].map(pos => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chức vụ</label>
                    <select 
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="">Chọn chức vụ</option>
                      {['Nhân viên', 'Chuyên viên', 'KTS', 'Kỹ sư', 'Chủ trì', 'Teamleader', 'Phó Trưởng phòng', 'Trưởng phòng'].map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Level</label>
                    <select 
                      required
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="">Chọn level</option>
                      {['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'].map(lvl => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mức lương</label>
                    <input 
                      required
                      type="text"
                      value={formData.salaryRange}
                      onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="VD: 15,000,000 - 20,000,000"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Khu vực</label>
                    <select 
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="">Chọn khu vực</option>
                      <option value="Hà Nội">Hà Nội</option>
                      <option value="TP. HCM">TP. HCM</option>
                      <option value="Đà Nẵng">Đà Nẵng</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Số lượng yêu cầu</label>
                      <input 
                        required
                        type="number"
                        min="0"
                        value={formData.requiredCount}
                        onChange={(e) => setFormData({ ...formData, requiredCount: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Số lượng đang có</label>
                      <input 
                        required
                        type="number"
                        min="0"
                        value={formData.currentCount}
                        onChange={(e) => setFormData({ ...formData, currentCount: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                  >
                    Hủy
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                  >
                    {editingPlan ? 'Cập nhật định biên' : 'Lưu định biên'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SummaryCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className={`${color} p-5 rounded-2xl border border-slate-100 shadow-sm`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-white rounded-lg shadow-sm">
          {icon}
        </div>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
}
