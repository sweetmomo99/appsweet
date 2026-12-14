// Ganti dengan nomor WhatsApp admin Sweetmomo (format 628xxx tanpa + atau spasi)
const ADMIN_WA_NUMBER = '6282233364890';
const COOLDOWN_SECONDS = 240;
const COOLDOWN_KEY = 'sweetmomo_last_order_at';
const THEME_KEY = 'sweetmomo_theme';
const CART_KEY = 'sweetmomo_cart';
const CUSTOMER_KEY = 'sweetmomo_customer';

// Menu & harga resmi Sweetmomo
const PRODUCTS = [
  {
    id: 'the-og',
    name: 'The Og',
    category: 'cookies',
    price: 17000,
    badge: 'Best Seller',
    desc: 'Classic golden soft cookie dengan choco chips melimpah.',
    color: 'bg-[#C49A5B]',
    image: 'assets/the-og-removebg.png'
  },
  {
    id: 'midnight-melt',
    name: 'Midnight Melt',
    category: 'cookies',
    price: 19000,
    badge: 'Dark Choco',
    desc: 'Soft cookie dark cocoa pekat dengan isian cokelat lumer.',
    color: 'bg-[#2E231D]',
    image: 'assets/midnight-melt-removebg.png'
  },
  {
    id: 'oreo-smores',
    name: "Oreo S'mores",
    category: 'cookies',
    price: 19000,
    badge: 'Best Seller',
    desc: 'Perpaduan remahan Oreo dan marshmallow panggang lembut.',
    color: 'bg-[#D8C39E]',
    image: 'assets/oreo-smores-removebg.png'
  },
  {
    id: 'mallow-crunch',
    name: 'Mallow Crunch',
    category: 'cookies',
    price: 19000,
    badge: 'Best Seller',
    desc: 'Soft cookie renyah-lembut dengan marshmallow & choco chunks.',
    color: 'bg-[#D9A760]',
    image: 'assets/mallow-crunch-removebg.png'
  },
  {
    id: 'choco-melt',
    name: 'Choco Melt',
    category: 'cookies',
    price: 19000,
    badge: 'Best Seller',
    desc: 'Cookie cokelat dengan topping marshmallow panggang & lelehan cokelat.',
    color: 'bg-[#4E3529]',
    image: 'assets/choco-melt-removebg.png'
  },
  {
    id: 'day-night',
    name: 'Day & Night',
    category: 'cookies',
    price: 18000,
    badge: 'Two-Tone',
    desc: 'Dua rasa dalam satu cookie: dark cocoa & vanilla milk.',
    color: 'bg-gradient-to-r from-[#3D2B24] to-[#E3C58E]',
    image: 'assets/day-and-night-removebg.png'
  },
  {
    id: 'red-mood',
    name: 'Red Mood',
    category: 'cookies',
    price: 18000,
    badge: 'Red Velvet',
    desc: 'Soft cookie red velvet lembut dengan white choco chips.',
    color: 'bg-[#8F2D36]',
    image: 'assets/red-mood-removebg.png'
  },
  {
    id: 'berry-bloom',
    name: 'Berry Bloom',
    category: 'cookies',
    price: 19000,
    badge: 'Fruity',
    desc: 'Soft cookie manis-segar dengan potongan berry pilihan.',
    color: 'bg-[#C99B6B]',
    image: 'assets/berry-bloom-removebg.png'
  },
  {
    id: 'susu-kurma-500',
    name: 'Susu Kurma 500ml',
    category: 'drinks',
    price: 30000,
    badge: '500 ml',
    desc: 'Susu segar creamy dengan manis alami kurma pilihan.',
    color: 'bg-[#E5D3BD]',
    image: 'assets/susu kurma 500ml.png'
  },
  {
    id: 'susu-kurma-250',
    name: 'Susu Kurma 250ml',
    category: 'drinks',
    price: 18000,
    badge: '250 ml',
    desc: 'Ukuran praktis 250 ml, segar dan creamy dengan kurma pilihan.',
    color: 'bg-[#EADBC8]',
    image: 'assets/susu kurma 250ml.png'
  }
];

