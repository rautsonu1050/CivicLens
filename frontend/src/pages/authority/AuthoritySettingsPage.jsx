import React, { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { cn } from '../../utils/cn.js';

const STORAGE_KEY = 'civiclens_authority_settings';

function readInitialSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {
    criticalAlerts: true,
    duplicateWarnings: true,
    autoRefreshMap: false,
  };
}

export function AuthoritySettingsPage() {
  const [settings, setSettings] = useState(readInitialSettings);

  const rows = [
    {
      key: 'criticalAlerts',
      label: 'Critical incident highlights',
      desc: 'Highlight priority score ≥ 80 incidents across the queue and map.',
    },
    {
      key: 'duplicateWarnings',
      label: 'Duplicate review prompts',
      desc: 'Flag nearby citizen reports sharing the same cluster before closing.',
    },
    {
      key: 'autoRefreshMap',
      label: 'Auto-refresh Map Intelligence',
      desc: 'Keep live pins synced automatically during active operations.',
    },
  ];

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      toast.success('Console settings saved.');
    } catch {
      toast.error('Could not save settings locally.');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Console Preferences"
        title="Settings"
        description="Configure alert thresholds and dashboard behavior."
      />

      <Card>
        {rows.map((r) => {
          const checked = Boolean(settings[r.key]);
          return (
            <div
              key={r.key}
              className="flex items-center justify-between gap-4 py-3.5 border-b border-[#E5E9F2] last:border-b-0"
            >
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">{r.label}</p>
                <p className="text-xs text-[#64748B] mt-0.5">{r.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => setSettings((p) => ({ ...p, [r.key]: !checked }))}
                className={cn(
                  'relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0',
                  checked ? 'bg-[#4F46E5]' : 'bg-[#CBD5E1]'
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform',
                    checked && 'translate-x-5'
                  )}
                />
              </button>
            </div>
          );
        })}

        <div className="pt-5 flex justify-end">
          <Button variant="primary" size="sm" onClick={handleSave}>
            Save Settings
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default AuthoritySettingsPage;