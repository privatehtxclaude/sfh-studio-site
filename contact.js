// Shared contact settings. Edit here; every page picks them up.
const CONTACT = {
  email: 'hello@sfh.studio',
  formAction: '/api/contact',  // handled by worker.js; empty or a failed send falls back to mailto
  // Referral code from ?ref=CODE, remembered so a later inquiry still credits the member.
  ref() {
    try {
      const q = new URLSearchParams(location.search).get('ref');
      if (q) localStorage.setItem('sfh_ref', q.slice(0, 40));
      return localStorage.getItem('sfh_ref') || '';
    } catch (_) { return new URLSearchParams(location.search).get('ref') || ''; }
  },
  // Sends a form to formAction if set, otherwise opens a mailto draft.
  async submit(form, subject) {
    if (form.dataset.sending) return;
    form.dataset.sending = '1';
    const btn = form.querySelector('button[type="submit"]');
    const origLabel = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    const data = {};
    for (const [k, v] of new FormData(form)) {
      if (k === 'company_url') continue;
      data[k] = data[k] ? data[k] + ', ' + v : v;
    }
    const ref = this.ref(); if (ref) data.referrer = ref;
    if (this.formAction) {
      try {
        const fd = new FormData(form); if (ref) fd.append('referrer', ref); fd.append('_subject', subject);
        const r = await fetch(this.formAction, {method: 'POST', headers: {'Accept': 'application/json'}, body: fd});
        if (r.ok) { form.innerHTML = '<p class="lede">Got it. We\'ll be in touch within a day.</p>'; return; }
      } catch (_) {}
    }
    delete form.dataset.sending;
    if (btn) { btn.disabled = false; btn.textContent = origLabel; }
    const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:${this.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
};
CONTACT.ref();