const cart = {};
let activeCategory = 'all';
let cooldownTimer = null;

function formatRp(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createProductCard(p) {
  const qty = cart[p.id] || 0;

  const card = createEl(
    'div',
    'bg-white dark:bg-[#231C17] rounded-2xl border-2 border-momo-blue/15 dark:border-white/10 p-4 flex flex-col justify-between card-shadow'
  );

  // Top section (clickable button for reliable mobile tap)
  const top = createEl('button', 'group w-full text-left cursor-pointer focus:outline-none touch-manipulation');
  top.type = 'button';
  top.addEventListener('click', () => openProductDetail(p));

  const headerRow = createEl('div', 'flex items-start justify-between gap-2 mb-3');
  let thumb;
  if (p.image) {
    thumb = createEl(
      'div',
      'w-16 h-16 rounded-2xl bg-momo-cream dark:bg-[#191411] border border-momo-blue/25 dark:border-white/15 ring-2 ring-momo-yellow/80 dark:ring-momo-yellow/40 group-hover:ring-momo-blue p-1 shrink-0 flex items-center justify-center overflow-hidden group-hover:scale-105 group-active:scale-95 transition'
    );
    const img = createEl('img', 'w-full h-full object-contain pointer-events-none');
    img.src = p.image;
    img.alt = p.name;
    img.loading = 'lazy';
    thumb.appendChild(img);
  } else {
    thumb = createEl('div', `w-14 h-14 rounded-full ${p.color} border-2 border-momo-blue/20 ring-2 ring-momo-yellow/80 shrink-0 shadow-inner`);
  }
  const badge = createEl('span', 'bg-momo-yellow text-momo-blueDark text-[11px] font-bold px-2.5 py-1 rounded-full', p.badge);
  headerRow.append(thumb, badge);

  const title = createEl('h3', 'font-display font-bold text-lg text-momo-choco dark:text-[#F5EFE6] leading-snug group-hover:text-momo-blue dark:group-hover:text-momo-yellow transition', p.name);
  const desc = createEl('p', 'text-xs text-momo-muted dark:text-[#B8ACA3] mt-1 leading-relaxed', p.desc);
  const hint = createEl('span', 'inline-block mt-2 text-[11px] font-semibold text-momo-blue dark:text-momo-yellow underline decoration-dotted underline-offset-2', 'Ketuk untuk lihat detail →');
  top.append(headerRow, title, desc, hint);

  // Bottom section
  const bottom = createEl('div', 'flex items-center justify-between mt-4 pt-3 border-t border-momo-blue/10 dark:border-white/10');
  const price = createEl('span', 'font-bold text-momo-blue dark:text-momo-yellow text-sm', formatRp(p.price));
  bottom.appendChild(price);

  if (qty === 0) {
    const addBtn = createEl(
      'button',
      'bg-momo-blue hover:bg-momo-blueDark text-white text-xs font-bold px-3.5 py-2 rounded-full transition',
      '+ Tambah'
    );
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => updateQty(p.id, 1));
    bottom.appendChild(addBtn);
  } else {
    const stepper = createEl('div', 'flex items-center gap-2 bg-momo-blueSoft dark:bg-momo-blue/30 rounded-full px-2 py-1');

    const minusBtn = createEl('button', 'w-6 h-6 rounded-full bg-white dark:bg-[#191411] text-momo-blue dark:text-momo-yellow font-bold text-sm leading-none', '-');
    minusBtn.type = 'button';
    minusBtn.addEventListener('click', () => updateQty(p.id, -1));

    const qtyText = createEl('span', 'font-bold text-xs w-4 text-center', String(qty));

    const plusBtn = createEl('button', 'w-6 h-6 rounded-full bg-momo-blue text-white font-bold text-sm leading-none', '+');
    plusBtn.type = 'button';
    plusBtn.addEventListener('click', () => updateQty(p.id, 1));

    stepper.append(minusBtn, qtyText, plusBtn);
    bottom.appendChild(stepper);
  }

  card.append(top, bottom);
  return card;
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const filtered = activeCategory === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === activeCategory);

  const fragment = document.createDocumentFragment();
  filtered.forEach(p => fragment.appendChild(createProductCard(p)));
  grid.replaceChildren(fragment);
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function loadSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    for (const [id, qty] of Object.entries(saved)) {
      if (PRODUCTS.some(p => p.id === id) && Number(qty) > 0) {
        cart[id] = Number(qty);
      }
    }
  } catch {
    // Ignore malformed localStorage data
  }
}

