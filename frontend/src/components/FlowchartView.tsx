 
import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { LectureData } from '../types';
import { generateFlowchartApi } from '../services/api';
import { Network, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

interface FlowchartViewProps {
  flowchart?: string;
  lecture?: LectureData;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'strict',
});

const flowchartCache = new Map<string, string>();

export const FlowchartView: React.FC<FlowchartViewProps> = ({
  flowchart: initialFlowchart,
  lecture,
}) => {
  const lectureId = lecture?.lecture_id || lecture?.video_id || '';

  const [flowchartText, setFlowchartText] = useState<string | null | undefined>(
    () =>
      initialFlowchart ||
      lecture?.flowchart ||
      (lectureId ? flowchartCache.get(lectureId) : undefined)
  );

  const [svgContent, setSvgContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    let active = true;

    if (flowchartText !== undefined) {
      return () => {
        active = false;
      };
    }

    const transcript = lecture?.transcript?.trim();

    if (!transcript) {
      setErrorMsg('Lecture transcript is missing. Reopen the lecture and try again.');
      return () => {
        active = false;
      };
    }

    const generate = async () => {
      setIsLoading(true);
      setErrorMsg('');
      setSvgContent('');

      try {
        const result = await generateFlowchartApi(transcript);

        if (!active) return;

        setFlowchartText(result);

        if (lectureId && result) {
          flowchartCache.set(lectureId, result);
        }

        if (!result) {
          setErrorMsg(
            'No clear step-by-step process was detected in this lecture.'
          );
        }
      } catch (error) {
        if (!active) return;

        setErrorMsg(
          error instanceof Error
            ? error.message
            : 'Failed to generate flowchart.'
        );
        setFlowchartText(null);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    generate();

    return () => {
      active = false;
    };
  }, [flowchartText, lecture?.transcript, lectureId, requestKey]);

  useEffect(() => {
    let active = true;

    const renderDiagram = async () => {
      if (!flowchartText) {
        setSvgContent('');
        return;
      }

      try {
        const id = `classecho-flow-${lectureId || 'lecture'}-${requestKey}`;
        const { svg } = await mermaid.render(id, flowchartText);

        if (active) {
          setSvgContent(svg);
          setErrorMsg('');
        }
      } catch (error) {
        console.error('Mermaid render error:', error);

        if (active) {
          setSvgContent('');
          setErrorMsg(
            'The generated flowchart could not be rendered. Try generating it again.'
          );
        }
      }
    };

    renderDiagram();

    return () => {
      active = false;
    };
  }, [flowchartText, lectureId, requestKey]);

  const retry = () => {
    setFlowchartText(undefined);
    setSvgContent('');
    setErrorMsg('');
    setRequestKey((key) => key + 1);
  };

  return (
    <div className="bg-[#EBECE0] border-4 border-[#131313] p-5 space-y-5 font-sans shadow-[6px_6px_0px_0px_#131313] rounded-3xl">

      <div className="flex items-center justify-between border-b-2 border-[#131313] pb-3">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-[#F5350A]" />

          <h3 className="text-xs font-bold text-[#131313] uppercase tracking-wider">
            Mermaid Concept Flowchart
          </h3>
        </div>

        {!isLoading && (
          <button
            type="button"
            onClick={retry}
            className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-[#131313] rounded-lg text-[11px] font-bold hover:bg-[#131313] hover:text-[#EBECE0]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Generate again
          </button>
        )}
      </div>

      {isLoading && (
        <div className="p-8 text-center text-[#131313] flex flex-col items-center gap-2 bg-[#EBECE0] border-2 border-[#131313] rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#F5350A]" />

          <span className="text-xs font-bold">
            Generating flowchart from lecture...
          </span>
        </div>
      )}

      {errorMsg && !isLoading && (
        <div className="p-4 bg-[#F5350A]/10 border-2 border-[#F5350A] text-[#F5350A] text-xs flex items-center gap-2 font-bold rounded-xl">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />

          <span>{errorMsg}</span>
        </div>
      )}

      {!isLoading && svgContent && (
        <div
          className="p-4 bg-white border-2 border-[#131313] overflow-x-auto flex justify-center shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      )}

      {!isLoading && flowchartText === null && !errorMsg && (
        <div className="p-6 text-center text-[#5C5A50] bg-[#EBECE0] border-2 border-[#131313] text-xs font-medium rounded-2xl">
          No clear step-by-step process was detected in this lecture, so a flowchart was not generated.
        </div>
      )}

      {flowchartText && (
        <details className="mt-2 text-[11px] font-mono text-[#5C5A50]">
          <summary className="cursor-pointer font-bold text-[#131313]">
            View Raw Mermaid Code
          </summary>

          <pre className="p-3 bg-[#131313] text-[#EBECE0] mt-2 overflow-x-auto rounded-xl">
            {flowchartText}
          </pre>
        </details>
      )}
    </div>
  );
};
