import { decodeShareCode, isWebHidSupported, sanitizeSettings, type MouseState, type SettingsFile } from '@openglide/core';
import { ArrowRight, Sparkles, Usb } from 'lucide-react';
import { useMemo } from 'react';
import { Callout, Card } from '../components/ui';
import { DICTS, type Key } from '../i18n';
import { connectDemo, connectDevice, editDraft, pendingKeys, useDevices, type DeviceEntry } from '../lib/devices';
import { navigate } from '../lib/router';
import { useSettings, useT } from '../lib/settings';
import { toast } from '../lib/toast';

/** Setting name and readable value, in the order the device tabs show them. */
function useRows() {
  const t = useT();
  const onOff = (v: boolean) => t(v ? 'common.on' : 'common.off');
  return (s: MouseState): [string, string][] => {
    const rows: [string, string][] = [];
    if (s.dpiStages) rows.push([t('perf.dpi'), s.dpiStages.join(' · ')]);
    if (s.pollingRate !== undefined) rows.push([t('perf.rate'), `${s.pollingRate} Hz`]);
    if (s.liftOff !== undefined) {
      const level = `lod.${s.liftOff}`;
      rows.push([t('sensor.lod'), typeof s.liftOff === 'number' ? `${s.liftOff} mm` : level in DICTS.en ? t(level as Key) : s.liftOff]);
    }
    if (s.angleSnapping !== undefined) rows.push([t('sensor.angle'), onOff(s.angleSnapping)]);
    if (s.rippleControl !== undefined) rows.push([t('sensor.ripple'), onOff(s.rippleControl)]);
    if (s.motionSync !== undefined) rows.push([t('sensor.motion'), onOff(s.motionSync)]);
    if (s.debounce !== undefined) rows.push([t('sensor.debounce'), `${s.debounce} ms`]);
    if (s.sleepTimeout !== undefined) rows.push([t('sensor.sleep'), `${s.sleepTimeout} s`]);
    if (s.lighting) rows.push([t('light.title'), `${t(`effect.${s.lighting.effect}` as Key)} · ${s.lighting.color}`]);
    return rows;
  };
}

function Target({ entry, file }: { entry: DeviceEntry; file: SettingsFile }) {
  const t = useT();
  const rows = useRows();
  const { autoApply } = useSettings();
  const { device } = entry;
  const settings = sanitizeSettings(file.settings, device.capabilities, { sameModel: false });
  const changed = pendingKeys({ ...entry, draft: settings });
  const list = rows(settings);

  return (
    <Card
      title={device.info.name}
      desc={list.length === 0 ? t('share.nothing') : changed.length === 0 ? t('share.same') : t('share.fits')}
      action={
        <button
          className="btn primary"
          disabled={!entry.state || changed.length === 0}
          onClick={() => {
            editDraft(device.id, settings);
            toast('success', t(autoApply ? 'share.writing' : 'profiles.imported'));
            navigate(`device/${device.id}`);
          }}
        >
          {t(autoApply ? 'share.write' : 'share.load')}
          <ArrowRight size={15} />
        </button>
      }
    >
      {list.length > 0 && (
        <dl className="kv">
          {list.map(([name, value]) => (
            <div key={name} style={{ display: 'contents' }}>
              <dt>{name}</dt>
              <dd className="mono">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

/** Opened from a share link: shows what is inside, then loads it into a connected mouse. */
export function ImportPage({ code }: { code: string }) {
  const t = useT();
  const { order, entries } = useDevices();
  const file = useMemo(() => {
    try {
      return decodeShareCode(code);
    } catch {
      return null;
    }
  }, [code]);

  return (
    <>
      <header className="page-head">
        <div>
          <h1 className="page-title">{t('share.title')}</h1>
          {file && <p className="page-sub">{file.device.name ? t('share.from', { name: file.device.name }) : t('share.fromUnknown')}</p>}
        </div>
      </header>
      {!file ? (
        <Callout kind="error">{t('share.broken')}</Callout>
      ) : (
        <div className="stack">
          <Callout>{t('share.note')}</Callout>
          {order.map((id) => (
            <Target key={id} entry={entries[id]!} file={file} />
          ))}
          {order.length === 0 && (
            <div className="card empty">
              <p>{t('share.connect')}</p>
              <div className="row wrap" style={{ justifyContent: 'center' }}>
                {isWebHidSupported() && (
                  <button className="btn primary" onClick={connectDevice}>
                    <Usb size={15} />
                    {t('home.connect')}
                  </button>
                )}
                <button className="btn" onClick={connectDemo}>
                  <Sparkles size={15} />
                  {t('home.demo')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
