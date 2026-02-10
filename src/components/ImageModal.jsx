import React from 'react';
import './ImageModal.css';

const ImageModal = ({ show, onClose, images }) => {
    if (!show) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Photos du Travail</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <div className="modal-body">
                    {images.length > 0 ? (
                        <div className="image-grid">
                            {images.map((image, index) => (
                                <div key={index} className="image-item">
                                    <img
                                        src={image}
                                        alt={`Photo ${index + 1}`}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://via.placeholder.com/400x300?text=Image+non+disponible';
                                        }}
                                    />
                                    <div className="image-caption">Photo {index + 1}</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="no-images">
                            <i className="bi bi-images"></i>
                            <p>Aucune photo disponible</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImageModal;