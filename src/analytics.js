/* Optional first-party controls for GA4. No name/email values are collected by this script. */
(() => {
  const id = document.currentScript?.dataset.measurementId;
  if (!/^G-[A-Z0-9]+$/.test(id || '')) return;
  const key = 'dh-analytics-consent-v1';
  let decision = null;
  try { decision = localStorage.getItem(key); } catch {}
  let initialized = false;
  let notice;
  const campaignKeys = ['utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content'];
  // Do not forward form fields, arbitrary query values or URL fragments.
  const safeLocation = () => {
    const current = new URL(location.href);
    const clean = new URL(current.pathname,current.origin);
    for (const name of campaignKeys) {
      const val = current.searchParams.get(name);
      if (val && !val.includes('@') && val.length < 150) clean.searchParams.set(name,val);
    }
    return clean.href;
  };
  const safeReferrer = () => { try { const u = new URL(document.referrer); return u.origin + u.pathname; } catch { return ''; } };
  const send = (name, params = {}) => {
    if (decision === 'allow' && initialized && typeof window.gtag === 'function') window.gtag('event',name,params);
  };
  function start() {
    if (initialized || decision !== 'allow') return;
    initialized = true;
    window[`ga-disable-${id}`] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safeLocation(),page_referrer:safeReferrer()});
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    send('page_view',{page_location:safeLocation(),page_referrer:safeReferrer(),page_title:document.title});
    const film = document.querySelector('[data-film-slug]')?.dataset.filmSlug;
    if (film) send('film_page_view',{film_slug:film});
    if (/\/(five-promises|language-guide|one-last-conversation)-thanks(?:\.html)?\/?$/.test(location.pathname)) send('guide_thank_you_view',{guide:location.pathname.split('/').pop().replace(/-thanks(?:\.html)?$/,'')});
  }
  function choose(value) {
    decision = value;
    try { localStorage.setItem(key,value); } catch {}
    if (notice) notice.hidden = true;
    if (value === 'allow') {
      window[`ga-disable-${id}`] = false;
      if (initialized) window.gtag('consent','update',{analytics_storage:'granted'});
      else start();
    } else {
      window[`ga-disable-${id}`] = true;
      if (initialized) window.gtag('consent','update',{analytics_storage:'denied'});
    }
  }
  function showNotice() {
    if (!notice) {
      notice = document.createElement('aside');
      notice.className='analytics-notice';
      notice.setAttribute('aria-label','Optional website analytics');
      notice.innerHTML='<strong>Website analytics</strong><p>With your permission, Daddy Hunger uses Google Analytics to understand visits and resource and book-link clicks. You can decline optional analytics and still use the website. Change your choice in the footer.</p><div class="button-row"><button type="button" class="button primary" data-consent="allow">Allow analytics</button><button type="button" class="button outline" data-consent="deny">Decline</button></div>';
      notice.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.consent)));
      document.body.appendChild(notice);
    }
    notice.hidden=false;
  }
  document.querySelector('[data-analytics-preferences]')?.addEventListener('click',showNotice);
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[href]');
    if (!a) return;
    let url; try { url=new URL(a.href,location.origin); } catch { return; }
    const purchase=a.dataset.purchase || (['bookspace.com','www.bookspace.com'].includes(url.hostname)?'bookspace':url.hostname==='www.amazon.com'&&url.pathname.startsWith('/dp/')?'amazon':'');
    if (purchase) send('book_purchase_click',{retailer:purchase});
    else if (url.origin===location.origin && /\.pdf$/i.test(url.pathname)) send('guide_download_click',{file_name:url.pathname.split('/').pop()});
    else if (url.origin===location.origin && a.closest('.film-card')) send('film_link_click',{film_path:url.pathname});
  });
  if (decision==='allow') start();
  else if (decision!=='deny') showNotice();
})();
