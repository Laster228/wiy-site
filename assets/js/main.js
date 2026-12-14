/*
 * QWI — layout partials and page behaviour.
 * Header / footer / contact are rendered here so every page shares one source;
 * in the CMS they become theme partials.
 */
(function () {
  const { domains, products, news, bySlug, byDomain, org } = window.WIY;
  const body = document.body;
  const qs = new URLSearchParams(location.search);

  /* ---------- Icons (hollow, single-weight — QS icon style) ---------- */
  const I = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M21 12H4M10 6l-6 6 6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3v13M6 10l6 6 6-6M4 21h16"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  };
  const url = (p) => (PAGE[p.slug] || `product.html?p=${p.slug}`);
  const PAGE = { spys: 'spys.html' };   // products that already have their own page in the new style
  const domUrl = (id) => `products.html#${id}`;
  const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;');

  /* ---------- Header ---------- */
  function header() {
    const megaProducts = (d) => `
      <div class="mega"><div class="container mega__in">
        <div class="mega__intro">
          <h3>${d.title}</h3><p>${d.lead}</p>
          <a class="more more--u" href="${domUrl(d.id)}">All ${d.title.toLowerCase()} systems ${I.arrow}</a>
        </div>
        <div class="mega__items">
          ${byDomain(d.id).map((p) => `
            <a class="mega-item" href="${url(p)}">
              <div class="mega-item__img"><img ${p.imageCover ? 'class="cover"' : ''} src="${p.image}" alt="" loading="lazy"></div>
              <div><b>${p.name}</b><span>${p.role}</span></div>
            </a>`).join('')}
        </div>
      </div></div>`;

    const company = `
      <div class="mega"><div class="container mega__in">
        <div class="mega__intro">
          <h3>Company</h3>
          <p>QWI Industries develops combat-proven unmanned systems for air defence and tactical operations. A Quantum Systems Group company.</p>
        </div>
        <div class="mega__list">
          ${[['About us', 'company.html'], ['Certifications', 'company.html#credentials'], ['Training & support', 'company.html#support'],
             ['News', 'news.html'], ['Careers', 'careers.html'], ['Partners', 'company.html#partners'],
             ['Contact us', 'contacts.html'], ['Talk to sales', 'contacts.html#contact'], ['Quantum Systems Group', 'https://quantum-systems.com']]
            .map(([t, h]) => `<a href="${h}">${esc(t)} ${I.arrow}</a>`).join('')}
        </div>
      </div></div>`;

    const cur = body.dataset.domain;
    const html = `
      <header class="hdr" id="hdr">
        <div class="container hdr__in">
          <a class="brand" href="index.html" aria-label="QWI — home">
            <img class="logo-l" src="assets/img/logo-qwi-white.svg" alt="QWI" width="46" height="30">
            <img class="logo-d" src="assets/img/logo-qwi-black.svg" alt="" width="46" height="30">
            <span class="brand__sep" aria-hidden="true"></span>
            <span class="brand__tag">Protecting<br>the sky.</span>
          </a>
          <ul class="menu">
            ${domains.map((d) => `<li data-mega><a class="menu__a" href="${domUrl(d.id)}" ${cur === d.id ? 'aria-current="page"' : ''}>${d.name}</a>${megaProducts(d)}</li>`).join('')}
          </ul>
          <div class="hdr__right">
            <ul class="menu"><li><a class="menu__a" href="products.html" ${body.dataset.page === 'products' ? 'aria-current="page"' : ''}>All products</a></li><li data-mega><a class="menu__a" href="company.html">Company</a>${company}</li></ul>
            <span class="lang-btn" role="group" aria-label="Language">${I.globe}<b>EN</b><span class="lang-off" title="Ukrainian version in preparation" aria-disabled="true">UA</span></span>
            <button class="burger" type="button" aria-label="Menu" aria-expanded="false"><i></i></button>
          </div>
        </div>
      </header>
      <nav class="mnav" aria-label="Mobile">
        ${domains.map((d) => `
          <details><summary>${d.title}${I.plus}</summary><ul>
            ${byDomain(d.id).map((p) => `<li><a href="${url(p)}">${p.name}<span>${p.role}</span></a></li>`).join('')}
            <li><a href="${domUrl(d.id)}"><b>All ${d.title.toLowerCase()}</b></a></li>
          </ul></details>`).join('')}
        <details><summary>Company${I.plus}</summary><ul>
          <li><a href="company.html">About us</a></li><li><a href="news.html">News</a></li>
          <li><a href="careers.html">Careers</a></li><li><a href="contacts.html">Contact</a></li>
        </ul></details>
        <a class="btn" href="contacts.html#contact">Talk to sales ${I.arrow}</a>
        <span class="lang-btn" role="group" aria-label="Language">${I.globe}<b>EN</b><span class="lang-off" aria-disabled="true">UA · in preparation</span></span>
      </nav>`;
    document.getElementById('site-header').outerHTML = html;
  }

  function bindHeader() {
    const hdr = document.getElementById('hdr');
    const items = hdr.querySelectorAll('[data-mega]');
    let t;
    const close = () => { items.forEach((i) => i.classList.remove('is-open')); hdr.classList.remove('is-open'); };
    items.forEach((li) => {
      li.addEventListener('mouseenter', () => { clearTimeout(t); close(); li.classList.add('is-open'); hdr.classList.add('is-open'); });
      li.addEventListener('mouseleave', () => { t = setTimeout(close, 140); });
      li.addEventListener('focusin', () => { close(); li.classList.add('is-open'); hdr.classList.add('is-open'); });
    });
    const burger = hdr.querySelector('.burger');
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      close();
      if (document.documentElement.classList.contains('is-nav-open')) {   // mobile menu: close and return focus to its button
        document.documentElement.classList.remove('is-nav-open'); burger.setAttribute('aria-expanded', 'false'); burger.focus();
      }
    });

    burger.addEventListener('click', () => {
      const open = document.documentElement.classList.toggle('is-nav-open');
      hdr.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });

    // Solid on scroll, hide on scroll-down / show on scroll-up (QS behaviour)
    let last = 0;
    const onScroll = () => {
      const y = scrollY;
      hdr.classList.toggle('is-solid', y > 40);
      const hide = y > last && y > 400 && !hdr.classList.contains('is-open');
      hdr.classList.toggle('is-hidden', hide);
      last = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Footer ---------- */
  function footer() {
    const social = {
      LinkedIn: 'M4 9h3v11H4zM5.5 4a1.75 1.75 0 110 3.5 1.75 1.75 0 010-3.5zM10 9h2.9v1.6c.5-.9 1.6-1.8 3.3-1.8 3.4 0 4 2.2 4 5.1V20h-3v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20h-3.3z',
      YouTube: 'M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5.2 3z',
      Telegram: 'M21.5 4.5L2.9 11.6c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM9.4 14.2l9-5.7-7 6.6-.3 3z',
      Instagram: 'M12 7.3A4.7 4.7 0 1012 16.7 4.7 4.7 0 0012 7.3zm0 7.7a3 3 0 110-6 3 3 0 010 6zM17 6a1.1 1.1 0 100 2.2A1.1 1.1 0 0017 6zM16 3H8a5 5 0 00-5 5v8a5 5 0 005 5h8a5 5 0 005-5V8a5 5 0 00-5-5zm3.2 13a3.2 3.2 0 01-3.2 3.2H8A3.2 3.2 0 014.8 16V8A3.2 3.2 0 018 4.8h8A3.2 3.2 0 0119.2 8z',
      X: 'M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z',
      Facebook: 'M14 8h3V4h-3c-2.8 0-4.5 1.7-4.5 4.5V11H7v4h2.5v7h4v-7H16l.5-4h-3V8.8c0-.5.3-.8.5-.8z',
    };
    document.getElementById('site-footer').outerHTML = `
      <footer class="ftr">
        <div class="container">
          <div class="ftr__top">
            <div class="ftr__brand">
              <img src="assets/img/logo-qwi-white.svg" alt="QWI" width="55" height="36">
              <p>QWI Industries — Ukrainian developer and manufacturer of interceptor, reconnaissance and strike UAVs and ground control systems.</p>
              <a class="ftr__group" href="https://quantum-systems.com" target="_blank" rel="noopener">A company of <img src="assets/img/qs-logo-white.svg" alt="Quantum Systems"></a>
            </div>
            <div><h4>Products</h4><ul>
              ${domains.map((d) => `<li><a href="${domUrl(d.id)}">${d.title}</a></li>`).join('')}
              <li><a href="index.html">CONTOUR</a></li>
              <li><a href="products.html">All products</a></li>
            </ul></div>
            <div><h4>Company</h4><ul>
              <li><a href="company.html">About us</a></li><li><a href="news.html">News</a></li>
              <li><a href="careers.html">Careers</a></li><li><a href="company.html#credentials">Certifications</a></li>
              <li><a href="company.html#support">Training &amp; support</a></li>
            </ul></div>
            <div><h4>Get in contact</h4><ul>
              <li><a href="contacts.html">Contact us</a></li>
              ${org.contacts.map((c) => `<li><a href="${c.href}">${c.value}</a></li>`).join('')}
            </ul></div>
          </div>
          <div class="ftr__news">
            <div class="soc">${org.social.filter((s) => social[s.name] && s.url).map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${social[s.name]}"/></svg></a>`).join('')}</div>
            <form onsubmit="event.preventDefault();this.querySelector('input').value='';this.querySelector('input').placeholder='Thank you for subscribing'">
              <label class="sr-only" for="nl">Email</label>
              <input id="nl" type="email" placeholder="Subscribe to our newsletter" required>
              <button type="submit">Subscribe ${I.arrow}</button>
            </form>
          </div>
          <div class="ftr__bottom">
            <span>© ${new Date().getFullYear()} ${org.legalName}. All rights reserved.</span>
            <nav><a href="company.html#credentials">ISO certified</a><a href="company.html#credentials">NCAGE ${org.ncage}</a>${[['legal', 'Legal notice'], ['privacy', 'Privacy policy'], ['terms', 'Terms']].filter(([k]) => org.docs[k]).map(([k, t]) => `<a href="${org.docs[k]}">${t}</a>`).join('')}</nav>
          </div>
          <div class="ftr__mark" aria-hidden="true"><img src="assets/img/logo-qwi-white.svg" alt=""></div>
        </div>
      </footer>`;
  }

  /* ---------- Contact partial ---------- */
  // Topic of the request: sets the copy and which fields are relevant. Role (who is writing) is a separate, optional field.
  const TOPICS = {
    sales: { t: 'Sales enquiry', kicker: 'Talk to sales', org: true, product: true,
      lead: 'Leave your details and a short description of your request. Our sales team will reply with the product catalogue, a recommended configuration and next steps.' },
    official: { t: 'Official correspondence / verification', kicker: 'Official correspondence', org: true, product: false,
      lead: 'Request a written confirmation of company details or documents, or check that a message really comes from QWI.' },
    docs: { t: 'Product documentation', kicker: 'Documentation', org: true, product: true,
      lead: 'Tell us which system and which materials you need. Documents are shared after we verify your organisation.' },
    support: { t: 'Technical support / warranty', kicker: 'Support', org: false, product: true,
      lead: 'Describe the system and the issue. The support team will reply on warranty, repair and software updates.' },
    press: { t: 'Press & media', kicker: 'Press', org: false, product: false,
      lead: 'Send your media request: the publication, the topic and your deadline.' },
    careers: { t: 'Careers', kicker: 'Careers', org: false, product: false,
      lead: 'Tell us about yourself and the role you are interested in.' },
    other: { t: 'Other', kicker: 'Get in contact', org: false, product: false,
      lead: 'Leave your details and a short description of your request.' },
  };
  const NO_SECRETS = `Do not submit classified, operationally sensitive or restricted information through this form. If you need to share such information, first ask us for an appropriate channel.${org.docs.privacy ? ` <a href="${org.docs.privacy}">Privacy policy</a>` : ''}`;

  function contact(el) {
    const topic = TOPICS[qs.get('topic')] ? qs.get('topic') : (TOPICS[el.dataset.topic] ? el.dataset.topic : 'sales');
    // a job applicant sees what to send, not the commercial channels and supplier details
    const info = el.dataset.topic === 'careers'
      ? `<p class="t-body contact__hint">Tell us about your experience, the area you would like to work in and where you are based. A link to your CV, portfolio or profile is welcome. Do not send copies of personal documents.</p>`
      : `<dl>
              ${org.contacts.filter((c) => c.id !== 'phone').map((c) => `<div><dt>${c.label}</dt><dd><a href="${c.href}">${c.value}</a></dd></div>`).join('')}
              <div><dt>NCAGE code</dt><dd>${org.ncage}</dd></div>
            </dl>
            <div class="verify">${I.shield}<span>Due to wartime conditions we verify every party we engage with. For sales and documentation requests, please introduce your organisation.</span></div>
            ${el.dataset.exits === undefined ? '' : `<p class="contact__exits">Not about this topic? <a href="company.html#names">Company details</a> · <a href="contacts.html?topic=support#contact">Technical support</a></p>`}`;
    el.outerHTML = `
      <section class="section bg-black" id="contact">
        <div class="container contact">
          <div class="contact__info">
            <span class="kicker" data-topic-kicker>${TOPICS[topic].kicker}</span>
            <h2 class="t-h1">${el.dataset.title || 'Get in contact'}</h2>
            <p class="t-lead t-body" data-topic-lead>${TOPICS[topic].lead}</p>
            ${info}
          </div>
          <form class="form" data-contact method="post" action="#contact" novalidate>
            <div class="form form__fields">
              <div class="form__row">
                <div class="field"><label for="f0">Topic *</label><select id="f0" name="topic" required>
                  ${Object.entries(TOPICS).map(([k, v]) => `<option value="${k}" ${k === topic ? 'selected' : ''}>${v.t}</option>`).join('')}</select></div>
                <div class="field"><label for="f5">I am</label><select id="f5" name="type">
                  <option value="">Prefer not to say</option><option>Defence forces unit</option><option>Government / procurement agency</option><option>Foreign MoD / armed forces</option><option>Foundation / volunteer organisation</option><option>Industry partner</option><option>Media</option><option>Job applicant</option><option>Other</option></select></div>
              </div>
              <div class="form__row">
                <div class="field"><label for="f1">Full name *</label><input id="f1" name="name" required autocomplete="name"></div>
                <div class="field" data-need="org"><label for="f2">Organisation / unit <span data-req>*</span></label><input id="f2" name="org" autocomplete="organization"></div>
              </div>
              <div class="form__row">
                <div class="field"><label for="f3">Email *</label><input id="f3" type="email" name="email" required autocomplete="email"></div>
                <div class="field"><label for="f4">Phone / Signal</label><input id="f4" type="tel" name="phone" autocomplete="tel"></div>
              </div>
              <div class="field" data-need="product"><label for="f6">System of interest</label><select id="f6" name="product"><option value="">Not decided yet</option>
                <option value="contour">CONTOUR — layered air defence</option>
                ${domains.map((d) => `<optgroup label="${d.title}">${byDomain(d.id).map((p) => `<option value="${p.slug}">${p.name}</option>`).join('')}</optgroup>`).join('')}
                <option value="custom">Custom / special project</option></select></div>
              <div class="field"><label for="f7">Your request *</label><textarea id="f7" name="message" required aria-describedby="f7n"></textarea>
                <p class="form__note" id="f7n">${NO_SECRETS}</p></div>
              <label class="check"><input type="checkbox" name="consent" required> I agree to the processing of my personal data to respond to this request.</label>
              <p class="form__err" role="alert" hidden>The request could not be sent. Please try again, or write to us directly at <a href="${org.contacts[0].href}">${org.contacts[0].value}</a>.</p>
              <div><button class="btn btn--light" type="submit">Send request ${I.arrow}</button></div>
            </div>
            <div class="form__ok" role="status" tabindex="-1"><b>Thank you.</b> Your request has been received. We will reply after verification.</div>
          </form>
        </div>
      </section>`;
  }

  // Context passed in by links: ?topic=…&product=… (never personal data) or data-topic / data-product on a same-page link.
  function setContext(f, topic, product) {
    if (topic && TOPICS[topic]) f.topic.value = topic;
    if (product && [...f.product.options].some((o) => o.value === product)) f.product.value = product;
    applyTopic(f);
  }
  function applyTopic(f) {
    const t = TOPICS[f.topic.value] || TOPICS.sales;
    const sec = f.closest('section');
    sec.querySelector('[data-topic-kicker]').textContent = t.kicker;
    sec.querySelector('[data-topic-lead]').textContent = t.lead;
    const o = f.querySelector('[data-need="org"]');
    f.org.required = t.org; o.querySelector('[data-req]').hidden = !t.org;
    f.querySelector('[data-need="product"]').hidden = !t.product;
  }
  // Sends JSON to org.formEndpoint; without an endpoint a local mock answers (window.WIY_FORM_MOCK = 'error' to test the failure path).
  function send(data) {
    if (org.formEndpoint) {
      return fetch(org.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then((r) => { if (!r.ok) throw new Error(r.status); });
    }
    return new Promise((ok, fail) => setTimeout(() => (window.WIY_FORM_MOCK === 'error' ? fail(new Error('mock')) : ok()), 600));
  }
  function bindForms() {
    document.querySelectorAll('[data-contact]').forEach((f) => {
      setContext(f, qs.get('topic'), qs.get('product'));
      f.topic.addEventListener('change', () => applyTopic(f));
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        if (f.classList.contains('is-sending') || !f.reportValidity()) return;
        const err = f.querySelector('.form__err'); const btn = f.querySelector('button[type=submit]');
        err.hidden = true; f.classList.add('is-sending'); btn.disabled = true;
        const data = Object.fromEntries(new FormData(f)); data.page = location.pathname.split('/').pop() || 'index.html';
        send(data).then(() => { f.classList.add('is-sent'); f.querySelector('.form__ok').focus(); })
          .catch(() => { err.hidden = false; })
          .finally(() => { f.classList.remove('is-sending'); btn.disabled = false; });
      });
    });
    // same-page links that carry a context: <a href="#contact" data-topic="docs" data-product="strila">
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href="#contact"][data-topic], a[href="#contact"][data-product]');
      const f = document.querySelector('[data-contact]');
      if (a && f) setContext(f, a.dataset.topic, a.dataset.product);
    });
  }

  /* ---------- Components ---------- */
  // status = stage of the product; NSN = a codification mark, styled differently so it never reads as a stage
  const statusNote = (s) => (WIY.statuses.find(([k]) => k === s) || [])[1] || '';
  const tags = (p, glass) => `${p.status ? `<span class="tag ${glass ? 'tag--glass' : ''} ${p.status === 'In service' ? 'tag--live' : ''}" title="Status: ${statusNote(p.status)}">${p.status}</span>` : ''}${p.nsn ? `<span class="tag tag--doc ${glass ? 'tag--glass' : ''}" title="Has a NATO Stock Number (codification mark, not a stage)">NSN</span>` : ''}`;
  const kindOf = (n) => WIY.newsKinds[n.kind] || '';
  const card = (p) => `
    <a class="card rv" href="${url(p)}">
      <div class="card__img"><div class="card__tags">${tags(p)}</div><img ${p.imageCover ? 'style="width:100%;height:100%;object-fit:cover;mix-blend-mode:normal"' : ''} src="${p.image}" alt="QWI ${p.name}" loading="lazy"></div>
      <div class="card__body">
        <div class="card__name">${p.name}${I.arrow}</div>
        <div class="card__role">${p.role}</div>
        <div class="card__kpis">${p.kpis.slice(0, 3).map(([v, u, l]) => `<div><b>${v}${u ? ' ' + u : ''}</b>${l}</div>`).join('')}</div>
      </div>
    </a>`;
  // A post links out only when it has its own address (n.url); until then it is a plain, non-clickable item.
  const post = (n) => {
    const inner = `
      <div class="post__img"><img src="${n.image}" alt="" loading="lazy"></div>
      ${kindOf(n) ? `<span class="post__kind">${kindOf(n)}</span>` : ''}
      <time>${n.date} · ${n.source}</time>
      <h3>${n.title}</h3>`;
    return n.url
      ? `<a class="post rv" href="${n.url}" target="_blank" rel="noopener">${inner}<span class="more">Read at ${n.source} ${I.arrow}</span></a>`
      : `<article class="post post--static rv">${inner}</article>`;
  };

  /* ---------- News: filter by category (?cat=…), empty state per category ---------- */
  const NEWS_CATS = [['all', 'All'], ['products', 'Products'], ['company', 'Company'], ['group', 'Quantum Systems Group'], ['media', 'Media coverage'], ['events', 'Events']];
  function newsPage(list, tabs, empty) {
    const apply = (cat) => {
      const items = cat === 'all' ? news : news.filter((n) => (n.cats || []).includes(cat));
      list.innerHTML = items.map(post).join('');
      list.classList.toggle('news--feature', cat === 'all');
      empty.hidden = items.length > 0;
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === cat)));
      reveal();
    };
    tabs.innerHTML = NEWS_CATS.map(([k, t]) => `<button type="button" role="tab" data-cat="${k}">${t}</button>`).join('');
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      apply(b.dataset.cat);
      history.replaceState(null, '', b.dataset.cat === 'all' ? 'news.html' : `news.html?cat=${b.dataset.cat}`);
    });
    const c = qs.get('cat');
    apply(NEWS_CATS.some(([k]) => k === c) ? c : 'all');
  }

  /* ---------- Home slider ---------- */
  function slider(root) {
    const slides = [...root.querySelectorAll('.slide')];
    const tabs = [...root.querySelectorAll('.hero__tab')];
    const DUR = 7000;
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
      tabs.forEach((t, k) => { t.classList.remove('is-active'); if (k === i) { void t.offsetWidth; t.classList.add('is-active'); } });
      root.classList.toggle('is-light', slides[i].classList.contains('slide--light'));
      document.getElementById('hdr')?.classList.toggle('on-light', slides[i].classList.contains('slide--light'));
      clearTimeout(timer); timer = setTimeout(() => go(i + 1), DUR);
    };
    root.style.setProperty('--dur', DUR + 'ms');
    tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
    go(0);
  }

  /* ---------- Rail controls ---------- */
  function rails() {
    document.querySelectorAll('[data-rail]').forEach((wrap) => {
      const rail = wrap.querySelector('.rail');
      wrap.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
        rail.scrollBy({ left: rail.clientWidth * 0.75 * +b.dataset.dir, behavior: 'smooth' });
      }));
    });
  }

  /* ---------- Catalogue ---------- */
  function catalog(root) {
    const tabsEl = document.getElementById('tabs');
    const all = [{ id: 'all', title: 'All systems' }, ...domains];
    tabsEl.innerHTML = all.map((d) => `<button type="button" role="tab" data-id="${d.id}">${d.title}<sup>${d.id === 'all' ? products.length : byDomain(d.id).length}</sup></button>`).join('');
    root.innerHTML = domains.map((d) => `
      <section class="cat-group" id="${d.id}" data-group="${d.id}">
        <div class="head"><div class="head__l"><span class="kicker">${d.name}</span><h2 class="t-h2">${d.title}</h2></div><p class="t-body">${d.lead}</p></div>
        <div class="grid-cards">${byDomain(d.id).map(card).join('')}</div>
      </section>`).join('');
    const apply = (id) => {
      tabsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === id)));
      root.querySelectorAll('[data-group]').forEach((g) => { g.hidden = id !== 'all' && g.dataset.group !== id; });
      body.dataset.domain = id;
    };
    tabsEl.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      apply(b.dataset.id); history.replaceState(null, '', b.dataset.id === 'all' ? 'products.html' : '#' + b.dataset.id);
      reveal();
    });
    const fromHash = () => { const h = location.hash.slice(1); apply(domains.some((d) => d.id === h) ? h : 'all'); };
    addEventListener('hashchange', () => { fromHash(); reveal(); scrollTo({ top: 0 }); });
    fromHash();
  }

  /* ---------- Product page ---------- */
  function product(root) {
    if (PAGE[qs.get('p')]) { location.replace(PAGE[qs.get('p')]); return; }   // the old template is replaced by the product's own page
    const p = bySlug(qs.get('p'));
    if (!p) {   // unknown address: say so, never fall back to another product
      document.title = 'Product not found | QWI Industries';
      root.innerHTML = `<section class="phead"><div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="products.html">Products</a></nav>
        <h1 class="t-display">Product not found</h1>
        <p class="t-lead t-body mt-s">This product page does not exist or has moved. <a class="more more--u" href="products.html">All products ${I.arrow}</a></p>
      </div></section>`;
      document.getElementById('hdr')?.classList.add('on-light');
      return;
    }
    const d = domains.find((x) => x.id === p.domain);
    body.dataset.domain = d.id;
    document.title = `${p.name} — ${p.role} | QWI Industries`;
    const studio = !p.hero || p.heroStudio;
    if (studio) document.getElementById('hdr')?.classList.add('on-light');
    const heroImg = p.hero || p.image;
    const related = products.filter((x) => x.domain === p.domain && x.slug !== p.slug);
    const main = p.variantOf && bySlug(p.variantOf);   // a variant links to its main record; dates, status and documents are its own
    const pnews = news.filter((n) => n.product === p.slug);
    const sections = [['overview', 'Overview'], ['capabilities', 'Capabilities'], ...(p.flagship ? [['mission', 'Mission profile']] : []), ['specs', 'Specifications'],
      ['documents', 'Documents'], ...(pnews.length ? [['product-news', 'News']] : []), ['support', 'Support']];
    // identity line: category always; status and page date only when known
    const ident = [`${d.title} · ${p.role}`, `by ${org.brand}`, main ? `Variant of <a href="${url(main)}">${main.name}</a>` : '',
      p.updated ? `Page updated ${p.updated}` : ''].filter(Boolean);

    root.innerHTML = `
      <section class="phero ${studio ? 'phero--studio' : ''}">
        <img src="${heroImg}" alt="QWI ${p.name}">
        <div class="phero__body"><div class="container">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="${domUrl(d.id)}">${d.title}</a><span>/</span><span>${p.name}</span></nav>
          <div class="phero__tags">${tags(p, !studio)}</div>
          <h1 class="t-hero">${p.name}</h1>
          <p class="phero__id">${ident.join('<i aria-hidden="true"></i>')}</p>
          <p class="t-h3" style="font-weight:400;max-width:24ch">${p.headline}</p>
        </div></div>
      </section>

      <div class="subnav"><div class="container">
        <span class="subnav__name">${p.name}</span>
        <nav aria-label="On this page">${sections.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
        <a class="btn btn--sm" href="#contact" data-topic="sales" data-product="${p.slug}">Request information</a>
      </div></div>

      <section class="section" id="overview">
        <div class="container intro">
          <h2 class="t-h2 rv balance">${p.tagline}</h2>
          <div class="intro__text rv rv-d1">${p.intro.map((t) => `<p>${t}</p>`).join('')}</div>
        </div>
      </section>

      ${p.flagship ? `<div class="bleed bleed--plain" data-parallax><img src="assets/img/photo/strila-field-antenna.webp" alt="STRILA interceptors on a snow field" loading="lazy"></div>` : ''}

      <section class="section ${p.flagship ? '' : 'pt-0'}">
        <div class="container">
          <div class="bignum">${p.kpis.map(([v, u, l], k) => `<div class="rv rv-d${k}"><strong>${v}${u ? `<small>${u}</small>` : ''}</strong><span>${l}</span></div>`).join('')}</div>
        </div>
      </section>

      ${p.story ? `
      <section class="section bg-gray">
        <div class="container split">
          <div class="split__media rv"><img src="${p.story.image}" alt="" loading="lazy"></div>
          <div class="split__body rv rv-d1"><h2 class="t-h1">${p.story.title}</h2><p class="t-lead t-body">${p.story.text}</p></div>
        </div>
      </section>` : ''}

      <section class="section" id="capabilities">
        <div class="container split" style="align-items:start">
          <div class="split__body" style="position:sticky;top:96px">
            <span class="kicker">Capabilities</span>
            <h2 class="t-h1">Key capabilities of ${p.name}</h2>
          </div>
          <div class="acc rv">
            ${p.capabilities.map(([t, x], k) => `<details ${k === 0 ? 'open' : ''}><summary>${t}${I.plus}</summary><div class="acc__body">${x}</div></details>`).join('')}
          </div>
        </div>
      </section>

      ${p.flagship ? `
      <section class="section bg-black" id="mission">
        <div class="container">
          <div class="head"><div class="head__l"><span class="kicker">Mission profile</span><h2 class="t-h1">Intercepting a loitering munition attack</h2></div>
            <p class="t-body">An integrated radar detects a Shahed threat at 8–10 km. STRILA navigates automatically toward the target sector, then the operator assumes manual control for a precise kinetic intercept.</p></div>
          <div class="diagram rv"><img src="assets/img/photo/mission-diagram.webp" alt="Mission diagram: detection, interception, or loiter and land" loading="lazy"></div>
          <ol class="ticks mt-l" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0 32px;border:0">
            ${[['Detect', 'Radar detects and tracks the threat at 8–10 km.'], ['Launch', 'Ground launch — no rail, no fixed infrastructure.'], ['Cue', 'Semi-autonomous flight with OSD bearing, altitude and velocity.'], ['Intercept', 'Operator identifies on EO/IR and executes the kinetic kill.']]
              .map(([t, x], k) => `<li style="border-top:1px solid var(--line-inv)"><b>0${k + 1}</b><span><span style="color:#fff;font-weight:500">${t}</span><br>${x}</span></li>`).join('')}
          </ol>
        </div>
      </section>
      <section class="section">
        <div class="container split split--rev">
          <div class="split__media rv"><img src="assets/img/photo/gcs-osd.webp" alt="QWI ground control station interface" loading="lazy"></div>
          <div class="split__body rv rv-d1">
            <span class="kicker">Ground control station</span>
            <h2 class="t-h1">One platform. Total operational control.</h2>
            <p class="t-lead t-body">Purpose-built for STRILA combat operations: an antenna module and a protected control case with two monitors. Radar integration directs the interceptor automatically; OSD prompts show bearing, altitude and velocity in real time.</p>
            <a class="more more--u" href="product.html?p=qwi-gcs">Discover QWI GCS ${I.arrow}</a>
          </div>
        </div>
      </section>` : ''}

      ${p.gallery && p.gallery.length > 1 ? `<section class="section pt-0"><div class="container gallery">${p.gallery.map((g) => `<figure class="rv"><img src="${g}" alt="" loading="lazy"></figure>`).join('')}</div></section>` : ''}

      <section class="section bg-gray" id="specs">
        <div class="container specs">
          <div class="rv">
            <span class="kicker">Technical specification</span>
            <h2 class="t-h1 mt-s">${p.name} at a glance</h2>
          </div>
          <dl class="spec-table rv rv-d1">${p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        </div>
      </section>

      <section class="section" id="documents">
        <div class="container split" style="align-items:start">
          <div class="split__body"><span class="kicker">Documents</span><h2 class="t-h2">Materials you can pass on</h2>
            <p class="t-body">Each document carries its own edition and date. They may differ from the date of this page and of the news below.</p></div>
          <div class="dl">
            ${(p.docs || []).map((x) => `<a href="${x.url}" download><b>${x.title}</b><span>${[x.format, x.lang, x.edition, x.date, x.access].filter(Boolean).join(' · ')} ${I.download}</span></a>`).join('')}
            <a href="#contact" data-topic="docs" data-product="${p.slug}"><b>${(p.docs || []).length ? 'Ask about another edition or language' : `Request the ${p.name} tech sheet and brochure`}</b><span>On request ${I.arrow}</span></a>
          </div>
        </div>
      </section>

      ${pnews.length ? `
      <section class="section pt-0" id="product-news">
        <div class="container">
          <div class="head"><div class="head__l"><span class="kicker">Confirmed events</span><h2 class="t-h2">${p.name} in the news</h2></div></div>
          <div class="news">${pnews.map(post).join('')}</div>
        </div>
      </section>` : ''}

      <section class="section bg-gray" id="support">
        <div class="container split" style="align-items:start">
          <div class="split__body"><span class="kicker">Support</span><h2 class="t-h2">After delivery</h2></div>
          <div class="t-body">
            <p>Warranty, crew training and software updates for ${p.name} follow QWI’s general support terms.</p>
            <p class="mt-s"><a class="more more--u" href="company.html#support">General support terms ${I.arrow}</a></p>
            <p class="mt-s"><a class="more more--u" href="#contact" data-topic="support" data-product="${p.slug}">Contact technical support ${I.arrow}</a></p>
          </div>
        </div>
      </section>

`;
    const more = document.getElementById('product-more');
    if (more) more.innerHTML = related.length ? `
      <section class="section" data-rail>
        <div class="container">
          <div class="head"><div class="head__l"><span class="kicker">${d.name}</span><h2 class="t-h2">Explore more ${d.title.toLowerCase()} systems</h2></div>
            <div class="rail-ctrl"><button data-dir="-1" aria-label="Previous">${I.left}</button><button data-dir="1" aria-label="Next">${I.arrow}</button></div></div>
          <div class="rail">${related.map(card).join('')}</div>
        </div>
      </section>` : `
      <section class="section"><div class="container"><a class="more more--u" href="products.html">Back to all products ${I.arrow}</a></div></section>`;

    const sel = document.querySelector('#f6'); if (sel) sel.value = p.slug;
  }

  /* ---------- Sub-nav active state ---------- */
  function subnav() {
    const links = [...document.querySelectorAll('.subnav nav a')];
    if (!links.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.hash === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach((l) => { const s = document.querySelector(l.hash); if (s) io.observe(s); });
  }

  /* ---------- Reveal + parallax ---------- */
  let io;
  function reveal() {
    io = io || new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.rv:not(.in)').forEach((el) => io.observe(el));
  }
  function parallax() {
    const els = [...document.querySelectorAll('[data-parallax] > img')];
    if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tick = () => {
      els.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = `translate3d(0, ${p * -8}%, 0)`;
      });
    };
    addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
    tick();
  }

  /* ---------- Init ---------- */
  header();
  footer();
  document.querySelectorAll('[data-contact-section]').forEach(contact);

  const el = (id) => document.getElementById(id);
  if (el('catalog')) catalog(el('catalog'));
  if (el('product')) product(el('product'));
  if (el('home-products')) el('home-products').innerHTML = products.filter((p) => p.domain !== 'gcs').map(card).join('');
  if (el('home-news')) el('home-news').innerHTML = news.slice(0, 3).map(post).join('');
  if (el('news-list')) newsPage(el('news-list'), el('news-tabs'), el('news-empty'));
  if (el('org-contacts')) {   // who to write to, by purpose: one line of responsibility and one channel each
    const ch = (id) => org.contacts.find((c) => c.id === id);
    const mail = (c) => c && `<a href="${c.href}">${c.value}</a>`;
    const form = (topic, t) => `<a href="contacts.html?topic=${topic}#contact" data-topic="${topic}">${t}</a>`;
    el('org-contacts').innerHTML = [
      ['Official correspondence', 'Written confirmation of company details and documents; checking that a message comes from QWI.', form('official', 'Send a request')],
      ['Documents', 'Product documentation, editions and languages. Shared after we verify your organisation.', form('docs', 'Send a request')],
      ['Support', 'Warranty, repair, training and software updates for delivered systems.', mail(ch('support')) || form('support', 'Send a request')],
      ['Sales', 'Catalogues, offers and configurations.', mail(ch('sales')) || form('sales', 'Send a request')],
      ['General', 'Everything else.', [mail(ch('general')), ch('phone') && mail(ch('phone'))].filter(Boolean).join('<br>')],
      ['Press', 'Media requests and comments.', org.press ? mail(org.press) : form('press', 'Send a request')],
      ['Careers', 'Introducing yourself to the hiring team.', `<a href="careers.html#contact">Careers page</a>`],
    ].map(([k, n, v]) => `<div><span class="kicker">${k}</span><p class="t-h3 mt-s">${v}</p><span>${n}</span></div>`).join('');
    el('org-contacts').insertAdjacentHTML('afterend', `<dl class="org-req"><div><dt>Legal entity</dt><dd>${org.legalName}</dd></div><div><dt>NCAGE code</dt><dd>${org.ncage}</dd></div></dl>
      <p class="t-body org-req__note">How the names QWI, WIY and Quantum WIY relate: <a class="more more--u" href="company.html#names">Brands and legal entities ${I.arrow}</a><br>
      To check that a message really comes from QWI, send a request with the topic <a href="contacts.html?topic=official#contact" data-topic="official">Official correspondence</a>.</p>`);
  }
  if (el('org-names')) {   // Company → brands and legal entities
    el('org-names').innerHTML = `<table class="names"><thead><tr><th>Name</th><th>Role</th><th>Where you see it</th><th>Source</th></tr></thead><tbody>
      ${org.names.map((x) => `<tr><th scope="row">${x.name}</th><td data-label="Role">${x.role}</td><td data-label="Where you see it">${x.seen}</td><td data-label="Source">${x.source ? `<a href="${x.source.href}" ${/^https?:/.test(x.source.href) ? 'target="_blank" rel="noopener"' : ''}>${x.source.label}</a>` : '—'}</td></tr>`).join('')}
    </tbody></table>`;
  }
  if (el('support-contact')) {
    const s = org.contacts.find((c) => c.id === 'support');
    el('support-contact').innerHTML = `${s ? `Support: <a href="${s.href}">${s.value}</a> · ` : ''}<a href="contacts.html?topic=docs#contact">Request the current edition of a document</a>`;
  }
  if (el('home-domains')) {   // home: the portfolio, one card per catalogue category
    el('home-domains').innerHTML = domains.map((d) => `
      <a class="dom rv" href="${domUrl(d.id)}"><div class="dom__img"><img src="${d.cover}" alt="" loading="lazy"></div>
        <div class="dom__body"><span class="kicker">${d.name}</span><b>${d.title} ${I.arrow}</b><span>${byDomain(d.id).length} ${byDomain(d.id).length === 1 ? 'system' : 'systems'}</span></div></a>`).join('');
  }
  if (el('status-legend')) {
    el('status-legend').innerHTML = `${WIY.statuses.map(([k, t]) => `<span><b>${k}</b> ${t}</span>`).join('')}<span><b class="tag tag--doc">NSN</b> NATO Stock Number assigned. A codification mark, not a stage.</span> <a href="#gl-h">All terms</a>`;
  }
  if (el('gl-status')) el('gl-status').innerHTML = WIY.statuses.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('');
  if (el('hero')) slider(el('hero'));

  bindHeader();
  bindForms();
  rails();
  subnav();
  reveal();
  parallax();
})();
