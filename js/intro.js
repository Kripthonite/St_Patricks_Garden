document.addEventListener('DOMContentLoaded', function () {
    const videoOverlay = document.getElementById('videoOverlay');
    const introVideo = document.getElementById('introVideo');
    const skipButton = document.getElementById('skipButton');
    if (!videoOverlay || !introVideo || !skipButton) return;

    const seenKey = 'stPatricksGardenIntroSeen';
    if (localStorage.getItem(seenKey) === 'true') {
        videoOverlay.hidden = true;
        return;
    }

    const finishIntro = () => {
        videoOverlay.hidden = true;
        localStorage.setItem(seenKey, 'true');
    };
    introVideo.addEventListener('ended', finishIntro, { once: true });
    skipButton.addEventListener('click', finishIntro, { once: true });
});
