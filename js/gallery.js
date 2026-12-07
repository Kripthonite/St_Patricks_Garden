var modal = document.getElementById("galleryModal");
var galleryButtons = document.querySelectorAll("[data-gallery-key]");
var closeButton = document.getElementsByClassName("close")[0];
var previewContainer = document.querySelector(".gallery-preview");
var galleryMessage = document.querySelector(".gallery-message");
var fullImage = document.querySelector(".full-image");
var previousButton = document.querySelector(".prev-btn");
var nextButton = document.querySelector(".next-btn");
var galleryItems = [];
var currentIndex = 0;
var galleryCache = null;
var galleryLoadPromise = null;

function getMediaUrl() {
    var baseUrl = window.ST_PATRICKS_CONFIG?.googleAppsScriptUrl || "";
    if (!baseUrl) return "";
    return `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}action=websiteMedia`;
}

function renderGallery(items) {
    galleryItems = items || [];
    previewContainer.innerHTML = "";
    galleryMessage.hidden = galleryItems.length > 0;
    galleryMessage.textContent = galleryItems.length
        ? ""
        : t("noPhotos");
    previousButton.hidden = galleryItems.length < 2;
    nextButton.hidden = galleryItems.length < 2;
    fullImage.hidden = galleryItems.length === 0;
    if (!galleryItems.length) return;

    galleryItems.forEach(function (item, index) {
        var image = document.createElement("img");
        image.src = item.url;
        image.alt = item.name;
        image.className = "preview-image";
        image.addEventListener("click", function () {
            showImage(index);
        });
        previewContainer.appendChild(image);
    });
    showImage(0);
}

function preloadGalleryMedia(media) {
    Object.values(media || {}).flat().forEach(function (item) {
        var image = new Image();
        image.src = item.url;
    });
}

function loadGalleryMedia() {
    if (galleryLoadPromise) return galleryLoadPromise;
    var mediaUrl = getMediaUrl();
    if (!mediaUrl) return Promise.reject(new Error(t("appScriptMissing")));
    galleryLoadPromise = fetch(mediaUrl)
        .then(function (response) {
            return response.json().then(function (data) {
                if (!response.ok || !data.ok) {
                    throw new Error(data.error || t("photosError"));
                }
                galleryCache = data.media || {};
                preloadGalleryMedia(galleryCache);
                return galleryCache;
            });
        })
        .catch(function (error) {
            galleryLoadPromise = null;
            throw error;
        });
    return galleryLoadPromise;
}

function showImage(index) {
    if (!galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    fullImage.src = item.url;
    fullImage.alt = item.name;
}

async function openGallery(key) {
    modal.style.display = "block";
    galleryMessage.hidden = false;
    galleryMessage.textContent = t("loadingPhotos");
    previewContainer.innerHTML = "";
    fullImage.hidden = true;
    previousButton.hidden = true;
    nextButton.hidden = true;
    try {
        await loadGalleryMedia();
        renderGallery(galleryCache[key]);
    } catch (error) {
        console.error(error);
        galleryMessage.hidden = false;
        galleryMessage.textContent = t("photosError");
    }
}

galleryButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        openGallery(button.dataset.galleryKey);
    });
});

closeButton.onclick = function () {
    modal.style.display = "none";
};

window.addEventListener("click", function (event) {
    if (event.target === modal) modal.style.display = "none";
});

previousButton.addEventListener("click", function () {
    showImage(currentIndex - 1);
});

nextButton.addEventListener("click", function () {
    showImage(currentIndex + 1);
});

document.addEventListener("DOMContentLoaded", function () {
    loadGalleryMedia().catch(function (error) {
        console.warn("As galerias serão tentadas novamente quando forem abertas.", error);
    });
});
