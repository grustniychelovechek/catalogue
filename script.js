// ===== 1. Переключение темы (лаб. 10) =====
const themeBtn = document.getElementById('themeBtn');

function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    themeBtn.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* хранилище недоступно */ }
}

themeBtn.addEventListener('click', function () {
    setTheme(!document.body.classList.contains('dark'));
});

try { setTheme(localStorage.getItem('theme') === 'dark'); } catch (e) { setTheme(false); }

// Защита от вставки HTML из внешних данных
function esc(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Работа с localStorage
function load(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}

// ===== 2. Каталог с динамической фильтрацией (лаб. 11) =====
const defaultProducts = [
    {"id": 1, "name": "Bono Vest", "brand": "L.G.B.", "season": "Демисезон", "price": 13900, "inStock": true, "size": "F (fit S)", "condition": "Отличное", "desc": "Полностью двусторонняя конструкция: с одной стороны глянцевый технологичный минимализм, с другой плотный ворсистый текстиль в духе японского гранжа с накладными карманами. Микроперфорация и перламутровое сияние материала. Состояние 9/10.", "photo": "img/lgb-vest.jpg"},
    {"id": 2, "name": "Cargobasket 2012FW «Mountain»", "brand": "Rick Owens", "season": "Демисезон", "price": 24500, "inStock": true, "size": "43", "condition": "Новое", "desc": "Экстра высокие ботинки с брутальным силуэтом и мягкой драпирующейся кожей, боковой карман-карго на молнии и вторая молния по внутренней стороне. Архив 2012 года, новые, полный комплект: коробка, тоут и запасные белые шнурки.", "photo": "img/cargobasket.jpg"},
    {"id": 3, "name": "Snake & Passionflower Longsleeve", "brand": "If Six Was Nine", "season": "Лето", "price": 6900, "inStock": false, "size": "—", "condition": "Не указано", "desc": "Лонгслив из 2000-х: спереди всё чисто, сзади змея, сплетённая с цветами страстоцвета. Тонкий хлопок, необработанные края, вытянутый крой и мягко выцветший принт.", "photo": "img/if6was9-ls.jpg"},
    {"id": 4, "name": "2005 Mudwash Denim (Hedi Slimane)", "brand": "Dior Homme", "season": "Демисезон", "price": 9800, "inStock": false, "size": "—", "condition": "Не указано", "desc": "Икона рок-н-ролльного шика Эди Слимана из коллекции SS05: эффект Mudwash, фирменные вытачки на задних карманах, узкий крой с длинными штанинами. Заводской дистрессинг, отремонтированы под правым карманом.", "photo": "img/dior-jeans.jpg"},
    {"id": 5, "name": "Drip Sole CORS-PTC Leather Sneakers", "brand": "Carol Christian Poell", "season": "Демисезон", "price": 22900, "inStock": true, "size": "8 (43.5 EU)", "condition": "Отличное", "desc": "Радикальный авангард: кожа коня после глубокого объектного окрашивания, легендарная подошва Drip-Sole в выцветшем мятном оттенке с застывшими потёками. Вощёные шнурки, ручная прострочка, оксидированная медная фурнитура. Состояние 9/10.", "photo": "img/ccp-sneakers.jpg"},
    {"id": 6, "name": "05AW «In the Morning / Glam Rock» Puffer Jacket", "brand": "Dior", "season": "Зима", "price": 19900, "inStock": true, "size": "52", "condition": "Хорошее", "desc": "Пуховик из плотного глянцевого нейлона с высоким воротником-стойкой, погонами на плечах, накладными карманами на кнопках и трикотажной резинкой по низу. Форма военной куртки-бомбера, архивная вещь эпохи Эди Слимана. Состояние 8.5/10.", "photo": "img/dior-puffer.jpg"},
    {"id": 7, "name": "Pierced & Badged Wool Blazer", "brand": "Balmain", "season": "Демисезон", "price": 17500, "inStock": false, "size": "M", "condition": "Отличное", "desc": "Приталенный пиджак из премиальной шерсти с кутюрно-панк деталями: значки и булавки на лацкане. Архивная коллекция FW2011 эпохи Кристофа Декарнена. Состояние как новое, вещь из личной коллекции (не продаётся).", "photo": "img/balmain-blazer.jpg"},
    {"id": 8, "name": "Geojacket 2007FW", "brand": "Rick Owens", "season": "Демисезон", "price": 23500, "inStock": false, "size": "—", "condition": "Не указано", "desc": "Редкий образец раннего творчества Рика Оуэнса из коллекции Fall/Winter 2007 «Exploder». Коричневая кожа, архивная вещь.", "photo": "img/geojacket.jpg"},
    {"id": 9, "name": "SS25 Long Sleeve", "brand": "Isaac Sellam", "season": "Лето", "price": 8900, "inStock": true, "size": "M", "condition": "Новое", "desc": "Чёрный минимализм, стальная практичность, архитектурная посадка. Хирургические швы и металлические скобы, лёгкий вариант верхней одежды с длинным рукавом на лето.", "photo": "img/sellam-ls.jpg"}
];
let products = load('catalog2', defaultProducts);
let cart = load('cart2', []);
let favs = load('favs2', []);
let orders = load('orders', []);
let editId = null;
let prodPhoto = '';
let requests = load('requests', []);
let pendingPhotos = [];
let session = load('session', null);

function money(n) { return n.toLocaleString('ru-RU') + ' ₽'; }
function byId(id) { return products.find(function (p) { return p.id === id; }); }

function thumbInner(p) {
    return p.photo ? '<img src="' + p.photo + '" alt="' + esc(p.brand + ' ' + p.name) + '">' : '<span class="ph">' + esc(p.brand) + '</span>';
}

function cardHTML(p, admin) {
    return '<article class="card">' +
        '<div class="thumb t' + (p.id % 5) + '">' + thumbInner(p) +
        '<button class="fav" type="button" data-fav="' + p.id + '">' + (favs.includes(p.id) ? '♥' : '♡') + '</button></div>' +
        '<div class="card-body">' +
        '<span class="badge ' + (p.inStock ? 'in' : 'out') + '">' + (p.inStock ? 'В наличии' : 'Нет в наличии') + '</span> ' +
        '<span class="badge">' + esc(p.season) + '</span>' +
        '<h3>' + esc(p.brand + ' ' + p.name) + '</h3>' +
        '<p class="price">' + money(p.price) + '</p>' +
        '<button class="btn btn-ghost" type="button" data-open="' + p.id + '">Подробнее</button> ' +
        (p.inStock ? '<button class="btn" type="button" data-add="' + p.id + '">В корзину</button>' : '') +
        (admin && isAdmin() ? '<div><button class="btn btn-small btn-ghost" type="button" data-edit="' + p.id + '">Изменить</button> <button class="btn btn-small" type="button" data-del="' + p.id + '">Удалить</button></div>' : '') +
        '</div></article>';
}

const searchInput = document.getElementById('search');
const seasonSelect = document.getElementById('season');
const priceMin = document.getElementById('priceMin');
const priceMax = document.getElementById('priceMax');
const stockCheck = document.getElementById('inStock');
const sortSel = document.getElementById('sort');
const results = document.getElementById('results');
const count = document.getElementById('count');

function renderProducts(list) {
    count.textContent = 'Найдено товаров: ' + list.length;
    results.innerHTML = list.length ? list.map(function (p) { return cardHTML(p, true); }).join('') : '<p class="empty">Ничего не найдено. Измените фильтры.</p>';
}

function applyFilters() {
    const query = searchInput.value.toLowerCase().trim();
    const min = parseFloat(priceMin.value) || 0;
    const max = parseFloat(priceMax.value) || Infinity;

    const filtered = products.filter(function (p) {
        const matchesSearch = (p.brand + ' ' + p.name).toLowerCase().includes(query);
        const matchesSeason = seasonSelect.value === 'all' || p.season === seasonSelect.value;
        const matchesPrice = p.price >= min && p.price <= max;
        const matchesStock = !stockCheck.checked || p.inStock;
        return matchesSearch && matchesSeason && matchesPrice && matchesStock;
    });
    const s = sortSel.value;
    if (s === 'priceAsc') filtered.sort(function (x, y) { return x.price - y.price; });
    else if (s === 'priceDesc') filtered.sort(function (x, y) { return y.price - x.price; });
    else if (s === 'name') filtered.sort(function (x, y) { return (x.brand + x.name).localeCompare(y.brand + y.name, 'ru'); });
    else if (s === 'new') filtered.sort(function (x, y) { return y.id - x.id; });
    renderProducts(filtered);
}

[searchInput, seasonSelect, sortSel, priceMin, priceMax, stockCheck].forEach(function (el) {
    el.addEventListener('input', applyFilters);
});
applyFilters();

// ===== 3. Отзывы из файла reviews.json через fetch + async/await (лаб. 12) =====
const loader = document.getElementById('loader');
const errorBox = document.getElementById('error');
const reviewsCount = document.getElementById('reviewsCount');
const reloadBtn = document.getElementById('reloadBtn');
const defaultReviews = [
    { name: "Анна К.", rating: 5, text: "Заказывала куртку The North Face. Пришла за 3 дня, состояние точно как в описании." },
    { name: "Игорь М.", rating: 5, text: "Взял Air Jordan 1. Оригинал, упаковка отличная, размер подошёл идеально." },
    { name: "Дарья С.", rating: 4, text: "Хороший выбор брендов и честные фото. Немного задержали отправку, но всё пришло целым." },
    { name: "Максим Л.", rating: 5, text: "Давно искал Carhartt по адекватной цене. Нашёл здесь, остался доволен." },
    { name: "Елена В.", rating: 5, text: "Сдала на продажу две вещи, менеджер быстро всё оценил и связался со мной." },
    { name: "Артём Н.", rating: 4, text: "Кроссовки в хорошем состоянии, цена ниже, чем в других ресейл-магазинах." },
    { name: "Полина Т.", rating: 5, text: "Приятно, что описано каждое пятнышко. Никаких сюрпризов при получении." },
    { name: "Кирилл Р.", rating: 4, text: "Удобный сайт, быстро нашёл нужный размер через фильтры. Рекомендую." }
];
let remoteReviews = [];

async function loadReviews() {
    loader.classList.add('show');
    errorBox.textContent = '';
    try {
        const response = await fetch('reviews.json');
        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }
        remoteReviews = await response.json();
    } catch (error) {
        // Файл недоступен (например, страница открыта без сервера): берём встроенную копию
        remoteReviews = defaultReviews;
        console.warn('reviews.json не загружен, используются встроенные отзывы:', error.message);
    } finally {
        loader.classList.remove('show');
        renderReviews();
    }
}

