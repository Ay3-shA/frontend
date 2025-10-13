import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { propertyAPI } from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';

const EditProperty: React.FC = () => {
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
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await propertyAPI.getProperty(id!);
        const property = response.data;
        
        setFormData({
          title: property.title,
          description: property.description,
          price: property.price.toString(),
          location: property.location,
          type: property.type,
          bedrooms: property.bedrooms.toString(),
          bathrooms: property.bathrooms.toString(),
          area: property.area?.toString() || '',
        });
        
        setExistingImages(property.images || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch property');
      }
    };

    if (id) {
      fetchProperty();
    }
  }, [id]);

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

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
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
      
      // Add existing images that weren't removed
      existingImages.forEach((imageUrl) => {
        data.append('existingImages', imageUrl);
      });
      
      // Add new images
      images.forEach((image) => {
        data.append('images', image);
      });

      await propertyAPI.updateProperty(id!, data);
      setSuccess(true);
      
      // Redirect to property list after 2 seconds
      setTimeout(() => {
        navigate('/property-list');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update property');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return;
    }

    try {
      await propertyAPI.deleteProperty(id!);
      navigate('/property-list');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete property');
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
            You need to be a property owner to edit properties.
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/property-list')}
          >
            Back to Properties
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
            Edit Property
          </h2>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>
            Update your property details and images
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">Property updated successfully! 🎉</div>}
        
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
          
          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="form-group">
              <label>Current Images</label>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                {existingImages.map((imageUrl, index) => (
                  <div key={index} style={{ position: 'relative' }}>
                    <img 
                      src={imageUrl} 
                      alt={`Property ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '120px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '2px solid #e1e5e9'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      style={{
                        position: 'absolute',
                        top: '5px',
                        right: '5px',
                        background: '#ff6b6b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '25px',
                        height: '25px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* New Images */}
          <div className="form-group">
            <label>Add New Images</label>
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
                Upload additional high-quality images of your property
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
                  {images.length} new image(s) selected
                </p>
              )}
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
            <button 
              type="submit" 
              className="btn btn-success" 
              disabled={loading}
              style={{ 
                padding: '1rem 2rem',
                fontSize: '1.1rem',
                fontWeight: '600'
              }}
            >
              {loading ? 'Updating...' : '💾 Update Property'}
            </button>
            
            <button 
              type="button"
              className="btn btn-secondary" 
              onClick={() => navigate('/property-list')}
              style={{ 
                padding: '1rem 2rem',
                fontSize: '1.1rem',
                fontWeight: '600'
              }}
            >
              Cancel
            </button>
            
            <button 
              type="button"
              className="btn" 
              onClick={handleDelete}
              style={{ 
                padding: '1rem 2rem',
                fontSize: '1.1rem',
                fontWeight: '600',
                background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer'
              }}
            >
              🗑️ Delete Property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProperty;

