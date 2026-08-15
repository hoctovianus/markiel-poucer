/* =========================================================
   MarkielDigital — script.js
   Struktur & alur mengikuti markiel-olshop.net, disesuaikan
   untuk produk digital (nominal + nomor tujuan, tanpa ongkir).

   CATATAN HARGA: semua harga di bawah adalah CONTOH.
   Sesuaikan dengan Price List dari dashboard IAK.id + margin Anda.
   ========================================================= */

/* ---------- Field "Nomor Tujuan" per tipe ---------- */
const TARGET_FIELDS = {
  phone:   { label:'Nomor HP',                 ph:'Contoh: 08123456789', mode:'tel'  },
  pln:     { label:'ID Pelanggan / No. Meter PLN', ph:'Nomor meter (11–12 digit)', mode:'numeric' },
  game:    { label:'User ID',                  ph:'Masukkan User ID',    mode:'text' },
  gamezone:{ label:'Zone / Server ID',         ph:'Zone / Server ID',    mode:'text' },
  account: { label:'No. HP / Akun Terdaftar',  ph:'Contoh: 08123456789', mode:'tel'  },
  email:   { label:'Email Akun',               ph:'nama@email.com',      mode:'email'}
};

/* ---------- Ikon Font Awesome per kategori ---------- */
const CAT_ICON = {
  prepaid:'fa-mobile-alt', pln:'fa-bolt', games:'fa-gamepad',
  emoney:'fa-wallet', data:'fa-wifi', emeterai:'fa-stamp'
};
const CAT_BADGE = {
  prepaid:'Pulsa', pln:'Token', games:'Game', emoney:'e-Money', data:'Data', emeterai:'Meterai'
};

