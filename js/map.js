async function initMap() {
    const { ColorScheme } = await google.maps.importLibrary('core');
    const pubLocation = { lat: 40.6471616, lng: -8.6356047 };
    const mapOptions = {
        center: pubLocation,
        zoom: 14,
        mapId: window.ST_PATRICKS_CREDENTIALS?.googleMapsMapId || 'DEMO_MAP_ID',
        colorScheme: ColorScheme.DARK
    };
    const map = new google.maps.Map(document.getElementById('map'), mapOptions);
    const markerImage = document.createElement('img');
    markerImage.src = '../assets/icons/marker/gold.png';
    markerImage.alt = '';
    markerImage.width = 40;
    markerImage.height = 40;
    new google.maps.marker.AdvancedMarkerElement({
        map,
        position: pubLocation,
        content: markerImage,
        title: "St. Patrick's Irish Pub"
    });
}

function loadGoogleMaps() {
    const key = window.ST_PATRICKS_CREDENTIALS?.googleMapsApiKey;
    if (!key) {
        console.error('Google Maps API key is not configured.');
        return;
    }
    const script = document.createElement('script');
    const params = new URLSearchParams({
        key,
        callback: 'initMap',
        loading: 'async',
        libraries: 'marker',
        v: 'weekly'
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => console.error('Google Maps API could not be loaded.');
    document.head.appendChild(script);
}

document.addEventListener('DOMContentLoaded', loadGoogleMaps);
