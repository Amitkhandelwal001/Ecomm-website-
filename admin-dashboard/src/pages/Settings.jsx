import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { LOW_STOCK } from '../lib/selectors';
import { EMAIL } from '../lib/format';
import useForm from '../hooks/useForm';
import { Avatar, Button, Card, Field, PageHeader, SelectField, Tabs, Toggle } from '../components/ui';

const validate = (label) => (v) => {
  const e = {};
  if (!v.name.trim()) e.name = `${label} is required.`;
  if (!EMAIL.test(v.email.trim())) e.email = 'Enter a valid email.';
  return e;
};

function Profile() {
  const { user, update, notify } = useStore();
  const form = useForm({ name: user.name, email: user.email }, validate('Name'));
  const save = (v) => {
    const next = { name: v.name.trim(), email: v.email.trim() };
    update((s) => { Object.assign(s.user, next); });
    form.reset(next);
    notify('Profile saved');
  };
  return (
    <Card title="Profile" sub="How you appear to your team.">
      <form onSubmit={(e) => form.submit(e, save)} noValidate>
        <div className="card-b stack g20">
          <Avatar name={form.values.name} size="lg" />
          <div className="fgrid">
            <Field form={form} k="name" label="Full name" required />
            <Field form={form} k="email" label="Email" type="email" required help="Shown on your profile. It doesn’t change the demo sign-in." />
            <div className="fld full"><label htmlFor="role">Role</label><div className="ctl dis"><input id="role" value={user.role} disabled /></div></div>
          </div>
        </div>
        <div className="card-f"><Button type="submit" disabled={!form.dirty}>Save profile</Button></div>
      </form>
    </Card>
  );
}

function Business() {
  const { biz, update, notify } = useStore();
  const form = useForm(biz, validate('Store name'));
  const save = (v) => {
    update((s) => { Object.assign(s.biz, v); });
    form.reset(v);
    notify('Business information saved');
  };
  return (
    <Card title="Business information" sub="Your store’s contact details.">
      <form onSubmit={(e) => form.submit(e, save)} noValidate>
        <div className="card-b fgrid">
          <Field form={form} k="name" label="Store name" required />
          <Field form={form} k="email" label="Support email" type="email" required />
          <SelectField form={form} k="tz" label="Time zone" options={[['America/Los_Angeles', 'Pacific Time (US)'], ['Europe/London', 'London'], ['Asia/Dubai', 'Dubai'], ['Asia/Kolkata', 'India Standard Time']]} />
          <Field form={form} k="address" label="Business address" className="full" />
        </div>
        <div className="card-f"><Button type="submit" disabled={!form.dirty}>Save business info</Button></div>
      </form>
    </Card>
  );
}

const THEMES = [
  ['light', 'Light', '#F6F7F9', '#FFFFFF', '#111827'],
  ['dark', 'Dark', '#0B0D12', '#13161D', '#E7E9EE'],
  ['system', 'Match system', '#F6F7F9', '#13161D', '#888888'],
];

function Appearance() {
  const { theme, collapsed, update } = useStore();
  const bar = (width, background) => <i style={{ height: 6, width, background, borderRadius: 3, display: 'block' }} />;
  return (
    <Card title="Appearance" sub="Saved in this browser.">
      <div className="card-b stack g20">
        <div className="stack g8">
          <span className="lbl">Theme</span>
          <div className="theme-cards" role="group" aria-label="Theme">
            {THEMES.map(([key, label, bg, side, text]) => (
              <button key={key} type="button" className="theme-card" aria-pressed={theme === key} onClick={() => update((s) => { s.theme = key; })}>
                <span className="pv" style={{ background: bg }}>
                  <i style={{ background: side, borderRight: '1px solid rgba(128,128,128,.25)' }} />
                  <i style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>{bar('60%', text)}{bar('40%', '#2F4BD6')}</i>
                </span>
                <b className="t-body2">{label}</b>
              </button>
            ))}
          </div>
        </div>
        <hr className="divider" />
        <Toggle kind="sw" checked={collapsed} onChange={(x) => update((s) => { s.collapsed = x; })}>Collapse sidebar by default</Toggle>
      </div>
    </Card>
  );
}

const ALERTS = [
  ['orders', 'Orders', 'When an order is waiting for payment.'],
  ['stock', 'Low stock', `When an active product drops to ${LOW_STOCK} units or fewer.`],
  ['inapp', 'Show in the bell menu', 'Turn off to silence all notifications.'],
];

function Notifications() {
  const { notif, update } = useStore();
  return (
    <Card title="Notifications" sub="Choose what you hear about.">
      <div className="card-b stack g16">
        {ALERTS.map(([k, label, help]) => (
          <div className="row between g16" key={k}>
            <div className="stack"><b className="t-body2">{label}</b><span className="t-small muted">{help}</span></div>
            <Toggle kind="sw" aria-label={label} checked={notif[k]} onChange={(x) => update((s) => { s.notif[k] = x; })} />
          </div>
        ))}
      </div>
    </Card>
  );
}

const PANES = { profile: Profile, business: Business, appearance: Appearance, notifications: Notifications };

function Settings() {
  const [params, setParams] = useSearchParams();
  const tab = PANES[params.get('tab')] ? params.get('tab') : 'profile';
  const Pane = PANES[tab];
  return (
    <>
      <PageHeader title="Settings" subtitle="Manage your profile, business details and preferences." />
      <Tabs label="Settings sections" value={tab} onChange={(t) => setParams({ tab: t }, { replace: true })} items={[['profile', 'Profile'], ['business', 'Business'], ['appearance', 'Appearance'], ['notifications', 'Notifications']]} />
      <div style={{ maxWidth: 880 }}><Pane /></div>
    </>
  );
}

export default Settings;