/* ---------- KATALOG ---------- */
const CATALOG = {
  prepaid: [
    { id:'tsel',  name:'Telkomsel',       desc:'Pulsa Telkomsel semua area.', grad:'linear-gradient(135deg,#e11d48,#be123c)', target:'phone',
      denoms:[{l:'Pulsa 5.000',p:6500},{l:'Pulsa 10.000',p:11500},{l:'Pulsa 20.000',p:21000},{l:'Pulsa 25.000',p:26000},{l:'Pulsa 50.000',p:50500},{l:'Pulsa 100.000',p:99500}] },
    { id:'isat',  name:'Indosat Ooredoo', desc:'Pulsa Indosat / IM3.',        grad:'linear-gradient(135deg,#f59e0b,#d97706)', target:'phone',
      denoms:[{l:'Pulsa 5.000',p:6300},{l:'Pulsa 10.000',p:11300},{l:'Pulsa 20.000',p:20800},{l:'Pulsa 25.000',p:25800},{l:'Pulsa 50.000',p:50200},{l:'Pulsa 100.000',p:99200}] },
    { id:'xl',    name:'XL',              desc:'Pulsa XL reguler.',           grad:'linear-gradient(135deg,#0ea5e9,#0369a1)', target:'phone',
      denoms:[{l:'Pulsa 5.000',p:6400},{l:'Pulsa 10.000',p:11400},{l:'Pulsa 25.000',p:25900},{l:'Pulsa 50.000',p:50300},{l:'Pulsa 100.000',p:99300}] },
    { id:'axis',  name:'Axis',            desc:'Pulsa Axis.',                 grad:'linear-gradient(135deg,#7c3aed,#6d28d9)', target:'phone',
      denoms:[{l:'Pulsa 5.000',p:6300},{l:'Pulsa 10.000',p:11300},{l:'Pulsa 25.000',p:25800},{l:'Pulsa 50.000',p:50100},{l:'Pulsa 100.000',p:99000}] },
    { id:'tri',   name:'Tri (3)',         desc:'Pulsa Three.',                grad:'linear-gradient(135deg,#111827,#374151)', target:'phone',
      denoms:[{l:'Pulsa 5.000',p:6200},{l:'Pulsa 10.000',p:11200},{l:'Pulsa 25.000',p:25700},{l:'Pulsa 50.000',p:50000},{l:'Pulsa 100.000',p:98800}] },
    { id:'smart', name:'Smartfren',       desc:'Pulsa Smartfren.',            grad:'linear-gradient(135deg,#dc2626,#7f1d1d)', target:'phone',
      denoms:[{l:'Pulsa 5.000',p:6300},{l:'Pulsa 10.000',p:11300},{l:'Pulsa 20.000',p:20900},{l:'Pulsa 50.000',p:50200},{l:'Pulsa 100.000',p:99100}] },
    { id:'byu',   name:'by.U',            desc:'Pulsa by.U (Telkomsel).',     grad:'linear-gradient(135deg,#059669,#047857)', target:'phone',
      denoms:[{l:'Pulsa 10.000',p:11400},{l:'Pulsa 25.000',p:26000},{l:'Pulsa 50.000',p:50400}] }
  ],
  pln: [
    { id:'pln20',  name:'Token PLN 20rb',  desc:'Token listrik prabayar 20.000.',  grad:'linear-gradient(135deg,#f59e0b,#b45309)', target:'pln', single:true, price:20500 },
    { id:'pln50',  name:'Token PLN 50rb',  desc:'Token listrik prabayar 50.000.',  grad:'linear-gradient(135deg,#eab308,#a16207)', target:'pln', single:true, price:50500 },
    { id:'pln100', name:'Token PLN 100rb', desc:'Token listrik prabayar 100.000.', grad:'linear-gradient(135deg,#f97316,#c2410c)', target:'pln', single:true, price:100500 },
    { id:'pln200', name:'Token PLN 200rb', desc:'Token listrik prabayar 200.000.', grad:'linear-gradient(135deg,#ea580c,#9a3412)', target:'pln', single:true, price:200500 },
    { id:'pln500', name:'Token PLN 500rb', desc:'Token listrik prabayar 500.000.', grad:'linear-gradient(135deg,#d97706,#78350f)', target:'pln', single:true, price:500500 },
    { id:'pln1jt', name:'Token PLN 1jt',   desc:'Token listrik prabayar 1.000.000.', grad:'linear-gradient(135deg,#b45309,#451a03)', target:'pln', single:true, price:1000500 }
  ],
  games: [
    { id:'ml',      name:'Mobile Legends', desc:'Top up Diamonds ML.',        grad:'linear-gradient(135deg,#2563eb,#1e3a8a)', target:'game', needZone:true,
      denoms:[{l:'5 Diamonds',p:1500},{l:'12 Diamonds',p:3500},{l:'28 Diamonds',p:7500},{l:'86 Diamonds',p:21000},{l:'172 Diamonds',p:41000},{l:'257 Diamonds',p:61000}] },
    { id:'ff',      name:'Free Fire',      desc:'Top up Diamonds FF.',        grad:'linear-gradient(135deg,#ea580c,#9a3412)', target:'game',
      denoms:[{l:'5 Diamonds',p:1000},{l:'50 Diamonds',p:7000},{l:'70 Diamonds',p:9500},{l:'140 Diamonds',p:19000},{l:'355 Diamonds',p:47000}] },
    { id:'pubg',    name:'PUBG Mobile',    desc:'Top up UC.',                 grad:'linear-gradient(135deg,#ca8a04,#713f12)', target:'game',
      denoms:[{l:'60 UC',p:15000},{l:'325 UC',p:75000},{l:'660 UC',p:150000},{l:'1800 UC',p:390000}] },
    { id:'genshin', name:'Genshin Impact', desc:'Genesis Crystals.',          grad:'linear-gradient(135deg,#0ea5e9,#155e75)', target:'game', needZone:true,
      denoms:[{l:'60 Crystals',p:15000},{l:'330 Crystals',p:79000},{l:'1090 Crystals',p:245000}] },
    { id:'valo',    name:'Valorant',       desc:'Top up Valorant Points.',    grad:'linear-gradient(135deg,#ef4444,#7f1d1d)', target:'game',
      denoms:[{l:'125 Points',p:14000},{l:'420 Points',p:45000},{l:'700 Points',p:75000}] },
    { id:'codm',    name:'COD Mobile',     desc:'Top up CODM CP.',            grad:'linear-gradient(135deg,#374151,#111827)', target:'game',
      denoms:[{l:'80 CP',p:15000},{l:'420 CP',p:75000},{l:'880 CP',p:150000}] },
    { id:'roblox',  name:'Roblox',         desc:'Top up Robux.',              grad:'linear-gradient(135deg,#dc2626,#374151)', target:'game',
      denoms:[{l:'80 Robux',p:15000},{l:'400 Robux',p:70000},{l:'800 Robux',p:135000}] },
    { id:'steam',   name:'Steam Wallet',   desc:'Voucher saldo Steam.',       grad:'linear-gradient(135deg,#1e3a8a,#0f172a)', target:'email',
      denoms:[{l:'Rp 12.000',p:14000},{l:'Rp 45.000',p:49000},{l:'Rp 60.000',p:65000},{l:'Rp 90.000',p:97000}] }
  ],
  emoney: [
    { id:'gopay',     name:'GoPay',      desc:'Top up saldo GoPay.',      grad:'linear-gradient(135deg,#00aa13,#047857)', target:'account',
      denoms:[{l:'Saldo 10.000',p:11500},{l:'Saldo 25.000',p:26500},{l:'Saldo 50.000',p:51500},{l:'Saldo 100.000',p:101500}] },
    { id:'ovo',       name:'OVO',        desc:'Top up saldo OVO.',        grad:'linear-gradient(135deg,#7c3aed,#4c1d95)', target:'account',
      denoms:[{l:'Saldo 10.000',p:11500},{l:'Saldo 25.000',p:26500},{l:'Saldo 50.000',p:51500},{l:'Saldo 100.000',p:101500}] },
    { id:'dana',      name:'DANA',       desc:'Top up saldo DANA.',       grad:'linear-gradient(135deg,#0ea5e9,#0369a1)', target:'account',
      denoms:[{l:'Saldo 10.000',p:11500},{l:'Saldo 25.000',p:26500},{l:'Saldo 50.000',p:51500},{l:'Saldo 100.000',p:101500}] },
    { id:'shopeepay', name:'ShopeePay',  desc:'Top up saldo ShopeePay.',  grad:'linear-gradient(135deg,#f97316,#c2410c)', target:'account',
      denoms:[{l:'Saldo 10.000',p:11500},{l:'Saldo 25.000',p:26500},{l:'Saldo 50.000',p:51500},{l:'Saldo 100.000',p:101500}] },
    { id:'linkaja',   name:'LinkAja',    desc:'Top up saldo LinkAja.',    grad:'linear-gradient(135deg,#dc2626,#7f1d1d)', target:'account',
      denoms:[{l:'Saldo 10.000',p:11500},{l:'Saldo 25.000',p:26500},{l:'Saldo 50.000',p:51500}] },
    { id:'emandiri',  name:'e-Money Mandiri', desc:'Update saldo e-Money / e-Toll.', grad:'linear-gradient(135deg,#1e40af,#1e3a8a)', target:'account',
      denoms:[{l:'Saldo 20.000',p:21500},{l:'Saldo 50.000',p:51500},{l:'Saldo 100.000',p:101500}] }
  ],
  data: [
    { id:'tseldata', name:'Telkomsel Data', desc:'Paket internet Telkomsel.', grad:'linear-gradient(135deg,#e11d48,#be123c)', target:'phone',
      denoms:[{l:'1 GB / 7 hari',p:15000},{l:'3 GB / 30 hari',p:35000},{l:'8 GB / 30 hari',p:60000},{l:'25 GB / 30 hari',p:110000}] },
    { id:'isatdata', name:'Indosat Data',   desc:'Paket internet Indosat.',   grad:'linear-gradient(135deg,#f59e0b,#d97706)', target:'phone',
      denoms:[{l:'2 GB / 7 hari',p:16000},{l:'5 GB / 30 hari',p:35000},{l:'12 GB / 30 hari',p:60000},{l:'30 GB / 30 hari',p:100000}] },
    { id:'xldata',   name:'XL Data',        desc:'Paket internet XL.',        grad:'linear-gradient(135deg,#0ea5e9,#0369a1)', target:'phone',
      denoms:[{l:'2 GB / 7 hari',p:16000},{l:'6 GB / 30 hari',p:40000},{l:'15 GB / 30 hari',p:70000}] },
    { id:'axisdata', name:'Axis Data',      desc:'Paket internet Axis.',      grad:'linear-gradient(135deg,#7c3aed,#6d28d9)', target:'phone',
      denoms:[{l:'2 GB / 7 hari',p:15000},{l:'5 GB / 30 hari',p:32000},{l:'12 GB / 30 hari',p:55000}] },
    { id:'tridata',  name:'Tri Data',       desc:'Paket internet Tri.',       grad:'linear-gradient(135deg,#111827,#374151)', target:'phone',
      denoms:[{l:'3 GB / 30 hari',p:20000},{l:'8 GB / 30 hari',p:40000},{l:'20 GB / 30 hari',p:75000}] },
    { id:'smartdata',name:'Smartfren Data', desc:'Paket internet Smartfren.', grad:'linear-gradient(135deg,#dc2626,#7f1d1d)', target:'phone',
      denoms:[{l:'4 GB / 30 hari',p:25000},{l:'10 GB / 30 hari',p:45000},{l:'30 GB / 30 hari',p:85000}] }
  ],
  emeterai: [
    { id:'emet1',     name:'e-Meterai Rp 10.000', desc:'Meterai elektronik resmi PERURI (satuan).', grad:'linear-gradient(135deg,#059669,#065f46)', target:'email', single:true, price:12000 },
    { id:'emetpaket', name:'Paket e-Meterai',     desc:'Beli e-Meterai jumlah banyak, lebih hemat.', grad:'linear-gradient(135deg,#0891b2,#155e75)', target:'email',
      denoms:[{l:'5 Meterai',p:59000},{l:'10 Meterai',p:117000},{l:'25 Meterai',p:290000},{l:'50 Meterai',p:575000},{l:'100 Meterai',p:1140000}] }
  ]
};

