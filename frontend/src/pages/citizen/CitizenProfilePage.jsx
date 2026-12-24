import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Avatar } from '../../components/common/Avatar.jsx';
import { Button } from '../../components/common/Button.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { APP_CONFIG } from '../../constants/config.js';
import api from '../../services/api.js';

export function CitizenProfilePage() {
  const auth = useContext(AuthContext);
  const currentUser = auth?.user;

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: 'Central Zone',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (APP_CONFIG.useMockApi || !currentUser) return;
    let active = true;
    api
      .get('/users/profile')
      .then((res) => {
        const u = res.data?.data?.user;
        if (active && u) {
          setForm((prev) => ({
            ...prev,
            name: u.name || '',
            email: u.email || '',
            phone: u.phone || '',
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Full name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      if (APP_CONFIG.useMockApi) {
        auth?.updateUser?.({ name: form.name.trim(), phone: form.phone.trim() });
        toast.success('Profile updated.');
        return;
      }

      const { data } = await api.patch('/users/profile', {
        name: form.name.trim(),
        phone: form.phone.trim(),
      });
      const updated = data.data?.user;
      if (updated) {
        auth?.updateUser?.({
          name: updated.name,
          phone: updated.phone,
        });
      }
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Manage your contact details and neighborhood information."
      />

      <Card className="space-y-6">
        <div className="flex items-center gap-4 pb-5 border-b border-[#E5E9F2]">
          <Avatar name={form.name || 'Citizen'} src={currentUser?.profileImage} size="xl" status="online" />
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
              {form.name || 'Citizen User'}
            </h2>
            <p className="text-sm text-[#64748B]">Citizen Member · {form.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={update('name')}
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                disabled
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] text-sm text-[#64748B] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                placeholder="+91 98765 43210"
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Address / Ward
              </label>
              <input
                type="text"
                value={form.address}
                onChange={update('address')}
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" leftIcon={Save} isLoading={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default CitizenProfilePage;