import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Building2, CheckCircle2, FolderOpen, Layers, Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Input } from '../../components/common/Input.jsx';
import { departmentService } from '../../services/departmentService.js';

export function DepartmentManagementPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    departmentName: '',
    departmentCode: '',
    description: '',
  });

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await departmentService.list();
      setDepartments(Array.isArray(rows) ? rows : []);
    } catch (err) {
      toast.error(err.message || 'Could not load departments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.departmentName.trim() || !form.departmentCode.trim()) {
      toast.error('Department name and code are required.');
      return;
    }

    setCreating(true);
    try {
      await departmentService.create({
        departmentName: form.departmentName.trim(),
        departmentCode: form.departmentCode.trim().toUpperCase(),
        description: form.description.trim(),
      });
      toast.success('Department created.');
      setModalOpen(false);
      setForm({ departmentName: '', departmentCode: '', description: '' });
      await loadDepartments();
    } catch (err) {
      toast.error(err.message || 'Could not create department.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Authority Operations"
        title="Departments"
        description="Live incident workload and resolution rates across municipal response teams."
        actions={
          <Button
            variant="primary"
            size="sm"
            leftIcon={Plus}
            onClick={() => setModalOpen(true)}
          >
            Add Department
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-[#F1F5F9] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {departments.map((dept) => {
            const open = dept.openCount ?? 0;
            const resolved = dept.resolvedCount ?? 0;
            const total = dept.totalCount ?? open + resolved;
            const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;

            return (
              <Card key={dept._id || dept.departmentCode} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-[Manrope] text-sm font-bold text-[#0F172A] truncate">
                        {dept.departmentName || dept.name}
                      </h3>
                      <p className="text-xs text-[#64748B] truncate">
                        Code: <span className="font-mono font-semibold">{dept.departmentCode}</span>
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                      open === 0 || pct >= 50
                        ? 'bg-[#D1FAE5] text-[#059669]'
                        : 'bg-[#FEF3C7] text-[#D97706]'
                    }`}
                  >
                    {total === 0 ? 'Idle' : open === 0 ? 'Clear' : `${open} Active`}
                  </span>
                </div>

                {dept.description && (
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {dept.description}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2 text-center bg-[#F8FAFC] rounded-xl p-3 border border-[#E5E9F2]">
                  <div>
                    <FolderOpen className="w-3.5 h-3.5 mx-auto text-[#D97706] mb-1" aria-hidden="true" />
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">{open}</p>
                    <p className="text-[10px] text-[#64748B]">Open</p>
                  </div>
                  <div>
                    <CheckCircle2 className="w-3.5 h-3.5 mx-auto text-[#059669] mb-1" aria-hidden="true" />
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">{resolved}</p>
                    <p className="text-[10px] text-[#64748B]">Resolved</p>
                  </div>
                  <div>
                    <Layers className="w-3.5 h-3.5 mx-auto text-[#4F46E5] mb-1" aria-hidden="true" />
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">{total}</p>
                    <p className="text-[10px] text-[#64748B]">Assigned</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-[#64748B]">
                    <span>Resolution rate</span>
                    <span className="font-semibold text-[#0F172A] tabular-nums">{pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Municipal Department"
        description="Create a new response team available for incident dispatch."
        size="sm"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Department Name"
            placeholder="e.g., Parks & Urban Forestry"
            value={form.departmentName}
            onChange={(e) => setForm((p) => ({ ...p, departmentName: e.target.value }))}
            required
          />
          <Input
            label="Department Code"
            placeholder="e.g., PARKS"
            value={form.departmentCode}
            onChange={(e) => setForm((p) => ({ ...p, departmentCode: e.target.value }))}
            required
          />
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Scope of civic responsibilities..."
              className="w-full p-3 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5] resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={creating}>
              Create Department
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default DepartmentManagementPage;