// frontend/src/components/ui/AITutorWidget.jsx
// Asistente Tutor IA Contextual (EVA-IA con Gemini + Motor Experto)
import React, { useState } from 'react';
import { Sparkles, Send, X, Bot, Loader2 } from 'lucide-react';
import { api } from '../../api/client';

export function AITutorWidget({ context = {} }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: '¡Hola! Soy EVA-IA, tu tutor de arquitecturas de 64 bits. Pregúntame qué hace cualquier componente o por qué ocurre una falla.',
      source: 'system'
    }
  ]);

  const quickPrompts =
    context.module === 'Diagnóstico de Fallas'
      ? [
          '¿Cómo interpreto los Beep Codes?',
          '¿Por qué falla el arranque sin video?',
          '¿Para qué sirve limpiar el CMOS?'
        ]
      : [
          '¿Por qué importa la arquitectura de 64 bits aquí?',
          '¿Qué pasa si omito o invierto este paso?',
          '¿Qué función cumple este componente?'
        ];

  const handleSend = async (questionText) => {
    const q = (questionText ?? input).trim();
    if (!q || isLoading) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!questionText) setInput('');
    setIsLoading(true);

    try {
      const res = await api.askAITutor(q, context);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply || 'No pude generar una respuesta en este momento.',
          source: res.source || 'gemini'
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Error de conexión con el servidor EVA-IA. Verifica que el backend esté activo.',
          source: 'error'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="eva-ai-widget-root">
      {!isOpen ? (
        <button
          className="eva-ai-fab"
          onClick={() => setIsOpen(true)}
          title="Abrir Tutor Inteligente EVA-IA"
        >
          <Sparkles size={18} />
          <span>Tutor IA</span>
        </button>
      ) : (
        <div className="eva-ai-panel">
          <div className="eva-ai-header">
            <div className="eva-ai-title-group">
              <Bot size={18} className="text-cyan-400" />
              <div>
                <div className="eva-ai-title">EVA-IA · Tutor 64-Bit</div>
                <div className="eva-ai-subtitle">
                  {context.componentName || context.scenarioTitle || 'Asistencia Contextual'}
                </div>
              </div>
            </div>
            <button
              className="eva-ai-close"
              onClick={() => setIsOpen(false)}
              title="Minimizar Tutor IA"
            >
              <X size={16} />
            </button>
          </div>

          <div className="eva-ai-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`eva-ai-msg ${msg.role}`}>
                <p>{msg.text}</p>
                {msg.role === 'assistant' && msg.source !== 'system' && (
                  <span className="eva-ai-source-tag">
                    {msg.source === 'gemini' ? '✦ Gemini AI' : '⚡ Motor Experto x64'}
                  </span>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="eva-ai-msg assistant loading">
                <Loader2 size={14} className="spin-icon" />
                <span>Analizando arquitectura de 64 bits...</span>
              </div>
            )}
          </div>

          <div className="eva-ai-quick-chips">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                className="eva-ai-chip"
                onClick={() => handleSend(qp)}
                disabled={isLoading}
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            className="eva-ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              placeholder="Pregunta sobre hardware o fallas..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()}>
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
