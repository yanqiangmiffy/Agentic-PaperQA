import React, { useState } from 'react';
import ConfigPanel from './components/ConfigPanel';
import UploadPanel from './components/UploadPanel';
import PDFViewer from './components/PDFViewer';
import MarkdownViewer from './components/MarkdownViewer';
import QAPanel from './components/QAPanel';
import { Sparkles } from 'lucide-react';

function App() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [highlightedSections, setHighlightedSections] = useState([]);

  const handleParseComplete = (data) => {
    setParsedData(data);
    setHighlightedSections([]);
  };

  const handleHighlightSections = (indices) => {
    setHighlightedSections(indices);
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Grid Background */}
      <div className="grid-background" />

      {/* Main Container */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <header style={{
          padding: '2rem',
          borderBottom: '1px solid var(--color-border)',
          background: 'rgba(10, 10, 10, 0.8)',
          backdropFilter: 'blur(10px)',
        }}>
          <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
              <Sparkles size={32} style={{ color: 'var(--color-accent-yellow)' }} />
              <h1 style={{
                fontSize: '2rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, var(--color-accent-yellow) 0%, var(--color-accent-green) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                PaperQA - Agentic RAG Based TextIn System
              </h1>
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginLeft: '3rem' }}>
              Powered by TextIN OCR and DeepSeek AI
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main style={{
          maxWidth: '1600px',
          margin: '0 auto',
          padding: '2rem',
        }}>
          {/* Configuration */}
          <ConfigPanel
            onConfigSave={setIsConfigured}
            isConfigured={isConfigured}
          />

          {/* Upload Section */}
          <div style={{ marginBottom: '2rem' }}>
            <UploadPanel
              onParseComplete={handleParseComplete}
              isConfigured={isConfigured}
            />
          </div>

          {/* Two Column Layout */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2rem',
            marginBottom: '2rem',
          }}>
            {/* Left: PDF Viewer */}
            <div style={{ height: '600px' }}>
              <PDFViewer
                pdfUrl={parsedData?.pdf_url}
                filename={parsedData?.filename}
              />
            </div>

            {/* Right: Markdown Viewer */}
            <div style={{ height: '600px' }}>
              <MarkdownViewer
                markdown={parsedData?.markdown}
                sections={parsedData?.sections}
                highlightedSections={highlightedSections}
              />
            </div>
          </div>

          {/* QA Panel */}
          <div style={{ height: '500px' }}>
            <QAPanel
              sections={parsedData?.sections}
              onHighlightSections={handleHighlightSections}
              isConfigured={isConfigured}
            />
          </div>
        </main>

        {/* Footer */}
        <footer style={{
          padding: '2rem',
          borderTop: '1px solid var(--color-border)',
          background: 'rgba(10, 10, 10, 0.8)',
          backdropFilter: 'blur(10px)',
          textAlign: 'center',
          color: 'var(--color-text-secondary)',
          fontSize: '14px',
        }}>
          <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
            <p>Built with React, FastAPI, TextIN OCR, and DeepSeek AI</p>
            <p style={{ marginTop: '0.5rem', fontSize: '12px' }}>
              A demonstration of Agentic RAG for research paper Q&A
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
