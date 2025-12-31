// DOM elements
const mapboxKeyEl = document.getElementById('mapboxKey');
const startBtn = document.getElementById('startTracking');
const stopBtn = document.getElementById('stopTracking');
const clearBtn = document.getElementById('clearHistory');
const exportBtn = document.getElementById('exportData');
const takePhotoBtn = document.getElementById('takePhoto');
const videoEl = document.getElementById('video');
const canvasEl = document.getElementById('canvas');
const currentLocationEl = document.getElementById('currentLocation');
const statusEl = document.getElementById('status');
const ipAddressEl = document.getElementById('ipAddress');
const historyListEl = document.getElementById('historyList');

let map;
let trackingInterval;
let currentMarker;
let path = [];
let historyList = JSON.parse(localStorage.getItem('locationHistory')) || [];
let stream;

// Initialize map with default key or wait for user input
function initMap() {
    const key = mapboxKeyEl.value || 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGV4YW1wbGUifQ.example'; // Replace with your key
    mapboxgl.accessToken = key;
    map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [-74.5, 40],
        zoom: 9,
        pitch: 45, // 3D tilt
        bearing: -17.6 // 3D rotation
    });
    
    map.addControl(new mapboxgl.NavigationControl());
}

// Initialize map on load
initMap();

// Update map when key changes
mapboxKeyEl.addEventListener('input', () => {
    if (map) map.remove();
    initMap();
});

// Fetch IP address
fetch('https://api.ipify.org?format=json')
    .then(response => response.json())
    .then(data => {
        ipAddressEl.textContent = `IP Address: ${data.ip}`;
    })
    .catch(error => {
        ipAddressEl.textContent = 'IP Address: Unable to fetch';
        console.error('Error fetching IP:', error);
    });

// Initialize camera
async function initCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoEl.srcObject = stream;
    } catch (error) {
        console.error('Error accessing camera:', error);
        alert('Unable to access camera. Please check permissions.');
    }
}

// Start camera on page load
initCamera();

// Load saved history on startup
updateHistoryDisplay();

// Check if geolocation is supported
if (!navigator.geolocation) {
    alert('Geolocation is not supported by this browser.');
    startBtn.disabled = true;
}

// Take photo
takePhotoBtn.addEventListener('click', () => {
    if (!stream) {
        alert('Camera not available.');
        return;
    }
    const context = canvasEl.getContext('2d');
    canvasEl.width = videoEl.videoWidth;
    canvasEl.height = videoEl.videoHeight;
    context.drawImage(videoEl, 0, 0);
    const photoDataUrl = canvasEl.toDataURL('image/png');
    
    // Add photo to current location if tracking
    if (historyList.length > 0) {
        historyList[historyList.length - 1].photo = photoDataUrl;
        localStorage.setItem('locationHistory', JSON.stringify(historyList));
        updateHistoryDisplay();
    } else {
        alert('Start tracking first to associate photo with location.');
    }
});

// Start tracking
startBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        statusEl.textContent = 'Status: Tracking...';
        startBtn.disabled = true;
        stopBtn.disabled = false;
        
        // Get initial position
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                updateLocation(lat, lng);
                
                // Start continuous tracking
                trackingInterval = setInterval(() => {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => updateLocation(pos.coords.latitude, pos.coords.longitude),
                        (error) => console.error('Error getting location:', error),
                        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
                    );
                }, 5000); // Update every 5 seconds
            },
            (error) => {
                console.error('Error getting initial location:', error);
                alert('Unable to get your location. Please check your browser settings.');
                statusEl.textContent = 'Status: Error';
                startBtn.disabled = false;
                stopBtn.disabled = true;
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }
});

// Stop tracking
stopBtn.addEventListener('click', () => {
    clearInterval(trackingInterval);
    statusEl.textContent = 'Status: Stopped';
    startBtn.disabled = false;
    stopBtn.disabled = true;
});

// Clear history
clearBtn.addEventListener('click', () => {
    path = [];
    historyList = [];
    localStorage.removeItem('locationHistory');
    if (currentMarker) {
        currentMarker.remove();
        currentMarker = null;
    }
    if (map.getLayer('route')) {
        map.removeLayer('route');
        map.removeSource('route');
    }
    updateHistoryDisplay();
    currentLocationEl.textContent = 'Current Location: Not tracking';
    map.flyTo({ center: [-74.5, 40], zoom: 9 });
});

// Export data
exportBtn.addEventListener('click', () => {
    if (historyList.length === 0) {
        alert('No location data to export.');
        return;
    }
    
    const dataStr = JSON.stringify(historyList, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'location_history.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

// Update location
function updateLocation(lat, lng) {
    const timestamp = new Date().toLocaleString();
    const locationData = { lat, lng, timestamp };
    
    // Update current marker
    if (currentMarker) {
        currentMarker.remove();
    }
    currentMarker = new mapboxgl.Marker()
        .setLngLat([lng, lat])
        .setPopup(new mapboxgl.Popup().setHTML(`Current Location<br>${timestamp}`))
        .addTo(map);
    
    // Add to path
    path.push([lng, lat]); // Note: Mapbox uses [lng, lat]
    if (path.length > 1) {
        // Add line layer if not exists
        if (!map.getSource('route')) {
            map.addSource('route', {
                'type': 'geojson',
                'data': {
                    'type': 'Feature',
                    'properties': {},
                    'geometry': {
                        'type': 'LineString',
                        'coordinates': path
                    }
                }
            });
            map.addLayer({
                'id': 'route',
                'type': 'line',
                'source': 'route',
                'layout': {
                    'line-join': 'round',
                    'line-cap': 'round'
                },
                'paint': {
                    'line-color': '#ff0000',
                    'line-width': 5
                }
            });
        } else {
            map.getSource('route').setData({
                'type': 'Feature',
                'properties': {},
                'geometry': {
                    'type': 'LineString',
                    'coordinates': path
                }
            });
        }
    }
    
    // Center map on current location
    map.flyTo({ center: [lng, lat], zoom: 15 });
    
    // Update display
    currentLocationEl.textContent = `Current Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    
    // Add to history
    historyList.push(locationData);
    localStorage.setItem('locationHistory', JSON.stringify(historyList));
    updateHistoryDisplay();
}

// Update history display
function updateHistoryDisplay() {
    historyListEl.innerHTML = '';
    historyList.slice(-10).reverse().forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `${item.timestamp}: ${item.lat.toFixed(6)}, ${item.lng.toFixed(6)}`;
        if (item.photo) {
            const img = document.createElement('img');
            img.src = item.photo;
            img.style.width = '100px';
            img.style.height = 'auto';
            li.appendChild(img);
        }
        historyListEl.appendChild(li);
    });
}