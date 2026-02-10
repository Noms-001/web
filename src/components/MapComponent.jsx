import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './MapComponent.css';

const MapComponent = ({ signalements, onMarkerClick, selectedSignalement }) => {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const markers = useRef([]);

    useEffect(() => {
        if (!mapContainer.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: 'http://localhost:8980/styles/osm-bright/style.json',
            center: [47.5079, -18.8792],
            zoom: 10,
            attributionControl: false
        });

        map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, []);

    // Mettre à jour les marqueurs quand les signalements changent
    useEffect(() => {
        if (!map.current || !signalements.length) return;

        // Nettoyer les anciens marqueurs
        markers.current.forEach(marker => marker.remove());
        markers.current = [];

        // Ajouter les nouveaux marqueurs
        signalements.forEach(signalement => {
            if (signalement.geom && signalement.geom.coordinates) {
                const [lng, lat] = signalement.geom.coordinates;

                // Créer un élément de marqueur personnalisé
                const el = document.createElement('div');
                el.className = 'map-marker';
                el.innerHTML = getMarkerIcon(signalement);
                el.style.cursor = 'pointer';

                // Créer le marqueur
                const marker = new maplibregl.Marker({ element: el })
                    .setLngLat([lng, lat])
                    .addTo(map.current);

                // Ajouter l'événement click
                el.addEventListener('click', () => {
                    onMarkerClick(signalement);
                });

                markers.current.push(marker);
            }
        });

        // Centrer la carte sur le signalement sélectionné
        if (selectedSignalement && selectedSignalement.geom?.coordinates) {
            const [lng, lat] = selectedSignalement.geom.coordinates;
            map.current.flyTo({
                center: [lng, lat],
                zoom: 15,
                duration: 1000
            });
        }
    }, [signalements, selectedSignalement]);

    const getMarkerIcon = (signalement) => {
        const typeIcon = signalement.typeSignalement?.icone || 'bi-question-circle';
        const color = signalement.typeSignalement?.couleur || '#0d6efd';
        const avancement = calculateAvancement(signalement);

        return `
      <div style="
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: ${color};
        border-radius: 50%;
        border: 3px solid white;
        color: white;
        font-size: 18px;
        filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
      ">
        <i class="bi ${typeIcon}"></i>
        ${signalement.statutActuel?.nom === 'Nouveau' ? `
          <div style="
            position: absolute;
            top: -5px;
            right: -5px;
            width: 20px;
            height: 20px;
            background: #dc3545;
            border-radius: 50%;
            border: 2px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: bold;
          ">
            !
          </div>
        ` : ''}
        ${avancement >= 100 ? `
          <div style="
            position: absolute;
            bottom: -5px;
            right: -5px;
            width: 20px;
            height: 20px;
            background: #28a745;
            border-radius: 50%;
            border: 2px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 8px;
            color: white;
          ">
            ✓
          </div>
        ` : ''}
      </div>
    `;
    };

    const calculateAvancement = (signalement) => {
        if (!signalement.surface || signalement.surface === 0) return 0;
        const surfaceReparee = signalement.surfaceReparee || 0;
        return Math.min((surfaceReparee / signalement.surface) * 100, 100);
    };

    return (
        <div className="map-container">
            <div ref={mapContainer} className="map" />
            <div className="map-controls">
                <button className="map-btn">
                    <i className="bi bi-geo-alt"></i> View live map
                </button>
            </div>
        </div>
    );
};

export default MapComponent;