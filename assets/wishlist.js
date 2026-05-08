// Wishlist functionality using localStorage
class Wishlist {
  constructor() {
    this.storageKey = 'shopify_wishlist';
    this.items = this.getItems();
    this.init();
  }

  getItems() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  saveItems() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Wishlist: Could not save to localStorage');
    }
  }

  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.updateAllButtons();
      this.renderWishlistPage();
    });
  }

  add(productId, productTitle, productUrl, productImage, productPrice) {
    if (!this.items.find(item => item.id === productId)) {
      this.items.push({
        id: productId,
        title: productTitle,
        url: productUrl,
        image: productImage,
        price: productPrice,
        addedAt: new Date().toISOString()
      });
      this.saveItems();
      this.updateAllButtons();
      this.showNotification(productTitle);
      return true;
    }
    return false;
  }

  remove(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveItems();
    this.updateAllButtons();
    this.renderWishlistPage();
  }

  isInWishlist(productId) {
    return this.items.some(item => item.id === productId);
  }

  toggle(productId, productTitle, productUrl, productImage, productPrice) {
    if (this.isInWishlist(productId)) {
      this.remove(productId);
      return false;
    } else {
      this.add(productId, productTitle, productUrl, productImage, productPrice);
      return true;
    }
  }

  updateAllButtons() {
    document.querySelectorAll('.wishlist-button').forEach(button => {
      const productId = button.dataset.productId;
      if (this.isInWishlist(productId)) {
        button.classList.add('wishlisted');
        button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"/></svg>`;
      } else {
        button.classList.remove('wishlisted');
        button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>`;
      }
    });
  }

  showNotification(productTitle) {
    const notification = document.createElement('div');
    notification.className = 'wishlist-notification';
    notification.innerHTML = `<span>${productTitle} added to wishlist!</span>`;
    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  renderWishlistPage() {
    const container = document.getElementById('WishlistPageContent');
    if (!container) return;

    if (this.items.length === 0) {
      container.innerHTML = `
        <div class="wishlist-empty">
          <h2>Your wishlist is empty</h2>
          <p>Save items you love by clicking the heart icon.</p>
          <a href="${window.shopUrl || '/'}" class="button">Continue Shopping</a>
        </div>
      `;
      return;
    }

    container.innerHTML = this.items.map(item => `
      <div class="wishlist-item" data-product-id="${item.id}">
        <a href="${item.url}" class="wishlist-item__image">
          <img src="${item.image}" alt="${item.title}" width="200" height="200" loading="lazy" />
        </a>
        <div class="wishlist-item__info">
          <h3><a href="${item.url}">${item.title}</a></h3>
          <p class="wishlist-item__price">${item.price}</p>
        </div>
        <button class="wishlist-item__remove" onclick="wishlist.remove('${item.id}')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" width="20" height="20">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM18.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
        </button>
      </div>
    `).join('');
  }
}

const wishlist = new Wishlist();

// Make wishlist globally accessible
window.wishlist = wishlist;

// Handle wishlist button clicks
document.addEventListener('click', (e) => {
  const button = e.target.closest('.wishlist-button');
  if (!button) return;

  const productId = button.dataset.productId;
  const productTitle = button.dataset.productTitle;
  const productUrl = button.dataset.productUrl;
  const productImage = button.dataset.productImage;
  const productPrice = button.dataset.productPrice;

  wishlist.toggle(productId, productTitle, productUrl, productImage, productPrice);
});