reloadBtn.addEventListener('click', loadReviews);
loadReviews();

// ===== 4. Форма заявки (лаб. 8) =====
const sellForm = document.getElementById('sellForm');
const formMsg = document.getElementById('formMsg');



// ===== 5. Аккаунты, отзывы и админ-панель (данные в localStorage) =====
const $ = function (id) { return document.getElementById(id); };
let users = load('users', []);
let reviews = load('reviews', []);

async function hashPass(s) {
    if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
        return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    return btoa(unescape(encodeURIComponent(s)));
}

function isAdmin() { return !!session && session.role === 'admin'; }
function authMsg(text) { $('authMsg').textContent = text; }

function startSession(u) {
    session = { name: u.name, email: u.email, role: u.role };
    save('session', session);
    authMsg('');
    updateUI();
}

$('regForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = $('regEmail').value.trim().toLowerCase();
    if (users.some(function (u) { return u.email === email; })) { authMsg('Такой email уже зарегистрирован'); return; }
    const user = { name: $('regName').value.trim(), email: email, hash: await hashPass($('regPass').value), role: 'user', date: new Date().toLocaleDateString('ru-RU') };
    users.push(user);
    save('users', users);
    startSession(user);
    this.reset();
});

$('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = $('logEmail').value.trim().toLowerCase();
    const hash = await hashPass($('logPass').value);
    const user = users.find(function (u) { return u.email === email && u.hash === hash; });
    if (!user) { authMsg('Неверный email или пароль'); return; }
    startSession(user);
    this.reset();
});

