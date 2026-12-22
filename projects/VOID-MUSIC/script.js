

const tracks = [
    {
        name: "Guti Girl Of My Dreams",
        src: "songs/track1.mp3"
    },
    {
        name: "Shakira She Wolf",
        src: "songs/track2.mp3"
    },
    {
        name: "Impostor Syndrome",
        src: "songs/track3.mp3"
    },
    {
        name: "Not Anywhere",
        src: "songs/track4.mp3"
    }
];

// Елементи плеєра

const music = document.getElementById("bg-music");
const trackName = document.getElementById("track-name");
const statusText = document.getElementById("status");

const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const volume = document.getElementById("volume");
const muteBtn = document.getElementById("mute-btn");

const progress = document.getElementById("progress");
const currentTimeText = document.getElementById("current-time");
const durationText = document.getElementById("duration");

const musicBox = document.querySelector(".music-box");

const search = document.getElementById("search");
const trackList = document.getElementById("track-list");
const trackCount = document.getElementById("track-count");
const noResults = document.getElementById("no-results");

// Налаштування

let currentTrack = 0;
let isSeeking = false;

music.volume = 0.5;

// Формат часу

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return minutes + ":" + String(secs).padStart(2, "0");
}

// Кнопка PLAY

function updatePlayButton() {
    if (music.paused) {
        playBtn.textContent = "▶";
        statusText.textContent = "STOP";
        musicBox.classList.remove("playing");
    } else {
        playBtn.textContent = "Ⅱ";
        statusText.textContent = "PLAYING";
        musicBox.classList.add("playing");
    }

    renderTracks();
}

// Завантаження треку

function loadTrack(index) {
    if (index < 0 || index >= tracks.length) return;

    currentTrack = index;

    music.pause();
    music.src = tracks[index].src;

    trackName.textContent = tracks[index].name;

    progress.value = 0;
    currentTimeText.textContent = "0:00";
    durationText.textContent = "0:00";

    music.load();

    updatePlayButton();
}

// Відтворення

async function toggleMusic() {
    if (music.paused) {
        try {
            await music.play();
        } catch (error) {
            statusText.textContent = "Не вдалося відтворити трек";
        }
    } else {
        music.pause();
    }

    updatePlayButton();
}

// Наступний трек

function nextTrack() {
    const next = (currentTrack + 1) % tracks.length;

    loadTrack(next);
    music.play().then(updatePlayButton).catch(() => {
        statusText.textContent = "Помилка відтворення";
    });
}

// Попередній трек

function prevTrack() {
    const previous =
        (currentTrack - 1 + tracks.length) % tracks.length;

    loadTrack(previous);

    music.play().then(updatePlayButton).catch(() => {
        statusText.textContent = "Помилка відтворення";
    });
}

// ПОШУК ТРЕКІВ

function renderTracks() {
    const query = search.value.toLowerCase().trim();

    const filteredTracks = tracks
        .map((track, index) => ({ ...track, index }))
        .filter(track =>
            track.name.toLowerCase().includes(query)
        );

    trackList.replaceChildren();

    trackCount.textContent =
        filteredTracks.length + " / " + tracks.length;

    noResults.hidden = filteredTracks.length !== 0;

    filteredTracks.forEach(track => {
        const item = document.createElement("div");
        item.className = "track-item";

        if (track.index === currentTrack) {
            item.classList.add("current");
        }

        const number = document.createElement("span");
        number.className = "track-number";
        number.textContent = String(track.index + 1).padStart(2, "0");

        const info = document.createElement("div");
        info.className = "track-info";

        const name = document.createElement("strong");
        name.textContent = track.name;

        const subtitle = document.createElement("small");
        subtitle.textContent =
            track.index === currentTrack ? "Зараз вибрано" : "VOID MUSIC";

        info.append(name, subtitle);

        const icon = document.createElement("span");
        icon.className = "track-play";
        icon.textContent =
            track.index === currentTrack && !music.paused ? "Ⅱ" : "▶";

        item.append(number, info, icon);

        item.addEventListener("click", () => {
            if (currentTrack === track.index && !music.paused) {
                music.pause();
                updatePlayButton();
            } else {
                loadTrack(track.index);

                music.play().then(updatePlayButton).catch(() => {
                    statusText.textContent = "Не вдалося відтворити трек";
                });
            }
        });

        trackList.appendChild(item);
    });
}

search.addEventListener("input", renderTracks);

// Гучність

volume.addEventListener("input", () => {
    music.volume = Number(volume.value);

    if (music.volume > 0) {
        music.muted = false;
        muteBtn.textContent = "🔊";
    }
});

// Вимкнення звуку

function toggleMute() {
    music.muted = !music.muted;
    muteBtn.textContent = music.muted ? "🔇" : "🔊";
}

// Тривалість

music.addEventListener("loadedmetadata", () => {
    durationText.textContent = formatTime(music.duration);
});

// Оновлення перемотування

music.addEventListener("timeupdate", () => {
    if (
        !isSeeking &&
        Number.isFinite(music.duration) &&
        music.duration > 0
    ) {
        progress.value =
            (music.currentTime / music.duration) * 1000;

        currentTimeText.textContent =
            formatTime(music.currentTime);
    }
});

// Перемотування

progress.addEventListener("input", () => {
    isSeeking = true;

    if (Number.isFinite(music.duration)) {
        const newTime =
            (Number(progress.value) / 1000) * music.duration;

        currentTimeText.textContent = formatTime(newTime);
    }
});

progress.addEventListener("change", () => {
    if (Number.isFinite(music.duration)) {
        music.currentTime =
            (Number(progress.value) / 1000) * music.duration;
    }

    isSeeking = false;
});

// Автоматичне перемикання

music.addEventListener("ended", nextTrack);

// Помилки

music.addEventListener("error", () => {
    statusText.textContent = "Помилка завантаження музики";
    updatePlayButton();
});

music.addEventListener("play", updatePlayButton);
music.addEventListener("pause", updatePlayButton);

// Кнопки

playBtn.addEventListener("click", toggleMusic);
nextBtn.addEventListener("click", nextTrack);
prevBtn.addEventListener("click", prevTrack);
muteBtn.addEventListener("click", toggleMute);

// Вкладки

const tabs = document.querySelectorAll(".tab");
const tabContents = document.querySelectorAll(".tab-content");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(item => item.classList.remove("active"));
        tabContents.forEach(item => item.classList.remove("active"));

        tab.classList.add("active");

        document
            .getElementById(tab.dataset.tab)
            .classList.add("active");
    });
});

// ПОШУК SOUNDCLOUD

const scForm = document.getElementById("sc-form");
const scSearch = document.getElementById("sc-search");
const scResults = document.getElementById("sc-results");

scForm.addEventListener("submit", event => {
    event.preventDefault();

    const query = scSearch.value.trim();

    if (!query) return;

    const url =
        "https://soundcloud.com/search?q=" +
        encodeURIComponent(query);

    const link = document.createElement("a");

    link.className = "sc-result";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "♫ Відкрити результати: " + query;

    scResults.replaceChildren(link);
});

// Запуск

loadTrack(0);
renderTracks();
