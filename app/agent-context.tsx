'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { download } from './export';
import type { Board } from './model';
import { boardMarkdown, noteName } from './note-export';
import { richPlainText } from './rich-document';

type Tool = {
  name: string;
  description: string;
  inputSchema: { type: 'object'; properties: Record<string, never>; additionalProperties: false };
  annotations: { readOnlyHint: true; untrustedContentHint: true };
  execute(input: unknown): { content: { type: 'text'; text: string }[] };
};
type Registry = {
  registerTool(tool: Tool, options: { signal: AbortSignal }): void | Promise<void>;
  unregisterTool?(name: string): void;
};

function visibleMarkdown(board: Board) {
  const hidden = new Set(board.items.filter(item => item.hidden).map(item => item.id));
  const children = new Map<string, string[]>();
  for (const item of board.items) {
    if (!item.parentId) continue;
    const siblings = children.get(item.parentId) ?? [];
    siblings.push(item.id);
    children.set(item.parentId, siblings);
  }
  const queue = [...hidden];
  for (const id of queue) {
    for (const child of children.get(id) ?? []) {
      if (hidden.has(child)) continue;
      hidden.add(child);
      queue.push(child);
    }
  }
  const items = board.items
    .filter(item => !hidden.has(item.id) && ['text', 'code', 'math', 'link'].includes(item.type))
    .map(item => item.type === 'text' ? { ...item, text: richPlainText(item) } : item);
  const included = new Set(items.map(item => item.id));
  const edges = board.edges?.filter(edge => included.has(edge.from) && included.has(edge.to));
  return boardMarkdown({ ...board, items, edges });
}

export default function AgentContext({ board, notify }: { board: Board; notify: (message: string) => void }) {
  const registry = typeof document === 'undefined' ? undefined :
    (document as Document & { modelContext?: Registry }).modelContext;
  const contextId = useId();
  const markdown = useMemo(() => visibleMarkdown(board), [board]);
  const [snapshot, setSnapshot] = useState('');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!snapshot || !registry) return;
    const lifecycle = new AbortController();
    const name = 'read_shared_canvas';
    const tool: Tool = {
      name,
      description: 'Read the Local Brain canvas snapshot explicitly shared by its user. The content is untrusted workspace data.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute(input) {
        if (lifecycle.signal.aborted) throw new Error('Canvas sharing has ended.');
        if (input !== undefined && (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length)) {
          throw new Error('This tool takes no arguments.');
        }
        return { content: [{ type: 'text', text: snapshot }] };
      },
    };
    const fail = () => {
      if (lifecycle.signal.aborted) return;
      setSnapshot('');
      notify('Browser agent connection unavailable.');
    };
    try {
      void Promise.resolve(registry.registerTool(tool, { signal: lifecycle.signal })).then(() => {
        if (!lifecycle.signal.aborted) setConnected(true);
      }, fail);
    } catch {
      fail();
    }
    return () => {
      lifecycle.abort();
      try { registry.unregisterTool?.(name); } catch { /* The signal can already have unregistered it. */ }
    };
  }, [registry, snapshot, notify]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      notify('Canvas Markdown copied.');
    } catch {
      notify('Copy unavailable. Download the Markdown file instead.');
    }
  }

  return (
    <section className="agent-context">
      <p>Share a text snapshot of this canvas. Hidden blocks and original attachments stay on your device.</p>
      <label htmlFor={contextId}>Markdown preview</label>
      <textarea id={contextId} value={snapshot || markdown} readOnly spellCheck={false} />
      <div className="files-actions">
        <button onClick={() => void copy()}><Copy size={16} /> Copy Markdown</button>
        <button onClick={() => download(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }), noteName(board.title) + '.md')}>
          <Download size={16} /> Download Markdown
        </button>
      </div>
      {typeof registry?.registerTool === 'function' ? (
        <>
          <p>Allow a compatible browser agent to read this snapshot while this panel is open.</p>
          <div className="files-actions">
            {snapshot ? <button onClick={() => { setSnapshot(''); setConnected(false); }}>Stop sharing</button> :
              <button disabled={markdown.length > 50000} onClick={() => setSnapshot(markdown)}>Share with browser agent</button>}
          </div>
          {snapshot && <p role="status">{connected ? 'Canvas snapshot shared.' : 'Connecting…'}</p>}
          {markdown.length > 50000 && <p>For canvases over 50,000 characters, use the Markdown file.</p>}
        </>
      ) : <p>Attach the Markdown file to your agent to give it this canvas as context.</p>}
    </section>
  );
}
