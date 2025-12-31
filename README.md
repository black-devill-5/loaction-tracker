# Best Location Tracking Tool

A comprehensive web-based location tracking application that provides real-time GPS tracking, 3D map visualization, location history, IP address detection, photo capture, and data export capabilities.

## Features

- **Real-time GPS Tracking**: Continuously track your location with high accuracy
- **3D Interactive Map**: Visualize your location and path on a Mapbox-powered 3D map (requires API key)
- **Location History**: Keep track of your movement history with timestamps
- **Photo Capture**: Take photos at your current location using device camera
- **IP Address Detection**: Automatically detects and displays your public IP address
- **Data Export**: Export your location data and photos as JSON
- **Persistent Storage**: Saves history and photos to browser's localStorage across sessions
- **Responsive Design**: Works on desktop and mobile devices
- **Privacy-Focused**: All data is stored locally in your browser

## Setup

1. Obtain a free Mapbox API key from [mapbox.com](https://account.mapbox.com/)
2. Enter the API key in the input field on the page

## How to Use

1. Open `index.html` in your web browser
2. Enter your Mapbox API key for 3D map functionality
3. Grant location and camera permissions when prompted
4. Click "Start Tracking" to begin location tracking
5. Your current location will be displayed on the 3D map with a red path showing your movement
6. Click "Take Photo" to capture an image at your current location
7. View your location history in the list below the map (includes photos)
8. Click "Stop Tracking" to pause tracking
9. Use "Clear History" to reset all data
10. Use "Export Data" to download your location history as a JSON file

## Requirements

- A modern web browser with geolocation and camera support (Chrome, Firefox, Safari, Edge)
- Internet connection for map tiles and IP detection
- Mapbox API key for 3D map (free tier available)
- Permission to access your location and camera

## Privacy

This tool runs entirely in your browser and does not send any data to external servers. All location data, photos, and IP information are stored locally and can be cleared at any time. MAC address is not accessible due to browser security restrictions.

## Technologies Used

- Mapbox GL JS for 3D map visualization
- HTML5 Geolocation API for location tracking
- MediaDevices API for camera access
- IPify API for IP address detection
- Vanilla JavaScript for functionality