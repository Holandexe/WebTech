var tours = [
    { id: 1, country: "Іспанія", duration: 7, price: 650, image: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=300&q=80" },
    { id: 2, country: "Єгипет", duration: 10, price: 400, image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=300&q=80" },
    { id: 3, country: "Туреччина", duration: 7, price: 350, image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=300&q=80" },
    { id: 4, country: "Італія", duration: 14, price: 1200, image: "https://images.unsplash.com/photo-1516483638261-f40889c28a28?auto=format&fit=crop&w=300&q=80" },
    { id: 5, country: "Греція", duration: 5, price: 550, image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=300&q=80" }
];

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

function editTour(id) {
    alert('Це функціонал Лабораторної 4');
}

function deleteTour(id) {
    alert('Це функціонал Лабораторної 4');
}

window.onload = function() {
    renderTours();
};