/* ---------- Util ---------- */
const rupiah = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const WA_NUMBER = '6281994970727'; // ganti dgn nomor WA admin Anda
function catOf(id){ for(const c in CATALOG){ if(CATALOG[c].some(x=>x.id===id)) return c; } return null; }
function findProduct(id){ const c=catOf(id); return c ? {...CATALOG[c].find(x=>x.id===id), cat:c} : null; }
function minPrice(p){ return p.single ? p.price : Math.min(...p.denoms.map(d=>d.p)); }

/* ---------- State keranjang ---------- */
let cart = JSON.parse(localStorage.getItem('md_cart') || '[]');
function saveCart(){ localStorage.setItem('md_cart', JSON.stringify(cart)); renderCart(); }

/* =========================================================
   RENDER KARTU PRODUK  (mengikuti struktur .product-card asli)
   ========================================================= */
function renderAllGrids(){
  for(const cat in CATALOG){
    const grid = document.getElementById('grid-'+cat);
    if(!grid) continue;
    grid.innerHTML = CATALOG[cat].map(p => {
      const priceHtml = p.single
        ? rupiah(p.price)
        : `<span class="price-from">mulai</span>${rupiah(minPrice(p))}`;
      return `
      <div class="product-card">
        <div class="product-image">
          <div class="product-tile" style="background:${p.grad}">
            <span class="tile-badge">${CAT_BADGE[cat]}</span>
            <i class="fas ${CAT_ICON[cat]} tile-icon"></i>
            <span class="tile-name">${p.name}</span>
          </div>
        </div>
        <div class="product-info">
          <h3 class="product-name">${p.name}</h3>
          <p class="product-description">${p.desc}</p>
          <div class="product-price">${priceHtml}</div>
          <button class="view-spec" data-spec-id="${p.id}"><i class="fas fa-list-ul"></i> Lihat Detil</button>
          <button class="add-to-cart" data-id="${p.id}"><i class="fas fa-cart-plus"></i> Beli Sekarang</button>
        </div>
      </div>`;
    }).join('');
  }
}

