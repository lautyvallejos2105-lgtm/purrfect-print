document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('emoji-rain-container');
    const emojis = ['🌸', '✨', '💖', '⭐', '💝', '🐾', '☁️', '🎀', '🐱', '🦋'];
    const emojiCount = 40;

    function createEmoji() {
        const emoji = document.createElement('div');
        emoji.classList.add('rain-emoji');

        const inner = document.createElement('div');
        inner.classList.add('emoji-char');
        inner.innerText = emojis[Math.floor(Math.random() * emojis.length)];

        emoji.appendChild(inner);

        const startX = Math.random() * 150 - 50;
        emoji.style.left = startX + '%';

        const duration = 5 + Math.random() * 5;
        const delay = Math.random() * 10;
        const size = 16 + Math.random() * 24;

        emoji.style.fontSize = size + 'px';
        emoji.style.animationDuration = duration + 's';
        emoji.style.animationDelay = '-' + delay + 's';

        container.appendChild(emoji);
    }

    for (let i = 0; i < emojiCount; i++) {
        createEmoji();
    }

    // Sidebar Toggle Logic
    const sidebar = document.getElementById('catalog-sidebar');
    const toggleBtn = document.getElementById('catalog-toggle');

    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('open');
        });

        // Close sidebar when clicking anywhere else
        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('open') && !sidebar.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });

        // Prevent clicks inside the sidebar from closing it (redundant but safe)
        sidebar.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // Close sidebar when clicking a link
        const catalogLinks = sidebar.querySelectorAll('.catalog-list a');
        catalogLinks.forEach(link => {
            link.addEventListener('click', () => {
                sidebar.classList.remove('open');
            });
        });
    }

    // Instagram Sliders Logic (Multi-slider support)
    const sliders = document.querySelectorAll('.instagram-slider');

    sliders.forEach(slider => {
        const track = slider.querySelector('.slider-track');
        const dots = slider.querySelectorAll('.dot');
        const prevBtn = slider.querySelector('.slider-arrow.prev');
        const nextBtn = slider.querySelector('.slider-arrow.next');

        if (track) {
            // Update dots on scroll
            track.addEventListener('scroll', () => {
                const index = Math.round(track.scrollLeft / track.offsetWidth);
                dots.forEach((dot, i) => {
                    dot.classList.toggle('active', i === index);
                });
            });

            // Arrow navigation
            if (prevBtn && nextBtn) {
                prevBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    track.scrollBy({ left: -track.offsetWidth, behavior: 'smooth' });
                });
                nextBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    track.scrollBy({ left: track.offsetWidth, behavior: 'smooth' });
                });
            }
        }
    });
});
