import React from 'react';
import './StatsGrid.css';

const StatsGrid = ({ statistics, averageDelays, typesSignalement }) => {
    // Légende des types de problèmes
    const problemTypes = [
        { icon: 'bi-exclamation-triangle', color: '#ef4444', label: 'Urgent / Sécurité' },
        { icon: 'bi-tools', color: '#f59e0b', label: 'Maintenance préventive' },
        { icon: 'bi-building', color: '#3b82f6', label: 'Structure bâtiment' },
        { icon: 'bi-droplet', color: '#10b981', label: 'Plomberie / Fluides' },
        { icon: 'bi-lightning-charge', color: '#8b5cf6', label: 'Électricité / Énergie' },
        { icon: 'bi-thermometer-sun', color: '#f97316', label: 'Climatisation / Chauffage' }
    ];

    return (
        <div className="stats-grid">
            {/* Avancement par Type de Problème */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Avancement par Type de Problème</h3>
                </div>
                <div className="chart-container">
                    <div className="legend-container">
                        <div className="legend-title">Types de problèmes</div>
                        <div className="legend-items">
                            {problemTypes.map((type, index) => (
                                <div key={index} className="legend-item">
                                    <div
                                        className="legend-color"
                                        style={{ backgroundColor: type.color }}
                                    ></div>
                                    <div className="legend-content">
                                        <i className={`bi ${type.icon}`} style={{ color: type.color }}></i>
                                        <span>{type.label}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Délai de Traitement */}
            <div className="card no-border">
                <div className="card-header">
                    <h3 className="card-title">Délai de Traitement Moyen</h3>
                    <a href="#" className="card-link">Voir détails</a>
                </div>
                <div className="alerts-list">
                    <div className="alert-item">
                        <div className="alert-icon">
                            <i className="bi bi-clock"></i>
                        </div>
                        <div className="alert-content">
                            <div className="alert-header">
                                <h4 className="alert-title">Nouveau → En cours</h4>
                            </div>
                            <p className="alert-time">
                                Moyenne: {averageDelays?.nouveauVersEnCours?.toFixed(1) || '0'} jours
                            </p>
                        </div>
                    </div>

                    <hr className="section-separator" />

                    <div className="alert-item">
                        <div className="alert-icon">
                            <i className="bi bi-clock-history"></i>
                        </div>
                        <div className="alert-content">
                            <div className="alert-header">
                                <h4 className="alert-title">En cours → Terminé</h4>
                            </div>
                            <p className="alert-time">
                                Moyenne: {averageDelays?.enCoursVersTermine?.toFixed(1) || '0'} jours
                            </p>
                        </div>
                    </div>

                    <hr className="section-separator" />

                    <div className="alert-item">
                        <div className="alert-icon">
                            <i className="bi bi-stopwatch"></i>
                        </div>
                        <div className="alert-content">
                            <div className="alert-header">
                                <h4 className="alert-title">Nouveau → Terminé</h4>
                            </div>
                            <p className="alert-time">
                                Moyenne: {averageDelays?.nouveauVersTermine?.toFixed(1) || '0'} jours
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatsGrid;