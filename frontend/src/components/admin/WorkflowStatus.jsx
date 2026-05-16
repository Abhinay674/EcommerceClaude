/**
 * WorkflowStatus Component
 *
 * Shows a live progress panel for the multi-agent orchestration workflow.
 * Polls the backend every 1.5 seconds until the workflow reaches a
 * terminal state (completed / failed).
 *
 * Each agent card shows: pending → running → completed / failed
 */

import { useEffect, useState, useRef } from 'react';
import { getWorkflowStatus } from '../../api/admin';
import {
  CheckCircle, XCircle, Loader, Clock,
  ShieldCheck, Image, Search, Sparkles, Tag,
} from 'lucide-react';

// ── Agent display metadata ─────────────────────────────────────────────────
const AGENTS = [
  {
    key: 'validation',
    label: 'Validation Agent',
    description: 'Checks required fields, price validity, and duplicate names',
    icon: ShieldCheck,
    critical: true,   // if this fails, whole pipeline stops
  },
  {
    key: 'image',
    label: 'Image Agent',
    description: 'Processes uploaded images and generates URLs',
    icon: Image,
    critical: false,
  },
  {
    key: 'seo',
    label: 'SEO Agent',
    description: 'Generates SEO title, meta description, and keywords',
    icon: Search,
    critical: false,
  },
  {
    key: 'aiDescription',
    label: 'AI Description Agent',
    description: 'Writes a professional product description',
    icon: Sparkles,
    critical: false,
  },
  {
    key: 'tagGeneration',
    label: 'Tag Generation Agent',
    description: 'Auto-generates searchable tags from name and category',
    icon: Tag,
    critical: false,
  },
];

// ── Status styling map ─────────────────────────────────────────────────────
function statusStyle(status) {
  switch (status) {
    case 'completed': return { dot: 'bg-green-500',  text: 'text-green-400',  label: 'Completed' };
    case 'failed':    return { dot: 'bg-red-500',    text: 'text-red-400',    label: 'Failed'    };
    case 'running':   return { dot: 'bg-yellow-400 animate-pulse', text: 'text-yellow-300', label: 'Running…' };
    case 'skipped':   return { dot: 'bg-gray-600',   text: 'text-gray-500',   label: 'Skipped'   };
    default:          return { dot: 'bg-gray-700',   text: 'text-gray-500',   label: 'Pending'   };
  }
}

function AgentIcon({ status, IconComponent }) {
  if (status === 'completed') return <CheckCircle className="w-5 h-5 text-green-400" />;
  if (status === 'failed')    return <XCircle     className="w-5 h-5 text-red-400"   />;
  if (status === 'running')   return <Loader      className="w-5 h-5 text-yellow-300 animate-spin" />;
  return <IconComponent className="w-5 h-5 text-gray-500" />;
}