/* =========================================================
   TAB NAVIGASI
   ========================================================= */
function initTabs(){
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
      btn.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'});
    });
  });
}

/* =========================================================
   SPEC / DETIL MODAL  (nominal + nomor tujuan)
   ========================================================= */
const specModal = document.querySelector('.spec-modal');
const specBody  = document.querySelector('.spec-body');
let specState = { product:null, denomIndex:0 };

function openSpecModal(id){
  const p = findProduct(id);
  if(!p) return;
  specState = { product:p, denomIndex:0 };
  document.querySelector('.spec-header h2').innerHTML =
    `<i class="fas ${CAT_ICON[p.cat]}"></i> Detil Produk`;

  const denoms = p.single ? [{l:p.name, p:p.price}] : p.denoms;
  const tf = TARGET_FIELDS[p.target];

  // Blok pilih nominal (jika lebih dari 1)
  let denomBlock = '';
  if(!p.single){
    denomBlock = `
      <div class="spec-section">
        <h4><i class="fas fa-coins"></i> Pilih Nominal <span class="spec-color-hint">(klik untuk memilih)</span></h4>
        <div class="denom-grid">
          ${denoms.map((d,i)=>`
            <div class="denom${i===0?' selected':''}" data-denom="${i}">
              <div class="denom-name">${d.l}</div>
              <div class="denom-price">${rupiah(d.p)}</div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  // Input nomor tujuan (+ zone bila perlu)
  let targetBlock = `
    <div class="spec-section">
      <h4><i class="fas fa-bullseye"></i> Data Tujuan</h4>
      <div class="shipping-form">
        <div class="shipping-field">
          <label>${tf.label} <span class="required">*</span></label>
          <input type="${tf.mode==='email'?'email':(tf.mode==='tel'?'tel':'text')}" id="specTarget" inputmode="${tf.mode}" placeholder="${tf.ph}">
        </div>`;
  if(p.needZone){
    const zf = TARGET_FIELDS.gamezone;
    targetBlock += `
        <div class="shipping-field">
          <label>${zf.label} <span class="required">*</span></label>
          <input type="text" id="specZone" placeholder="${zf.ph}">
        </div>`;
  }
  targetBlock += `</div></div>`;

  specBody.innerHTML = `
    <div class="spec-tile-header" style="background:${p.grad}">
      <span class="sth-name">${p.name}</span>
      <i class="fas ${CAT_ICON[p.cat]} sth-icon"></i>
    </div>
    <p class="spec-keterangan" style="color:#7a8a9a;margin-bottom:16px;">${p.desc}</p>

    <div class="spec-details-grid">
      <div class="spec-detail-item"><span class="spec-label"><i class="fas fa-tags"></i> Kategori</span><span class="spec-value">${CAT_BADGE[p.cat]}</span></div>
      <div class="spec-detail-item"><span class="spec-label"><i class="fas fa-bolt"></i> Proses</span><span class="spec-value">Otomatis / instan</span></div>
    </div>

    ${denomBlock}
    ${targetBlock}

    <div class="spec-total-bar">
      <span>Harga</span>
      <strong id="specPrice">${rupiah(denoms[0].p)}</strong>
    </div>

    <button class="add-to-cart spec-add-cart-btn full" id="specAddBtn"><i class="fas fa-cart-plus"></i> Tambah ke Keranjang</button>
  `;

  // interaksi pilih nominal
  specBody.querySelectorAll('.denom').forEach(el => {
    el.addEventListener('click', () => {
      specBody.querySelectorAll('.denom').forEach(d => d.classList.remove('selected'));
      el.classList.add('selected');
      specState.denomIndex = +el.dataset.denom;
      document.getElementById('specPrice').textContent = rupiah(denoms[specState.denomIndex].p);
    });
  });

  specBody.querySelector('#specAddBtn').addEventListener('click', () => addFromSpec(denoms));
  specModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}
function closeSpecModal(){ specModal.style.display = 'none'; if(!anyOpen()) document.body.style.overflow=''; }

function addFromSpec(denoms){
  const p = specState.product;
  const tgt  = document.getElementById('specTarget').value.trim();
  const zoneEl = document.getElementById('specZone');
  const zone = zoneEl ? zoneEl.value.trim() : '';
  const tf = TARGET_FIELDS[p.target];

  if(!tgt){ alert('Mohon isi '+tf.label); document.getElementById('specTarget').focus(); return; }
  if(p.needZone && !zone){ alert('Mohon isi Zone / Server ID'); zoneEl.focus(); return; }
  if(p.target==='email' && !/^[^@]+@[^@]+\.[^@]+$/.test(tgt)){ alert('Format email belum benar'); return; }

  const d = denoms[specState.denomIndex];
  cart.push({
    pid:p.id, cat:p.cat, name:p.name, denom:d.l, price:d.p, grad:p.grad,
    target: tgt + (zone ? ' ('+zone+')' : ''), targetLabel: tf.label
  });
  saveCart();
  closeSpecModal();
  openCart();
}

/* Klik "Lihat Detil" & "Beli Sekarang" → buka spec */
document.addEventListener('click', e => {
  const spec = e.target.closest('.view-spec');
  const buy  = e.target.closest('.add-to-cart[data-id]');
  if(spec){ openSpecModal(spec.dataset.specId); }
  else if(buy){ openSpecModal(buy.dataset.id); }
});

/* =========================================================
   KERANJANG
   ========================================================= */
const cartModal = document.querySelector('.cart-modal');
function openCart(){ cartModal.style.display='flex'; document.body.style.overflow='hidden'; }
function closeCart(){ cartModal.style.display='none'; if(!anyOpen()) document.body.style.overflow=''; }

function renderCart(){
  const list = document.querySelector('.cart-items');
  document.querySelector('.cart-count').textContent = cart.length;
  document.getElementById('grandTotalAmount').textContent = rupiah(cartTotal());
  if(cart.length === 0){
    list.innerHTML = '<p style="text-align:center;color:#95a5a6;padding:40px 0;">Keranjang masih kosong.<br>Yuk pilih produk dulu.</p>';
    return;
  }
  list.innerHTML = cart.map((it,i) => `
    <div class="cart-item">
      <div class="cart-item-image" style="background:${it.grad};display:flex;align-items:center;justify-content:center;color:#fff;">
        <i class="fas ${CAT_ICON[it.cat]}" style="font-size:1.4rem;"></i>
      </div>
      <div class="cart-item-right">
        <div class="cart-item-name">${it.name}</div>
        <div style="font-size:.82rem;color:#7a8a9a;">${it.denom}</div>
        <div class="cart-item-target">${it.targetLabel}: ${it.target}</div>
        <div class="cart-item-controls">
          <span class="cart-item-price">${rupiah(it.price)}</span>
          <button class="remove-item" data-remove="${i}" title="Hapus"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    </div>`).join('');
}
function cartTotal(){ return cart.reduce((s,it)=>s+it.price, 0); }

document.addEventListener('click', e => {
  const rm = e.target.closest('[data-remove]');
  if(rm){ cart.splice(+rm.dataset.remove,1); saveCart(); }
});

/* =========================================================
   CHECKOUT → DATA PEMESAN → PEMBAYARAN
   ========================================================= */
const ordererModal = document.getElementById('ordererModal');
const paymentModal = document.getElementById('paymentModal');

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if(cart.length === 0){ alert('Keranjang masih kosong'); return; }
  closeCart();
  // ringkasan
  document.getElementById('ordererSummary').innerHTML = `
    <div class="pay-sum-row"><span>${cart.length} item</span><span>${rupiah(cartTotal())}</span></div>`;
  const saved = JSON.parse(localStorage.getItem('md_orderer')||'{}');
  document.getElementById('ordName').value = saved.name || '';
  document.getElementById('ordWa').value   = saved.wa   || '';
  validateOrderer();
  ordererModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
});