$('logoutBtn').addEventListener('click', function () {
    session = null;
    save('session', null);
    updateUI();
});

function renderReviews() {
    // сначала отзывы посетителей (их можно удалять из админки), затем загруженные из файла
    const all = reviews.map(function (r, i) { return Object.assign({ idx: i }, r); }).concat(remoteReviews);
    reviewsCount.textContent = 'Всего отзывов: ' + all.length;
    $('localReviews').innerHTML = all.map(function (r) {
        return '<article class="card review-card"><div class="card-body">' +
            '<h3>' + esc(r.name) + ' · ' + '★'.repeat(r.rating) + '</h3>' +
            '<p>' + esc(r.text) + '</p>' +
            (isAdmin() && r.idx !== undefined ? '<button class="btn btn-small" type="button" data-del-review="' + r.idx + '">Удалить</button>' : '') +
            '</div></article>';
    }).join('');
}

$('localReviews').addEventListener('click', function (e) {
    if (isAdmin() && e.target.dataset.delReview !== undefined) {
        reviews.splice(Number(e.target.dataset.delReview), 1);
        save('reviews', reviews);
        renderReviews();
    }
});

$('reviewForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!session) return;
    reviews.unshift({ name: session.name, rating: parseInt($('rRating').value, 10), text: $('rText').value.trim() });
    save('reviews', reviews);
    this.reset();
    renderReviews();
});

