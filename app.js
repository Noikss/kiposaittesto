/* данные товаров (icon = имя файла в папке icons/) */
const PRODUCTS = [
  { id:'esp',  cat:'coffee', icon:'coffee',     name:'Эспрессо',            desc:'Двойной, плотная крема, сицилийская обжарка.',        price:150 },
  { id:'cap',  cat:'coffee', icon:'coffee',     name:'Капучино',            desc:'Молочная пена с лёгкой сладостью и какао-нотой.',     price:240 },
  { id:'flat', cat:'coffee', icon:'coffee',     name:'Флэт уайт',           desc:'Двойной ристретто и бархатное микропенное молоко.',   price:260 },
  { id:'raf',  cat:'coffee', icon:'coffee',     name:'Раф на корице',       desc:'Сливки, тростниковый сахар и палочка корицы.',        price:290 },
  { id:'lat',  cat:'coffee', icon:'coffee',     name:'Латте',               desc:'Мягкий, для тех, кто любит побольше молока.',         price:250 },
  { id:'fil',  cat:'coffee', icon:'funnel',     name:'Фильтр дня',          desc:'Альтернатива на V60, зерно меняем каждую неделю.',     price:220 },
  { id:'cb',   cat:'coffee', icon:'cup-soda',   name:'Колд брю',            desc:'16 часов холодной экстракции, ягодные ноты.',         price:280 },
  { id:'crs',  cat:'bake',   icon:'croissant',  name:'Круассан',            desc:'Классический, 72 слоя французского масла.',           price:180 },
  { id:'alm',  cat:'bake',   icon:'croissant',  name:'Миндальный круассан', desc:'С франжипаном и хлопьями миндаля.',                   price:230 },
  { id:'cin',  cat:'bake',   icon:'donut',      name:'Синнабон',            desc:'Корица, крем-чиз, ещё тёплый из печи.',               price:260 },
  { id:'tart', cat:'bake',   icon:'cake-slice', name:'Тарт с грушей',       desc:'Песочная основа, карамелизованная груша.',            price:290 },
  { id:'brw',  cat:'bake',   icon:'cookie',     name:'Брауни',              desc:'Влажный, с тёмным шоколадом 70%.',                    price:210 },
  { id:'chz',  cat:'bake',   icon:'cake-slice', name:'Сан-Себастьян',       desc:'Баскский чизкейк с подпалённой корочкой.',            price:320 },
  { id:'foc',  cat:'bake',   icon:'wheat',      name:'Фокачча',             desc:'Розмарин, морская соль, оливковое масло.',            price:200 },
  { id:'ban',  cat:'bake',   icon:'banana',     name:'Банановый хлеб',      desc:'С грецким орехом, подаём подогретым.',                price:190 },
];

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => r.querySelectorAll(s);
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const product = id => PRODUCTS.find(p => p.id === id);
const icon = name => `<img class="ico" src="icons/${name}.svg" alt="">`;

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

/* корзина */
let cart = load('zt_cart', {});
function setCart(c) { cart = c; save('zt_cart', c); renderCart(); updateCount(); }
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + product(id).price * q, 0);
const delivery  = t => t >= 1500 ? 0 : 149;

function addToCart(id) { cart[id] = (cart[id] || 0) + 1; setCart(cart); toast(`«${product(id).name}» в корзине`); }
function changeQty(id, d) { cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; setCart(cart); }

/* аккаунт */
const users = () => load('zt_users', {});
const user  = () => load('zt_session', null);

function register(name, email, pass) {
  const all = users(); email = email.trim().toLowerCase();
  if (name.trim().length < 2)            throw 'Введите имя.';
  if (!/^\S+@\S+\.\S+$/.test(email))     throw 'Проверьте адрес почты.';
  if (all[email])                        throw 'Аккаунт с такой почтой уже есть. Войдите.';
  if (pass.length < 4)                   throw 'Пароль – минимум 4 символа.';
  all[email] = { name: name.trim(), pass }; save('zt_users', all);
  save('zt_session', { name: name.trim(), email }); refreshAuth();
}
function login(email, pass) {
  email = email.trim().toLowerCase(); const u = users()[email];
  if (!u || u.pass !== pass) throw 'Почта или пароль не подходят.';
  save('zt_session', { name: u.name, email }); refreshAuth();
}
function logout() { localStorage.removeItem('zt_session'); refreshAuth(); toast('Вы вышли из аккаунта'); }

/* карточки товаров */
function renderProducts(sel, list) {
  const g = $(sel); if (!g) return;
  g.innerHTML = list.map(p => `
    <article class="card">
      <div class="thumb">${icon(p.icon)}</div>
      <div class="tag">${p.cat === 'coffee' ? 'Кофе' : 'Выпечка'}</div>
      <h3>${p.name}</h3>
      <p class="desc">${p.desc}</p>
      <div class="row">
        <div class="price">${p.price}<small> ₽</small></div>
        <button class="add-btn" onclick="addToCart('${p.id}')" aria-label="Добавить ${p.name}">+</button>
      </div>
    </article>`).join('');
}
function applyFilter(cat, btn) {
  $$('.chip').forEach(c => c.classList.remove('active')); btn.classList.add('active');
  renderProducts('#menu-grid', cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === cat));
}

