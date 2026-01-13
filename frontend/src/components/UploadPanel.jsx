import React, { useState } from 'react';
import { Upload, Link as LinkIcon, FileText } from 'lucide-react';

const UploadPanel = ({ onParseComplete, isConfigured }) => {
  const [activeTab, setActiveTab] = useState('url');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    if (!isConfigured) {
      setError('Please configure API keys first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/parse/url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to parse PDF');
      }

      const data = await response.json();
      onParseComplete(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSubmit = async (e) => {
    e.preventDefault();
    if (!isConfigured) {
      setError('Please configure API keys first');
      return;
    }

    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to parse PDF');
      }

      const data = await response.json();
      onParseComplete(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{ color: 'var(--color-accent-yellow)', marginBottom: '1.5rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <FileText size={24} />
        Upload Paper
      </h2>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('url')}
          style={{
            padding: '0.5rem 1rem',
            background: activeTab === 'url' ? 'var(--color-accent-yellow)' : 'var(--color-bg-tertiary)',
            color: activeTab === 'url' ? '#000' : 'var(--color-text-primary)',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          <LinkIcon size={16} style={{ marginRight: '0.5rem', display: 'inline' }} />
          ArXiv URL
        </button>
        <button
          onClick={() => setActiveTab('file')}
          style={{
            padding: '0.5rem 1rem',
            background: activeTab === 'file' ? 'var(--color-accent-yellow)' : 'var(--color-bg-tertiary)',
            color: activeTab === 'file' ? '#000' : 'var(--color-text-primary)',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          <Upload size={16} style={{ marginRight: '0.5rem', display: 'inline' }} />
          Upload PDF
        </button>
      </div>

      {activeTab === 'url' && (
        <form onSubmit={handleUrlSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
              ArXiv Paper URL
            </label>
            <input
              type="text"
              className="input-field"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://arxiv.org/abs/2301.00000"
              required
              style={{ width: '100%' }}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="btn-primary"
          >
            {loading ? 'Parsing...' : 'Parse PDF'}
          </button>
        </form>
      )}

      {activeTab === 'file' && (
        <form onSubmit={handleFileSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
              Upload PDF File
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files[0])}
              style={{
                display: 'block',
                width: '100%',
                padding: '0.75rem',
                background: 'var(--color-bg-tertiary)',
                border: '1px solid var(--color-border)',
                borderRadius: '6px',
                color: 'var(--color-text-primary)',
                fontSize: '14px',
              }}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="btn-primary"
          >
            {loading ? 'Parsing...' : 'Parse PDF'}
          </button>
        </form>
      )}

      {loading && (
        <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="spinner"></div>
          <span style={{ color: 'var(--color-text-secondary)' }}>Parsing PDF with TextIN...</span>
        </div>
      )}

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
    </div>
  );
};

export default UploadPanel;