function renderAdmin() {
    const statuses = ['Новый', 'В обработке', 'Отправлен', 'Доставлен', 'Отменён'];
    $('adminOrders').innerHTML = orders.length ? orders.map(function (o) {
        return '<div class="admin-row"><span>№' + o.id + ' · ' + esc(o.email) + ' · ' + money(o.total) +
            '<br><small>' + esc(o.address + ', ' + o.delivery + ', ' + o.payment) + '</small></span>' +
            '<select data-status="' + o.id + '">' + statuses.map(function (s) {
                return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>';
            }).join('') + '</select></div>';
    }).join('') : '<p class="muted">Заказов пока нет</p>';
}

function productsChanged() {
    if (!save('catalog2', products)) alert('Не удалось сохранить: память браузера заполнена. Уберите часть фото.');
    applyFilters();
    renderAdmin();
    renderCart();
    renderCabinet();
}

$('addForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!isAdmin()) return;
    const data = { name: $('pName').value.trim(), brand: $('pBrand').value.trim(), season: $('pSeason').value, price: parseInt($('pPrice').value, 10), inStock: $('pStock').checked, size: $('pSize').value.trim() || 'M', condition: $('pCond').value, desc: $('pDesc').value.trim(), photo: prodPhoto };
    if (editId) {
        Object.assign(byId(editId), data);
    } else {
        products.unshift(Object.assign({ id: Date.now(), icon: '👕' }, data));
    }
    productsChanged();
    $('prodDialog').close();
});

function openProdForm(id) {
    editId = id || null;
    const p = id ? byId(id) : null;
    $('pName').value = p ? p.name : '';
    $('pBrand').value = p ? p.brand : '';
    $('pSeason').value = p ? p.season : 'Лето';
    $('pPrice').value = p ? p.price : '';
    $('pStock').checked = p ? p.inStock : true;
    $('pSize').value = p && p.size ? p.size : '';
    $('pCond').value = p && p.condition ? p.condition : 'Отличное';
    $('pDesc').value = p && p.desc ? p.desc : '';
    $('addBtn').textContent = p ? 'Сохранить изменения' : 'Добавить';
    prodPhoto = p && p.photo ? p.photo : '';
    $('pPreview').innerHTML = prodPhoto ? '<img src="' + prodPhoto + '" alt="Фото товара">' : '';
    $('prodDialog').showModal();
}
$('openAdd').addEventListener('click', function () { openProdForm(); });
$('prodCancel').addEventListener('click', function () { $('prodDialog').close(); });
$('prodDialog').addEventListener('close', function () { editId = null; prodPhoto = ''; $('pPreview').innerHTML = ''; $('addForm').reset(); });

