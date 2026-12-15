// Адреса REST API. Якщо сервер запущено на іншому порту/хості — змініть тут.
var API_URL = 'http://localhost:3000/api/tours';

// Локальна копія даних із сервера
var tours = [];
var currentTours = [];

// Змінна для зберігання старого фото при редагуванні
var currentEditingImage = "";

// ================= РОБОТА З API =================

// Універсальна функція запиту. Кидає Error з текстом помилки, якщо щось пішло не так.
async function apiRequest(method, url, body) {
    var options = { method: method, headers: {} };
    if (body !== undefined) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    var response;
    try {
        response = await fetch(url, options);
    } catch (networkError) {
        throw new Error("Не вдалося з'єднатися з сервером. Перевірте, чи запущено server.js");
    }

    if (!response.ok) {
        var message = 'Помилка сервера (' + response.status + ')';
        try {
            var errorData = await response.json();
            if (errorData.error) { message = errorData.error; }
        } catch (e) { /* відповідь без JSON */ }
        throw new Error(message);
    }

    if (response.status === 204) { return null; } // DELETE — без тіла
    return response.json();
}

// Лічильник запитів: якщо користувач натиснув кілька кнопок підряд,
// показуємо лише відповідь на останній запит
var lastLoadId = 0;

// READ: GET /api/tours?search=...&sort=...
// Пошук і сортування виконує сервер, тут ми лише передаємо параметри
async function loadTours() {
    var grid = document.getElementById('tours-grid');
    var loadId = ++lastLoadId;

    var search = document.getElementById('search-input').value;
    var sort = document.getElementById('sort-toggle').checked ? 'price_desc' : 'id_asc';
    var url = API_URL + '?search=' + encodeURIComponent(search) + '&sort=' + sort;

    grid.innerHTML = "<p class='grid-message'>Завантаження...</p>";

    var result;
    try {
        result = await apiRequest('GET', url);
    } catch (error) {
        if (loadId !== lastLoadId) { return; }
        tours = [];
        currentTours = [];
        grid.innerHTML = "<p class='grid-message'>Не вдалося завантажити путівки</p>";
        alert(error.message);
        return;
    }

    if (loadId !== lastLoadId) { return; } // прийшла застаріла відповідь

    tours = result;
    currentTours = result;
    renderTours();
}

