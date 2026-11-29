import { createElement } from '../utils/dom';
import { calculateCart, type CartItem } from '../utils/cart';
import type { Book } from '../data/books';

const cartItems: CartItem[] = [];
let appliedPromo = '';

export function addToCart(book: Book) {
  const existingItem = cartItems.find((item) => item.book.id === book.id);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cartItems.push({ book, quantity: 1 });
  }

  updateCartCount();
}

function updateCartCount() {
  const countEl = document.getElementById('cart-count');
  if (countEl) {
    const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    countEl.textContent = String(totalCount);
  }
}

export function renderCartPage() {
  const section = document.getElementById('section-cart');
  if (!section) return;

  section.replaceChildren();
  section.append(createElement('h1', 'cart__title', 'Корзина'));

  if (cartItems.length === 0) {
    appliedPromo = '';
    section.append(createElement('p', 'catalog__empty', 'Ваша корзина пуста.'));
    return;
  }

  const list = createElement('div', 'cart__list');

  cartItems.forEach((item) => {
    const row = createElement('div', 'cart__item');

    const mainContent = createElement('div', 'cart__item-main');

    const img = createElement('img', 'cart__item-image');
    img.src = item.book.image;
    img.alt = item.book.title;
    img.onerror = () => {
      img.style.display = 'none';
    };

    const info = createElement('div', 'cart__item-info');
    info.append(
      createElement('span', 'cart__item-title', item.book.title),
      createElement('span', 'cart__item-price', `${item.book.price * item.quantity} ₽`),
    );

    mainContent.append(img, info);

    const controls = createElement('div', 'cart__controls');
    const btnMinus = createElement('button', 'cart__btn cart__btn--minus', '−');
    const qtyEl = createElement('span', 'cart__qty', String(item.quantity));
    const btnPlus = createElement('button', 'cart__btn cart__btn--plus', '+');
    const btnRemove = createElement('button', 'cart__btn cart__btn--remove', '×');

    btnMinus.disabled = item.quantity === 1;
    btnMinus.addEventListener('click', () => {
      if (item.quantity > 1) {
        item.quantity--;
        renderCartPage();
        updateCartCount();
      }
    });

    btnPlus.addEventListener('click', () => {
      item.quantity++;
      renderCartPage();
      updateCartCount();
    });

    btnRemove.addEventListener('click', () => {
      const index = cartItems.findIndex((i) => i.book.id === item.book.id);
      if (index !== -1) {
        cartItems.splice(index, 1);
      }
      renderCartPage();
      updateCartCount();
    });

    controls.append(btnMinus, qtyEl, btnPlus, btnRemove);
    row.append(mainContent, controls);
    list.append(row);
  });

  section.append(list);

  const promoContainer = createElement('div', 'promo');
  const promoInput = createElement('input', 'promo__input') as HTMLInputElement;
  promoInput.placeholder = 'Промокод (SALE10)';
  promoInput.value = appliedPromo;
  const promoBtn = createElement('button', 'promo__btn', 'Применить');
  promoContainer.append(promoInput, promoBtn);

  const totalContainer = createElement('div', 'cart-summary');
  section.append(promoContainer, totalContainer);

  function updateTotals() {
    const totals = calculateCart(cartItems, appliedPromo);
    totalContainer.replaceChildren();

    const subtotalRow = createElement('div', 'cart-summary__row');
    subtotalRow.append(
      createElement('span', '', 'Сумма без скидки:'),
      createElement('span', '', `${totals.subtotal} ₽`),
    );

    const discountRow = createElement('div', 'cart-summary__row cart-summary__row--discount');
    discountRow.append(
      createElement('span', '', 'Скидка:'),
      createElement('span', '', `−${totals.discount} ₽`),
    );

    const totalRow = createElement('div', 'cart-summary__total');
    totalRow.append(
      createElement('span', '', 'Итого:'),
      createElement('span', '', `${totals.total} ₽`),
    );

    if (totals.discount > 0) {
      totalContainer.append(subtotalRow, discountRow, totalRow);
    } else {
      totalContainer.append(subtotalRow, totalRow);
    }
  }

  promoBtn.addEventListener('click', () => {
    appliedPromo = promoInput.value.trim();
    updateTotals();
  });

  updateTotals();
}