$('adminOrders').addEventListener('change', function (e) {
    if (!isAdmin() || !e.target.dataset.status) return;
    const o = orders.find(function (x) { return String(x.id) === e.target.dataset.status; });
    o.status = e.target.value;
    save('orders', orders);
    renderCabinet();
});

// ----- Избранное и корзина -----
function cardClick(e) {
    const d = e.target.dataset;
    if (d.fav) {
        const id = Number(d.fav);
        favs = favs.includes(id) ? favs.filter(function (x) { return x !== id; }) : favs.concat(id);
        save('favs2', favs);
        applyFilters();
        renderCabinet();
    } else if (d.add) {
        addToCart(Number(d.add));
    } else if (d.open) {
        openModal(Number(d.open));
    } else if (d.del && isAdmin()) {
        if (confirm('Удалить товар из каталога?')) {
            products = products.filter(function (x) { return x.id !== Number(d.del); });
            productsChanged();
        }
    } else if (d.edit && isAdmin()) {
        openProdForm(Number(d.edit));
    }
}
$('results').addEventListener('click', cardClick);
$('myFavs').addEventListener('click', cardClick);

function addToCart(id) {
    const item = cart.find(function (c) { return c.id === id; });
    if (item) item.qty++; else cart.push({ id: id, qty: 1 });
    save('cart2', cart);
    renderCart();
}

function renderCart() {
    cart = cart.filter(function (c) { return byId(c.id); });
    const total = cart.reduce(function (s, c) { return s + byId(c.id).price * c.qty; }, 0);
    $('cartCount').textContent = cart.reduce(function (s, c) { return s + c.qty; }, 0);
    $('cartList').innerHTML = cart.length ? cart.map(function (c) {
        const p = byId(c.id);
        return '<div class="admin-row"><span>' + esc(p.brand + ' ' + p.name) + ' — ' + money(p.price) + '</span><span>' +
            '<button class="btn btn-small" type="button" data-minus="' + c.id + '">−</button> ' + c.qty +
            ' <button class="btn btn-small" type="button" data-plus="' + c.id + '">+</button> ' +
            '<button class="btn btn-small" type="button" data-rm="' + c.id + '">Убрать</button></span></div>';
    }).join('') : '<p class="muted">Корзина пуста. Добавьте вещи из каталога.</p>';
    $('cartTotal').textContent = cart.length ? 'Итого: ' + money(total) : '';
    $('orderForm').classList.toggle('hidden', !cart.length);
}

$('cartList').addEventListener('click', function (e) {
    const d = e.target.dataset;
    const id = Number(d.minus || d.plus || d.rm);
    const item = cart.find(function (c) { return c.id === id; });
    if (!item) return;
    if (d.plus !== undefined) item.qty++;
    else if (d.minus !== undefined) item.qty--;
    else if (d.rm !== undefined) item.qty = 0;
    cart = cart.filter(function (c) { return c.qty > 0; });
    save('cart2', cart);
    renderCart();
});

$('orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const msg = $('orderMsg');
    if (!session) { msg.className = 'error'; msg.textContent = 'Войдите в аккаунт, чтобы оформить заказ.'; return; }
    const items = cart.map(function (c) { const p = byId(c.id); return { name: p.brand + ' ' + p.name, price: p.price, qty: c.qty }; });
    orders.unshift({
        id: Date.now(), email: session.email, date: new Date().toLocaleString('ru-RU'), items: items,
        total: items.reduce(function (s, i) { return s + i.price * i.qty; }, 0),
        address: $('oCity').value.trim() + ', ' + $('oAddr').value.trim(),
        delivery: document.querySelector('input[name="delivery"]:checked').value,
        payment: $('oPay').value, status: 'Новый'
    });
    save('orders', orders);
    cart = [];
    save('cart2', cart);
    this.reset();
    msg.className = 'success';
    msg.textContent = 'Заказ оформлен! Он появился в личном кабинете.';
    renderCart(); renderCabinet(); renderAdmin();
});

