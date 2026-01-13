import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookOpen } from 'lucide-react';

const MarkdownViewer = ({ markdown, sections, highlightedSections = [] }) => {
  const sectionRefs = useRef({});

  useEffect(() => {
    // Scroll to first highlighted section
    if (highlightedSections.length > 0) {
      const firstHighlighted = highlightedSections[0];
      if (sectionRefs.current[firstHighlighted]) {
        sectionRefs.current[firstHighlighted].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [highlightedSections]);

  const isHighlighted = (index) => highlightedSections.includes(index);

  return (
    <div className="card" style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ color: 'var(--color-accent-yellow)', marginBottom: '1.5rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <BookOpen size={24} />
        Parsed Content
      </h2>

      <div style={{ flex: 1, overflow: 'auto', paddingRight: '1rem' }}>
        {sections && sections.length > 0 ? (
          <div>
            {sections.map((section, index) => (
              <div
                key={index}
                ref={(el) => (sectionRefs.current[index] = el)}
                className={isHighlighted(index) ? 'section-highlight' : ''}
                style={{
                  marginBottom: '2rem',
                  padding: isHighlighted(index) ? '1rem' : '0',
                  borderRadius: '6px',
                  transition: 'all 0.3s ease',
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                }}>
                  <span style={{
                    background: isHighlighted(index) ? 'var(--color-accent-yellow)' : 'var(--color-bg-tertiary)',
                    color: isHighlighted(index) ? '#000' : 'var(--color-text-secondary)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}>
                    Section {index + 1}
                  </span>
                  {isHighlighted(index) && (
                    <span style={{
                      background: 'var(--color-accent-green)',
                      color: '#000',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}>
                      Relevant
                    </span>
                  )}
                </div>
                <div className="markdown-content">
                  <h2 style={{ color: isHighlighted(index) ? 'var(--color-accent-yellow)' : 'var(--color-text-primary)' }}>
                    {section.title}
                  </h2>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {section.content}
                  </ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        ) : markdown ? (
          <div className="markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {markdown}
            </ReactMarkdown>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'var(--color-text-secondary)',
            fontSize: '14px',
          }}>
            Upload a paper to see parsed content
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkdownViewer;
