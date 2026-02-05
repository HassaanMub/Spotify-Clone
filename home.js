//Search bar hover
const searchIcon = document.getElementById("search-icon");
const searchI = searchIcon.querySelector("i");
const searchInput = document.getElementById("searchbar-input");
const browseIcon = document.getElementById("browse-icon");
const browseI = browseIcon.querySelector("i");
searchInput.addEventListener("mouseenter", () => {
    searchIcon.style.border = "1px solid white";
    searchIcon.style.borderRight = "1px solid transparent";
    searchIcon.style.backgroundColor = "rgba(60,60,60)";
    searchI.style.transform = "scale(1.15)";
    searchInput.style.borderTop = "1px solid white";
    searchInput.style.borderBottom = "1px solid white";
    searchInput.style.backgroundColor = "rgba(60,60,60)";
    browseIcon.style.border = "1px solid white";
    browseIcon.style.borderLeft = "1px solid transparent";
    browseIcon.style.backgroundColor = "rgba(60,60,60)";
    browseI.style.transform = "scale(1.125)";
});
searchInput.addEventListener("mouseleave", () => {
    searchIcon.style.border = "1px solid transparent";
    searchIcon.style.backgroundColor = "rgba(50,50,50)";
    searchI.style.transform = "scale(1)";
    searchInput.style.border = "1px solid transparent";
    searchInput.style.backgroundColor = "rgba(50,50,50)";
    browseIcon.style.border = "1px solid transparent";
    browseIcon.style.backgroundColor = "rgba(50,50,50)";
    browseI.style.transform = "scale(1)";
});
//Scroll down header shadow library col
const stickyBarLibrary = document.getElementById("stickyheader");
const libraryBar = document.getElementById("libraries");
libraryBar.addEventListener("scroll", () => {
    if (libraryBar.scrollTop > 0) {
        stickyBarLibrary.style.boxShadow = "0 4px 15px rgba(0,0,0,0.6)";
        stickyBarLibrary.style.zIndex = "10";
    } else {
        stickyBarLibrary.style.boxShadow = "none";
        stickyBarLibrary.style.zIndex = "0";
    }
});
//library col scrollbar hvoer
const libraryCol = document.querySelector(".library");
let hideTimeout;
libraryCol.addEventListener("mouseenter", () => {
    clearTimeout(hideTimeout);
    libraryBar.classList.add("active");
});
libraryCol.addEventListener("mouseleave", () => {
    hideTimeout = setTimeout(() => {
        libraryBar.classList.remove("active");
    }, 1000);
});
//Install app hover
const instAppDiv = document.querySelector(".inst-app");
const installText = instAppDiv.querySelector("span");
const downArrow = document.querySelector(".download-arrow");
const downArrowIcon = downArrow.querySelector("i");
instAppDiv.addEventListener("mouseenter", () => {
    instAppDiv.style.transform = "scale(1.05)";
    instAppDiv.style.cursor = "pointer";
    installText.style.color = "white";
    installText.style.textDecoration = "underline";
    downArrowIcon.style.color = "white";
});
instAppDiv.addEventListener("mouseleave", () => {
    instAppDiv.style.transform = "scale(1)";
    installText.style.color = "rgb(163,163,163)";
    installText.style.textDecoration = "none";
    downArrowIcon.style.color = "rgb(163,163,163)";
});
//Explore prem btn hover
const expBtn = document.querySelector(".explore-prem");
expBtn.addEventListener("mouseenter", () => {
    expBtn.style.transform = "scale(1.05)";
    expBtn.style.cursor = "pointer";
});
expBtn.addEventListener("mouseleave", () => {
    expBtn.style.transform = "scale(1)";
});
//pages arr
const usrname = "Hassaan";
const defaultPages = [
    {
        id: "playlist-1",
        name: "Liked Songs",
        public: false,
        cover: "",
        creator: usrname,
        songs: []
    }
];
let pages = JSON.parse(localStorage.getItem("pages")) || defaultPages;
let playlistCounter = pages.reduce((max, p) => {
    const match = p.id.match(/playlist-(\d+)/);
    return match ? Math.max(max, parseInt(match[1])) : max;
}, 0);
//Dom Ref
const createPlaylistBtn = document.getElementById("create-btn");
const libraryContainer = document.getElementById("libraries");
const homepage = document.getElementById("homepage");
const playlistCol = document.querySelector(".playlist");
const dropdownMenu = document.getElementById("dropdown-menu");
const editToastOverlay = document.getElementById("edit-toast-overlay");
const deleteToastOverlay = document.getElementById("delete-toast-overlay");
let currentEditingPlaylistId = null;
const homepageLibraryGrid = document.getElementById("homepage-libraries");
const playlistColorCache = {};
//Time duration conversion
function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" + secs : secs}`;
}
//homepage grid
function renderHomepageGrid() {
    homepageLibraryGrid.innerHTML = "";
    pages.forEach(c => {
        let picHTML = "";
        if (c.id === "playlist-1") {
            picHTML = `<div id="liked-songs-pic1"><span>&#10084;</span></div>`;
        } else if (c.cover) {
            picHTML = `<div id="library-songs-pic1"><img src="${c.cover}" alt="${c.name} cover"></div>`;
        } else {
            picHTML = `<div id="library-songs-pic1"><div id="default-library-pic1"><i class="fa-solid fa-music"></i></div></div>`;
        }
        homepageLibraryGrid.innerHTML += `
            <div class="homepage-librarylist-grid" data-playlist-id="${c.id}">
                <div class="homepage-library-grid-leftshelf">
                    ${picHTML}
                    <span class="grid-library-id">${c.name}</span>
                </div>
                <div class="homepage-library-grid-rightshelf"><i class="fa-solid fa-play"></i></div>
            </div>`;
    });
    const homepageLibrariesGrid = document.querySelectorAll(".homepage-librarylist-grid");
    homepageLibrariesGrid.forEach(card => {
        const playBtn = card.querySelector(".homepage-library-grid-rightshelf");
        const playlistId = card.dataset.playlistId;
        const playlist = pages.find(p => p.id === playlistId);
        if (playlist) {
            cachePlaylistColor(playlist);
        }
        card.addEventListener("mouseenter", async () => {
            playBtn.classList.add("hovered");
            const color = await getPlaylistColor(playlistId);
            applyHomepageGradient(color);
        });
        card.addEventListener("mouseleave", () => {
            playBtn.classList.remove("hovered");
            resetHomepageGradient();
        });
        card.addEventListener("click", () => {
            openPlaylist(playlistId);
        });
    });
}
//homepage bg gradient hover
async function cachePlaylistColor(playlist) {
    if (playlistColorCache[playlist.id]) return;
    
    if (playlist.id === "playlist-1") {
        // Liked Songs - use purple
        playlistColorCache[playlist.id] = { r: 107, g: 78, b: 180 };
        return;
    } else if (playlist.cover) {
        const color = await extractDominantColor(playlist.cover);
        playlistColorCache[playlist.id] = color;
    } else {
        // Default gray for no cover
        playlistColorCache[playlist.id] = { r: 83, g: 83, b: 83 };
    }
}
async function getPlaylistColor(playlistId) {
    if (playlistColorCache[playlistId]) {
        return playlistColorCache[playlistId];
    }
    
    const playlist = pages.find(p => p.id === playlistId);
    if (playlist) {
        await cachePlaylistColor(playlist);
        return playlistColorCache[playlistId];
    }
    
    return { r: 83, g: 83, b: 83 }; // Default gray
}
function applyHomepageGradient(color) {
    const homepageEl = document.getElementById("homepage");
    if (!homepageEl) return;
    
    homepageEl.style.background = `linear-gradient(180deg, 
        rgba(${color.r}, ${color.g}, ${color.b}, 0.6) 0px, 
        rgb(30, 30, 30) 300px)`;
}
function resetHomepageGradient() {
    const homepageEl = document.getElementById("homepage");
    if (!homepageEl) return;
    
    homepageEl.style.background = "linear-gradient(180deg, rgba(107, 78, 180, 0.6) 0px, rgb(30, 30, 30) 300px)";
}
//rendering songs
function renderSongs(songs, containerId) {
    const container = containerId === "playlist-1"
        ? document.querySelector("#playlist-1 .songs-list-main")
        : document.querySelector(`#${containerId} .songs-list`);
    if (!container) return;
    container.innerHTML = "";
    songs.forEach((song, index) => {
        const isLiked = isSongInPlaylist(song.id, "playlist-1");
        const likedClass = isLiked ? "liked" : "";
        const likedIcon = isLiked ? "fa-check" : "fa-plus";
        const songData = {
            id: song.id,
            title: song.title,
            artist: song.artist,
            album: song.album || '',
            cover: song.cover || '',
            duration: song.duration,
            preview: song.preview || ''
        };
        const card = document.createElement("div");
        card.className = "song-card-main";
        card.dataset.trackInfo = JSON.stringify(songData);
        card.innerHTML = `
            <div class="song-card-main-left">
                <div class="song-number-container">
                    <span class="song-number">${index + 1}</span>
                    <span class="song-number-play">▶</span>
                </div>
                <div class="song-pic-main">
                    <img src="${song.cover || 'https://via.placeholder.com/55'}">
                </div>
                <div class="song-details-main">
                    <span class="song-name-main">${song.title}</span>
                    <span class="song-auth-main">${song.artist}</span>
                </div>
            </div>
            <div class="song-card-main-right">
                <div class="song-card-actions">
                    <div class="song-add-btn ${likedClass}" title="${isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}">
                        <i class="fa-solid ${likedIcon}"></i>
                    </div>
                    <span class="song-options-btn" title="More options">•••</span>
                </div>
                <span class="song-time-main">${formatDuration(song.duration)}</span>
            </div>
        `;
        container.appendChild(card);
    });
    attachPlaylistSongCardListeners(container, containerId);
}
//Attach playlist song card
function attachPlaylistSongCardListeners(container, playlistId = null) {
    const songCards = container.querySelectorAll(".song-card-main");
    songCards.forEach((card, index) => {
        if (card.dataset.listenersAttached === "true") return;
        card.dataset.listenersAttached = "true";
        const addBtn = card.querySelector(".song-add-btn");
        const optionsBtn = card.querySelector(".song-options-btn");
        const getSongData = () => {
            try {
                return JSON.parse(card.dataset.trackInfo);
            } catch {
                return null;
            }
        };
        card.addEventListener("click", (e) => {
            if (e.target.closest(".song-add-btn") || e.target.closest(".song-options-btn")) {
                return;
            }
            const songData = getSongData();
            if (songData && songData.preview) {
                playSong(songData, playlistId, index);
            }
        });
        if (addBtn) {
            addBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const songData = getSongData();
                if (songData) {
                    toggleLikedSong(songData, addBtn);
                }
            });
        }
        if (optionsBtn) {
            optionsBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const songData = getSongData();
                if (songData) {
                    showSongDropdown(songData, card, optionsBtn);
                }
            });
        }
    });
}
//render Liked songs
function loadLikedSongs() {
    const liked = pages.find(p => p.id === "playlist-1");
    if (!liked) return;
    renderSongs(liked.songs, "playlist-1");
    const songCountEl = document.getElementById("playlist-song-quantity");
    if (songCountEl) {
        songCountEl.textContent = `• ${liked.songs.length} songs`;
    }
}
//render playlist in lib col
function renderLibraries() {
    libraryContainer.innerHTML = "";
    pages.forEach(pl => {
        const card = document.createElement("div");
        card.className = "library-card";
        card.dataset.page = pl.id;
        let picHTML = "";
        if (pl.id === "playlist-1") {
            picHTML = `<div id="liked-songs-pic">&#10084;</div>`;
        } else if (pl.cover) {
            picHTML = `<div id="library-songs-pic"><img src="${pl.cover}"></div>`;
        } else {
            picHTML = `
                <div id="library-songs-pic">
                    <div id="default-library-pic">
                        <i class="fa-solid fa-music"></i>
                    </div>
                </div>`;
        }
        card.innerHTML = `
            <div id="right-shelf-library">
                ${picHTML}
                <div id="library-details">
                    <span class="liked-songs-text">${pl.name}</span>
                    <span id="liked-songs-details">
                        <i class="fa-solid fa-thumbtack"></i>
                        Playlist • ${pl.songs.length} songs
                    </span>
                </div>
            </div>
            <div id="left-shelf-library">
                <i class="fa-solid fa-volume-high" id="vol-library-icon"></i>
            </div>
        `;
        libraryContainer.appendChild(card);
    });
}
function renderPages(page) {
    if (page.id === "playlist-1") return;
    if (document.getElementById(page.id)) {
        updatePageDisplay(page);
        return;
    }
    let picHTML = "";
    if (page.cover) {
        picHTML = `<img src="${page.cover}">`;
    } else {
        picHTML = `<i class="fa-solid fa-music page-pic-default"></i>`;
    }
    const newPageHTML = `
        <div class="playlist-pages" id="${page.id}" style="display: none;">
            <div class="page-head">
                <div class="page-pic">${picHTML}</div>
                <div class="page-head-details">
                    <span class="page-head-playlistType">${page.public ? 'Public' : 'Private'} Playlist</span>
                    <b class="page-head-playlistName">${page.name}</b>
                    <span>${usrname}</span>
                </div>
            </div>
            <div class="songs-list-options">
                <div class="page-options">
                    <div class="page-left-shelf">
                        <div id="pause-play"><i class="fa-solid fa-play"></i></div>
                        <div class="container-shuffleIcon"><i class="fa-solid fa-shuffle" id="shuffle-icon"></i></div>
                        <i class="fa-regular fa-circle-down" id="download-icon"></i>
                        <span class="playlist-options-deleteEdit" data-playlist-id="${page.id}">• • •</span>
                    </div>
                    <div id="right-shelf">
                        <span>List</span>
                        <i class="fa-solid fa-list-ul"></i>
                    </div>
                </div>
                <div id="title-bar">
                    <div id="title-bar-options">
                        <div id="options-title-bar-left">
                            <span>#</span>
                            <span>Title</span>
                        </div>
                        <div id="options-title-bar-right">
                            <i class="fa-regular fa-clock" id="stopwatch-icon"></i>
                        </div>
                    </div>
                    <div id="title-bar-line"></div>
                </div>
                <div class="songs-list"></div>
            </div>
        </div>`;
    playlistCol.insertAdjacentHTML('beforeend', newPageHTML);
    attachShuffleListeners();
    attachDropdownListeners();
}
//udpate playlist
function updatePageDisplay(page) {
    const pageDiv = document.getElementById(page.id);
    if (!pageDiv) return;
    const nameEl = pageDiv.querySelector(".page-head-playlistName");
    const typeEl = pageDiv.querySelector(".page-head-playlistType");
    const picContainer = pageDiv.querySelector(".page-pic");
    if (nameEl) nameEl.textContent = page.name;
    if (typeEl) typeEl.textContent = `${page.public ? 'Public' : 'Private'} Playlist`;
    if (picContainer) {
        if (page.cover) {
            picContainer.innerHTML = `<img src="${page.cover}">`;
        } else {
            picContainer.innerHTML = `<i class="fa-solid fa-music page-pic-default"></i>`;
        }
    }
}
//initialize pages
function initializeAllPages() {
    pages.forEach(page => {
        renderPages(page);
    });
}
//create playlist
createPlaylistBtn.addEventListener("click", () => {
    playlistCounter++;
    const newPage = {
        id: `playlist-${playlistCounter}`,
        name: `My Playlist #${playlistCounter}`,
        public: true,
        cover: "",
        creator: usrname,
        songs: []
    };
    pages.push(newPage);
    localStorage.setItem("pages", JSON.stringify(pages));
    renderLibraries();
    renderPages(newPage);
    renderHomepageGrid();
    openPlaylist(newPage.id);
});
//Display playlist
function openPlaylist(playlistId) {
    homepage.style.display = "none";
    const searchInputEl = document.getElementById("searchbar-input");
    if (searchInputEl) searchInputEl.value = "";
    const allPages = document.querySelectorAll(".playlist > div[id^='playlist-']");
    allPages.forEach(p => p.style.display = "none");
    document.querySelectorAll(".library-card").forEach(c => {
        c.classList.remove("active");
        const textEl = c.querySelector(".liked-songs-text");
        if (textEl) textEl.classList.remove("active");
    });
    const pageDiv = document.getElementById(playlistId);
    if (pageDiv) {
        pageDiv.style.display = "flex";
    }
    const activeCard = document.querySelector(`.library-card[data-page="${playlistId}"]`);
    if (activeCard) {
        activeCard.classList.add("active");
        const textEl = activeCard.querySelector(".liked-songs-text");
        if (textEl) textEl.classList.add("active");
    }
    const pageData = pages.find(p => p.id === playlistId);
    if (pageData) {
        renderSongs(pageData.songs, playlistId);
    }
    updatePlaylistColors(playlistId);
}
//Lib card click active state
libraryContainer.addEventListener("click", e => {
    const card = e.target.closest(".library-card");
    if (!card) return;
    const playlistId = card.dataset.page;
    openPlaylist(playlistId);
});
//show homepage
function showHomepage(clearSearch = false) {
    const allPages = document.querySelectorAll(".playlist > div[id^='playlist-']");
    allPages.forEach(p => p.style.display = "none");
    document.querySelectorAll(".library-card").forEach(c => {
        c.classList.remove("active");
        const textEl = c.querySelector(".liked-songs-text");
        if (textEl) textEl.classList.remove("active");
    });
    homepage.style.display = "block";
    const searchInputEl = document.getElementById("searchbar-input");
    const homepageDefaultEl = document.getElementById("homepage-default");
    const searchResultsEl = document.getElementById("search-results");
    if (clearSearch) {
        if (searchInputEl) searchInputEl.value = "";
        if (homepageDefaultEl) homepageDefaultEl.style.display = "block";
        if (searchResultsEl) searchResultsEl.style.display = "none";
        homepage.classList.remove("search-active");
    } else {
        const searchQuery = searchInputEl?.value?.trim();
        if (homepageDefaultEl && searchResultsEl) {
            if (!searchQuery) {
                homepageDefaultEl.style.display = "block";
                searchResultsEl.style.display = "none";
                homepage.classList.remove("search-active");
            }
        }
    }
}
// Clicking house icon or logo clears search and goes to default homepage
document.getElementById("house-icon").addEventListener("click", () => showHomepage(true));
document.getElementById("spotify-logo").addEventListener("click", () => showHomepage(true));
//Shuffle icon
function attachShuffleListeners() {
    const shuffleIcons = document.querySelectorAll("#shuffle-icon");
    shuffleIcons.forEach(icon => {
        if (icon.dataset.listenerAttached === "true") return;
        
        icon.dataset.listenerAttached = "true";
        icon.addEventListener("click", (e) => {
            e.stopPropagation();
            icon.classList.toggle("active");
        });
    });
}
//Dropdown delete or edit
function attachDropdownListeners() {
    const deleteEditBtns = document.querySelectorAll(".playlist-options-deleteEdit");
    deleteEditBtns.forEach(btn => {
        if (btn.dataset.listenerAttached === "true") return;
        btn.dataset.listenerAttached = "true";
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const rect = btn.getBoundingClientRect();
            dropdownMenu.style.display = "block";
            dropdownMenu.style.left = `${rect.left}px`;
            dropdownMenu.style.top = `${rect.bottom + 5}px`;
            currentEditingPlaylistId = btn.dataset.playlistId;
            console.log("Current editing playlist:", currentEditingPlaylistId);
        });
    });
}
// Close dropdown when clicking outside
document.addEventListener("click", (e) => {
    if (!e.target.closest(".playlist-options-deleteEdit") && !e.target.closest("#dropdown-menu")) {
        dropdownMenu.style.display = "none";
    }
});
//Edit playlist
document.getElementById("edit-option").addEventListener("click", () => {
    dropdownMenu.style.display = "none";
    const playlist = pages.find(p => p.id === currentEditingPlaylistId);
    if (!playlist) return;
    document.getElementById("edit-playlist-name").value = playlist.name;
    document.getElementById("edit-playlist-type").value = playlist.public.toString();
    const previewImg = document.getElementById("preview-image");
    const previewDefault = document.getElementById("preview-default");
    if (playlist.cover) {
        previewImg.src = playlist.cover;
        previewImg.classList.add("show");
        previewDefault.classList.add("hide");
    } else {
        previewImg.classList.remove("show");
        previewDefault.classList.remove("hide");
    }
    editToastOverlay.style.display = "flex";
});
//Del playlist
document.getElementById("delete-option").addEventListener("click", () => {
    dropdownMenu.style.display = "none";
    deleteToastOverlay.style.display = "flex";
});
document.getElementById("close-edit-toast").addEventListener("click", () => {
    editToastOverlay.style.display = "none";
});
document.getElementById("cancel-delete-btn").addEventListener("click", () => {
    deleteToastOverlay.style.display = "none";
});
document.getElementById("edit-playlist-picture").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (file) {
        const previewImg = document.getElementById("preview-image");
        const previewDefault = document.getElementById("preview-default");
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        console.log(`Original file size: ${fileSizeMB}MB`);
        if (file.size > 10 * 1024 * 1024) {
            console.log("Large file detected - will be compressed");
        }
        try {
            previewDefault.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            previewDefault.classList.remove("hide");
            previewImg.classList.remove("show");
            const resizedImage = await resizeImage(file, 400, 400, 0.8);
            previewImg.src = resizedImage;
            previewImg.classList.add("show");
            previewDefault.classList.add("hide");
            previewDefault.innerHTML = '<i class="fa-solid fa-music"></i>';
        } catch (error) {
            console.error("Error previewing image:", error);
            previewDefault.innerHTML = '<i class="fa-solid fa-music"></i>';
            alert("Failed to load image preview");
        }
    }
});
//Save playlist
document.getElementById("save-playlist-btn").addEventListener("click", async () => {
    console.log("Save button clicked, editing:", currentEditingPlaylistId);
    const newName = document.getElementById("edit-playlist-name").value.trim();
    const newType = document.getElementById("edit-playlist-type").value === "true";
    const fileInput = document.getElementById("edit-playlist-picture");
    if (!newName) {
        alert("Playlist name cannot be empty!");
        return;
    }
    if (!currentEditingPlaylistId) {
        alert("Error: No playlist selected for editing!");
        return;
    }
    const playlist = pages.find(p => p.id === currentEditingPlaylistId);
    if (!playlist) {
        alert("Error: Playlist not found!");
        return;
    }
    playlist.name = newName;
    playlist.public = newType;
    if (fileInput.files[0]) {
        try {
            const saveBtn = document.getElementById("save-playlist-btn");
            const originalText = saveBtn.textContent;
            saveBtn.textContent = "Processing...";
            saveBtn.disabled = true;
            const resizedImage = await resizeImage(fileInput.files[0], 400, 400, 0.8);
            playlist.cover = resizedImage;
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
            saveAndUpdate();
        } catch (error) {
            console.error("Error processing image:", error);
            alert("Failed to process image. Please try a different file.");
            return;
        }
    } else {
        saveAndUpdate();
    }
    function saveAndUpdate() {
        try {
            localStorage.setItem("pages", JSON.stringify(pages));
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                alert("Storage limit exceeded! Try using a smaller image or delete some playlists.");
                return;
            }
            throw e;
        }
        updatePageDisplay(playlist);
        renderLibraries();
        renderHomepageGrid();
        editToastOverlay.style.display = "none";
        fileInput.value = "";
        openPlaylist(currentEditingPlaylistId);
        updatePlaylistColors(currentEditingPlaylistId);
        delete playlistColorCache[currentEditingPlaylistId];
        cachePlaylistColor(playlist);
    }
});
//Confirm delete
document.getElementById("confirm-delete-btn").addEventListener("click", () => {
    const index = pages.findIndex(p => p.id === currentEditingPlaylistId);
    if (index > -1 && currentEditingPlaylistId !== "playlist-1") {
        pages.splice(index, 1);
        localStorage.setItem("pages", JSON.stringify(pages));
        const pageDiv = document.getElementById(currentEditingPlaylistId);
        if (pageDiv) pageDiv.remove();
        renderLibraries();
        renderHomepageGrid();
        deleteToastOverlay.style.display = "none";
        showHomepage();
    }
});
editToastOverlay.addEventListener("click", (e) => {
    if (e.target === editToastOverlay) {
        editToastOverlay.style.display = "none";
    }
});
deleteToastOverlay.addEventListener("click", (e) => {
    if (e.target === deleteToastOverlay) {
        deleteToastOverlay.style.display = "none";
    }
});
//image resizer
function resizeImage(file, maxWidth = 400, maxHeight = 400, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }
                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                const resizedBase64 = canvas.toDataURL("image/jpeg", quality);
                console.log(`Image resized: ${img.width}x${img.height} → ${width}x${height}`);
                console.log(`Size: ~${Math.round(resizedBase64.length / 1024)}KB`);
                resolve(resizedBase64);
            };
            img.onerror = () => reject(new Error("Failed to load image"));
            img.src = e.target.result;
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
    });
}
//Extract color from image
function extractDominantColor(imageUrl) {
    return new Promise((resolve, reject) => {
        const defaultColor = { r: 83, g: 83, b: 83 };
        if (!imageUrl) {
            resolve(defaultColor);
            return;
        }
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = function() {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                const sampleSize = 50;
                canvas.width = sampleSize;
                canvas.height = sampleSize;
                ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
                const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
                const pixels = imageData.data;
                let r = 0, g = 0, b = 0;
                let count = 0;
                for (let i = 0; i < pixels.length; i += 16) {
                    const red = pixels[i];
                    const green = pixels[i + 1];
                    const blue = pixels[i + 2];
                    const alpha = pixels[i + 3];
                    if (alpha < 128) continue;
                    const brightness = (red + green + blue) / 3;
                    if (brightness < 20 || brightness > 235) continue;
                    r += red;
                    g += green;
                    b += blue;
                    count++;
                }
                if (count === 0) {
                    resolve(defaultColor);
                    return;
                }
                r = Math.round(r / count);
                g = Math.round(g / count);
                b = Math.round(b / count);
                const max = Math.max(r, g, b);
                const boost = 1.2;
                if (max > 0) {
                    r = Math.min(255, Math.round(r * boost));
                    g = Math.min(255, Math.round(g * boost));
                    b = Math.min(255, Math.round(b * boost));
                }
                resolve({ r, g, b });
            } catch (error) {
                console.log("Color extraction failed:", error);
                resolve(defaultColor);
            }
        };
        img.onerror = function() {
            console.log("Image load failed for color extraction");
            resolve(defaultColor);
        };
        img.src = imageUrl;
    });
}
//Gradient on BG
function applyGradientToPage(playlistId, color) {
    const pageDiv = document.getElementById(playlistId);
    if (!pageDiv) return;
    const header = pageDiv.querySelector(".page-head");
    const songsSection = pageDiv.querySelector(".songs-list-options");
    if (header) {
        const darkR = Math.round(color.r * 0.3);
        const darkG = Math.round(color.g * 0.3);
        const darkB = Math.round(color.b * 0.3);
        header.style.background = `linear-gradient(180deg, rgb(${color.r}, ${color.g}, ${color.b}) 0%, rgb(${darkR}, ${darkG}, ${darkB}) 100%)`;
    }
    if (songsSection) {
        const darkR = Math.round(color.r * 0.15);
        const darkG = Math.round(color.g * 0.15);
        const darkB = Math.round(color.b * 0.15);
        songsSection.style.background = `linear-gradient(180deg, rgb(${darkR}, ${darkG}, ${darkB}) 0px, rgb(30, 30, 30) 300px)`;
    }
}
async function updatePlaylistColors(playlistId) {
    if (playlistId === "playlist-1") return;
    const playlist = pages.find(p => p.id === playlistId);
    if (!playlist) return;
    const color = await extractDominantColor(playlist.cover);
    applyGradientToPage(playlistId, color);
}
function initializeAllPages() {
    pages.forEach(page => {
        renderPages(page);
    });
}
async function initializeAllColors() {
    for (const page of pages) {
        if (page.id !== "playlist-1" && page.cover) {
            await updatePlaylistColors(page.id);
        }
    }
}
//Search
const searchInputField = document.getElementById("searchbar-input");
const homepageDefault = document.getElementById("homepage-default");
const searchResultsView = document.getElementById("search-results");
const topResultCard = document.getElementById("top-result-card");
const songsGrid = document.getElementById("songs-grid");
const artistsScroll = document.getElementById("artists-scroll");
const albumsScroll = document.getElementById("albums-scroll");
let searchTimeout;
const DEEZER_SERVER = "http://localhost:3000";
searchInputField.addEventListener("input", (e) => {
    const query = e.target.value.trim();
    clearTimeout(searchTimeout);
    if (!query) {
        homepageDefault.style.display = "block";
        searchResultsView.style.display = "none";
        homepage.classList.remove("search-active");
        return;
    }
    searchTimeout = setTimeout(() => {
        performSearch(query);
    }, 300);
});
// Handle Enter key
searchInputField.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const query = e.target.value.trim();
        if (query) {
            clearTimeout(searchTimeout);
            performSearch(query);
        }
    }
});
// Main search function
async function performSearch(query) {
    showHomepage();
    homepage.classList.add("search-active");
    homepageDefault.style.display = "none";
    searchResultsView.style.display = "block";
    try {
        const response = await fetch(`${DEEZER_SERVER}/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (!data.data || data.data.length === 0) {
            showNoResults(query);
            return;
        }
        const tracks = data.data;
        const artistsMap = new Map();
        const albumsMap = new Map();
        tracks.forEach(track => {
            if (track.artist && !artistsMap.has(track.artist.id)) {
                artistsMap.set(track.artist.id, track.artist);
            }
            if (track.album && !albumsMap.has(track.album.id)) {
                albumsMap.set(track.album.id, {
                    ...track.album,
                    artist: track.artist
                });
            }
        });
        const artists = Array.from(artistsMap.values());
        const albums = Array.from(albumsMap.values());
        const topResult = determineTopResult(tracks[0], artists[0], query);
        renderTopResult(topResult);
        renderSearchSongs(tracks.slice(0, 4));
        renderArtists(artists);
        renderAlbums(albums);
    } catch (error) {
        console.error("Search error:", error);
        showSearchError();
    }
}
// Determine what the top result should be
function determineTopResult(topTrack, topArtist, query) {
    const queryLower = query.toLowerCase();
    if (topArtist && topArtist.name.toLowerCase().includes(queryLower)) {
        const artistNameLower = topArtist.name.toLowerCase();
        if (artistNameLower.startsWith(queryLower) || queryLower.startsWith(artistNameLower)) {
            return { type: 'artist', data: topArtist };
        }
    }
    return { type: 'track', data: topTrack };
}
// Render Top Result
function renderTopResult(result) {
    const { type, data } = result;
    let imageUrl, name, subInfo, imageClass;
    if (type === 'artist') {
        imageUrl = data.picture_medium || data.picture;
        name = data.name;
        subInfo = '';
        imageClass = 'artist';
    } else if (type === 'album') {
        imageUrl = data.cover_medium || data.cover;
        name = data.title;
        subInfo = data.artist ? data.artist.name : '';
        imageClass = 'album';
    } else {
        // track
        imageUrl = data.album?.cover_medium || data.album?.cover;
        name = data.title;
        subInfo = data.artist?.name || '';
        imageClass = 'song';
    }
    topResultCard.innerHTML = `
        <div class="top-result-card" data-type="${type}" data-id="${data.id}">
            <img src="${imageUrl}" alt="${name}" class="top-result-image ${imageClass}">
            <div class="top-result-name" title="${name}">${name}</div>
            ${subInfo ? `<div class="top-result-artist">${subInfo}</div>` : ''}
            <span class="top-result-type">${type}</span>
            <div class="top-result-play-btn">
                <i class="fa-solid fa-play"></i>
            </div>
        </div>
    `;
}
// Render Songs Grid
function renderSearchSongs(tracks) {
    songsGrid.innerHTML = "";
    tracks.forEach(track => {
        const duration = formatDuration(track.duration);
        const songCard = document.createElement("div");
        songCard.className = "search-song-card";
        songCard.dataset.trackId = track.id;
        songCard.dataset.preview = track.preview || "";
        const trackData = {
            id: track.id,
            title: track.title,
            artist: track.artist?.name || 'Unknown',
            artistId: track.artist?.id || null,
            album: track.album?.title || '',
            cover: track.album?.cover_medium || track.album?.cover_small || '',
            duration: track.duration,
            preview: track.preview || ''
        };
        songCard.dataset.trackInfo = JSON.stringify(trackData);
        const isLiked = isSongInPlaylist(track.id, "playlist-1");
        const likedClass = isLiked ? "liked" : "";
        const likedIcon = isLiked ? "fa-check" : "fa-plus";
        songCard.innerHTML = `
            <div class="search-song-left">
                <div class="search-song-image-container">
                    <img src="${track.album?.cover_small || track.album?.cover}" alt="${track.title}" class="search-song-image">
                    <div class="song-image-overlay">
                        <i class="fa-solid fa-play"></i>
                    </div>
                </div>
                <div class="search-song-info">
                    <span class="search-song-name" title="${track.title}">${track.title}</span>
                    <span class="search-song-artist" title="${track.artist?.name}">${track.artist?.name || 'Unknown'}</span>
                </div>
            </div>
            <div class="search-song-right">
                <div class="song-card-actions">
                    <div class="song-add-btn ${likedClass}" title="${isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}">
                        <i class="fa-solid ${likedIcon}"></i>
                    </div>
                    <span class="song-options-btn" title="More options">•••</span>
                </div>
                <span class="search-song-duration">${duration}</span>
            </div>
        `;
        songsGrid.appendChild(songCard);
    });
    attachSongCardListeners();
}
// Attach click to play listeners for search song cards
function attachSearchSongPlayListeners() {
    const songCards = document.querySelectorAll(".search-song-card");
    songCards.forEach(card => {
        if (card.dataset.playListenerAttached === "true") return;
        card.dataset.playListenerAttached = "true";
        card.addEventListener("click", (e) => {
            if (e.target.closest(".song-add-btn") || e.target.closest(".song-options-btn")) {
                return;
            }
            try {
                const songData = JSON.parse(card.dataset.trackInfo);
                playSong(songData);
            } catch (err) {
                console.error("Error playing song:", err);
            }
        });
    });
}
// Render Artists
function renderArtists(artists) {
    artistsScroll.innerHTML = "";
    if (artists.length === 0) {
        document.getElementById("artists-section").style.display = "none";
        return;
    }
    document.getElementById("artists-section").style.display = "block";
    artists.forEach(artist => {
        const artistCard = document.createElement("div");
        artistCard.className = "artist-card";
        artistCard.dataset.artistId = artist.id;
        artistCard.innerHTML = `
            <img src="${artist.picture_medium || artist.picture}" alt="${artist.name}" class="artist-image">
            <span class="artist-name" title="${artist.name}">${artist.name}</span>
            <span class="artist-type">Artist</span>
            <div class="artist-play-btn">
                <i class="fa-solid fa-play"></i>
            </div>
        `;
        artistsScroll.appendChild(artistCard);
    });
}
// Render Albums
function renderAlbums(albums) {
    albumsScroll.innerHTML = "";
    if (albums.length === 0) {
        document.getElementById("albums-section").style.display = "none";
        return;
    }
    document.getElementById("albums-section").style.display = "block";
    albums.forEach(album => {
        const year = album.release_date ? new Date(album.release_date).getFullYear() : '';
        const artistName = album.artist?.name || 'Unknown Artist';
        const infoText = year ? `${year} • ${artistName}` : artistName;
        const albumCard = document.createElement("div");
        albumCard.className = "album-card";
        albumCard.dataset.albumId = album.id;
        albumCard.innerHTML = `
            <img src="${album.cover_medium || album.cover}" alt="${album.title}" class="album-image">
            <span class="album-name" title="${album.title}">${album.title}</span>
            <span class="album-info" title="${infoText}">${infoText}</span>
            <div class="album-play-btn">
                <i class="fa-solid fa-play"></i>
            </div>
        `;
        albumsScroll.appendChild(albumCard);
    });
}
// Show no results message
function showNoResults(query) {
    topResultCard.innerHTML = `
        <div class="no-results">
            <h2>No results found for "${query}"</h2>
            <p>Please check your spelling or try different keywords.</p>
        </div>
    `;
    songsGrid.innerHTML = "";
    artistsScroll.innerHTML = "";
    albumsScroll.innerHTML = "";
    document.getElementById("artists-section").style.display = "none";
    document.getElementById("albums-section").style.display = "none";
}
// Show search error
function showSearchError() {
    topResultCard.innerHTML = `
        <div class="no-results">
            <h2>Something went wrong</h2>
            <p>Make sure your server is running on localhost:3000</p>
        </div>
    `;
    songsGrid.innerHTML = "";
    artistsScroll.innerHTML = "";
    albumsScroll.innerHTML = "";
    document.getElementById("artists-section").style.display = "none";
    document.getElementById("albums-section").style.display = "none";
}
//Song playlist functions
function isSongInPlaylist(songId, playlistId) {
    const playlist = pages.find(p => p.id === playlistId);
    if (!playlist) return false;
    return playlist.songs.some(s => s.id === songId);
}
function addSongToPlaylist(songData, playlistId) {
    const playlist = pages.find(p => p.id === playlistId);
    if (!playlist) return false;
    if (isSongInPlaylist(songData.id, playlistId)) {
        return false;
    }
    const song = {
        id: songData.id,
        title: songData.title,
        artist: songData.artist,
        album: songData.album,
        cover: songData.cover,
        duration: songData.duration,
        preview: songData.preview,
        addedAt: Date.now()
    };
    playlist.songs.push(song);
    localStorage.setItem("pages", JSON.stringify(pages));
    renderLibraries();
    if (playlistId === "playlist-1") {
        loadLikedSongs();
    }
    return true;
}
// Remove song from a playlist
function removeSongFromPlaylist(songId, playlistId) {
    const playlist = pages.find(p => p.id === playlistId);
    if (!playlist) return false;
    const index = playlist.songs.findIndex(s => s.id === songId);
    if (index === -1) return false;
    playlist.songs.splice(index, 1);
    localStorage.setItem("pages", JSON.stringify(pages));
    renderLibraries();
    if (playlistId === "playlist-1") {
        loadLikedSongs();
    }
    return true;
}
// Toggle song in Liked Songs
function toggleLikedSong(songData, buttonElement) {
    const isLiked = isSongInPlaylist(songData.id, "playlist-1");
    if (isLiked) {
        removeSongFromPlaylist(songData.id, "playlist-1");
        updateLikeButtonState(buttonElement, false);
        showSongToast(`Removed from Liked Songs`);
    } else {
        addSongToPlaylist(songData, "playlist-1");
        updateLikeButtonState(buttonElement, true);
        showSongToast(`Added to Liked Songs`);
    }
}
// Update the like button appearance
function updateLikeButtonState(buttonElement, isLiked) {
    if (!buttonElement) return;
    const icon = buttonElement.querySelector("i");
    if (isLiked) {
        buttonElement.classList.add("liked");
        buttonElement.title = "Remove from Liked Songs";
        if (icon) {
            icon.classList.remove("fa-plus");
            icon.classList.add("fa-check");
        }
    } else {
        buttonElement.classList.remove("liked");
        buttonElement.title = "Add to Liked Songs";
        if (icon) {
            icon.classList.remove("fa-check");
            icon.classList.add("fa-plus");
        }
    }
}
// Show toast notification
function showSongToast(message) {
    const toast = document.getElementById("song-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}
//Song dropdown & subdropdwn
const songDropdown = document.getElementById("song-dropdown");
const playlistSubdropdown = document.getElementById("playlist-subdropdown");
let currentSongData = null;
let currentSongCard = null;
function closeAllSongDropdowns() {
    songDropdown.style.display = "none";
    playlistSubdropdown.style.display = "none";
    currentSongData = null;
    currentSongCard = null;
}
// Show song dropdown menu
function showSongDropdown(songData, songCard, optionsBtn) {
    currentSongData = songData;
    currentSongCard = songCard;
    const addToLikedOption = document.getElementById("add-to-liked-option");
    const likedIcon = addToLikedOption.querySelector(".song-dropdown-icon");
    const likedText = addToLikedOption.querySelector("span");
    const isLiked = isSongInPlaylist(songData.id, "playlist-1");
    if (isLiked) {
        likedIcon.classList.add("liked");
        likedIcon.innerHTML = '<i class="fa-solid fa-check"></i>';
        likedText.textContent = "Remove from Liked Songs";
    } else {
        likedIcon.classList.remove("liked");
        likedIcon.innerHTML = '<i class="fa-solid fa-plus"></i>';
        likedText.textContent = "Add to Liked Songs";
    }
    const rect = optionsBtn.getBoundingClientRect();
    songDropdown.style.display = "block";
    songDropdown.style.left = `${rect.left - 180}px`;
    songDropdown.style.top = `${rect.bottom + 5}px`;
    playlistSubdropdown.style.display = "none";
}
//Show playlist subdropdown
function showPlaylistSubdropdown() {
    playlistSubdropdown.innerHTML = "";
    pages.forEach(playlist => {
        const item = document.createElement("div");
        item.className = "playlist-subdropdown-item";
        item.dataset.playlistId = playlist.id;
        let picHTML = "";
        if (playlist.id === "playlist-1") {
            picHTML = `<div class="liked-heart">♥</div>`;
        } else if (playlist.cover) {
            picHTML = `<img src="${playlist.cover}" alt="${playlist.name}">`;
        } else {
            picHTML = `<div class="default-playlist-icon"><i class="fa-solid fa-music"></i></div>`;
        }
        const isInPlaylist = currentSongData && isSongInPlaylist(currentSongData.id, playlist.id);
        const checkIcon = isInPlaylist ? '<i class="fa-solid fa-check check-icon"></i>' : '';
        item.innerHTML = `
            ${picHTML}
            <span>${playlist.name}</span>
            ${checkIcon}
        `;
        item.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!currentSongData) return;
            if (isInPlaylist) {
                removeSongFromPlaylist(currentSongData.id, playlist.id);
                showSongToast(`Removed from ${playlist.name}`);
            } else {
                addSongToPlaylist(currentSongData, playlist.id);
                showSongToast(`Added to ${playlist.name}`);
            }
            if (playlist.id === "playlist-1" && currentSongCard) {
                const addBtn = currentSongCard.querySelector(".song-add-btn");
                updateLikeButtonState(addBtn, !isInPlaylist);
            }
            closeAllSongDropdowns();
        });
        playlistSubdropdown.appendChild(item);
    });
    const dropdownRect = songDropdown.getBoundingClientRect();
    playlistSubdropdown.style.display = "block";
    playlistSubdropdown.style.left = `${dropdownRect.right + 5}px`;
    playlistSubdropdown.style.top = `${dropdownRect.top}px`;
}
document.getElementById("add-to-liked-option").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!currentSongData || !currentSongCard) return;
    const addBtn = currentSongCard.querySelector(".song-add-btn");
    toggleLikedSong(currentSongData, addBtn);
    closeAllSongDropdowns();
});
document.getElementById("add-to-playlist-option").addEventListener("click", (e) => {
    e.stopPropagation();
    showPlaylistSubdropdown();
});
document.addEventListener("click", (e) => {
    if (!e.target.closest("#song-dropdown") && 
        !e.target.closest("#playlist-subdropdown") && 
        !e.target.closest(".song-options-btn")) {
        closeAllSongDropdowns();
    }
});
//Sng card listener
function attachSongCardListeners() {
    const songCards = document.querySelectorAll(".search-song-card");
    songCards.forEach(card => {
        if (card.dataset.listenersAttached === "true") return;
        card.dataset.listenersAttached = "true";
        const addBtn = card.querySelector(".song-add-btn");
        const optionsBtn = card.querySelector(".song-options-btn");
        const getSongData = () => {
            try {
                return JSON.parse(card.dataset.trackInfo);
            } catch {
                return null;
            }
        };
        card.addEventListener("click", (e) => {
            if (e.target.closest(".song-add-btn") || e.target.closest(".song-options-btn")) {
                return;
            }
            const songData = getSongData();
            if (songData && songData.preview) {
                playSong(songData);
            }
        });
        if (addBtn) {
            addBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const songData = getSongData();
                if (songData) {
                    toggleLikedSong(songData, addBtn);
                }
            });
        }
        if (optionsBtn) {
            optionsBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const songData = getSongData();
                if (songData) {
                    showSongDropdown(songData, card, optionsBtn);
                }
            });
        }
    });
}
// DOMS Song details
const sdEmpty = document.getElementById("sd-empty");
const sdContent = document.getElementById("sd-content");
const sdHeaderTitle = document.getElementById("sd-header-title");
const sdAlbumImg = document.getElementById("sd-album-img");
const sdSongTitle = document.getElementById("sd-song-title");
const sdSongArtist = document.getElementById("sd-song-artist");
const sdAddBtn = document.getElementById("sd-add-btn");
const sdArtistImg = document.getElementById("sd-artist-img");
const sdArtistName = document.getElementById("sd-artist-name");
async function updateSongDetailsPanel(songData) {
if (!songData) {
    sdEmpty.style.display = "flex";
    sdContent.classList.remove("active");
    return;
}
sdEmpty.style.display = "none";
sdContent.classList.add("active");
sdHeaderTitle.textContent = songData.title;
sdHeaderTitle.title = songData.title;
sdAlbumImg.src = songData.cover || "";
sdSongTitle.textContent = songData.title;
sdSongTitle.title = songData.title;
sdSongArtist.textContent = songData.artist;
const isLiked = isSongInPlaylist(songData.id, "playlist-1");
if (isLiked) {
    sdAddBtn.classList.add("liked");
    sdAddBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
} else {
    sdAddBtn.classList.remove("liked");
    sdAddBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
}
sdArtistName.textContent = songData.artist;
//Fetch artist pic
if (songData.artistId) {
    try {
        const response = await fetch(`${DEEZER_SERVER}/artist/${songData.artistId}`);
        const artistData = await response.json();
        if (artistData.picture_xl || artistData.picture_big || artistData.picture_medium) {
            sdArtistImg.src = artistData.picture_xl || artistData.picture_big || artistData.picture_medium;
            sdArtistName.textContent = artistData.name;
        }
    } catch (err) {
        console.log("Could not fetch artist image:", err);
        sdArtistImg.src = songData.cover || "";
    }
} else {
    sdArtistImg.src = songData.cover || "";
}
}
sdAddBtn.addEventListener("click", () => {
    if (!currentSongPlaying) return;
    const isLiked = isSongInPlaylist(currentSongPlaying.id, "playlist-1");
    if (isLiked) {
        footerPlaylistDropdown.style.display = "flex";
        footerDropdownChanges = {};
        renderFooterPlaylistDropdown();
        document.getElementById("footer-done-btn").style.display = "none";
    } else {
        addSongToPlaylist(currentSongPlaying, "playlist-1");
        sdAddBtn.classList.add("liked");
        sdAddBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
        updateFooterAddBtnState();
        showSongToast("Added to Liked Songs");
    }
});
//DOM Refs
const audioPlayer = document.getElementById("audio-player");
const playPauseBtn = document.getElementById("play-pause-btn");
const playPauseIcon = document.getElementById("play-pause-icon");
const shuffleBtn = document.getElementById("shuffle-btn");
const repeatBtn = document.getElementById("repeat-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progressBar = document.getElementById("progress-bar");
const progressFill = document.getElementById("progress-fill");
const progressDot = document.getElementById("progress-dot");
const currentTimeEl = document.getElementById("current-time");
const totalTimeEl = document.getElementById("total-time");
const volumeBtn = document.getElementById("volume-btn");
const volumeIcon = document.getElementById("volume-icon");
const volumeBar = document.getElementById("volume-bar");
const volumeFill = document.getElementById("volume-fill");
const volumeDot = document.getElementById("volume-dot");
const footerSongImg = document.getElementById("footer-song-img");
const footerSongTitle = document.getElementById("footer-song-title");
const footerSongArtist = document.getElementById("footer-song-artist");
const footerAddBtn = document.getElementById("footer-add-btn");
const footerPlaylistDropdown = document.getElementById("footer-playlist-dropdown");
let currentSongPlaying = null;
let isPlaying = false;
let isMuted = false;
let previousVolume = 0.7;
let songHistory = [];
let historyIndex = -1;
let currentPlaylistId = null;
let currentSongIndex = -1;
let currentPlaylist = null;
let currentPlaylistIndex = 0;
let isShuffleOn = false;
let isRepeatOn = false;
audioPlayer.volume = 0.7;
//Time Format
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
}
function playSong(songData, playlistId = null, songIndex = -1) {
    if (!songData || !songData.preview) {
        showSongToast("No preview available for this song");
        return;
    }
    currentSongPlaying = songData;
    currentPlaylistId = playlistId;
    currentSongIndex = songIndex;
    footerSongImg.innerHTML = `<img src="${songData.cover}" alt="${songData.title}">`;
    footerSongTitle.textContent = songData.title;
    footerSongArtist.textContent = songData.artist;
    footerAddBtn.style.display = "flex";
    updateFooterAddBtnState();
    updateSongDetailsPanel(songData);
    if (songHistory.length === 0 || songHistory[songHistory.length - 1].id !== songData.id) {
        if (historyIndex < songHistory.length - 1) {
            songHistory = songHistory.slice(0, historyIndex + 1);
        }
        songHistory.push(songData);
        if (songHistory.length > 10) {
            songHistory.shift();
        }
        historyIndex = songHistory.length - 1;
    }
    audioPlayer.src = songData.preview;
    audioPlayer.play();
    isPlaying = true;
    playPauseIcon.classList.remove("fa-play");
    playPauseIcon.classList.add("fa-pause");
}
function playPlaylist(playlistId, startIndex = 0) {
    const playlist = pages.find(p => p.id === playlistId);
    if (!playlist || playlist.songs.length === 0) {
        showSongToast("No songs in this playlist");
        return;
    }
    
    currentPlaylist = playlist;
    currentPlaylistIndex = startIndex;
    
    const song = playlist.songs[currentPlaylistIndex];
    playSong(song, playlistId, currentPlaylistIndex);
}

// Play next song in the current playlist
function playNextInPlaylist() {
    if (!currentPlaylist || currentPlaylist.songs.length === 0) return;
    
    if (isRepeatOn) {
        // Repeat current song
        audioPlayer.currentTime = 0;
        audioPlayer.play();
        return;
    }
    
    if (isShuffleOn) {
        // Play random song from playlist
        const randomIndex = Math.floor(Math.random() * currentPlaylist.songs.length);
        currentPlaylistIndex = randomIndex;
    } else {
        // Play next song
        currentPlaylistIndex++;
        if (currentPlaylistIndex >= currentPlaylist.songs.length) {
            // Reached end of playlist
            currentPlaylistIndex = 0;
            showSongToast("Playlist finished");
            return;
        }
    }
    
    const song = currentPlaylist.songs[currentPlaylistIndex];
    playSong(song, currentPlaylist.id, currentPlaylistIndex);
}

// Attach click handlers to green play buttons in playlists
function attachPlaylistPlayButtonListeners() {
    // Liked Songs play button
    const likedPlayBtn = document.querySelector("#playlist-1 #pause-play");
    if (likedPlayBtn) {
        likedPlayBtn.addEventListener("click", () => {
            playPlaylist("playlist-1", 0);
        });
    }
    
    // All other playlist play buttons
    document.querySelectorAll(".playlist-pages #pause-play").forEach(btn => {
        const playlistPage = btn.closest(".playlist-pages");
        if (playlistPage) {
            const playlistId = playlistPage.id;
            btn.addEventListener("click", () => {
                playPlaylist(playlistId, 0);
            });
        }
    });
}
function updateFooterAddBtnState() {
    if (!currentSongPlaying) return;
    const isInAnyPlaylist = pages.some(p => 
        p.songs.some(s => s.id === currentSongPlaying.id)
    );
    if (isInAnyPlaylist) {
        footerAddBtn.classList.add("in-playlist");
        footerAddBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
    } else {
        footerAddBtn.classList.remove("in-playlist");
        footerAddBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
    }
}
playPauseBtn.addEventListener("click", () => {
    if (!currentSongPlaying) return;
    if (isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
        playPauseIcon.classList.remove("fa-pause");
        playPauseIcon.classList.add("fa-play");
    } else {
        audioPlayer.play();
        isPlaying = true;
        playPauseIcon.classList.remove("fa-play");
        playPauseIcon.classList.add("fa-pause");
    }
});
shuffleBtn.addEventListener("click", () => {
    shuffleBtn.classList.toggle("active");
    isShuffleOn = shuffleBtn.classList.contains("active");
});
repeatBtn.addEventListener("click", () => {
            repeatBtn.classList.toggle("active");
            isRepeatOn = repeatBtn.classList.contains("active");
});
prevBtn.addEventListener("click", () => {
    if (historyIndex > 0) {
        historyIndex--;
        const prevSong = songHistory[historyIndex];
        currentSongPlaying = prevSong;
        footerSongImg.innerHTML = `<img src="${prevSong.cover}" alt="${prevSong.title}">`;
        footerSongTitle.textContent = prevSong.title;
        footerSongArtist.textContent = prevSong.artist;
        updateFooterAddBtnState();
        audioPlayer.src = prevSong.preview;
        audioPlayer.play();
        isPlaying = true;
        playPauseIcon.classList.remove("fa-play");
        playPauseIcon.classList.add("fa-pause");
    }
});
nextBtn.addEventListener("click", () => {
    if (historyIndex < songHistory.length - 1) {
        historyIndex++;
        const nextSong = songHistory[historyIndex];
        currentSongPlaying = nextSong;
        footerSongImg.innerHTML = `<img src="${nextSong.cover}" alt="${nextSong.title}">`;
        footerSongTitle.textContent = nextSong.title;
        footerSongArtist.textContent = nextSong.artist;
        updateFooterAddBtnState();
        audioPlayer.src = nextSong.preview;
        audioPlayer.play();
        isPlaying = true;
        playPauseIcon.classList.remove("fa-play");
        playPauseIcon.classList.add("fa-pause");
    } 
    else if (currentPlaylistId && currentSongIndex >= 0) {
        const playlist = pages.find(p => p.id === currentPlaylistId);
        if (playlist && currentSongIndex < playlist.songs.length - 1) {
            const nextIndex = currentSongIndex + 1;
            const nextSong = playlist.songs[nextIndex];
            playSong(nextSong, currentPlaylistId, nextIndex);
        }
    }
});
audioPlayer.addEventListener("timeupdate", () => {
    const currentTime = audioPlayer.currentTime;
    const duration = audioPlayer.duration || 30;
    const percentage = (currentTime / duration) * 100;
    progressFill.style.width = `${percentage}%`;
    progressDot.style.left = `${percentage}%`;
    currentTimeEl.textContent = formatTime(currentTime);
    totalTimeEl.textContent = formatTime(duration);
});
audioPlayer.addEventListener("ended", () => {
    if (currentPlaylist) {
        playNextInPlaylist();
    } else if (repeatBtn.classList.contains("active")) {
        audioPlayer.currentTime = 0;
        audioPlayer.play();
    } else {
        nextBtn.click();
}
});
let isDraggingProgress = false;
function updateProgress(e) {
    const rect = progressBar.getBoundingClientRect();
    const percentage = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const duration = audioPlayer.duration || 30;
    audioPlayer.currentTime = (percentage / 100) * duration;
    progressFill.style.width = `${percentage}%`;
    progressDot.style.left = `${percentage}%`;
}
progressBar.addEventListener("mousedown", (e) => {
    isDraggingProgress = true;
    updateProgress(e);
});
document.addEventListener("mousemove", (e) => {
    if (isDraggingProgress) {
        updateProgress(e);
    }
});
document.addEventListener("mouseup", () => {
    isDraggingProgress = false;
});
let isDraggingVolume = false;
function updateVolume(e) {
    const rect = volumeBar.getBoundingClientRect();
    const percentage = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    audioPlayer.volume = percentage / 100;
    volumeFill.style.width = `${percentage}%`;
    volumeDot.style.left = `${percentage}%`;
    if (percentage === 0) {
        volumeIcon.className = "fa-solid fa-volume-xmark";
        isMuted = true;
    } else if (percentage < 50) {
        volumeIcon.className = "fa-solid fa-volume-low";
        isMuted = false;
    } else {
        volumeIcon.className = "fa-solid fa-volume-high";
        isMuted = false;
    }
}
volumeBar.addEventListener("mousedown", (e) => {
    isDraggingVolume = true;
    updateVolume(e);
});
document.addEventListener("mousemove", (e) => {
    if (isDraggingVolume) {
        updateVolume(e);
    }
});
document.addEventListener("mouseup", () => {
    isDraggingVolume = false;
});
//Volume muting
volumeBtn.addEventListener("click", () => {
    if (isMuted) {
        audioPlayer.volume = previousVolume;
        const percentage = previousVolume * 100;
        volumeFill.style.width = `${percentage}%`;
        volumeDot.style.left = `${percentage}%`;
        volumeIcon.className = previousVolume < 0.5 ? "fa-solid fa-volume-low" : "fa-solid fa-volume-high";
        isMuted = false;
        volumeBtn.classList.remove("muted");
    } else {
        previousVolume = audioPlayer.volume;
        audioPlayer.volume = 0;
        volumeFill.style.width = "0%";
        volumeDot.style.left = "0%";
        volumeIcon.className = "fa-solid fa-volume-xmark";
        isMuted = true;
        volumeBtn.classList.add("muted");
    }
});
//Footer dropdown playlist 
let footerDropdownChanges = {};
footerAddBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!currentSongPlaying) return;
    footerDropdownChanges = {};
    renderFooterPlaylistDropdown();
    footerPlaylistDropdown.style.display = "flex";
    document.getElementById("footer-done-btn").style.display = "none";
});
function renderFooterPlaylistDropdown(filter = "") {
    const listEl = document.getElementById("footer-dropdown-list");
    listEl.innerHTML = "";
    const filteredPlaylists = pages.filter(p => 
        p.name.toLowerCase().includes(filter.toLowerCase())
    );
    filteredPlaylists.forEach(playlist => {
        const isInPlaylist = isSongInPlaylist(currentSongPlaying.id, playlist.id);
        const isChanged = footerDropdownChanges[playlist.id] !== undefined 
            ? footerDropdownChanges[playlist.id] 
            : isInPlaylist;
        let iconHTML = "";
        if (playlist.id === "playlist-1") {
            iconHTML = `<div class="playlist-icon liked"><i class="fa-solid fa-heart"></i></div>`;
        } else if (playlist.cover) {
            iconHTML = `<img src="${playlist.cover}" alt="${playlist.name}">`;
        } else {
            iconHTML = `<div class="playlist-icon"><i class="fa-solid fa-music"></i></div>`;
        }
        const item = document.createElement("div");
        item.className = "footer-playlist-item";
        item.dataset.playlistId = playlist.id;
        item.innerHTML = `
            ${iconHTML}
            <span class="footer-playlist-name">${playlist.name}</span>
            <div class="footer-playlist-check ${isChanged ? 'checked' : ''}">
                ${isChanged ? '<i class="fa-solid fa-check"></i>' : ''}
            </div>`;
        item.addEventListener("click", () => {
            const currentState = footerDropdownChanges[playlist.id] !== undefined 
                ? footerDropdownChanges[playlist.id] 
                : isSongInPlaylist(currentSongPlaying.id, playlist.id);
            footerDropdownChanges[playlist.id] = !currentState;
            const hasChanges = Object.keys(footerDropdownChanges).some(id => {
                const originalState = isSongInPlaylist(currentSongPlaying.id, id);
                return footerDropdownChanges[id] !== originalState;
            });
            document.getElementById("footer-done-btn").style.display = hasChanges ? "block" : "none";
            const checkEl = item.querySelector(".footer-playlist-check");
            if (footerDropdownChanges[playlist.id]) {
                checkEl.classList.add("checked");
                checkEl.innerHTML = '<i class="fa-solid fa-check"></i>';
            } else {
                checkEl.classList.remove("checked");
                checkEl.innerHTML = '';
            }
        });
        listEl.appendChild(item);
    });
}
//search playlists (footer)
document.getElementById("footer-playlist-search").addEventListener("input", (e) => {
    renderFooterPlaylistDropdown(e.target.value);
});
document.getElementById("footer-cancel-btn").addEventListener("click", () => {
    footerPlaylistDropdown.style.display = "none";
    document.getElementById("footer-playlist-search").value = "";
});
document.getElementById("footer-done-btn").addEventListener("click", () => {
    Object.keys(footerDropdownChanges).forEach(playlistId => {
        const shouldBeInPlaylist = footerDropdownChanges[playlistId];
        const isCurrentlyInPlaylist = isSongInPlaylist(currentSongPlaying.id, playlistId);
        if (shouldBeInPlaylist && !isCurrentlyInPlaylist) {
            addSongToPlaylist(currentSongPlaying, playlistId);
        } else if (!shouldBeInPlaylist && isCurrentlyInPlaylist) {
            removeSongFromPlaylist(currentSongPlaying.id, playlistId);
        }
    });
    updateFooterAddBtnState();
    footerPlaylistDropdown.style.display = "none";
    document.getElementById("footer-playlist-search").value = "";
    showSongToast("Playlist changes saved");
});
document.addEventListener("click", (e) => {
    if (!e.target.closest("#footer-playlist-dropdown") && !e.target.closest("#footer-add-btn")) {
        footerPlaylistDropdown.style.display = "none";
    }
});
//playing songs
function attachPlayableSongCards() {}
//DOM for responsiveness/collapsing
const libraryEl = document.querySelector('.library');
const songDetailsEl = document.querySelector('.song-details');
const libraryCollapseBtn = document.getElementById('library-collapse-btn');
const expandLibraryBtn = document.getElementById('expand-library-btn');
const collapsedCreateBtn = document.getElementById('collapsed-create-btn');
const sdCollapseBtn = document.getElementById('sd-collapse-btn');
const sdExpandBtn = document.getElementById('sd-expand-btn');
//Library collapse
function toggleLibraryCollapse() {
    libraryEl.classList.toggle('collapsed');
    if (libraryEl.classList.contains('collapsed')) {
        libraryEl.classList.remove('manually-expanded');
        renderCollapsedLibraryIcons();
    } else {
        libraryEl.classList.add('manually-expanded');
    }
}
//song details collapse
function toggleSongDetailsCollapse() {
    songDetailsEl.classList.toggle('collapsed');
    if (songDetailsEl.classList.contains('collapsed')) {
        songDetailsEl.classList.remove('manually-expanded');
    } else {
        songDetailsEl.classList.add('manually-expanded');
    }
}
//library icons (collapbsed)
function renderCollapsedLibraryIcons() {
    const container = document.getElementById('collapsed-playlist-covers');
    if (!container) return;
    container.innerHTML = '';
    pages.forEach(playlist => {
        const iconDiv = document.createElement('div');
        iconDiv.className = 'collapsed-playlist-icon';
        iconDiv.title = playlist.name;
        iconDiv.dataset.playlistId = playlist.id;
        if (playlist.id === 'playlist-1') {
            iconDiv.classList.add('liked-songs');
            iconDiv.innerHTML = '♥';
        } else if (playlist.cover) {
            iconDiv.innerHTML = `<img src="${playlist.cover}" alt="${playlist.name}">`;
        } else {
            iconDiv.classList.add('default');
            iconDiv.innerHTML = '<i class="fa-solid fa-music"></i>';
        }
        iconDiv.addEventListener('click', () => {
            openPlaylist(playlist.id);
        });       
        container.appendChild(iconDiv);
    });
}
//Collapse btns
if (libraryCollapseBtn) {
    libraryCollapseBtn.addEventListener('click', toggleLibraryCollapse);
}
if (expandLibraryBtn) {
    expandLibraryBtn.addEventListener('click', toggleLibraryCollapse);
}
if (collapsedCreateBtn) {
    collapsedCreateBtn.addEventListener('click', () => {
        if (libraryEl.classList.contains('collapsed')) {
            toggleLibraryCollapse();
        }
        createPlaylistBtn.click();
    });
}
if (sdCollapseBtn) {
    sdCollapseBtn.addEventListener('click', toggleSongDetailsCollapse);
}
if (sdExpandBtn) {
    sdExpandBtn.addEventListener('click', toggleSongDetailsCollapse);
}
//Responsiveness, sidebar logic
function handleResize() {
    const width = window.innerWidth;
    if (width <= 1400 && !songDetailsEl.classList.contains('manually-expanded')) {
        songDetailsEl.classList.add('collapsed');
    } else if (width > 1400 && !songDetailsEl.classList.contains('collapsed')) {
        songDetailsEl.classList.remove('collapsed');
    }
    if (width <= 992 && !libraryEl.classList.contains('manually-expanded')) {
        libraryEl.classList.add('collapsed');
        renderCollapsedLibraryIcons();
    } else if (width > 992 && !libraryEl.classList.contains('collapsed')) {
        libraryEl.classList.remove('collapsed');
    }
}
window.addEventListener('resize', handleResize);
handleResize();
//Initiliazing at load
renderLibraries();
initializeAllPages();
renderHomepageGrid();
loadLikedSongs();
attachShuffleListeners();
attachDropdownListeners();
initializeAllColors();
showHomepage();
attachPlaylistPlayButtonListeners();