// ================= ВІДОБРАЖЕННЯ =================

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderTours() {
    var grid = document.getElementById('tours-grid');
    grid.innerHTML = '';

    if (currentTours.length === 0) {
        grid.innerHTML = "<p class='grid-message'>Путівок не знайдено</p>";
        return;
    }

    currentTours.map(function(tour) {
        var cardHTML = "<div class='card'>";

        // Перевіряємо чи є у путівки фото
        if (tour.image && tour.image !== "") {
            cardHTML = cardHTML + "<div class='card-img'><img src='" + escapeHtml(tour.image) + "' alt='Фото'></div>";
        } else {
            cardHTML = cardHTML + "<div class='card-img'>235x180</div>";
        }

        cardHTML = cardHTML + "<div class='card-body'>";
        cardHTML = cardHTML + "<h3 class='card-title'>" + escapeHtml(tour.country) + "</h3>";
        cardHTML = cardHTML + "<div class='card-desc'>Тривалість: " + tour.duration + " днів<br>Вартість: €" + tour.price + "</div>";
        cardHTML = cardHTML + "<div class='card-actions'>";
        cardHTML = cardHTML + "<button class='btn-cyan' onclick='editTour(" + tour.id + ")'>Edit</button>";
        cardHTML = cardHTML + "<button class='btn-red' onclick='deleteTour(" + tour.id + ")'>Remove</button>";
        cardHTML = cardHTML + "</div></div></div>";

        grid.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// Перемикач сортування: просимо сервер повернути список в іншому порядку
function handleSort() {
    loadTours();
}

// Кнопка Search: сервер сам відфільтрує путівки за назвою країни
function handleSearch() {
    document.getElementById('total-price-display').innerText = '€0.00';
    loadTours();
}

// Кнопка Clear: очищаємо поле пошуку і завантажуємо повний список
function handleClearSearch() {
    document.getElementById('search-input').value = '';
    document.getElementById('total-price-display').innerText = '€0.00';
    loadTours();
}

function handleCount() {
    var sum = currentTours.reduce(function(total, tour) {
        return total + tour.price;
    }, 0);

    document.getElementById('total-price-display').innerText = '€' + sum;
}

// ================= НАВІГАЦІЯ =================

function navigate(pageName) {
    hideError();
    document.getElementById('view-page').style.display = 'none';
    document.getElementById('form-page').style.display = 'none';
    document.getElementById('tab-view').classList.remove('active');
    document.getElementById('tab-create').classList.remove('active');

    if (pageName == 'view') {
        document.getElementById('view-page').style.display = 'flex';
        document.getElementById('tab-view').classList.add('active');
        document.getElementById('search-input').value = '';
        loadTours(); // щоразу беремо актуальні дані з сервера
    }
    else if (pageName == 'create') {
        document.getElementById('form-page').style.display = 'block';
        document.getElementById('tab-create').classList.add('active');

        document.getElementById('form-title').innerText = 'Create tour';
        document.getElementById('submit-btn').innerText = 'Submit';
        document.getElementById('tour-form').reset();
        document.getElementById('tour-id').value = '';
        currentEditingImage = ""; // Очищаємо змінну
    }
}

// ================= UPDATE: відкриття форми редагування =================

async function editTour(tourId) {
    navigate('create');
    document.getElementById('tab-create').classList.remove('active');

    document.getElementById('form-title').innerText = 'Edit tour';
    document.getElementById('submit-btn').innerText = 'Edit';

    try {
        // GET /api/tours/:id — читаємо актуальні дані путівки з сервера
        var tour = await apiRequest('GET', API_URL + '/' + tourId);

        document.getElementById('tour-id').value = tour.id;
        document.getElementById('country').value = tour.country;
        document.getElementById('duration').value = tour.duration;
        document.getElementById('price').value = tour.price;
        // Зберігаємо старе фото, щоб не затерти його, якщо юзер не вибрав нове
        currentEditingImage = tour.image || "";
    } catch (error) {
        alert(error.message);
        navigate('view');
    }
}

// ================= DELETE =================

async function deleteTour(tourId) {
    var result = confirm('Видалити цю путівку?');
    if (result == true) {
        try {
            await apiRequest('DELETE', API_URL + '/' + tourId);
        } catch (error) {
            alert(error.message);
        }
        loadTours(); // оновлюємо список (зберігається пошук і сортування)
    }
}

// ================= CREATE / UPDATE: обробка форми =================

function handleSubmit(event) {
    event.preventDefault();

    var idInput = document.getElementById('tour-id').value;
    var countryInput = document.getElementById('country').value;
    var durationInput = document.getElementById('duration').value;
    var priceInput = document.getElementById('price').value;
    var fileInput = document.getElementById('photo');

    // Валідація
    if (countryInput.trim().length < 3) {
        showError("Назва країни занадто коротка!");
        alert("Помилка! Перевірте дані.");
        return;
    }
    if (durationInput <= 0 || priceInput <= 0) {
        showError("Тривалість та ціна мають бути більше 0!");
        alert("Помилка! Перевірте дані.");
        return;
    }

    hideError();

    // Перевіряємо чи завантажив юзер нове фото
    if (fileInput.files && fileInput.files.length > 0) {
        var file = fileInput.files[0];

        // Використовуємо FileReader щоб прочитати фото і перетворити в Base64 (текст)
        var reader = new FileReader();
        reader.onload = function(eventResult) {
            var photoBase64 = eventResult.target.result;
            finishSaving(idInput, countryInput, durationInput, priceInput, photoBase64);
        };
        reader.readAsDataURL(file);
    } else {
        // Якщо фото не вибрано - використовуємо старе збережене (або пусте, якщо створюємо нову)
        finishSaving(idInput, countryInput, durationInput, priceInput, currentEditingImage);
    }
}

// Відправка даних на сервер: POST (створення) або PUT (редагування)
async function finishSaving(idInput, countryInput, durationInput, priceInput, photoData) {
    var payload = {
        country: countryInput.trim(),
        duration: parseInt(durationInput),
        price: parseInt(priceInput),
        image: photoData
    };

    var submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true; // захист від подвійного натискання

    try {
        if (idInput == "") {
            await apiRequest('POST', API_URL, payload);
        } else {
            await apiRequest('PUT', API_URL + '/' + idInput, payload);
        }
    } catch (error) {
        showError(error.message);
        alert(error.message);
        submitBtn.disabled = false;
        return;
    }

    submitBtn.disabled = false;
    currentEditingImage = ""; // Очищаємо
    document.getElementById('photo').value = ""; // Очищаємо інпут файлу
    navigate('view');
}

// ================= ПОМИЛКИ =================

function showError(text) {
    document.getElementById('error-text').innerText = text;
    document.getElementById('error-alert').style.display = 'block';
}

function hideError() {
    document.getElementById('error-alert').style.display = 'none';
}

window.onload = function() {
    loadTours();
};
