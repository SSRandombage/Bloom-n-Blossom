// Staff profile badges dynamic feedback
const teamBadges = document.querySelectorAll('.team-badge');
teamBadges.forEach(badge => {
    badge.addEventListener('click', () => {
        const name = badge.querySelector('.team-badge-name').textContent;
        const role = badge.querySelector('.team-badge-title').textContent;
        if (typeof showToast === 'function') {
            showToast(`Selected team member: ${name} (${role})`);
        } else {
            alert(`Selected team member: ${name} (${role})`);
        }
    });
});
