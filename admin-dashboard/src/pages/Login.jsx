import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../lib/storeContext';
import { EMAIL } from '../lib/format';
import useForm from '../hooks/useForm';
import Icon from '../components/Icon';
import { Button, Field, IconButton, Logo, Toggle } from '../components/ui';

// Demo only: this check runs in the browser, so it does not protect real data.
const DEMO = { email: 'admin@nexora.test', password: 'Admin@123' };

const validate = (v) => {
  const e = {};
  if (!v.email.trim()) e.email = 'Enter your work email.';
  else if (!EMAIL.test(v.email.trim())) e.email = 'Enter a valid email address, like name@company.com.';
  if (!v.password) e.password = 'Enter your password.';
  else if (v.password.length < 6) e.password = 'Password must be at least 6 characters.';
  return e;
};

function Login() {
  const { authed, signIn, notify, user } = useStore();
  const from = useLocation().state?.from || '/';
  const form = useForm({ email: '', password: '', remember: true }, validate);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (authed) return <Navigate to={from} replace />;

  const onValid = (v) => {
    setBusy(true);
    setFailed(false);
    setTimeout(() => {
      setBusy(false);
      if (v.email.trim().toLowerCase() === DEMO.email && v.password === DEMO.password) {
        notify(`Welcome back, ${user.name.split(' ')[0]}`);
        signIn(v.remember);
      } else setFailed(true);
    }, 900);
  };

  return (
    <div className="auth">
      <div className="stack g24" style={{ width: 'min(420px,100%)' }}>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Logo><span className="muted" style={{ fontWeight: 500, letterSpacing: 0 }}> Admin</span></Logo>
        </div>

        <form className="card auth-card stack g20" onSubmit={(e) => form.submit(e, onValid)} noValidate>
          <div className="stack g4">
            <h1 className="t-h4">Sign in to your workspace</h1>
            <p className="t-body2 muted">Manage products, orders and customers for NEXORA Commerce.</p>
          </div>

          {failed && (
            <div className="alert error" role="alert">
              <Icon name="alertC" />
              <div><b>Incorrect email or password.</b><div className="t-small muted">Check your details and try again.</div></div>
            </div>
          )}

          <Field form={form} k="email" label="Work email" type="email" placeholder="name@company.com" required autoComplete="username" prefix={<Icon name="mail" size={18} />} />
          <Field
            form={form} k="password" label="Password" required autoComplete="current-password"
            type={showPassword ? 'text' : 'password'} placeholder="Enter your password"
            prefix={<Icon name="lock" size={18} />}
            suffix={<IconButton icon={showPassword ? 'eyeOff' : 'eye'} size={18} className="sm" tip={false} label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} />}
          />

          <div className="row between wrap g8">
            <Toggle checked={form.values.remember} onChange={(x) => form.set('remember', x)}>Remember me</Toggle>
            <Button variant="text" size="sm" onClick={() => notify('Password reset isn’t set up yet. Use the demo account.', 'info')}>Forgot password?</Button>
          </div>

          <Button type="submit" full size="lg" busy={busy} busyLabel="Signing in…">Sign in</Button>

          <div className="demo-box">
            <span>Demo: <b>{DEMO.email}</b> / <b>{DEMO.password}</b></span>
            <Button variant="text" size="sm" onClick={() => { form.setValues((v) => ({ ...v, ...DEMO })); setFailed(false); }}>Use demo account</Button>
          </div>
        </form>

        <p className="t-cap muted" style={{ textAlign: 'center' }}>Simulated authentication. Nothing is sent to a server.</p>
      </div>
    </div>
  );
}

export default Login;
