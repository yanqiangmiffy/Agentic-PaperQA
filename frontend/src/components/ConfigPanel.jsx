import React, { useState } from 'react';
import { Settings, Eye, EyeOff } from 'lucide-react';

const ConfigPanel = ({ onConfigSave, isConfigured }) => {
  const [isOpen, setIsOpen] = useState(!isConfigured);
  const [showSecrets, setShowSecrets] = useState(false);
  const [config, setConfig] = useState({
    textin_app_id: '',
    textin_secret: '',
    deepseek_api_key: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error('Failed to save configuration');
      }

      const data = await response.json();
      onConfigSave(true);
      setIsOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: isConfigured ? 'var(--color-accent-green)' : 'var(--color-accent-yellow)',
          color: '#000',
          padding: '0.75rem 1.5rem',
          borderRadius: '6px',
          fontWeight: 600,
          fontSize: '14px',
        }}
      >
        <Settings size={18} />
        {isConfigured ? 'Configuration ✓' : 'Configure API Keys'}
      </button>

      {isOpen && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2 style={{ color: 'var(--color-accent-yellow)', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
            API Configuration
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                TextIN App ID
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                className="input-field"
                value={config.textin_app_id}
                onChange={(e) => setConfig({ ...config, textin_app_id: e.target.value })}
                placeholder="Enter your TextIN App ID"
                required
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                TextIN Secret Code
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                className="input-field"
                value={config.textin_secret}
                onChange={(e) => setConfig({ ...config, textin_secret: e.target.value })}
                placeholder="Enter your TextIN Secret Code"
                required
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                DeepSeek API Key
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                className="input-field"
                value={config.deepseek_api_key}
                onChange={(e) => setConfig({ ...config, deepseek_api_key: e.target.value })}
                placeholder="Enter your DeepSeek API Key"
                required
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Saving...' : 'Save Configuration'}
              </button>

              <button
                type="button"
                onClick={() => setShowSecrets(!showSecrets)}
                style={{
                  background: 'var(--color-bg-tertiary)',
                  color: 'var(--color-text-primary)',
                  padding: '0.75rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                {showSecrets ? <EyeOff size={18} /> : <Eye size={18} />}
                {showSecrets ? 'Hide' : 'Show'}
              </button>
            </div>

            {error && (
              <div style={{
                marginTop: '1rem',
                padding: '0.75rem',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '6px',
                color: '#ef4444',
                fontSize: '14px',
              }}>
                {error}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

export default ConfigPanel;
