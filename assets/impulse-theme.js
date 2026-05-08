/* =====================================================
   Impulse Theme JS
   ===================================================== */

(function () {
  'use strict';

  /* ---- Free Shipping Progress Bar -------------------- */
  function initFreeShippingBar() {
    const bar = document.querySelector('.free-shipping-progress');
    if (!bar) return;

    const threshold = parseInt(bar.dataset.threshold) || 50;
    const cartTotal = parseInt(bar.dataset.cartTotal) || 0;
    const progress = Math.min((cartTotal / threshold) * 100, 100);

    bar.querySelector('.free-shipping-progress__bar').style.width = progress + '%';
    bar.querySelector('.free-shipping-progress__text').textContent =
      cartTotal >= threshold
        ? bar.dataset.messageComplete || 'You qualify for free shipping!'
        : (bar.dataset.message || 'Add ${{ remaining }} more for free shipping').replace('{{ remaining }}', (threshold - cartTotal));
  }

  /* ---- Cookie Consent Banner ------------------------- */
  function initCookieBanner() {
    const banner = document.querySelector('.cookie-consent-banner');
    if (!banner || localStorage.getItem('cookie_consent')) return;

    setTimeout(() => banner.classList.add('is-visible'), 1500);

    banner.querySelector('.cookie-consent-accept').addEventListener('click', () => {
      localStorage.setItem('cookie_consent', 'accepted');
      banner.classList.remove('is-visible');
    });

    banner.querySelector('.cookie-consent-decline').addEventListener('click', () => {
      localStorage.setItem('cookie_consent', 'declined');
      banner.classList.remove('is-visible');
    });
  }

  /* ---- Sticky Mobile Add to Cart -------------------- */
  function initStickyATC() {
    const stickyBar = document.querySelector('.sticky-atc-bar');
    if (!stickyBar) return;

    const productForm = document.querySelector('product-form');
    if (!productForm) return;

    const atcBtn = productForm.querySelector('[name="add"]');
    if (!atcBtn) return;

    const productTitle = document.querySelector('.product__title h1, .product-title')?.textContent?.trim() || 'Product';
    const productPrice = document.querySelector('.price__regular .price-item--regular, .product-price')?.textContent?.trim() || '';

    stickyBar.querySelector('.sticky-atc-bar__title').textContent = productTitle;
    stickyBar.querySelector('.sticky-atc-bar__price').textContent = productPrice;

    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const productSection = document.querySelector('.product');

      if (productSection) {
        const rect = productSection.getBoundingClientRect();
        if (rect.bottom < window.innerHeight * 0.6 && scrolled > lastScroll) {
          stickyBar.classList.add('is-visible');
        } else if (scrolled < lastScroll || rect.top > window.innerHeight) {
          stickyBar.classList.remove('is-visible');
        }
      }
      lastScroll = scrolled;
    }, { passive: true });

    stickyBar.querySelector('.sticky-atc-bar__btn').addEventListener('click', () => {
      atcBtn.click();
    });
  }

  /* ---- Exit Intent Popup ----------------------------- */
  function initExitIntent() {
    const popup = document.querySelector('.exit-intent-popup');
    if (!popup || localStorage.getItem('exit_intent_shown')) return;

    let mouseY = 0;
    let triggered = false;
    let lastScrollY = 0;
    let scrollThresholdMet = false;

    // Desktop: Mouse leave detection
    document.addEventListener('mouseleave', (e) => {
      mouseY = e.clientY;
    });

    document.addEventListener('mouseover', (e) => {
      if (mouseY <= 0 && e.clientY > 0 && !triggered) {
        triggered = true;
        showPopup();
      }
    });

    // Mobile: Scroll-based exit intent (scroll up after scrolling down significantly)
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      let scrollDownDistance = 0;
      const scrollThreshold = window.innerHeight * 0.8;

      window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;

        if (currentScrollY > lastScrollY) {
          scrollDownDistance += currentScrollY - lastScrollY;
        } else if (scrollDownDistance > scrollThreshold && !triggered) {
          // User scrolled back up - show popup
          triggered = true;
          showPopup();
        }

        lastScrollY = currentScrollY;
      }, { passive: true });
    }

    function showPopup() {
      popup.classList.add('is-visible');
      localStorage.setItem('exit_intent_shown', 'true');
    }

    popup.querySelector('.exit-intent-popup__close').addEventListener('click', () => {
      popup.classList.remove('is-visible');
    });

    popup.querySelector('.exit-intent-popup__cta').addEventListener('click', () => {
      window.location.href = popup.dataset.link || '/collections/sale';
    });

    popup.querySelector('.exit-intent-popup__overlay').addEventListener('click', () => {
      popup.classList.remove('is-visible');
    });
  }

  /* ---- Recently Viewed Products ---------------------- */
  function initRecentlyViewed() {
    const container = document.querySelector('.recently-viewed-products');
    if (!container) return;

    const productId = container.dataset.productId;
    if (!productId) return;

    let viewed = JSON.parse(localStorage.getItem('recently_viewed') || '[]');

    if (productId && !viewed.includes(productId)) {
      viewed.unshift(productId);
      viewed = viewed.slice(0, 10);
      localStorage.setItem('recently_viewed', JSON.stringify(viewed));
    }

    if (viewed.length > 1) {
      fetch(`/products.js?limit=10&ids=${viewed.filter(id => id !== productId).join(',')}`)
        .then(res => res.json())
        .then(products => {
          if (products.length) {
            container.classList.add('is-loaded');
            container.innerHTML = products.map(p => `
              <div class="recently-viewed-product">
                <a href="${p.url}">
                  <img src="${p.featured_image}" alt="${p.title}">
                  <span>${p.title}</span>
                  <span class="price">${p.price ? (p.price / 100).toFixed(2) : ''}</span>
                </a>
              </div>
            `).join('');
          }
        })
        .catch(() => {});
    }
  }

  /* ---- Trust Badges --------------------------------- */
  function initTrustBadges() {
    document.querySelectorAll('.trust-badge-item').forEach(badge => {
      badge.classList.add('impulse-reveal');
    });
  }

  /* ---- Scroll Reveal -------------------------------- */
  function initScrollReveal() {
    const els = document.querySelectorAll('.impulse-reveal');
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* ---- Countdown Timer ------------------------------ */
  function initCountdownTimers() {
    document.querySelectorAll('[data-countdown]').forEach((el) => {
      const endDate = new Date(el.dataset.countdown).getTime();
      if (isNaN(endDate)) return;

      const days = el.querySelector('[data-countdown-days]');
      const hours = el.querySelector('[data-countdown-hours]');
      const mins = el.querySelector('[data-countdown-minutes]');
      const secs = el.querySelector('[data-countdown-seconds]');
      const expiredMsg = el.querySelector('[data-countdown-expired]');

      function pad(n) {
        return String(n).padStart(2, '0');
      }

      function tick() {
        const now = Date.now();
        const diff = endDate - now;

        if (diff <= 0) {
          if (expiredMsg) expiredMsg.removeAttribute('hidden');
          el.querySelector('.impulse-countdown__timer')?.setAttribute('hidden', '');
          return;
        }

        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);

        if (days) days.textContent = pad(d);
        if (hours) hours.textContent = pad(h);
        if (mins) mins.textContent = pad(m);
        if (secs) secs.textContent = pad(s);

        setTimeout(tick, 1000);
      }

      tick();
    });
  }

  /* ---- Before/After Slider -------------------------- */
  function initBeforeAfterSliders() {
    document.querySelectorAll('.impulse-before-after').forEach((slider) => {
      const after = slider.querySelector('.impulse-before-after__after');
      const divider = slider.querySelector('.impulse-before-after__divider');
      if (!after || !divider) return;

      let dragging = false;
      let currentPct = 50;

      function setPosition(x) {
        const rect = slider.getBoundingClientRect();
        let pct = ((x - rect.left) / rect.width) * 100;
        pct = Math.max(2, Math.min(98, pct));
        currentPct = pct;
        after.style.clipPath = `inset(0 0 0 ${pct}%)`;
        divider.style.left = `${pct}%`;
      }

      function getCurrentPct() {
        const left = divider.style.left;
        return left ? parseFloat(left) : 50;
      }

      function adjustPosition(delta) {
        const rect = slider.getBoundingClientRect();
        const centerX = rect.left + (rect.width * getCurrentPct() / 100);
        const newX = centerX + (rect.width * delta / 100);
        setPosition(newX);
      }

      setPosition(slider.getBoundingClientRect().left + slider.getBoundingClientRect().width / 2);

      slider.addEventListener('mousedown', (e) => { dragging = true; setPosition(e.clientX); });
      window.addEventListener('mousemove', (e) => { if (dragging) setPosition(e.clientX); });
      window.addEventListener('mouseup', () => { dragging = false; });

      slider.addEventListener('touchstart', (e) => { dragging = true; setPosition(e.touches[0].clientX); }, { passive: true });
      window.addEventListener('touchmove', (e) => { if (dragging) setPosition(e.touches[0].clientX); }, { passive: true });
      window.addEventListener('touchend', () => { dragging = false; });

      slider.setAttribute('tabindex', '0');
      slider.setAttribute('role', 'slider');
      slider.setAttribute('aria-label', 'Image comparison slider. Use left and right arrow keys to compare.');
      slider.setAttribute('aria-valuemin', '2');
      slider.setAttribute('aria-valuemax', '98');
      slider.setAttribute('aria-valuenow', '50');

      slider.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 10 : 2;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const delta = e.key === 'ArrowLeft' ? -step : step;
          adjustPosition(delta);
          slider.setAttribute('aria-valuenow', Math.round(getCurrentPct()));
        }
      });
    });
  }

  /* ---- Transparent Header on Hero ------------------- */
  function initTransparentHeader() {
    const header = document.querySelector('.section-header');
    const hero = document.querySelector('.shopify-section:nth-child(2) .banner, .shopify-section:nth-child(2) .slideshow');
    if (!header || !hero) return;

    const wrapper = header.querySelector('.header-wrapper');
    if (!wrapper) return;

    const heroBottom = hero.getBoundingClientRect().bottom + window.scrollY;

    function onScroll() {
      if (window.scrollY < heroBottom - 100) {
        wrapper.classList.add('header-wrapper--transparent');
      } else {
        wrapper.classList.remove('header-wrapper--transparent');
      }
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Icon Strip Animation ------------------------- */
  function initIconStrip() {
    document.querySelectorAll('.impulse-icon-strip__item').forEach((item, i) => {
      item.classList.add('impulse-reveal');
      item.classList.add(`impulse-reveal--delay-${(i % 4) + 1}`);
    });
  }

  /* ---- Init ----------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initCountdownTimers();
    initBeforeAfterSliders();
    initIconStrip();
    initFreeShippingBar();
    initCookieBanner();
    initStickyATC();
    initExitIntent();
    initRecentlyViewed();
    initTrustBadges();
  });

})();