function validateOrderer(){
  const name = document.getElementById('ordName').value.trim();
  const wa   = document.getElementById('ordWa').value.trim();
  document.getElementById('ordererNextBtn').disabled = !(name && wa.length >= 9);
}
['ordName','ordWa'].forEach(id => document.getElementById(id).addEventListener('input', validateOrderer));

document.getElementById('ordererBackBtn').addEventListener('click', () => { ordererModal.style.display='none'; openCart(); });
document.getElementById('closeOrderer').addEventListener('click', () => { ordererModal.style.display='none'; if(!anyOpen()) document.body.style.overflow=''; });
document.getElementById('clearOrdererBtn').addEventListener('click', () => {
  localStorage.removeItem('md_orderer');
  document.getElementById('ordName').value=''; document.getElementById('ordWa').value='';
  validateOrderer();
});

document.getElementById('ordererNextBtn').addEventListener('click', () => {
  const name = document.getElementById('ordName').value.trim();
  const wa   = document.getElementById('ordWa').value.trim();
  localStorage.setItem('md_orderer', JSON.stringify({name, wa}));
  ordererModal.style.display = 'none';
  fillPayment(name, wa);
  paymentModal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
});

const PAY_ENDPOINT = 'pay.php';   // backend Midtrans (di folder yang sama)
let payCtx = { name:'', wa:'', total:0 };          // konteks order aktif
let qrisOrderId = null, qrisPoll = null, qrisTimer = null;

