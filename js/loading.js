(function () {
    const markerUrl = '../assets/icons/marker/gold.png';

    window.setAsyncLoading = function (container, loading, message = 'A carregar...') {
        if (!container) return;
        let loader = [...container.children].find(child => child.classList.contains('async-loader'));
        if (loading) {
            if (!loader) {
                loader = document.createElement('div');
                loader.className = 'async-loader';
                loader.innerHTML = `<img src="${markerUrl}" alt=""><span></span>`;
                container.prepend(loader);
            }
            loader.querySelector('span').textContent = message;
            container.classList.add('is-async-loading');
            loader.hidden = false;
        } else {
            container.classList.remove('is-async-loading');
            if (loader) loader.hidden = true;
        }
    };
})();
