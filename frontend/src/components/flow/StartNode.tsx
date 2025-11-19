import { Handle, Position } from 'reactflow';
import { Play } from 'lucide-react';

interface StartNodeProps {
  data: { label: string };
}

export default function StartNode({ data }: StartNodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-green-50 border-2 border-green-500">
      <div className="flex items-center">
        <Play className="w-4 h-4 text-green-600 mr-2" />
        <span className="text-sm font-medium text-green-700">{data.label}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-500" />
    </div>
  );
}