function fillPayment(name, wa){
  const total = cartTotal();
  payCtx = { name, wa, total };
  document.getElementById('payTotalBarang').textContent = rupiah(total);
  document.getElementById('payFeeAmount').textContent   = rupiah(0);
  document.getElementById('payGrandTotal').textContent  = rupiah(total);

  // Link WhatsApp konfirmasi (dipakai utk Transfer Bank / QRIS GoPay)
  let msg = `Halo MarkielDigital, saya *${name}* konfirmasi pesanan:%0A`;
  cart.forEach((it,i) => { msg += `${i+1}. ${it.name} - ${it.denom} | ${it.targetLabel}: ${it.target} = ${rupiah(it.price)}%0A`; });
  msg += `%0ATotal: *${rupiah(total)}*%0AWA saya: ${wa}`;
  document.getElementById('payConfirmBtn').href = `https://wa.me/${WA_NUMBER}?text=${msg}`;

  resetQrisArea();                 // kembalikan QRIS ke state awal
  selectPayMethod('qris');         // default tampil QRIS
}

/* Ganti metode pembayaran (dipanggil dari onclick di HTML) */
function selectPayMethod(method){
  document.querySelectorAll('.pay-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.pay-area').forEach(a => a.style.display = 'none');
  const tabId  = {qris:'tabQris', transfer:'tabTransfer', qris_gopay:'tabQrisGopay'}[method];
  const areaId = {qris:'payQrisArea', transfer:'payTransferArea', qris_gopay:'payQrisGopayArea'}[method];
  document.getElementById(tabId).classList.add('active');
  document.getElementById(areaId).style.display = 'block';
  // Tombol "Konfirmasi Pesanan" (WA) hanya untuk Transfer Bank / QRIS GoPay.
  // QRIS otomatis terdeteksi, jadi tombol WA disembunyikan.
  document.getElementById('payConfirmBtn').style.display = (method === 'qris') ? 'none' : '';
}
window.selectPayMethod = selectPayMethod;

