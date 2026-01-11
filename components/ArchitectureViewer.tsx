
import React, { useEffect, useRef } from 'react';

interface ArchitectureViewerProps {
  code: string;
  id: string;
}

const ArchitectureViewer: React.FC<ArchitectureViewerProps> = ({ code, id }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const render = async () => {
      if (containerRef.current && (window as any).mermaid) {
        containerRef.current.innerHTML = `<pre class="mermaid">${code}</pre>`;
        try {
          await (window as any).mermaid.run({
            nodes: [containerRef.current.querySelector('.mermaid')]
          });
        } catch (error) {
          console.error("Mermaid error:", error);
          containerRef.current.innerHTML = `<div class="p-4 bg-red-900/20 text-red-400 border border-red-900/50 rounded-lg text-xs font-mono">Mermaid Syntax Error. Check Console.</div>`;
        }
      }
    };
    render();
  }, [code, id]);

  return (
    <div className="w-full bg-[#0c0c0e] border border-white/5 rounded-2xl overflow-hidden p-6 shadow-inner">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500">Visualisation Interactive</h4>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
          <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
          <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
        </div>
      </div>
      <div ref={containerRef} className="flex justify-center items-center overflow-x-auto min-h-[300px]" />
    </div>
  );
};

export default ArchitectureViewer;
