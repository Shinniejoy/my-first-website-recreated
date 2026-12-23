
// RESTAURANT SURVEY RESULTS DASHBOARD

const resultsContainer = document.getElementById('survey-results');

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, function (character) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        }[character];
    });
}

function displayResults() {

    const responses = JSON.parse(
        localStorage.getItem('restaurantSurveyResponses') || '[]'
    );

    if (responses.length === 0) {
        resultsContainer.innerHTML = `
            <h3>No survey responses yet.</h3>
            <p>Responses will appear here when visitors submit the survey.</p>
        `;
        return;
    }

    // COUNT RESTAURANT VOTES

    const restaurantVotes = {};

    responses.forEach(function (response) {
        (response.restaurants || []).forEach(function (restaurant) {
            restaurantVotes[restaurant] =
                (restaurantVotes[restaurant] || 0) + 1;
        });
    });

    const sortedRestaurants = Object.entries(restaurantVotes)
        .sort(function (a, b) {
            return b[1] - a[1];
        });

    const favouriteRestaurant = sortedRestaurants.length
        ? sortedRestaurants[0][0]
        : 'No votes yet';


    // CREATE RESTAURANT POPULARITY CHART

    const chartCanvas = document.getElementById('restaurantChart');

    if (chartCanvas && typeof Chart !== 'undefined') {

        if (window.restaurantPopularityChart) {
            window.restaurantPopularityChart.destroy();
        }

        window.restaurantPopularityChart = new Chart(chartCanvas, {
            type: 'bar',

            data: {
                labels: sortedRestaurants.map(item => item[0]),

                datasets: [{
                    label: 'Number of Votes',

                    data: sortedRestaurants.map(item => item[1]),

                    backgroundColor: '#45205F',
                    borderColor: '#C6A15B',
                    borderWidth: 2,
                    borderRadius: 7
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }


    // DISPLAY DASHBOARD

    let html = `
        <div class="results-summary">
            <h3>Total Participants</h3>
            <h1>${responses.length}</h1>
        </div>

        <div class="results-summary">
            <h3>Most Popular Restaurant</h3>
            <h2>${escapeHTML(favouriteRestaurant)}</h2>
        </div>

        <h2>Restaurant Popularity</h2>
        <div class="restaurant-votes">
    `;

    sortedRestaurants.forEach(function (restaurant) {
        html += `
            <p>
                <strong>${escapeHTML(restaurant[0])}</strong>
                — ${restaurant[1]} vote(s)
            </p>
        `;
    });

    html += `
        </div>

        <h2>Individual Responses</h2>
        <div class="individual-responses">
    `;

    responses.forEach(function (response, index) {

        html += `
            <div class="response-card">
                <h3>${escapeHTML(response.username)}</h3>

                <p><strong>Gender:</strong>
                    ${escapeHTML(response.gender)}</p>

                <p><strong>Age:</strong>
                    ${escapeHTML(response.age)}</p>

                <p><strong>Favourite Restaurants:</strong>
                    ${escapeHTML((response.restaurants || []).join(', '))}</p>

                <p><strong>Comments:</strong>
                    ${escapeHTML(response.comments || 'No comments')}</p>

                <p><strong>Submitted:</strong>
                    ${escapeHTML(response.submittedAt)}</p>

                <button class="delete-response" data-index="${index}">
                    Delete Response
                </button>
            </div>
        `;
    });

    html += '</div>';

    resultsContainer.innerHTML = html;
}

// DELETE INDIVIDUAL RESPONSE

resultsContainer.addEventListener('click', function (event) {

    if (event.target.classList.contains('delete-response')) {

        const index = Number(event.target.dataset.index);

        if (confirm('Are you sure you want to delete this response?')) {

            const responses = JSON.parse(
                localStorage.getItem('restaurantSurveyResponses') || '[]'
            );

            responses.splice(index, 1);

            localStorage.setItem(
                'restaurantSurveyResponses',
                JSON.stringify(responses)
            );

            displayResults();
        }
    }
});

// LOAD RESULTS

displayResults();
