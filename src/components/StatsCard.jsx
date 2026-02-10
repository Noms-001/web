import React from 'react';
import './StatsCard.css';

const StatsCard = ({ title, value, icon, color, borderColor }) => {
    return (
        <div className={`stat-card stat-${color}`} style={{ borderLeft: `5px solid ${borderColor}` }}>
            <div className="stat-icon" style={{ backgroundColor: `${borderColor}20`, color: borderColor }}>
                <i className={`bi ${icon}`}></i>
            </div>
            <div className="stat-info">
                <h3>{value}</h3>
                <p>{title}</p>
            </div>
        </div>
    );
};

export default StatsCard;