// ----- Окно товара -----
function openModal(id) {
    const p = byId(id);
    $('modalBody').innerHTML = '<div class="thumb t' + (id % 5) + '">' + thumbInner(p) + '</div>' +
        '<h3>' + esc(p.brand + ' ' + p.name) + '</h3>' +
        '<p>' + esc(p.desc || 'Оригинальная вещь, проверена экспертами.') + '</p>' +
        '<ul><li>Размер: ' + esc(p.size || 'M') + '</li><li>Состояние: ' + esc(p.condition || 'Отличное') + '</li><li>Сезон: ' + esc(p.season) + '</li></ul>' +
        '<p class="price">' + money(p.price) + '</p>' +
        (p.inStock ? '<button class="btn" type="button" data-add="' + id + '">В корзину</button>' : '<p class="muted">Нет в наличии</p>');
    $('modal').showModal();
}
$('modalBody').addEventListener('click', function (e) {
    if (e.target.dataset.add) { addToCart(Number(e.target.dataset.add)); $('modal').close(); }
});
$('modalClose').addEventListener('click', function () { $('modal').close(); });

// ----- Личный кабинет -----
function renderCabinet() {
    if (!session) return;
    const mine = orders.filter(function (o) { return o.email === session.email; });
    const me = users.find(function (u) { return u.email === session.email; }) || {};
    const profile = [['Имя', session.name], ['Email', session.email], ['Статус', isAdmin() ? 'Администратор' : 'Покупатель'],
        ['Дата регистрации', me.date || '—'], ['Заказов', mine.length], ['В избранном', favs.length],
        ['Товаров в корзине', cart.reduce(function (s, c) { return s + c.qty; }, 0)]];
    $('profileInfo').innerHTML = profile.map(function (r) { return '<li><b>' + r[0] + ':</b> ' + esc(String(r[1])) + '</li>'; }).join('');
    $('myOrders').innerHTML = mine.length ? mine.map(function (o) {
        return '<div class="admin-row"><span>№' + o.id + ' · ' + o.date + ' · ' + money(o.total) +
            '<br><small>' + esc(o.items.map(function (i) { return i.name + ' ×' + i.qty; }).join(', ')) + '</small></span><b>' + o.status + '</b></div>';
    }).join('') : '<p class="muted">Заказов пока нет</p>';
    $('myFavs').innerHTML = favs.map(byId).filter(Boolean).map(function (p) { return cardHTML(p); }).join('') || '<p class="muted">В избранном пусто</p>';
}

function updateUI() {
    const logged = !!session;
    $('guest').classList.toggle('hidden', logged);
    $('userBox').classList.toggle('hidden', !logged);
    $('admin').classList.toggle('hidden', !isAdmin());
    $('adminBar').classList.toggle('hidden', !isAdmin());
    applyFilters();
    $('reviewForm').classList.toggle('hidden', !logged);
    $('reviewNote').textContent = logged ? '' : 'Войдите или зарегистрируйтесь, чтобы оставить отзыв.';
    if (logged) $('userInfo').textContent = 'Вы вошли как ' + session.name + (isAdmin() ? ' (администратор)' : '');
    renderReviews();
    renderAdmin();
    renderCabinet();
    renderCart();
    renderRequests();
}

// Первый запуск: создаём аккаунт администратора
(async function init() {
    if (!users.some(function (u) { return u.role === 'admin'; })) {
        users.push({ name: 'Администратор', email: 'admin@catalogue.ru', hash: await hashPass('admin123'), role: 'admin' });
        save('users', users);
    }
})();
updateUI();

// ===== 6. Вкладки: показываем один раздел за раз (по адресу после #) =====
const viewOf = {
    top: 'catalog', catalog: 'catalog',
    cart: 'cart',
    clientReviews: 'reviews', reviews: 'reviews',
    sell: 'sell',
    auth: 'account', admin: 'account'
};

