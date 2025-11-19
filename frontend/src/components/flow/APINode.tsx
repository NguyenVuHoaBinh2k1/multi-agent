import { Handle, Position } from 'reactflow';
import { Globe } from 'lucide-react';

interface APINodeProps {
  data: { label: string; url?: string; method?: string };
}

export default function APINode({ data }: APINodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-green-50 border-2 border-green-500 min-w-[150px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-green-500" />
      <div className="flex items-center">
        <Globe className="w-4 h-4 text-green-600 mr-2" />
        <span className="text-sm font-medium text-green-700">{data.label}</span>
      </div>
      {data.url && (
        <p className="text-xs text-gray-500 mt-1">
          {data.method || 'GET'} {data.url}
        </p>
      )}
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-500" />
    </div>
  );
}
