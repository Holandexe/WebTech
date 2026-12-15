var tours = [
    { id: 1, country: "Іспанія", duration: 7, price: 650, image: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=300&q=80" },
    { id: 2, country: "Єгипет", duration: 10, price: 400, image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=300&q=80" },
    { id: 3, country: "Туреччина", duration: 7, price: 350, image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=300&q=80" },
    { id: 4, country: "Італія", duration: 14, price: 1200, image: "https://images.unsplash.com/photo-1516483638261-f40889c28a28?auto=format&fit=crop&w=300&q=80" },
    { id: 5, country: "Греція", duration: 5, price: 550, image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=300&q=80" }
];

var currentEditingImage = "";
var currentTours = tours.slice();

function renderTours() {
    var grid = document.getElementById('tours-grid');
    grid.innerHTML = '';

    currentTours.map(function(tour) {
        var cardHTML = "<div class='card'>";

        if (tour.image && tour.image !== "") {
            cardHTML = cardHTML + "<div class='card-img'><img src='" + tour.image + "' alt='Фото'></div>";
        } else {
            cardHTML = cardHTML + "<div class='card-img'>235x180</div>";
        }

        cardHTML = cardHTML + "<div class='card-body'>";
        cardHTML = cardHTML + "<h3 class='card-title'>" + tour.country + "</h3>";
        cardHTML = cardHTML + "<div class='card-desc'>Тривалість: " + tour.duration + " днів<br>Вартість: €" + tour.price + "</div>";
        cardHTML = cardHTML + "<div class='card-actions'>";
        cardHTML = cardHTML + "<button class='btn-cyan' onclick='editTour(" + tour.id + ")'>Edit</button>";
        cardHTML = cardHTML + "<button class='btn-red' onclick='deleteTour(" + tour.id + ")'>Remove</button>";
        cardHTML = cardHTML + "</div></div></div>";

        grid.insertAdjacentHTML('beforeend', cardHTML);
    });
}

function handleSort() {
    var checkbox = document.getElementById('sort-toggle');
    if (checkbox.checked == true) {
        currentTours.sort(function(a, b) {
            if (a.price < b.price) { return 1; }
            else if (a.price > b.price) { return -1; }
            else { return 0; }
        });
    } else {
        currentTours.sort(function(a, b) {
            if (a.id > b.id) { return 1; }
            else if (a.id < b.id) { return -1; }
            else { return 0; }
        });
    }
    renderTours();
}

function handleSearch() {
    var input = document.getElementById('search-input').value;
    var searchWord = input.toLowerCase();

    currentTours = tours.filter(function(tour) {
        var countryName = tour.country.toLowerCase();
        if (countryName.includes(searchWord)) {
            return true;
        } else {
            return false;
        }
    });

    var checkbox = document.getElementById('sort-toggle');
    if (checkbox.checked == true) {
        currentTours.sort(function(a, b) {
            return b.price - a.price;
        });
    }

    renderTours();
    document.getElementById('total-price-display').innerText = '€0.00';
}

function handleClearSearch() {
    document.getElementById('search-input').value = '';
    currentTours = tours.slice();
    handleSort();
    document.getElementById('total-price-display').innerText = '€0.00';
}

function handleCount() {
    var sum = currentTours.reduce(function(total, tour) {
        return total + tour.price;
    }, 0);

    document.getElementById('total-price-display').innerText = '€' + sum;
}

function navigate(pageName) {
    hideError();
    document.getElementById('view-page').style.display = 'none';
    document.getElementById('form-page').style.display = 'none';
    document.getElementById('tab-view').classList.remove('active');
    document.getElementById('tab-create').classList.remove('active');

    if (pageName == 'view') {
        document.getElementById('view-page').style.display = 'flex';
        document.getElementById('tab-view').classList.add('active');
        currentTours = tours.slice();
        handleClearSearch();
    }
    else if (pageName == 'create') {
        document.getElementById('form-page').style.display = 'block';
        document.getElementById('tab-create').classList.add('active');

        document.getElementById('form-title').innerText = 'Create tour';
        document.getElementById('submit-btn').innerText = 'Submit';
        document.getElementById('tour-form').reset();
        document.getElementById('tour-id').value = '';
        currentEditingImage = "";
    }
}

function editTour(tourId) {
    navigate('create');
    document.getElementById('tab-create').classList.remove('active');

    document.getElementById('form-title').innerText = 'Edit tour';
    document.getElementById('submit-btn').innerText = 'Edit';

    for (var i = 0; i < tours.length; i++) {
        if (tours[i].id == tourId) {
            document.getElementById('tour-id').value = tours[i].id;
            document.getElementById('country').value = tours[i].country;
            document.getElementById('duration').value = tours[i].duration;
            document.getElementById('price').value = tours[i].price;
            currentEditingImage = tours[i].image || "";
        }
    }
}

function deleteTour(tourId) {
    var result = confirm('Видалити цю путівку?');
    if (result == true) {
        var newTours = [];
        for (var i = 0; i < tours.length; i++) {
            if (tours[i].id != tourId) {
                newTours.push(tours[i]);
            }
        }
        tours = newTours;
        handleSearch();
    }
}

function handleSubmit(event) {
    event.preventDefault();

    var idInput = document.getElementById('tour-id').value;
    var countryInput = document.getElementById('country').value;
    var durationInput = document.getElementById('duration').value;
    var priceInput = document.getElementById('price').value;
    var fileInput = document.getElementById('photo');

    if (countryInput.length < 3) {
        document.getElementById('error-alert').style.display = 'block';
        document.getElementById('error-text').innerText = "Назва країни занадто коротка!";
        alert("Помилка! Перевірте дані.");
        return;
    }
    if (durationInput <= 0 || priceInput <= 0) {
        document.getElementById('error-alert').style.display = 'block';
        document.getElementById('error-text').innerText = "Тривалість та ціна мають бути більше 0!";
        alert("Помилка! Перевірте дані.");
        return;
    }

    hideError();

    if (fileInput.files && fileInput.files.length > 0) {
        var file = fileInput.files[0];

        var reader = new FileReader();
        reader.onload = function(eventResult) {
            var photoBase64 = eventResult.target.result;
            finishSaving(idInput, countryInput, durationInput, priceInput, photoBase64);
        };
        reader.readAsDataURL(file);
    } else {
        finishSaving(idInput, countryInput, durationInput, priceInput, currentEditingImage);
    }
}

function finishSaving(idInput, countryInput, durationInput, priceInput, photoData) {
    if (idInput == "") {
        var maxId = 0;
        for (var i = 0; i < tours.length; i++) {
            if (tours[i].id > maxId) {
                maxId = tours[i].id;
            }
        }
        var newTour = {
            id: maxId + 1,
            country: countryInput,
            duration: parseInt(durationInput),
            price: parseInt(priceInput),
            image: photoData
        };
        tours.push(newTour);
    } else {
        for (var i = 0; i < tours.length; i++) {
            if (tours[i].id == idInput) {
                tours[i].country = countryInput;
                tours[i].duration = parseInt(durationInput);
                tours[i].price = parseInt(priceInput);
                tours[i].image = photoData;
            }
        }
    }

    currentEditingImage = "";
    document.getElementById('photo').value = "";
    navigate('view');
}

function hideError() {
    document.getElementById('error-alert').style.display = 'none';
}

window.onload = function() {
    renderTours();
};
