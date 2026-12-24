import React, { useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Avatar } from '../../components/common/Avatar.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import AuthContext from '../../context/AuthContext.jsx';
import { APP_CONFIG } from '../../constants/config.js';
import api from '../../services/api.js';

export function AuthorityProfilePage() {
  const auth = useContext(AuthContext);
  const currentUser = auth?.user;

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    roleLabel: 'Municipal Authority Officer',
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
      toast.error('Officer name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      if (APP_CONFIG.useMockApi) {
        auth?.updateUser?.({ name: form.name.trim(), phone: form.phone.trim() });
        toast.success('Officer profile updated.');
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
      toast.success('Officer profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Officer Account"
        title="Profile"
        description="Manage your live authorized officer contact details."
      />

      <Card className="space-y-6">
        <div className="flex items-center gap-4 pb-5 border-b border-[#E5E9F2]">
          <Avatar
            name={form.name || 'Authority Officer'}
            src={currentUser?.profileImage}
            size="xl"
            status="online"
          />
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
              {form.name || 'Authority Officer'}
            </h2>
            <p className="text-sm text-[#64748B]">
              {form.roleLabel} · {form.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input label="Official Email" value={form.email} disabled />
            <Input
              label="Phone Number"
              value={form.phone}
              placeholder="+91 98765 43210"
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
            <Input label="Access Role" value={form.roleLabel} disabled />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" leftIcon={Save} isLoading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default AuthorityProfilePage;