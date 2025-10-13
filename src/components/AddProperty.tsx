import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { propertyAPI } from '../services/api';

const AddProperty: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    type: 'apartment',
    bedrooms: '',
    bathrooms: '',
    area: '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });
      images.forEach((image) => {
        data.append('images', image);
      });

      await propertyAPI.createProperty(data);
      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        price: '',
        location: '',
        type: 'apartment',
        bedrooms: '',
        bathrooms: '',
        area: '',
      });
      setImages([]);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'owner') {
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center', animation: 'slideUp 0.6s ease' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
          <h2 style={{ 
            fontSize: '2rem', 
            fontWeight: '700', 
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '1rem'
          }}>
            Access Restricted
          </h2>
          <p style={{ color: '#666', marginBottom: '2rem', fontSize: '1.1rem' }}>
            You need to be a property owner to add properties. Please contact an administrator or sign up with an owner account.
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto', animation: 'slideUp 0.6s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ 
            fontSize: '2.5rem', 
            fontWeight: '700', 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '0.5rem'
          }}>
            List Your Property
          </h2>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>
            Share your property with potential tenants and buyers
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">Property added successfully! 🎉</div>}
        
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div className="form-group">
              <label>Property Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Beautiful 3BR Apartment in Downtown"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Property Type</label>
              <select name="type" value={formData.type} onChange={handleChange}>
                <option value="apartment">🏢 Apartment</option>
                <option value="house">🏠 House</option>
                <option value="condo">🏘️ Condo</option>
                <option value="villa">🏡 Villa</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Price ($)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter monthly rent or sale price"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., 123 Main St, New York, NY"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Bedrooms</label>
              <input
                type="number"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                placeholder="Number of bedrooms"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                value={formData.bathrooms}
                onChange={handleChange}
                placeholder="Number of bathrooms"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Area (sq ft)</label>
              <input
                type="number"
                name="area"
                value={formData.area}
                onChange={handleChange}
                placeholder="Total square footage"
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Property Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your property in detail. Include amenities, nearby attractions, and what makes it special..."
              required
              style={{ minHeight: '150px' }}
            />
          </div>
          
          <div className="form-group">
            <label>Property Images</label>
            <div style={{
              border: '2px dashed #667eea',
              borderRadius: '12px',
              padding: '2rem',
              textAlign: 'center',
              background: 'rgba(102, 126, 234, 0.05)',
              transition: 'all 0.3s ease'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📸</div>
              <p style={{ color: '#666', marginBottom: '1rem' }}>
                Upload high-quality images of your property
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  background: 'white'
                }}
              />
              {images.length > 0 && (
                <p style={{ color: '#667eea', marginTop: '1rem', fontWeight: '600' }}>
                  {images.length} image(s) selected
                </p>
              )}
            </div>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button 
              type="submit" 
              className="btn btn-success" 
              disabled={loading}
              style={{ 
                padding: '1rem 3rem',
                fontSize: '1.1rem',
                fontWeight: '600'
              }}
            >
              {loading ? 'Adding Property...' : '🚀 List Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProperty;