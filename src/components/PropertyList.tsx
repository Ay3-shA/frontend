import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { propertyAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const PropertyList: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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

  if (loading) return <div>Loading properties...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="property-list">
      <h2>Available Properties</h2>
      <div className="properties-grid">
        {properties.map((property) => (
          <div key={property._id} className="property-card">
            {property.images.length > 0 && (
              <img src={property.images[0]} alt={property.title} />
            )}
            <h3>{property.title}</h3>
            <p>{property.location}</p>
            <p>${property.price}</p>
            <p>{property.bedrooms} beds, {property.bathrooms} baths</p>
            <button onClick={() => navigate('/add-property')}>
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PropertyList;
