import { formatDistanceToNow } from 'date-fns'
import './AIInsightsPanel.css'

export default function AIInsightsPanel({ insights, loading, onGenerate, hasContent, onUseTitle }) {
  return (
    <section className="ai-panel">
      <div className="ai-panel-header">
        <h3 className="ai-panel-title">✨ AI Insights</h3>
        <button
          type="button"
          className="ai-generate-button"
          onClick={onGenerate}
          disabled={loading || !hasContent}
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      {!hasContent && <p className="ai-panel-hint">Add more content to generate insights</p>}

      {loading && (
        <div className="ai-skeleton" aria-hidden="true">
          <div className="ai-skeleton-bar w80" />
          <div className="ai-skeleton-bar w60" />
          <div className="ai-skeleton-bar w90" />
        </div>
      )}

      {!loading && !insights && (
        <p className="ai-panel-empty">Click Generate to analyze this note with AI.</p>
      )}

      {!loading && insights && (
        <div className="ai-panel-content">
          <div className="ai-section">
            <p className="ai-section-label">📋 Summary</p>
            <p className="ai-section-text">{insights.summary}</p>
          </div>

          <div className="ai-section">
            <p className="ai-section-label">✅ Action Items</p>
            <ul className="ai-action-list">
              {(insights.action_items || []).map((item, index) => (
                <li key={`${item}-${index}`} className="ai-action-item">
                  <span className="ai-check">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ai-section">
            <p className="ai-section-label">💡 Suggested Title</p>
            <div className="ai-suggested-title">{insights.suggested_title}</div>
            <button
              type="button"
              className="ai-use-title"
              onClick={() => onUseTitle(insights.suggested_title)}
            >
              Use this title
            </button>
          </div>

          {insights.generatedAt && (
            <p className="ai-timestamp">
              Generated {formatDistanceToNow(new Date(insights.generatedAt))} ago
            </p>
          )}
        </div>
      )}
    </section>
  )
}
