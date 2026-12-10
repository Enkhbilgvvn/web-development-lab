const searchInput = document.getElementById('search');
const echo = document.getElementById('echo');

function showEcho(query, count) {
    if (query === '') {
        echo.textContent = '';
        return;
    }
    echo.innerHTML = `«<strong>${escapeHtml(query)}</strong>» хайлтаар ${count} зураг олдлоо.`;
}
