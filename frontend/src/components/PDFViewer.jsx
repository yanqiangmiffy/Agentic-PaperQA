import React, { useState } from 'react';
import { FileText, ExternalLink } from 'lucide-react';

const PDFViewer = ({ pdfUrl, filename }) => {
  const [activeTab, setActiveTab] = useState('embed');

  if (!pdfUrl && !filename) {
    return (
      <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          <FileText size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p>Upload a paper to view PDF</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'var(--color-accent-yellow)', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={24} />
          PDF Preview
        </h2>
        {pdfUrl && (
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--color-accent-yellow)',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            <ExternalLink size={16} />
            Open in new tab
          </a>
        )}
      </div>

      <div style={{ flex: 1, overflow: 'hidden', background: 'var(--color-bg-primary)', borderRadius: '6px' }}>
        {pdfUrl ? (
          <iframe
            src={pdfUrl}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              borderRadius: '6px',
            }}
            title="PDF Preview"
          />
        ) : (
          <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-secondary)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <FileText size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <p>PDF uploaded: {filename}</p>
              <p style={{ fontSize: '12px', marginTop: '0.5rem' }}>
                (Preview not available for uploaded files)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFViewer;