function route() {
    const id = location.hash.slice(1);
    if (id === 'contacts') return; // подвал виден на всех вкладках
    const view = viewOf[id] || 'catalog';
    document.querySelectorAll('[data-view]').forEach(function (el) {
        el.classList.toggle('off', el.dataset.view !== view);
    });
    const target = document.getElementById(id);
    if (target && viewOf[id] && !target.classList.contains('hidden')) target.scrollIntoView();
    else window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

// ===== 7. Заявки на сдачу вещей с фото (данные в localStorage) =====
const STATES = { new: 'Новое', good: 'Хорошее', used: 'Б/у со следами носки' };

// Уменьшаем фото до 800 px и сжимаем, чтобы оно поместилось в хранилище браузера
function compressImage(file) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = function () {
            const img = new Image();
            img.onerror = reject;
            img.onload = function () {
                const k = Math.min(1, 800 / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * k);
                canvas.height = Math.round(img.height * k);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function renderPreview() {
    $('preview').innerHTML = pendingPhotos.map(function (src) { return '<img src="' + src + '" alt="Фото вещи">'; }).join('');
}

$('photos').addEventListener('change', async function () {
    const files = Array.from(this.files).slice(0, 4);
    pendingPhotos = [];
    $('formMsg').textContent = '';
    try {
        for (const f of files) pendingPhotos.push(await compressImage(f));
    } catch (e) {
        pendingPhotos = [];
        $('formMsg').className = 'error';
        $('formMsg').textContent = 'Не удалось прочитать файл. Выберите изображение (JPG, PNG).';
    }
    renderPreview();
});

$('sellForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const msg = $('formMsg');
    const req = {
        id: Date.now(), date: new Date().toLocaleString('ru-RU'), owner: session ? session.email : '',
        name: $('name').value.trim(), email: $('email').value.trim(), phone: $('phone').value.trim(),
        brand: $('brand').value.trim(), category: $('category').value,
        state: STATES[document.querySelector('input[name="state"]:checked').value],
        comment: $('comment').value.trim(), photos: pendingPhotos
    };
    requests.unshift(req);
    if (!save('requests', requests)) {
        requests.shift();
        msg.className = 'error';
        msg.textContent = 'Не удалось сохранить заявку: слишком много фото. Загрузите меньше фото.';
        return;
    }
    pendingPhotos = [];
    renderPreview();
    this.reset();
    msg.className = 'success';
    msg.textContent = 'Спасибо! Заявка отправлена, мы свяжемся с вами в ближайшее время.';
    renderRequests();
});

function reqHTML(r, admin) {
    return '<div class="admin-row"><span><b>' + esc(r.brand) + '</b> (' + esc(r.category) + ', ' + esc(r.state) + ')' +
        '<br><small>' + esc(r.name + ' · ' + r.email + ' · ' + r.phone + ' · ' + r.date) + '</small>' +
        (r.comment ? '<br><small>' + esc(r.comment) + '</small>' : '') +
        '<div class="thumbs">' + r.photos.map(function (src) { return '<img src="' + src + '" alt="Фото вещи">'; }).join('') + '</div></span>' +
        (admin ? '<button class="btn btn-small" type="button" data-del-req="' + r.id + '">Удалить</button>' : '') + '</div>';
}

function renderRequests() {
    if (isAdmin()) {
        $('adminRequests').innerHTML = requests.length ? requests.map(function (r) { return reqHTML(r, true); }).join('') : '<p class="muted">Заявок пока нет</p>';
    }
    if (session) {
        const mine = requests.filter(function (r) { return r.owner === session.email || r.email.toLowerCase() === session.email; });
        $('myRequests').innerHTML = mine.length ? mine.map(function (r) { return reqHTML(r, false); }).join('') : '<p class="muted">Заявок пока нет</p>';
    }
}

$('adminRequests').addEventListener('click', function (e) {
    if (!isAdmin() || !e.target.dataset.delReq) return;
    requests = requests.filter(function (r) { return String(r.id) !== e.target.dataset.delReq; });
    save('requests', requests);
    renderRequests();
});

// Фото товара (администратор)
$('pPhoto').addEventListener('change', async function () {
    if (!this.files[0]) return;
    try {
        prodPhoto = await compressImage(this.files[0]);
        $('pPreview').innerHTML = '<img src="' + prodPhoto + '" alt="Фото товара">';
    } catch (e) {
        prodPhoto = '';
        $('pPreview').innerHTML = '';
    }
});
