import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('LabGuard AI', () => {
  it('identifies the product and directs readers to authoritative safety guidance', () => {
    const html = renderToStaticMarkup(<App />);

    expect(html).toContain('<h1>LabGuard AI</h1>');
    expect(html).toContain('Educational aid only');
    expect(html).toContain('safety data sheets (SDS)');
    expect(html).toContain('(EHS)');
  });
});