// ── Main component ─────────────────────────────────────────────────────────
export default function WorkflowStatus({ workflowId, onComplete }) {
  const [workflow, setWorkflow] = useState(null);
  const [error, setError]       = useState('');
  const intervalRef             = useRef(null);

  useEffect(() => {
    if (!workflowId) return;

    // Poll immediately, then every 1.5s
    const poll = async () => {
      try {
        const data = await getWorkflowStatus(workflowId);
        setWorkflow(data);

        // Stop polling when workflow reaches terminal state
        if (data.status === 'completed' || data.status === 'failed') {
          clearInterval(intervalRef.current);
          if (data.status === 'completed' && onComplete) onComplete(data);
        }
      } catch (err) {
        setError('Could not fetch workflow status.');
        clearInterval(intervalRef.current);
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 1500);
    return () => clearInterval(intervalRef.current);
  }, [workflowId]);

  if (!workflowId) return null;
  if (error) return <p className="text-red-400 text-sm mt-4">{error}</p>;
  if (!workflow) {
    return (
      <div className="mt-6 flex items-center gap-2 text-gray-400 text-sm">
        <Loader className="w-4 h-4 animate-spin" /> Connecting to workflow…
      </div>
    );
  }

  const agents = workflow.agents || {};
  const overallDone = workflow.status === 'completed' || workflow.status === 'failed';
  const completedCount = AGENTS.filter(a => agents[a.key]?.status === 'completed').length;

  return (
    <div className="mt-6 bg-[#161616] border border-gray-800 rounded-2xl p-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-white font-semibold text-base">Orchestration Pipeline</h3>
          <p className="text-gray-500 text-xs mt-0.5">
            {overallDone
              ? workflow.status === 'completed'
                ? '✅ All agents finished — product saved'
                : '❌ Pipeline failed'
              : `Running agents in parallel… (${completedCount}/${AGENTS.length})`}
          </p>
        </div>

        {/* Overall status badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide
          ${workflow.status === 'completed' ? 'bg-green-900/50 text-green-400 border border-green-700'
          : workflow.status === 'failed'    ? 'bg-red-900/50   text-red-400   border border-red-700'
          : 'bg-yellow-900/50 text-yellow-400 border border-yellow-700'}`}>
          {workflow.status}
        </span>
      </div>

      {/* ── Progress bar ── */}
      <div className="w-full bg-gray-800 rounded-full h-1.5 mb-5 overflow-hidden">
        <div
          className={`h-1.5 rounded-full transition-all duration-700
            ${workflow.status === 'failed' ? 'bg-red-500' : 'bg-green-500'}`}
          style={{ width: `${(completedCount / AGENTS.length) * 100}%` }}
        />
      </div>

      {/* ── Agent cards ── */}
      <div className="space-y-3">
        {AGENTS.map((agent) => {
          const agentData = agents[agent.key] || {};
          const s = statusStyle(agentData.status);
          const Icon = agent.icon;

          return (
            <div
              key={agent.key}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all duration-300
                ${agentData.status === 'running'   ? 'border-yellow-700/50 bg-yellow-950/20'
                : agentData.status === 'completed' ? 'border-green-800/40 bg-green-950/10'
                : agentData.status === 'failed'    ? 'border-red-800/40   bg-red-950/10'
                : 'border-gray-800 bg-[#0f0f0f]'}`}
            >
              {/* Agent icon */}
              <div className="mt-0.5 shrink-0">
                <AgentIcon status={agentData.status} IconComponent={Icon} />
              </div>

              {/* Agent info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white text-sm font-medium">{agent.label}</span>
                  {agent.critical && (
                    <span className="text-[10px] bg-orange-900/50 text-orange-400 border border-orange-700 px-1.5 py-0.5 rounded">
                      critical
                    </span>
                  )}
                  <span className={`text-xs ml-auto ${s.text}`}>{s.label}</span>
                </div>
                <p className="text-gray-500 text-xs mt-0.5">{agent.description}</p>

                {/* Show agent output on completion */}
                {agentData.status === 'completed' && agentData.result && (
                  <div className="mt-2 text-xs text-gray-400 bg-black/30 rounded-lg p-2 font-mono truncate">
                    {agent.key === 'seo' && agentData.result.title && (
                      <span>Title: {agentData.result.title}</span>
                    )}
                    {agent.key === 'tagGeneration' && agentData.result.tags && (
                      <span>Tags: {agentData.result.tags.join(', ')}</span>
                    )}
                    {agent.key === 'image' && agentData.result.count !== undefined && (
                      <span>{agentData.result.count} image(s) processed</span>
                    )}
                    {agent.key === 'aiDescription' && (
                      <span>{agentData.result.usedAI ? '🤖 AI generated' : '📝 Template used'}</span>
                    )}
                    {agent.key === 'validation' && (
                      <span>✓ All fields valid</span>
                    )}
                  </div>
                )}

                {/* Show error if agent failed */}
                {agentData.status === 'failed' && agentData.error && (
                  <p className="mt-1.5 text-xs text-red-400 bg-red-950/30 rounded px-2 py-1">
                    {agentData.error}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Final product link ── */}
      {workflow.status === 'completed' && workflow.finalProductId && (
        <div className="mt-5 p-4 bg-green-950/20 border border-green-800/40 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
          <div>
            <p className="text-green-300 text-sm font-medium">Product saved to MongoDB</p>
            <p className="text-gray-400 text-xs mt-0.5">
              "{workflow.finalProductId.name}" — ${workflow.finalProductId.price} — {workflow.finalProductId.category}
            </p>
          </div>
        </div>
      )}

      {/* ── Error summary ── */}
      {workflow.status === 'failed' && workflow.errorMessage && (
        <div className="mt-5 p-4 bg-red-950/20 border border-red-800/40 rounded-xl flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-400 shrink-0" />
          <div>
            <p className="text-red-300 text-sm font-medium">Pipeline failed</p>
            <p className="text-gray-400 text-xs mt-0.5">{workflow.errorMessage}</p>
          </div>
        </div>
      )}

      {/* ── Workflow ID (for debugging) ── */}
      <p className="mt-4 text-[10px] text-gray-700 font-mono">Workflow ID: {workflow.workflowId}</p>
    </div>
  );
}
