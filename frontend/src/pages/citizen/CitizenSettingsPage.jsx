import React, { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { cn } from '../../utils/cn.js';

const STORAGE_KEY = 'civiclens_citizen_prefs';

const DEFAULT_PREFS = {
  emailUpdates: true,
  nearbyAlerts: true,
  weeklyDigest: false,
  shareLocation: true,
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[#E5E9F2] last:border-b-0">
      <div>
        <p className="text-sm font-semibold text-[#0F172A]">{label}</p>
        <p className="text-xs text-[#64748B] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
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
}

export function CitizenSettingsPage() {
  const [prefs, setPrefs] = useState(loadPrefs);

  const setPref = (key) => (val) =>
    setPrefs((prev) => ({ ...prev, [key]: val }));

  const savePrefs = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    toast.success('Preferences saved.');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Control how you receive report updates and alerts."
      />

      <Card>
        <Toggle
          label="Email status updates"
          description="Get notified when your report status changes."
          checked={prefs.emailUpdates}
          onChange={setPref('emailUpdates')}
        />
        <Toggle
          label="Nearby issue alerts"
          description="Alerts when high-priority issues are reported in your area."
          checked={prefs.nearbyAlerts}
          onChange={setPref('nearbyAlerts')}
        />
        <Toggle
          label="Weekly neighborhood digest"
          description="A short summary of resolved issues every Monday."
          checked={prefs.weeklyDigest}
          onChange={setPref('weeklyDigest')}
        />
        <Toggle
          label="Auto-fill GPS location"
          description="Allow the reporting form to use your current location."
          checked={prefs.shareLocation}
          onChange={setPref('shareLocation')}
        />

        <div className="pt-5 flex justify-end">
          <Button variant="primary" size="sm" onClick={savePrefs}>
            Save Preferences
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default CitizenSettingsPage;