import { Handle, Position } from 'reactflow';
import { MessageSquare } from 'lucide-react';

interface OutputNodeProps {
  data: { label: string };
}

export default function OutputNode({ data }: OutputNodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-gray-50 border-2 border-gray-500">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-gray-500" />
      <div className="flex items-center">
        <MessageSquare className="w-4 h-4 text-gray-600 mr-2" />
        <span className="text-sm font-medium text-gray-700">{data.label}</span>
      </div>
    </div>
  );
}
