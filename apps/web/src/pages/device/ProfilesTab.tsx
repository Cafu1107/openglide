import { createSettingsFile, encodeShareCode, parseSettingsFile, sanitizeSettings } from '@openglide/core';
import { Check, FileDown, FileUp, Link } from 'lucide-react';
import { useRef, useState } from 'react';
import { Card } from '../../components/ui';
import { href } from '../../lib/router';
import { useT } from '../../lib/settings';
import { toast } from '../../lib/toast';
import type { TabProps } from './DevicePage';

export function ProfilesTab({ entry, state, edit }: TabProps) {
  const t = useT();
  const { info, capabilities } = entry.device;
  const fileInput = useRef<HTMLInputElement>(null);
  const [showLink, setShowLink] = useState(false);

  const exportSettings = () => {
    const file = createSettingsFile(info, state);
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${info.name.replace(/[^\w-]+/g, '-')}.openglide.json` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const importSettings = async (file: File) => {
    try {
      const { device, settings } = parseSettingsFile(await file.text());
      const sameModel = device.vendorId === info.vendorId && device.productId === info.productId;
      const usable = sanitizeSettings(settings, capabilities, { sameModel });
      if (Object.keys(usable).length === 0) {
        toast('info', t('share.nothing'));
        return;
      }
      edit(usable);
      toast('success', t('profiles.imported'));
    } catch {
      toast('error', t('profiles.importFailed'));
    }
  };

  const shareUrl = `${window.location.href.split('#')[0]}${href(`import/${encodeShareCode(createSettingsFile(info, state))}`)}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast('success', t('share.copied'), t('share.copiedHint'));
    } catch {
      // No clipboard permission: show the link so it can be copied by hand.
      setShowLink(true);
    }
  };

  return (
    <div className="stack">
      {capabilities.profiles && (
        <Card title={t('profiles.title')} desc={t('profiles.desc')}>
          <div className="grid grid-4">
            {Array.from({ length: capabilities.profiles.count }, (_, i) => {
              const on = (state.activeProfile ?? 0) === i;
              return (
                <button
                  key={i}
                  className="card"
                  onClick={() => edit({ activeProfile: i })}
                  style={{
                    padding: 16, textAlign: 'left', cursor: 'pointer',
                    borderColor: on ? 'var(--accent)' : undefined,
                    background: on ? 'var(--accent-soft)' : undefined,
                  }}
                >
                  <div className="row between">
                    <strong>{t('profiles.slot', { n: i + 1 })}</strong>
                    {on && <Check size={16} color="var(--accent)" />}
                  </div>
                  <div className="faint small mono" style={{ marginTop: 6 }}>
                    P{i + 1}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      <Card title={t('profiles.backup')} desc={t('profiles.backupDesc')}>
        <div className="row wrap">
          <button className="btn" onClick={exportSettings}>
            <FileDown size={15} />
            {t('profiles.export')}
          </button>
          <button className="btn" onClick={() => fileInput.current?.click()}>
            <FileUp size={15} />
            {t('profiles.import')}
          </button>
          <button className="btn" onClick={() => void copyLink()}>
            <Link size={15} />
            {t('share.copy')}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importSettings(f);
              e.target.value = '';
            }}
          />
        </div>
        <p className="faint small" style={{ marginTop: 12 }}>{t('share.hint')}</p>
        {showLink && (
          <input className="input mono" style={{ width: '100%', marginTop: 10 }} readOnly aria-label={t('share.copy')} value={shareUrl} onFocus={(e) => e.target.select()} />
        )}
      </Card>
    </div>
  );
}