function saveCustomerInfo() {
  const payload = {
    name: document.getElementById('cust-name').value,
    wa: document.getElementById('cust-wa').value,
    delivery: document.getElementById('cust-delivery').value,
    address: document.getElementById('cust-address').value
  };
  localStorage.setItem(CUSTOMER_KEY, JSON.stringify(payload));
}

function loadSavedCustomerInfo() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) || '{}');
    if (saved.name) document.getElementById('cust-name').value = saved.name;
    if (saved.wa) document.getElementById('cust-wa').value = saved.wa;
    if (saved.delivery) document.getElementById('cust-delivery').value = saved.delivery;
    if (saved.address) document.getElementById('cust-address').value = saved.address;
  } catch {
    // Ignore malformed localStorage data
  }
}

let activeDetailProductId = null;

function openProductDetail(p) {
  activeDetailProductId = p.id;
  const img = document.getElementById('detail-img');
  img.src = p.image || 'assets/sweetmomo.png';
  img.alt = p.name;
  document.getElementById('detail-name').textContent = p.name;
  document.getElementById('detail-badge').textContent = p.badge;
  document.getElementById('detail-price').textContent = formatRp(p.price);
  document.getElementById('detail-desc').textContent = p.desc;

  const isDrink = p.category === 'drinks';
  document.getElementById('detail-serving').textContent = isDrink
    ? 'Kocok terlebih dahulu sebelum diminum. Paling nikmat disajikan dingin.'
    : 'Hangatkan 10–15 detik di microwave atau 2 menit di air fryer agar cokelat kembali lumer.';
  document.getElementById('detail-storage').textContent = isDrink
    ? '3–4 hari di dalam kulkas (suhu 2–4°C).'
    : '7 hari di suhu ruang (wadah tertutup) atau 14 hari di chiller/kulkas.';

  const modal = document.getElementById('product-detail-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeProductDetail() {
  const modal = document.getElementById('product-detail-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  activeDetailProductId = null;
}

function updateQty(id, delta) {
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  if (cart[id] === 0) delete cart[id];
  saveCart();
  renderProducts();
  updateCartUI();
}

function getCartSummary() {
  let totalQty = 0;
  let totalPrice = 0;
  const items = [];
  for (const [id, qty] of Object.entries(cart)) {
    const prod = PRODUCTS.find(p => p.id === id);
    if (prod && qty > 0) {
      totalQty += qty;
      totalPrice += prod.price * qty;
      items.push({ ...prod, qty, subtotal: prod.price * qty });
    }
  }
  return { totalQty, totalPrice, items };
}

function updateCartUI() {
  const { totalQty, totalPrice, items } = getCartSummary();
  document.getElementById('nav-cart-count').textContent = String(totalQty);
  document.getElementById('bar-qty').textContent = String(totalQty);
  document.getElementById('bar-total').textContent = formatRp(totalPrice);

  const bar = document.getElementById('floating-cart');
  if (totalQty > 0) {
    bar.classList.remove('translate-y-24', 'opacity-0');
  } else {
    bar.classList.add('translate-y-24', 'opacity-0');
  }

  const receiptEl = document.getElementById('receipt-items');
  const fragment = document.createDocumentFragment();

  if (items.length === 0) {
    fragment.appendChild(createEl('div', 'text-center text-momo-muted py-2', 'Keranjang masih kosong.'));
  } else {
    items.forEach(i => {
      const row = createEl('div', 'flex justify-between items-center gap-2');
      row.append(
        createEl('span', '', `${i.qty}x ${i.name}`),
        createEl('span', 'font-semibold', formatRp(i.subtotal))
      );
      fragment.appendChild(row);
    });
  }

  receiptEl.replaceChildren(fragment);
  document.getElementById('receipt-total').textContent = formatRp(totalPrice);
}

function getRemainingCooldown() {
  const last = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
  if (!last) return 0;
  const elapsed = Math.floor((Date.now() - last) / 1000);
  return Math.max(0, COOLDOWN_SECONDS - elapsed);
}

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins > 0 && secs > 0) return `${mins} menit ${secs} detik`;
  if (mins > 0) return `${mins} menit`;
  return `${secs} detik`;
}

