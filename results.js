
// ==========================================
// RESTAURANT SURVEY RESULTS DASHBOARD
// SUPABASE VERSION
// ==========================================

const resultsContainer = document.getElementById('survey-results');

async function displayResults() {

    resultsContainer.innerHTML = '<p>Loading survey results...</p>';

    try {

        const { data, error } = await supabaseClient
            .rpc('get_public_survey_results');

        if (error) {
            throw error;
        }

        if (!data) {
            throw new Error('No results were returned.');
        }

        const totalParticipants = Number(data.total_participants || 0);
        const restaurantVotes = data.restaurant_votes || [];

        const sortedRestaurants = restaurantVotes.sort(function (a, b) {
            return Number(b.votes) - Number(a.votes);
        });

        const favouriteRestaurant = sortedRestaurants.length
            ? sortedRestaurants[0].restaurant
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
                    labels: sortedRestaurants.map(item => item.restaurant),

                    datasets: [{
                        label: 'Number of Votes',
                        data: sortedRestaurants.map(item => Number(item.votes)),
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
                <h1>${totalParticipants}</h1>
            </div>

            <div class="results-summary">
                <h3>Most Popular Restaurant</h3>
                <h2>${favouriteRestaurant}</h2>
            </div>

            <h2>Restaurant Popularity</h2>

            <div class="restaurant-votes">
        `;

        if (sortedRestaurants.length === 0) {

            html += '<p>No survey responses yet.</p>';

        } else {

            sortedRestaurants.forEach(function (restaurant) {

                html += `
                    <p>
                        <strong>${restaurant.restaurant}</strong>
                        — ${Number(restaurant.votes)} vote(s)
                    </p>
                `;

            });
        }

        html += '</div>';

        resultsContainer.innerHTML = html;

    } catch (error) {

        console.error('Results loading error:', error);

        resultsContainer.innerHTML = `
            <h3>Unable to load survey results.</h3>
            <p>Please refresh the page and try again later.</p>
        `;
    }
}

// LOAD RESULTS

displayResults();
