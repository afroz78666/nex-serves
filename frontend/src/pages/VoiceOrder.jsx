import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const SAMPLE_TRANSCRIPTS = [
  'Hello, I need 10 plates of Paneer Butter Masala and 20 Butter Naan for our team meeting tomorrow.',
  'Hi, please arrange 15 Chicken Biryani and 5 Raita for the board meeting on Friday.',
  'Good morning, we need 8 Veg Biryani, 4 Dal Makhani, and 10 Garlic Naan for lunch.',
  'I would like to order 25 Chicken Tikka and 12 Fresh Juice for our corporate event.',
];

export default function VoiceOrder() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedOrder, setParsedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');
  const [bars, setBars] = useState(Array(20).fill(4));
  const [callerPhone, setCallerPhone] = useState('');
  const [useSpeechAPI, setUseSpeechAPI] = useState(!!window.SpeechRecognition || !!window.webkitSpeechRecognition);
  const recognitionRef = useRef(null);
  const animRef = useRef(null);
  const navigate = useNavigate();

  const animateBars = (active) => {
    if (!active) { setBars(Array(20).fill(4)); if (animRef.current) cancelAnimationFrame(animRef.current); return; }
    const animate = () => {
      setBars(Array(20).fill(0).map(() => active ? Math.floor(8 + Math.random() * 50) : 4));
      if (active) animRef.current = setTimeout(animate, 100);
    };
    animate();
  };

  const startListening = () => {
    setError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setUseSpeechAPI(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';
    recognition.onstart = () => { setListening(true); animateBars(true); };
    recognition.onresult = (e) => {
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
      }
      if (final) setTranscript(prev => prev + ' ' + final);
    };
    recognition.onerror = (e) => { setError(`Speech recognition error: ${e.error}`); stopListening(); };
    recognition.onend = () => stopListening();
    recognition.start();
  };

  const stopListening = () => {
    setListening(false);
    animateBars(false);
    if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch {} }
  };

  const useSampleTranscript = (t) => { setTranscript(t); setParsedOrder(null); setSuccess(null); };

  const parseAndPreview = async () => {
    if (!transcript.trim()) return setError('Please speak or type a transcript first');
    setLoading(true); setError('');
    try {
      const { data } = await axios.post('/api/orders/webhook/phone', {
        transcript: transcript.trim(),
        callerPhone: callerPhone || 'VOICE-ORDER',
      });
      setParsedOrder(data.order);
      setSuccess(null);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to parse order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => () => { animateBars(false); }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🎙️ Voice Order</h1>
        <p>Capture orders via speech — real-time transcription and auto-parsing</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        {/* Voice Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            {/* Mic Button */}
            <div
              onClick={listening ? stopListening : startListening}
              style={{
                width: 120, height: 120, borderRadius: '50%', margin: '0 auto 24px',
                background: listening
                  ? 'linear-gradient(135deg, #ef4444, #f97316)'
                  : 'linear-gradient(135deg, var(--brand-primary), #a78bfa)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 48, cursor: 'pointer',
                boxShadow: listening
                  ? '0 0 0 20px rgba(239,68,68,0.15), 0 0 0 40px rgba(239,68,68,0.05)'
                  : '0 0 0 16px rgba(108,99,255,0.12), 0 8px 40px rgba(108,99,255,0.4)',
                transition: 'all 0.3s ease',
                animation: listening ? 'pulse 1.5s infinite' : 'none',
              }}
            >
              {listening ? '⏹️' : '🎙️'}
            </div>

            <h3 style={{ marginBottom: 8 }}>{listening ? '🔴 Recording...' : 'Click Mic to Start'}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
              {listening ? 'Speak clearly — say items and quantities' : 'Voice input uses Web Speech API (Chrome recommended)'}
            </p>

            {/* Visualizer */}
            <div className="voice-visualizer" style={{ justifyContent: 'center' }}>
              {bars.map((h, i) => (
                <div key={i} className="voice-bar" style={{ height: h, opacity: listening ? 1 : 0.3 }} />
              ))}
            </div>
          </div>

          {/* Caller Phone */}
          <div className="card">
            <div className="form-group">
              <label className="form-label">Caller Phone (optional)</label>
              <input className="form-input" placeholder="+91 9876543210" value={callerPhone} onChange={e => setCallerPhone(e.target.value)} />
            </div>
          </div>

          {/* Transcript */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 15 }}>📝 Transcript</h3>
              {transcript && <button className="btn btn-secondary btn-sm" onClick={() => { setTranscript(''); setParsedOrder(null); }}>Clear</button>}
            </div>
            <textarea
              className="form-textarea"
              rows={5}
              placeholder="Transcript will appear here, or type manually..."
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
            />
            {error && <div style={{ marginTop: 8, color: '#ef4444', fontSize: 13 }}>{error}</div>}
            <button
              className="btn btn-primary w-full"
              style={{ marginTop: 16 }}
              onClick={parseAndPreview}
              disabled={loading || !transcript.trim()}
            >
              {loading ? '⏳ Parsing...' : '🔍 Parse & Preview Order'}
            </button>
          </div>

          {/* Sample transcripts */}
          <div className="card">
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>💡 Sample Transcripts</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Click to use as transcript:</p>
            {SAMPLE_TRANSCRIPTS.map((t, i) => (
              <div
                key={i}
                onClick={() => useSampleTranscript(t)}
                style={{ padding: '10px 12px', background: 'var(--bg-elevated)', borderRadius: 8, cursor: 'pointer', marginBottom: 8, fontSize: 13, border: '1px solid var(--border-subtle)', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--brand-primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
              >
                "{t}"
              </div>
            ))}
          </div>
        </div>

        {/* Parsed Order Preview */}
        <div>
          {!parsedOrder && !success && (
            <div className="card" style={{ textAlign: 'center', padding: '60px 30px' }}>
              <div style={{ fontSize: 64, marginBottom: 16, opacity: 0.4 }}>🤖</div>
              <h3 style={{ color: 'var(--text-secondary)' }}>AI Order Parser</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8 }}>
                After speaking or typing a transcript, click "Parse & Preview" to extract menu items and quantities automatically.
              </p>
              <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-elevated)', borderRadius: 10, fontSize: 12, color: 'var(--text-muted)', textAlign: 'left' }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>How it works:</div>
                <div>1. 🎙️ Record voice or type transcript</div>
                <div style={{ marginTop: 4 }}>2. 🔍 System parses item names &amp; quantities</div>
                <div style={{ marginTop: 4 }}>3. ✅ Review and confirm the order</div>
                <div style={{ marginTop: 4 }}>4. 📋 Order saved to dashboard instantly</div>
              </div>
            </div>
          )}

          {success && (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
              <h2 style={{ marginBottom: 12 }}>Order Confirmed!</h2>
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#10b981', fontFamily: 'Outfit' }}>{success.orderNumber}</div>
                <div style={{ color: 'var(--text-secondary)', marginTop: 6 }}>₹{success.total?.toLocaleString('en-IN')} · {success.items?.length} items</div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>📋 Dashboard</button>
                <button className="btn btn-secondary" onClick={() => { setSuccess(null); setParsedOrder(null); setTranscript(''); }}>🎙️ New Voice Order</button>
              </div>
            </div>
          )}

          {parsedOrder && !success && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤖</div>
                <div>
                  <h3 style={{ fontSize: 16 }}>Parsed Order Preview</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>AI extracted the following from your transcript</p>
                </div>
              </div>

              <div style={{ marginBottom: 16, padding: '12px 14px', background: 'var(--bg-elevated)', borderRadius: 10 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Source Transcript</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{parsedOrder.specialInstructions?.substring(0, 200)}"</div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 600 }}>EXTRACTED ITEMS</div>
                {parsedOrder.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-elevated)', borderRadius: 8, marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>₹{item.price} each</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700 }}>×{item.qty}</div>
                      <div style={{ fontSize: 13, color: '#f59e0b', fontWeight: 700 }}>₹{item.qty * item.price}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16, marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  <span>Subtotal</span><span>₹{parsedOrder.subtotal?.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                  <span>GST (18%)</span><span>₹{parsedOrder.tax?.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 22, color: '#f59e0b', fontFamily: 'Outfit' }}>
                  <span>Total</span><span>₹{parsedOrder.total?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-success w-full" onClick={() => setSuccess(parsedOrder)}>
                  ✅ Confirm Order
                </button>
                <button className="btn btn-secondary" onClick={() => setParsedOrder(null)}>
                  Re-parse
                </button>
              </div>

              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                ✅ Order already saved to system as <strong>{parsedOrder.orderNumber}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
