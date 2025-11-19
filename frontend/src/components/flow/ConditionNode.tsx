import { Handle, Position } from 'reactflow';
import { GitBranch } from 'lucide-react';

interface ConditionNodeProps {
  data: { label: string; condition?: string };
}

export default function ConditionNode({ data }: ConditionNodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-yellow-50 border-2 border-yellow-500 min-w-[150px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-yellow-500" />
      <div className="flex items-center">
        <GitBranch className="w-4 h-4 text-yellow-600 mr-2" />
        <span className="text-sm font-medium text-yellow-700">{data.label}</span>
      </div>
      {data.condition && (
        <p className="text-xs text-gray-500 mt-1">{data.condition}</p>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        style={{ left: '30%' }}
        className="w-3 h-3 bg-green-500"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        style={{ left: '70%' }}
        className="w-3 h-3 bg-red-500"
      />
    </div>
  );
}
