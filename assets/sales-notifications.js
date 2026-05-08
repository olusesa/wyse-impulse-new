(function() {
  'use strict';

  const sampleNotifications = [
    { location: 'New York, NY', product: 'Premium Wireless Headphones', image: null },
    { location: 'Los Angeles, CA', product: 'Organic Cotton T-Shirt', image: null },
    { location: 'Chicago, IL', product: 'Leather Crossbody Bag', image: null },
    { location: 'Houston, TX', product: 'Smart Fitness Watch', image: null },
    { location: 'Phoenix, AZ', product: 'Artisan Coffee Blend', image: null },
    { location: 'Miami, FL', product: 'Minimalist Desk Lamp', image: null },
    { location: 'Seattle, WA', product: 'Sustainable Water Bottle', image: null },
    { location: 'Denver, CO', product: 'Vintage Canvas Backpack', image: null },
    { location: 'Boston, MA', product: 'Natural Skincare Set', image: null },
    { location: 'Austin, TX', product: 'Handcrafted Ceramic Mug', image: null }
  ];

  function initSalesNotifications() {
    const wrapper = document.querySelector('.sales-notification-wrapper');
    if (!wrapper || wrapper.dataset.enabled === 'false') return;

    const notification = wrapper.querySelector('.sales-notification');
    const closeBtn = notification.querySelector('.sales-notification__close');
    const locationEl = notification.querySelector('.sales-notification__location');
    const productEl = notification.querySelector('.sales-notification__product');

    const displayTime = parseInt(wrapper.dataset.displayTime) * 1000 || 5000;
    const interval = parseInt(wrapper.dataset.interval) * 1000 || 10000;

    let isVisible = false;
    let notificationIndex = 0;

    function showNotification() {
      if (isVisible) return;

      const notificationData = sampleNotifications[notificationIndex];
      if (locationEl) locationEl.textContent = notificationData.location;
      if (productEl) productEl.textContent = notificationData.product;

      notification.classList.add('is-visible');
      isVisible = true;

      setTimeout(() => {
        hideNotification();
      }, displayTime);

      notificationIndex = (notificationIndex + 1) % sampleNotifications.length;
    }

    function hideNotification() {
      notification.classList.remove('is-visible');
      isVisible = false;

      setTimeout(() => {
        showNotification();
      }, interval);
    }

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hideNotification();
      localStorage.setItem('sales_notification_dismissed', 'true');
    });

    notification.addEventListener('click', () => {
      const productLink = productEl.getAttribute('href');
      if (productLink && productLink !== '#') {
        window.location.href = productLink;
      }
    });

    if (!localStorage.getItem('sales_notification_dismissed')) {
      setTimeout(() => {
        showNotification();
      }, 3000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSalesNotifications);
  } else {
    initSalesNotifications();
  }
})();