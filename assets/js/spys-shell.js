/*
 * SPYS page shell: the same navigation, mobile menu, contacts and product status as the
 * rest of the site, read from data.js (WIY.domains, WIY.products, WIY.org), in the
 * page's own style. The hero itself lives in spys.js.
 */
(function () {
  const { domains, org, bySlug } = window.WIY;
  const $ = (id) => document.getElementById(id);
  const nav = [
    ...domains.map((d) => [d.name, `products.html#${d.id}`]),
    ['Company', 'company.html'], ['News', 'news.html'], ['Contact', 'contacts.html'],
  ];
  $('hdr-nav').innerHTML = nav.map(([t, h]) => `<a href="${h}">${t}</a>`).join('');

  // mobile menu: same sections as the shared mobile menu
  const mnav = $('mnav');
  mnav.innerHTML = `${nav.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}
    <a href="careers.html">Careers</a>
    <a class="btn" href="contacts.html?topic=docs&amp;product=spys#contact">Request specifications</a>
    <span class="hdr__lang"><b>EN</b> / <span class="lang-off" aria-disabled="true">UA</span></span>`;
  const burger = document.querySelector('.hdr__burger');
  const setOpen = (open) => {
    mnav.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('is-nav-open', open);
  };
  burger.addEventListener('click', () => setOpen(mnav.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mnav.hidden) { setOpen(false); burger.focus(); } });
  mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });

  // product status from the catalogue record
  document.querySelectorAll('[data-status]').forEach((el) => {
    const p = bySlug(el.dataset.status);
    if (p && p.status) el.textContent = p.status;
  });

  // product news: items from the shared feed tagged with this product (never copied by hand)
  const pn = $('pnews');
  if (pn) {
    const items = (window.WIY.news || []).filter((n) => n.product === pn.dataset.product);
    pn.innerHTML = items.map((n) => `<article>
      <img src="${n.image}" alt="" loading="lazy"><time>${n.date} · ${n.source}</time><h3>${n.title}</h3>
      ${n.url ? `<a href="${n.url}" target="_blank" rel="noopener">Read at ${n.source}</a>` : ''}</article>`).join('');
    pn.closest('section').hidden = !items.length;
  }

  // footer: same links and official contacts as the shared footer
  $('ftr-top').innerHTML = `
    <div><div class="ftr__brand">${org.brand}</div><p>Interceptor drones and layered air defence systems. A ${org.group.name} company.</p></div>
    <div><h3>Products</h3><ul>${domains.map((d) => `<li><a href="products.html#${d.id}">${d.title}</a></li>`).join('')}<li><a href="index.html">CONTOUR</a></li><li><a href="products.html">All products</a></li></ul></div>
    <div><h3>Company</h3><ul><li><a href="company.html">About us</a></li><li><a href="news.html">News</a></li><li><a href="careers.html">Careers</a></li><li><a href="company.html#credentials">Certifications</a></li><li><a href="company.html#support">Training &amp; support</a></li></ul></div>
    <div><h3>Contact</h3><ul><li><a href="contacts.html">Contact us</a></li>${org.contacts.map((c) => `<li><a href="${c.href}">${c.value}</a></li>`).join('')}</ul></div>`;
  $('ftr-bot').innerHTML = `<span>© ${new Date().getFullYear()} ${org.legalName}. All rights reserved.</span>
    <span><a href="company.html#credentials">NCAGE ${org.ncage}</a>${[['legal', 'Legal notice'], ['privacy', 'Privacy policy'], ['terms', 'Terms']].filter(([k]) => org.docs[k]).map(([k, t]) => ` · <a href="${org.docs[k]}">${t}</a>`).join('')}</span>`;
})();