/* ---------- QRIS DINAMIS (Midtrans) ---------- */
function qrisShowState(which){
  ['qrisInitState','qrisActiveState','qrisSuccessState','qrisExpiredState']
    .forEach(id => { const el=document.getElementById(id); if(el) el.style.display='none'; });
  const t=document.getElementById(which); if(t) t.style.display='block';
}
function resetQrisArea(){
  stopQrisWatch();
  qrisOrderId = null;
  qrisShowState('qrisInitState');
}
function stopQrisWatch(){
  if(qrisPoll){ clearInterval(qrisPoll); qrisPoll=null; }
  if(qrisTimer){ clearInterval(qrisTimer); qrisTimer=null; }
}

async function generateQris(){
  const btn = document.getElementById('generateQrisBtn');
  if(btn){ btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...'; }
  // Siapkan item utk backend (harga dihitung ulang di server).
  const items = cart.map(it => ({ id: it.pid, name: `${it.name} ${it.denom}`, price: it.price, qty: 1 }));
  try{
    const res = await fetch(`${PAY_ENDPOINT}?action=create`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ items, name: payCtx.name, wa: payCtx.wa })
    }).then(r=>r.json());

    if(!res.ok){ throw new Error(res.error || 'Gagal membuat QRIS'); }

    qrisOrderId = res.order_id;
    document.getElementById('qrisDynamicImg').src = res.qr_url;
    document.getElementById('qrisOrderIdLabel').textContent = res.order_id;
    qrisShowState('qrisActiveState');
    startQrisCountdown(res.expiry_seconds || 900);
    startQrisPolling();
  }catch(err){
    alert('Gagal menampilkan QRIS: ' + err.message + '\n\nPastikan pay.php sudah diupload & Server Key Midtrans terisi.');
    if(btn){ btn.disabled=false; btn.innerHTML='<i class="fas fa-qrcode"></i> Tampilkan QR Code'; }
  }
}

function startQrisCountdown(seconds){
  let left = seconds;
  const label = document.getElementById('qrisTimeLeft');
  const tick = () => {
    if(left <= 0){ stopQrisWatch(); qrisShowState('qrisExpiredState'); return; }
    const m = String(Math.floor(left/60)).padStart(2,'0');
    const s = String(left%60).padStart(2,'0');
    if(label) label.textContent = `${m}:${s}`;
    left--;
  };
  tick();
  qrisTimer = setInterval(tick, 1000);
}

function startQrisPolling(){
  if(qrisPoll) clearInterval(qrisPoll);
  checkQrisStatus();                       // cek langsung sekali
  qrisPoll = setInterval(checkQrisStatus, 5000);
}

async function checkQrisStatus(){
  if(!qrisOrderId) return;
  try{
    const res = await fetch(`${PAY_ENDPOINT}?action=status&order_id=${encodeURIComponent(qrisOrderId)}`).then(r=>r.json());
    if(!res.ok) return;
    if(res.status === 'paid'){
      stopQrisWatch();
      document.getElementById('qrisSuccessOrderId').textContent = qrisOrderId;
      qrisShowState('qrisSuccessState');
      cart = []; saveCart();          // kosongkan keranjang setelah bayar
    }else if(res.status === 'expired' || res.status === 'failed'){
      stopQrisWatch();
      qrisShowState('qrisExpiredState');
    }
  }catch(e){ /* diamkan, coba lagi siklus berikut */ }
}

document.addEventListener('click', e => {
  if(e.target.closest('#generateQrisBtn'))   generateQris();
  if(e.target.closest('#regenerateQrisBtn')){ qrisShowState('qrisInitState'); const b=document.getElementById('generateQrisBtn'); if(b){b.disabled=false;b.innerHTML='<i class="fas fa-qrcode"></i> Tampilkan QR Code';} }
});

document.getElementById('closePayment').addEventListener('click', () => { stopQrisWatch(); paymentModal.style.display='none'; if(!anyOpen()) document.body.style.overflow=''; });
document.getElementById('payBackBtn').addEventListener('click', () => { stopQrisWatch(); paymentModal.style.display='none'; ordererModal.style.display='flex'; document.body.style.overflow='hidden'; });

/* =========================================================
   MODAL: helper umum (cart/spec/about/orderer/payment)
   ========================================================= */
