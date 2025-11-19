import { Handle, Position } from 'reactflow';
import { FileText } from 'lucide-react';

interface PromptNodeProps {
  data: { label: string; content?: string };
}

export default function PromptNode({ data }: PromptNodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-blue-50 border-2 border-blue-500 min-w-[150px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-blue-500" />
      <div className="flex items-center">
        <FileText className="w-4 h-4 text-blue-600 mr-2" />
        <span className="text-sm font-medium text-blue-700">{data.label}</span>
      </div>
      {data.content && (
        <p className="text-xs text-gray-500 mt-1 truncate max-w-[150px]">{data.content}</p>
      )}
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-blue-500" />
    </div>
  );
}
