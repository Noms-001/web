import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import MapComponent from '../components/MapComponent';
import StatsGrid from '../components/StatsGrid';
import SidebarRecap from '../components/SidebarRecap';
import ImageModal from '../components/ImageModal';
import { signalementApi } from '../apis/signalementApi';
import './Dashboard.css';

const Dashboard = () => {
    const [signalements, setSignalements] = useState([]);
    const [selectedSignalement, setSelectedSignalement] = useState(null);
    const [statistics, setStatistics] = useState(null);
    const [averageDelays, setAverageDelays] = useState({});
    const [typesSignalement, setTypesSignalement] = useState([]);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Charger les données en parallèle
            const [signalementsData, statsData, delaysData, typesData] = await Promise.all([
                signalementApi.getAllSignalements(),
                signalementApi.getStats(),
                signalementApi.getAverageDelays(),
                signalementApi.getTypesSignalement()
            ]);

            setSignalements(signalementsData);
            setStatistics(statsData);
            setAverageDelays(delaysData);
            setTypesSignalement(typesData);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkerClick = (signalement) => {
        setSelectedSignalement(signalement);
    };

    const handleShowImages = (images) => {
        setSelectedImages(images);
        setShowImageModal(true);
    };

    const handleSyncSignalements = async () => {
        try {
            const result = await signalementApi.syncSignalements();
            alert(`Synchronisation réussie: ${result.firebaseToPostgres} → PostgreSQL, ${result.postgresToFirebase} → Firebase`);
            loadData(); // Recharger les données
        } catch (error) {
            console.error('Erreur de synchronisation:', error);
            alert('Erreur lors de la synchronisation');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border text-primary" role="status">
                </div>
                <p>Chargement du tableau de bord...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Navigation />

            <div className="warning-banner">
                <i className="bi bi-exclamation-triangle"></i>
                <span>Some information is missing from your profile</span>
                <a href="#" className="warning-link">Update now</a>
            </div>

            <div className="container">
                {/* Colonne gauche */}
                <div className="left-column">
                    <MapComponent
                        signalements={signalements}
                        onMarkerClick={handleMarkerClick}
                        selectedSignalement={selectedSignalement}
                    />

                    <StatsGrid
                        statistics={statistics}
                        averageDelays={averageDelays}
                        typesSignalement={typesSignalement}
                    />
                </div>

                {/* Sidebar droite */}
                <SidebarRecap statistics={statistics} />
            </div>

            {/* Modal pour afficher les images */}
            <ImageModal
                show={showImageModal}
                onClose={() => setShowImageModal(false)}
                images={selectedImages}
            />
        </div>
    );
};

export default Dashboard;