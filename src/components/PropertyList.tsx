import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { propertyAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PropertyList: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleDeleteProperty = async (propertyId: string) => {
    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return;
    }

    try {
      await propertyAPI.deleteProperty(propertyId);
      // Refresh the properties list
      const response = await propertyAPI.getProperties();
      setProperties(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete property');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await propertyAPI.getProperties();
        console.log({ response });
        setProperties(response.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch properties');
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []); // ✅ added [] so it runs only once

  if (loading) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', animation: 'slideUp 0.6s ease' }}>
        <div className="loading">Loading properties...</div>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', animation: 'slideUp 0.6s ease' }}>
        <div className="alert alert-error">{error}</div>
        <button 
          className="btn btn-primary" 
          onClick={() => window.location.reload()}
          style={{ marginTop: '1rem' }}
        >
          Try Again
        </button>
      </div>
    </div>
  );

  return (
    <div className="container">
      <div className="card" style={{ animation: 'slideUp 0.6s ease' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <h2 style={{ 
              fontSize: '2.5rem', 
              fontWeight: '700', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              margin: 0
            }}>
              Available Properties
            </h2>
            <p style={{ color: '#666', marginTop: '0.5rem' }}>
              Discover your perfect home from our curated collection
            </p>
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem',
            flexWrap: 'wrap'
          }}>
            {/* User Info */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'rgba(255, 255, 255, 0.1)',
              padding: '0.5rem 1rem',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ 
                  fontSize: '0.9rem', 
                  fontWeight: '600', 
                  color: '#333' 
                }}>
                  {user?.name}
                </div>
                <div style={{ 
                  fontSize: '0.8rem', 
                  color: '#666',
                  textTransform: 'capitalize'
                }}>
                  {user?.role}
                </div>
              </div>
            </div>

            {/* Add Property Button (for owners) */}
            {user?.role === 'owner' && (
              <button 
                onClick={() => navigate('/add-property')} 
                className="btn btn-success"
                style={{ 
                  padding: '1rem 2rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  whiteSpace: 'nowrap'
                }}
              >
                + Add Property
              </button>
            )}

            {/* Logout Button */}
            <button 
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ 
                padding: '1rem 1.5rem',
                fontSize: '1rem',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '2rem',
          marginTop: '2rem'
        }}>
          {properties.map((property, index) => (
            <div 
              key={property._id} 
              className="property-card"
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease',
                animation: `slideUp 0.6s ease ${index * 0.1}s both`,
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-10px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
              }}
            >
              {property.images.length > 0 && (
                <div style={{ position: 'relative', height: '250px', overflow: 'hidden' }}>
                  <img 
                    src={property.images[0]} 
                    alt={property.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: 'rgba(102, 126, 234, 0.9)',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {property.type}
                  </div>
                </div>
              )}
              
              <div style={{ padding: '1.5rem' }}>
                <h3 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: '700', 
                  marginBottom: '0.5rem',
                  color: '#333',
                  lineHeight: '1.3'
                }}>
                  {property.title}
                </h3>
                
                <p style={{ 
                  color: '#666', 
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  📍 {property.location}
                </p>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '1rem'
                }}>
                  <div style={{ 
                    fontSize: '2rem', 
                    fontWeight: '700', 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                    ${property.price.toLocaleString()}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    gap: '1rem',
                    fontSize: '0.9rem',
                    color: '#666'
                  }}>
                    <span>🛏️ {property.bedrooms} beds</span>
                    <span>🚿 {property.bathrooms} baths</span>
                  </div>
                </div>
                
                {property.area && (
                  <div style={{
                    background: 'rgba(102, 126, 234, 0.1)',
                    padding: '0.5rem 1rem',
                    borderRadius: '10px',
                    textAlign: 'center',
                    fontSize: '0.9rem',
                    color: '#667eea',
                    fontWeight: '600',
                    marginBottom: '1rem'
                  }}>
                    📐 {property.area} sq ft
                  </div>
                )}

                {/* Edit/Delete buttons for property owners */}
                {user?.role === 'owner' && (
                  <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    marginTop: '1rem',
                    justifyContent: 'center'
                  }}>
                    <button
                      onClick={() => navigate(`/edit-property/${property._id}`)}
                      style={{
                        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.5rem 1rem',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(79, 172, 254, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      ✏️ Edit
                    </button>
                    
                    <button
                      onClick={() => handleDeleteProperty(property._id)}
                      style={{
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.5rem 1rem',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {properties.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: '#666'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏠</div>
            <h3 style={{ marginBottom: '0.5rem' }}>No Properties Available</h3>
            <p>Be the first to add a property to our platform!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyList;
