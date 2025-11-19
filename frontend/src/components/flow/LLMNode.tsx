import { Handle, Position } from 'reactflow';
import { Brain } from 'lucide-react';

interface LLMNodeProps {
  data: { label: string; provider?: string; model?: string };
}

export default function LLMNode({ data }: LLMNodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-purple-50 border-2 border-purple-500 min-w-[150px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-purple-500" />
      <div className="flex items-center">
        <Brain className="w-4 h-4 text-purple-600 mr-2" />
        <span className="text-sm font-medium text-purple-700">{data.label}</span>
      </div>
      {data.provider && (
        <p className="text-xs text-gray-500 mt-1">
          {data.provider} / {data.model}
        </p>
      )}
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-purple-500" />
    </div>
  );
}
