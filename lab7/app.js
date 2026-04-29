const ctx = document.getElementById('myChart').getContext('2d');

const data = {
    labels: ['Káva', 'Čaj'], // hlavní kategorie
    datasets: [
        {
            label: 'Kategorie',
            data: [50, 30],
            backgroundColor: ['brown', 'green'],
        },
        {
            label: 'Podkategorie (káva)',
            data: [20, 30, 30], // Espresso, Cappuccino, Čaj
            backgroundColor: ['#6f4e37', '#c0a080', 'green'],
        }
    ]
};

const config = {
    type: 'doughnut', // 🔥 důležité (ne pie)
    data: data,
    options: {
        responsive: true,
        plugins: {
            legend: {
                position: 'top'
            }
        }
    }
};

new Chart(ctx, config);