/* корзина-панель */
function openCart()  { $('.cart').classList.add('open');    $('.overlay').classList.add('open'); renderCart(); }
function closeCart() { $('.cart').classList.remove('open'); $('.overlay').classList.remove('open'); }
function updateCount() {
  const el = $('.cart-count'); if (!el) return;
  el.textContent = cartCount(); el.classList.toggle('show', cartCount() > 0);
}
function renderCart() {
  const box = $('.cart-items'); if (!box) return;
  const ids = Object.keys(cart);
  if (!ids.length) {
    box.innerHTML = `<div class="cart-empty"><div class="big">${icon('croissant')}</div>
      <p>Пока пусто.<br>Добавьте кофе или выпечку из меню.</p></div>`;
    $('.cart-foot').classList.add('hide'); return;
  }
  $('.cart-foot').classList.remove('hide');
  box.innerHTML = ids.map(id => { const p = product(id), q = cart[id]; return `
    <div class="ci">
      <div class="thumb">${icon(p.icon)}</div>
      <div class="info"><h4>${p.name}</h4><div class="p">${rub(p.price)} · ${rub(p.price * q)}</div></div>
      <div class="qty">
        <button onclick="changeQty('${id}',-1)" aria-label="Меньше">–</button>
        <span>${q}</span>
        <button onclick="changeQty('${id}',1)" aria-label="Больше">+</button>
      </div>
    </div>`; }).join('');

  const total = cartTotal(), d = delivery(total);
  $('.cart-subtotal').textContent = rub(total);
  $('.cart-delivery').textContent = d ? rub(d) : 'бесплатно';
  $('.cart-grand').textContent    = rub(total + d);
  const note = $('.cart-note');
  note.textContent = user() ? `Оформляете как ${user().name}.` : 'Войдите в аккаунт, чтобы оформить заказ.';
  note.classList.toggle('warn', !user());
}

/* оформление: без входа нельзя */
let pendingCheckout = false;
function checkout() {
  if (!cartCount()) return toast('Корзина пуста');
  if (!user()) { closeCart(); pendingCheckout = true; openAuth('login'); return toast('Сначала войдите в аккаунт'); }
  placeOrder();
}
function placeOrder() {
  const sum = cartTotal() + delivery(cartTotal());
  const id  = 'ЗТ-' + Math.floor(1e5 + Math.random() * 9e5);
  setCart({}); closeCart(); showSuccess(id, sum);
}

/* модалка входа/регистрации */
function openAuth(tab = 'login') {
  resetAuth(); switchTab(tab);
  $('.modal-overlay').classList.add('open');
  setTimeout(() => $('.modal-overlay input')?.focus(), 250);
}
function closeAuth() { $('.modal-overlay').classList.remove('open'); }
function switchTab(tab) {
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $('#form-login').classList.toggle('hide', tab !== 'login');
  $('#form-register').classList.toggle('hide', tab !== 'register');
  $('#auth-title').textContent = tab === 'login' ? 'С возвращением' : 'Создать аккаунт';
  $('#auth-sub').textContent = tab === 'login'
    ? 'Войдите, чтобы оформлять заказы и собирать любимое.'
    : 'Минута – и вы в деле. Данные хранятся только в этом браузере.';
}
function resetAuth() {
  $$('.modal input').forEach(i => i.value = '');
  $$('.form-err').forEach(e => e.textContent = '');
  $('#auth-forms').classList.remove('hide');
  $('#auth-success').classList.add('hide');
}
function submitLogin()    { try { login($('#login-email').value, $('#login-pass').value); afterAuth(); } catch (e) { $('#login-err').textContent = e; } }
function submitRegister() { try { register($('#reg-name').value, $('#reg-email').value, $('#reg-pass').value); afterAuth(); } catch (e) { $('#reg-err').textContent = e; } }
function afterAuth() {
  toast(`Привет, ${user().name}!`);
  if (pendingCheckout && cartCount()) { pendingCheckout = false; placeOrder(); } else closeAuth();
}
function showSuccess(id, sum) {
  $('#auth-forms').classList.add('hide');
  const s = $('#auth-success'); s.classList.remove('hide');
  $('.order-id', s).textContent = '№ ' + id;
  $('.order-sum', s).textContent = rub(sum);
  $('.modal-overlay').classList.add('open');
}

/* шапка: вход/выход + приветствие */
function refreshAuth() {
  const u = user();
  $$('.auth-btn').forEach(b => { $('.label', b).textContent = u ? 'Выйти' : 'Войти'; b.onclick = u ? logout : () => openAuth('login'); });
  $$('.greet').forEach(g => {
    if (u) { g.innerHTML = `Привет, <b>${u.name.split(' ')[0]}</b>`; g.classList.add('show'); }
    else   { g.classList.remove('show'); g.textContent = ''; }
  });
  renderCart();
}

function toggleNav() { $('.nav-links').classList.toggle('open'); $('.burger').classList.toggle('open'); }

/* слайдер на главной: стрелки + автопрокрутка раз в 5 сек */
const slides = $$('.slide');
let slideIdx = 0, slideTimer;
function goSlide(i) {
  slideIdx = (i + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle('active', k === slideIdx));
  $$('.dot').forEach((d, k) => d.classList.toggle('active', k === slideIdx));
}
function nextSlide() { goSlide(slideIdx + 1); restartAuto(); }
function prevSlide() { goSlide(slideIdx - 1); restartAuto(); }
function restartAuto() { clearInterval(slideTimer); slideTimer = setInterval(() => goSlide(slideIdx + 1), 5000); }
if (slides.length) restartAuto();

let toastTimer;
function toast(msg) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

refreshAuth(); updateCount();
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeAuth(); } });