function updateCooldownUI() {
  const btn = document.getElementById('submit-wa-btn');
  const remaining = getRemainingCooldown();
  if (remaining > 0) {
    btn.disabled = true;
    btn.querySelector('span').textContent = `Order terkirim — tunggu ${formatDuration(remaining)}`;
  } else {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Kirim Order via WhatsApp';
    if (cooldownTimer) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
    }
  }
}

function startCooldown() {
  localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  updateCooldownUI();
  if (cooldownTimer) clearInterval(cooldownTimer);
  cooldownTimer = setInterval(updateCooldownUI, 1000);
}

function showFormError(msg) {
  const el = document.getElementById('form-error');
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.classList.remove('hidden');
}

function openCheckout() {
  updateCartUI();
  showFormError('');
  document.getElementById('preview-box').classList.add('hidden');
  updateCooldownUI();
  if (getRemainingCooldown() > 0 && !cooldownTimer) {
    cooldownTimer = setInterval(updateCooldownUI, 1000);
  }
  const modal = document.getElementById('checkout-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeCheckout() {
  const modal = document.getElementById('checkout-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function submitOrder() {
  showFormError('');

  // 1. Honeypot check (bot trap)
  if (document.getElementById('cust-hp').value.trim() !== '') {
    return;
  }

  // 2. Cooldown check
  const remaining = getRemainingCooldown();
  if (remaining > 0) {
    showFormError(`Kamu baru saja mengirim order. Tunggu ${formatDuration(remaining)} lagi ya.`);
    return;
  }

  // 3. Cart & input validation
  const { totalQty, totalPrice, items } = getCartSummary();
  if (totalQty === 0) {
    showFormError('Pilih minimal 1 menu dulu ya!');
    return;
  }

  const name = document.getElementById('cust-name').value.trim();
  const rawWa = document.getElementById('cust-wa').value.trim();
  const digitsWa = rawWa.replace(/[^0-9]/g, '');
  const delivery = document.getElementById('cust-delivery').value;
  const address = document.getElementById('cust-address').value.trim() || '-';

  if (name.length < 2) {
    showFormError('Isi nama penerima minimal 2 huruf ya.');
    return;
  }
  if (!/^(08|628)[0-9]{8,12}$/.test(digitsWa)) {
    showFormError('Format No. WhatsApp tidak valid (contoh: 081234567890).');
    return;
  }

  const itemLines = items.map(i => `- ${i.qty}x ${i.name} (${formatRp(i.subtotal)})`).join('\n');
  const message =
`HELLO, SWEET FRIENDS!
YOUR ORDER IS READY TO BE PROCESSED ♡.
YOUR ORDER :
${itemLines}

Estimasi Total: ${formatRp(totalPrice)} (belum ongkir)
------------------
Nama: ${name}
No. WA: ${rawWa}
Pengiriman: ${delivery}
Alamat/Catatan: ${address}
(Menunggu konfirmasi admin untuk total akhir & pembayaran)`;

  const waUrl = `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(message)}`;

  pendingOrder = {
    name,
    rawWa,
    delivery,
    totalQty,
    totalPrice,
    message,
    waUrl
  };

  const summaryEl = document.getElementById('confirm-summary');
  const rows = [
    ['Pemesan', name],
    ['No. WA', rawWa],
    ['Pengiriman', delivery],
    ['Total Item', `${totalQty} item`],
    ['Estimasi Total', `${formatRp(totalPrice)} (belum ongkir)`]
  ];
  const fragment = document.createDocumentFragment();
  rows.forEach(([label, value]) => {
    const row = createEl('div', 'flex justify-between gap-3');
    row.append(
      createEl('span', 'text-momo-muted dark:text-[#B8ACA3]', label),
      createEl('span', 'font-semibold text-right text-momo-choco dark:text-[#F5EFE6]', value)
    );
    fragment.appendChild(row);
  });
  summaryEl.replaceChildren(fragment);

  const confirmModal = document.getElementById('confirm-modal');
  confirmModal.classList.remove('hidden');
  confirmModal.classList.add('flex');
}

let pendingOrder = null;

function closeConfirmModal() {
  const confirmModal = document.getElementById('confirm-modal');
  confirmModal.classList.add('hidden');
  confirmModal.classList.remove('flex');
}

function confirmSendOrder() {
  if (!pendingOrder) return;
  const { message, waUrl } = pendingOrder;
  pendingOrder = null;
  closeConfirmModal();

  const previewBox = document.getElementById('preview-box');
  const previewTitle = document.getElementById('preview-title');
  const previewText = document.getElementById('preview-text');
  const waLink = document.getElementById('wa-direct-link');

  previewTitle.textContent = 'Pesan Order Siap Dikirim ke WhatsApp Admin:';
  previewText.textContent = message;
  waLink.href = waUrl;
  previewBox.classList.remove('hidden');

  startCooldown();
  window.open(waUrl, '_blank', 'noopener,noreferrer');
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.getElementById('icon-moon').classList.toggle('hidden', isDark);
  document.getElementById('icon-sun').classList.toggle('hidden', !isDark);
}

function toggleTheme() {
  const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

function downloadReceiptPng() {
  showFormError('');
  const { totalQty, totalPrice, items } = getCartSummary();
  if (totalQty === 0) {
    showFormError('Pilih minimal 1 menu dulu sebelum simpan struk ya!');
    return;
  }

  const name = document.getElementById('cust-name').value.trim();
  const width = 680;
  const paddingX = 48;
  const lineHeight = 38;
  const headerHeight = name ? 200 : 170;
  const footerHeight = 190;
  const height = headerHeight + items.length * lineHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Outer background
  ctx.fillStyle = '#FAF7F0';
  ctx.fillRect(0, 0, width, height);

  // Receipt paper
  const paperX = 24;
  const paperW = width - 48;
  const paperY = 24;
  const paperH = height - 48;

  ctx.fillStyle = '#FEF6C7';
  ctx.fillRect(paperX, paperY, paperW, paperH);

  // Scalloped top & bottom edges
  ctx.fillStyle = '#FAF7F0';
  for (let x = paperX + 12; x < paperX + paperW; x += 24) {
    ctx.beginPath();
    ctx.arc(x, paperY, 8, 0, Math.PI, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, paperY + paperH, 8, Math.PI, Math.PI * 2, false);
    ctx.fill();
  }

  // Border
  ctx.strokeStyle = 'rgba(70, 120, 168, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(paperX, paperY, paperW, paperH);

  // Header
  ctx.fillStyle = '#4678A8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('THANKYOU FOR ORDER!', width / 2, paperY + 64);

  ctx.fillStyle = '#6E625B';
  ctx.font = '18px monospace';
  ctx.fillText(new Date().toLocaleString('id-ID'), width / 2, paperY + 98);

  if (name) {
    ctx.fillStyle = '#2E231D';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`Pemesan: ${name}`, width / 2, paperY + 130);
  }

  // Dashed divider helper
  const drawDashed = (y) => {
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(70, 120, 168, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(paddingX, y);
    ctx.lineTo(width - paddingX, y);
    ctx.stroke();
    ctx.restore();
  };

  let curY = paperY + (name ? 156 : 126);
  drawDashed(curY);
  curY += 38;

  // Items
  ctx.font = '20px monospace';
  items.forEach(item => {
    ctx.fillStyle = '#2E231D';
    ctx.textAlign = 'left';
    ctx.fillText(`${item.qty}x ${item.name}`, paddingX, curY);

    ctx.textAlign = 'right';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(formatRp(item.subtotal), width - paddingX, curY);
    ctx.font = '20px monospace';
    curY += lineHeight;
  });

  drawDashed(curY - 12);
  curY += 34;

  // Total
  ctx.fillStyle = '#4678A8';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('ESTIMASI TOTAL', paddingX, curY);
  ctx.textAlign = 'right';
  ctx.fillText(formatRp(totalPrice), width - paddingX, curY);

  // Note & Brand Footer
  curY += 42;
  ctx.fillStyle = '#6E625B';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('*Pembayaran dilakukan setelah order dikonfirmasi oleh admin (belum termasuk ongkir).', width / 2, curY);

  curY += 42;
  ctx.fillStyle = '#4678A8';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('sweet momo', width / 2, curY);

  // Trigger download
  const link = document.createElement('a');
  link.download = `struk-sweetmomo-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// Event bindings
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-btn').forEach(b => {
      b.classList.remove('bg-momo-blue', 'text-white');
      b.classList.add('bg-white', 'dark:bg-[#231C17]', 'text-momo-choco', 'dark:text-[#F5EFE6]', 'border', 'border-momo-blue/25', 'dark:border-white/15');
    });
    btn.classList.add('bg-momo-blue', 'text-white');
    btn.classList.remove('bg-white', 'dark:bg-[#231C17]', 'text-momo-choco', 'dark:text-[#F5EFE6]', 'border', 'border-momo-blue/25', 'dark:border-white/15');
    activeCategory = btn.dataset.cat;
    renderProducts();
  });
});

document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
document.getElementById('nav-cart-btn').addEventListener('click', openCheckout);
document.getElementById('bar-cart-btn').addEventListener('click', openCheckout);
document.getElementById('close-modal-btn').addEventListener('click', closeCheckout);
document.getElementById('submit-wa-btn').addEventListener('click', submitOrder);
document.getElementById('cancel-confirm-btn').addEventListener('click', closeConfirmModal);
document.getElementById('proceed-confirm-btn').addEventListener('click', confirmSendOrder);
document.getElementById('download-receipt-btn').addEventListener('click', downloadReceiptPng);
document.getElementById('close-detail-btn').addEventListener('click', closeProductDetail);
document.getElementById('detail-add-btn').addEventListener('click', () => {
  if (activeDetailProductId) {
    updateQty(activeDetailProductId, 1);
    closeProductDetail();
  }
});
document.getElementById('product-detail-modal').addEventListener('click', (e) => {
  if (e.target.id === 'product-detail-modal') closeProductDetail();
});

['cust-name', 'cust-wa', 'cust-delivery', 'cust-address'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', saveCustomerInfo);
  el.addEventListener('change', saveCustomerInfo);
});

function hidePageLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader || loader.dataset.hidden === '1') return;
  loader.dataset.hidden = '1';
  loader.classList.add('opacity-0', 'pointer-events-none');
  setTimeout(() => loader.remove(), 300);
}

window.addEventListener('load', () => {
  setTimeout(hidePageLoader, 250);
});
setTimeout(hidePageLoader, 1500);

// Initialize
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
loadSavedCart();
loadSavedCustomerInfo();
renderProducts();
updateCartUI();
