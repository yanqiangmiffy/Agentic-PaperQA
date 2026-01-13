import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Loader2 } from 'lucide-react';

const QAPanel = ({ sections, onHighlightSections, isConfigured }) => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const messagesEndRef = useRef(null);
  const streamingAnswerRef = useRef('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streaming]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!question.trim() || !sections || sections.length === 0) {
      return;
    }

    if (!isConfigured) {
      alert('Please configure API keys first');
      return;
    }

    const userMessage = { role: 'user', content: question };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion('');
    setLoading(true);
    setStreaming(true);
    streamingAnswerRef.current = '';

    // Add placeholder for assistant message
    setMessages((prev) => [...prev, { role: 'assistant', content: '', streaming: true }]);

    try {
      const response = await fetch('/api/qa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: userMessage.content,
          sections: sections,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get answer');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let highlightedSections = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'sections') {
                // Highlight relevant sections
                highlightedSections = data.indices;
                onHighlightSections(data.indices);
              } else if (data.type === 'content') {
                // Append streaming content
                streamingAnswerRef.current += data.text;
                setMessages((prev) => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1] = {
                    role: 'assistant',
                    content: streamingAnswerRef.current,
                    streaming: true,
                    highlightedSections,
                  };
                  return newMessages;
                });
              } else if (data.type === 'done') {
                // Finalize message
                setMessages((prev) => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1] = {
                    role: 'assistant',
                    content: streamingAnswerRef.current,
                    streaming: false,
                    highlightedSections,
                  };
                  return newMessages;
                });
              }
            } catch (err) {
              console.error('Error parsing SSE data:', err);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error:', err);
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = {
          role: 'assistant',
          content: `Error: ${err.message}`,
          streaming: false,
          error: true,
        };
        return newMessages;
      });
    } finally {
      setLoading(false);
      setStreaming(false);
      streamingAnswerRef.current = '';
    }
  };

  return (
    <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ color: 'var(--color-accent-yellow)', marginBottom: '1.5rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <MessageSquare size={24} />
        Ask Questions
      </h2>

      {/* Messages */}
      <div style={{ flex: 1, overflow: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
        {messages.length === 0 ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'var(--color-text-secondary)',
            textAlign: 'center',
            fontSize: '14px',
            padding: '2rem',
          }}>
            <div>
              <MessageSquare size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <p>Upload a paper and ask questions about it</p>
              <p style={{ marginTop: '0.5rem', fontSize: '12px' }}>
                The AI will automatically select and highlight relevant sections
              </p>
            </div>
          </div>
        ) : (
          <div>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  marginBottom: '1rem',
                  padding: '1rem',
                  background: msg.role === 'user' ? 'var(--color-bg-tertiary)' : 'rgba(212, 175, 55, 0.05)',
                  border: msg.role === 'assistant' ? '1px solid rgba(212, 175, 55, 0.2)' : 'none',
                  borderRadius: '8px',
                  borderLeft: msg.role === 'user' ? '4px solid var(--color-accent-green)' : '4px solid var(--color-accent-yellow)',
                }}
              >
                <div style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  marginBottom: '0.5rem',
                  color: msg.role === 'user' ? 'var(--color-accent-green)' : 'var(--color-accent-yellow)',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}>
                  {msg.role === 'user' ? 'You' : 'AI Assistant'}
                  {msg.streaming && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
                  {msg.highlightedSections && msg.highlightedSections.length > 0 && (
                    <span style={{
                      background: 'var(--color-accent-yellow)',
                      color: '#000',
                      padding: '0.125rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '10px',
                    }}>
                      {msg.highlightedSections.length} sections selected
                    </span>
                  )}
                </div>
                <div style={{
                  color: msg.error ? '#ef4444' : 'var(--color-text-primary)',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.content}
                  {msg.streaming && <span style={{ animation: 'blink 1s infinite' }}>▋</span>}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          className="input-field"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about the paper..."
          disabled={loading || !sections || sections.length === 0 || !isConfigured}
          style={{ flex: 1 }}
        />
        <button
          type="submit"
          disabled={loading || !question.trim() || !sections || sections.length === 0 || !isConfigured}
          className="btn-primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
          }}
        >
          {loading ? (
            <>
              <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              Thinking...
            </>
          ) : (
            <>
              <Send size={18} />
              Send
            </>
          )}
        </button>
      </form>

      {!isConfigured && (
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem',
          background: 'rgba(212, 175, 55, 0.1)',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          borderRadius: '6px',
          color: 'var(--color-accent-yellow)',
          fontSize: '14px',
          textAlign: 'center',
        }}>
          Please configure API keys to start asking questions
        </div>
      )}
    </div>
  );
};

export default QAPanel;
