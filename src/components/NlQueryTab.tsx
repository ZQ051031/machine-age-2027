import { useState } from 'react';
import { answerNaturalLanguageQuery } from '../engine/nlQuery';
import type { Chemical, QueryResponse } from '../types/safety';

const examples = [
  'Can I store nitric acid with ethanol?',
  'What gloves for dichloromethane?',
  'How to dispose of acetone and chloroform?',
  'Spill response for hydrofluoric acid',
  'What is the PEL for benzene?',
];

export default function NlQueryTab({ onInspect }: { onInspect: (chemical: Chemical) => void }) {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<{ question: string; report: QueryResponse } | null>(null);
  const [error, setError] = useState(false);

  function run(value: string) {
    const text = value.trim();
    if (!text) { setError(true); return; }
    setError(false);
    setQuestion(text);
    setResponse({ question: text, report: answerNaturalLanguageQuery(text) });
  }

  return (
    <>
      <div className="panel-intro"><div><p className="eyebrow accent">05 / Ask LabGuard</p><h3>Ask a chemical safety question</h3>
        <p className="muted">Match a chemical by name, formula, alias, or CAS number and see why the rules returned this answer.</p></div></div>
      <p className="notice"><strong>On-Device Symbolic Reasoning (No Cloud LLM)</strong></p>
      <form className="query-form" onSubmit={(event) => { event.preventDefault(); run(question); }}>
        <label htmlFor="safety-query">Your safety question</label>
        <div className="query-row">
          <input id="safety-query" value={question} maxLength={400} onChange={(event) => { setQuestion(event.target.value); setError(false); }}
            placeholder="e.g. What gloves for dichloromethane?" aria-invalid={error || undefined} aria-describedby={error ? 'query-error' : undefined} />
          <button className="button primary" type="submit">Analyze question <span aria-hidden="true">→</span></button>
        </div>
        {error && <p className="field-error" id="query-error" role="alert">Enter a chemical safety question first.</p>}
      </form>
      <div className="example-list" aria-label="Example questions">
        <p className="eyebrow">Try an example</p>
        <div className="example-chips">{examples.map((example) => <button className="example-chip" type="button" key={example} onClick={() => run(example)}>{example}</button>)}</div>
      </div>
      <p className="sr-only" role="status">{response ? `Answer available for: ${response.question}` : ''}</p>
      {response && <article className="card query-result">
        <div className="split-heading"><h4>Answer</h4><span className="count-chip capitalize">{response.report.intent.replaceAll('_', ' ')}</span></div>
        <p className="result-question">{response.question}</p>
        <p className="answer-text">{response.report.answer}</p>
        {response.report.isUnknownData && <p className="field-note">The reference data cannot fully resolve this request.</p>}
        <h5>Matched chemicals</h5>
        {response.report.matchedChemicals.length ? <ul className="tag-list inspect-tags">
          {response.report.matchedChemicals.map((chemical) => (
            <li key={chemical.id}><button type="button" className="example-chip" onClick={() => onInspect(chemical)}>{chemical.name} <span aria-hidden="true">↗</span></button></li>
          ))}
        </ul> : <p>No chemical matched.</p>}
        <div className="tile-grid explain-grid">
          <section><h5>Facts Used</h5>
            {response.report.factsUsed.length ? <ul className="fact-list">
              {response.report.factsUsed.map((fact) => <li key={fact.chemicalId + ':' + fact.label}>
                <strong>{fact.label}</strong><span className="fact-source">{response.report.matchedChemicals.find((chemical) => chemical.id === fact.chemicalId)?.name ?? 'Contact-material reference'}</span>
                <span>{fact.value}</span>
              </li>)}
            </ul> : <p>No matched facts were available.</p>}
          </section>
          <section><h5>Reasoning Steps</h5><ol>{response.report.reasoningSteps.map((step) => <li key={step}>{step}</li>)}</ol></section>
        </div>
      </article>}
    </>
  );
}