const aboutModal = document.querySelector('.about-modal');
function anyOpen(){
  return [cartModal, specModal, aboutModal, ordererModal, paymentModal]
    .some(m => m && getComputedStyle(m).display !== 'none');
}
document.querySelector('.close-cart').addEventListener('click', closeCart);
document.querySelector('.close-spec').addEventListener('click', closeSpecModal);
document.querySelector('.close-about').addEventListener('click', () => { aboutModal.style.display='none'; if(!anyOpen()) document.body.style.overflow=''; });
document.querySelector('.clear-cart').addEventListener('click', () => { if(cart.length){ cart=[]; saveCart(); } });
document.querySelector('.cart-icon').addEventListener('click', openCart);

// buka "Tentang Kami" dari nav
document.querySelectorAll('.nav-menu a[href="#about"]').forEach(a =>
  a.addEventListener('click', e => { e.preventDefault(); aboutModal.style.display='flex'; document.body.style.overflow='hidden'; closeMenu(); }));

// klik area luar modal → tutup
[cartModal, specModal, aboutModal, ordererModal, paymentModal].forEach(m => {
  if(m) m.addEventListener('click', e => { if(e.target === m){ m.style.display='none'; if(!anyOpen()) document.body.style.overflow=''; } });
});
document.addEventListener('keydown', e => {
  if(e.key === 'Escape'){ [cartModal,specModal,aboutModal,ordererModal,paymentModal].forEach(m=>{ if(m) m.style.display='none'; }); document.body.style.overflow=''; }
});

/* =========================================================
   HERO SLIDER
   ========================================================= */
function initSlider(){
  const slider = document.querySelector('.slider');
  const slides = document.querySelectorAll('.slide');
  const dots   = document.querySelectorAll('.dot');
  let idx = 0;
  const n = slides.length;
  function show(i){
    idx = (i + n) % n;
    slider.style.transform = `translateX(-${idx * 100}%)`;
    slides.forEach((s,k)=>s.classList.toggle('active', k===idx));
    dots.forEach((d,k)=>d.classList.toggle('active', k===idx));
    // animasikan konten slide aktif (spt situs asli)
    document.querySelectorAll('.slide-content').forEach(c => { c.style.opacity='0'; c.style.animation='none'; });
    const ac = slides[idx].querySelector('.slide-content');
    if(ac){ void ac.offsetWidth; ac.style.animation = 'fadeInUp 0.8s ease-out 0.2s forwards'; }
  }
  document.querySelector('.next-btn').addEventListener('click', ()=>show(idx+1));
  document.querySelector('.prev-btn').addEventListener('click', ()=>show(idx-1));
  dots.forEach((d,k)=>d.addEventListener('click', ()=>show(k)));
  let timer = setInterval(()=>show(idx+1), 5500);
  const cont = document.querySelector('.slider-container');
  cont.addEventListener('mouseenter', ()=>clearInterval(timer));
  cont.addEventListener('mouseleave', ()=>timer=setInterval(()=>show(idx+1),5500));
  show(0);
}

/* =========================================================
   HAMBURGER / NAV MOBILE
   ========================================================= */
const hamburger = document.querySelector('.hamburger');
const navMenu   = document.querySelector('.nav-menu');
function closeMenu(){ hamburger.classList.remove('active'); navMenu.classList.remove('active'); }
hamburger.addEventListener('click', () => { hamburger.classList.toggle('active'); navMenu.classList.toggle('active'); });
document.querySelectorAll('.nav-menu a').forEach(a => a.addEventListener('click', closeMenu));

/* =========================================================
   DARK MODE
   ========================================================= */
const darkToggle = document.getElementById('darkModeToggle');
if(localStorage.getItem('md_dark') === '1') document.body.classList.add('dark');
darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('md_dark', document.body.classList.contains('dark') ? '1' : '0');
});

/* =========================================================
   MUSIK LATAR (opsional)
   Letakkan file backsound.mp3 di folder yg sama utk mengaktifkan.
   ========================================================= */
const musicToggle = document.getElementById('musicToggle');
const bgMusic = document.getElementById('bgMusic');
const visualizer = document.getElementById('musicVisualizer');
musicToggle.addEventListener('click', () => {
  if(!bgMusic.src) bgMusic.src = 'backsound.mp3';
  if(bgMusic.paused){
    bgMusic.play().then(()=>{
      musicToggle.classList.add('playing');
      if(visualizer) visualizer.classList.add('active');
    }).catch(()=> alert('Letakkan file backsound.mp3 di folder yang sama untuk fitur musik.'));
  } else {
    bgMusic.pause();
    musicToggle.classList.remove('playing');
    if(visualizer) visualizer.classList.remove('active');
  }
});

/* =========================================================
   INIT
   ========================================================= */
renderAllGrids();
initTabs();
initSlider();
renderCart();
