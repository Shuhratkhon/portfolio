// Contact form as a React component (Week 13: a React element on my personal page)
// controlled inputs, checked on submit with an error under each field.
// my site has no server, so a valid message opens the visitor's email app
// with everything already filled in, then the form says thank you and resets.

const EMAIL = 'shuhratxonizatullayev@gmail.com';
// my Node.js contact server (server/server.js), running on Render.
// if the server can't be reached, the form falls back to the email app.
const CONTACT_API = 'https://shuhratkhon-contact.onrender.com';
const MAX = 500;
const empty = { name: '', email: '', message: '' };

function check(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please write your name.';
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'This email does not look right.';
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters.';
  return e;
}

function ContactForm() {
  const [values, setValues] = React.useState(empty);
  const [errors, setErrors] = React.useState({});
  const [thanks, setThanks] = React.useState('');
  const [sentBy, setSentBy] = React.useState(''); // 'server' or 'email'
  const [sending, setSending] = React.useState(false);

  function change(e) {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined }); // hide the error while fixing it
  }

  function openEmailApp() {
    const subject = encodeURIComponent('Hello from ' + values.name);
    const body = encodeURIComponent(values.message + '\n\n' + values.name + ' (' + values.email + ')');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
  }

  async function submit(e) {
    e.preventDefault();
    const found = check(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setThanks('');
    if (CONTACT_API) {
      setSending(true);
      try {
        const res = await fetch(CONTACT_API + '/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        const data = await res.json();
        setSending(false);
        if (res.status === 422) return setErrors(data.errors); // the server found a problem
        if (!res.ok) throw new Error('server error ' + res.status);
        setSentBy('server');
        setThanks(values.name.trim());
        setValues(empty);
        return;
      } catch {
        setSending(false); // server down: use the email app instead
      }
    }

    openEmailApp();
    setSentBy('email');
    setThanks(values.name.trim());
    setValues(empty);
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      {thanks && (
        <p className="cf-thanks" role="status">
          Thank you, {thanks}! {sentBy === 'server' ? 'Your message was sent.' : 'Your email app should open with the message ready to send.'}
        </p>
      )}

      <label htmlFor="cf-name">Name</label>
      <input id="cf-name" name="name" value={values.name} onChange={change}
             aria-invalid={!!errors.name} aria-describedby={errors.name ? 'cf-name-err' : undefined} />
      {errors.name && <p className="cf-error" id="cf-name-err">{errors.name}</p>}

      <label htmlFor="cf-email">Email</label>
      <input id="cf-email" name="email" type="email" value={values.email} onChange={change}
             aria-invalid={!!errors.email} aria-describedby={errors.email ? 'cf-email-err' : undefined} />
      {errors.email && <p className="cf-error" id="cf-email-err">{errors.email}</p>}

      <label htmlFor="cf-message">Message</label>
      <textarea id="cf-message" name="message" rows="5" maxLength={MAX} value={values.message} onChange={change}
                aria-invalid={!!errors.message} aria-describedby={errors.message ? 'cf-message-err' : 'cf-count'} />
      <small id="cf-count" className="cf-count">{values.message.length} / {MAX}</small>
      {errors.message && <p className="cf-error" id="cf-message-err">{errors.message}</p>}

      <button type="submit" className="btn primary" disabled={sending}>{sending ? 'Sending... (server may take a minute to wake up)' : 'Send message'}</button>
    </form>
  );
}

ReactDOM.createRoot(document.getElementById('contact-form')).render(<ContactForm />);
