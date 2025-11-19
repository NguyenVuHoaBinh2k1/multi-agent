import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Save, Play, Settings, FileText, Database, Globe } from 'lucide-react';
import { useAgentStore } from '../stores/agentStore';
import { promptApi, providerApi } from '../services/api';
import type { Prompt, LLMProvider } from '../types';

// Custom node types
import StartNode from '../components/flow/StartNode';
import PromptNode from '../components/flow/PromptNode';
import LLMNode from '../components/flow/LLMNode';
import OutputNode from '../components/flow/OutputNode';
import ConditionNode from '../components/flow/ConditionNode';
import APINode from '../components/flow/APINode';

const nodeTypes = {
  start: StartNode,
  prompt: PromptNode,
  llm: LLMNode,
  output: OutputNode,
  condition: ConditionNode,
  api: APINode,
};

export default function AgentBuilder() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentAgent, fetchAgent, updateAgent, updateFlowData } = useAgentStore();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [providers, setProviders] = useState<LLMProvider[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showPromptEditor, setShowPromptEditor] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Partial<Prompt> | null>(null);

  // Agent settings form
  const [settings, setSettings] = useState({
    name: '',
    description: '',
    llm_provider: 'openai',
    llm_model: 'gpt-3.5-turbo',
    temperature: '0.7',
    max_tokens: 2000,
  });

  useEffect(() => {
    if (id) {
      fetchAgent(parseInt(id));
      loadPrompts(parseInt(id));
      loadProviders();
    }
  }, [id, fetchAgent]);

  useEffect(() => {
    if (currentAgent) {
      setSettings({
        name: currentAgent.name,
        description: currentAgent.description || '',
        llm_provider: currentAgent.llm_provider,
        llm_model: currentAgent.llm_model,
        temperature: currentAgent.temperature,
        max_tokens: currentAgent.max_tokens,
      });

      // Load flow data
      if (currentAgent.flow_data?.nodes) {
        setNodes(currentAgent.flow_data.nodes as Node[]);
        setEdges(currentAgent.flow_data.edges as Edge[]);
      } else {
        // Initialize with default nodes
        setNodes([
          {
            id: 'start',
            type: 'start',
            position: { x: 250, y: 50 },
            data: { label: 'Start' },
          },
          {
            id: 'llm',
            type: 'llm',
            position: { x: 250, y: 200 },
            data: { label: 'LLM', provider: 'openai', model: 'gpt-3.5-turbo' },
          },
          {
            id: 'output',
            type: 'output',
            position: { x: 250, y: 350 },
            data: { label: 'Output' },
          },
        ]);
        setEdges([
          { id: 'e1', source: 'start', target: 'llm' },
          { id: 'e2', source: 'llm', target: 'output' },
        ]);
      }
    }
  }, [currentAgent, setNodes, setEdges]);

  const loadPrompts = async (agentId: number) => {
    try {
      const response = await promptApi.list(agentId);
      setPrompts(response.data);
    } catch (error) {
      console.error('Failed to load prompts:', error);
    }
  };

  const loadProviders = async () => {
    try {
      const response = await providerApi.list();
      setProviders(response.data.providers);
    } catch (error) {
      console.error('Failed to load providers:', error);
    }
  };

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleSave = async () => {
    if (!id) return;
    try {
      await updateAgent(parseInt(id), settings);
      await updateFlowData(parseInt(id), { nodes, edges });
      alert('Agent saved successfully!');
    } catch (error) {
      console.error('Failed to save agent:', error);
      alert('Failed to save agent');
    }
  };

  const handleSavePrompt = async () => {
    if (!id || !editingPrompt) return;
    try {
      if (editingPrompt.id) {
        await promptApi.update(parseInt(id), editingPrompt.id, editingPrompt);
      } else {
        await promptApi.create(parseInt(id), editingPrompt as any);
      }
      loadPrompts(parseInt(id));
      setShowPromptEditor(false);
      setEditingPrompt(null);
    } catch (error) {
      console.error('Failed to save prompt:', error);
    }
  };

  const addNode = (type: string) => {
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: { label: type.charAt(0).toUpperCase() + type.slice(1) },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  if (!currentAgent) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      {/* Toolbar */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <h1 className="text-2xl font-bold text-gray-900">{settings.name}</h1>
          <span className="px-2 py-1 text-xs bg-gray-100 rounded-full">
            {currentAgent.status}
          </span>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowPromptEditor(true)}
            className="flex items-center px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <FileText className="w-4 h-4 mr-2" />
            Prompts
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </button>
          <button
            onClick={handleSave}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </button>
          <button
            onClick={() => navigate(`/agents/${id}/chat`)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Play className="w-4 h-4 mr-2" />
            Test
          </button>
        </div>
      </div>

      {/* Flow Canvas */}
      <div className="h-full bg-white rounded-xl border border-gray-200">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Controls />
          <Background />
          <Panel position="top-left" className="bg-white p-3 rounded-lg shadow-lg border">
            <div className="text-sm font-medium mb-2">Add Node</div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => addNode('prompt')}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
              >
                Prompt
              </button>
              <button
                onClick={() => addNode('llm')}
                className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
              >
                LLM
              </button>
              <button
                onClick={() => addNode('condition')}
                className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
              >
                Condition
              </button>
              <button
                onClick={() => addNode('api')}
                className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
              >
                API
              </button>
              <button
                onClick={() => addNode('output')}
                className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                Output
              </button>
            </div>
          </Panel>
        </ReactFlow>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">Agent Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={settings.description}
                  onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LLM Provider</label>
                <select
                  value={settings.llm_provider}
                  onChange={(e) => setSettings({ ...settings, llm_provider: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                <select
                  value={settings.llm_model}
                  onChange={(e) => setSettings({ ...settings, llm_model: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {providers
                    .find((p) => p.id === settings.llm_provider)
                    ?.models.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Temperature: {settings.temperature}
                </label>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => setSettings({ ...settings, temperature: e.target.value })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Tokens</label>
                <input
                  type="number"
                  value={settings.max_tokens}
                  onChange={(e) => setSettings({ ...settings, max_tokens: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prompt Editor Modal */}
      {showPromptEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">Prompt Management</h2>

            {/* Prompt List */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium">Prompts</h3>
                <button
                  onClick={() => setEditingPrompt({ name: '', content: '', prompt_type: 'system' })}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  + Add Prompt
                </button>
              </div>
              <div className="space-y-2">
                {prompts.map((prompt) => (
                  <div
                    key={prompt.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <span className="font-medium">{prompt.name}</span>
                      <span className="ml-2 text-xs text-gray-500">({prompt.prompt_type})</span>
                    </div>
                    <button
                      onClick={() => setEditingPrompt(prompt)}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Prompt Editor */}
            {editingPrompt && (
              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">
                  {editingPrompt.id ? 'Edit Prompt' : 'New Prompt'}
                </h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Prompt Name"
                    value={editingPrompt.name || ''}
                    onChange={(e) => setEditingPrompt({ ...editingPrompt, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <select
                    value={editingPrompt.prompt_type || 'system'}
                    onChange={(e) => setEditingPrompt({ ...editingPrompt, prompt_type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="system">System</option>
                    <option value="user">User</option>
                    <option value="assistant">Assistant</option>
                  </select>
                  <textarea
                    placeholder="Prompt content... Use {{placeholder}} for variables"
                    value={editingPrompt.content || ''}
                    onChange={(e) => setEditingPrompt({ ...editingPrompt, content: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg h-40"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setEditingPrompt(null)}
                      className="px-3 py-1 text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePrompt}
                      className="px-3 py-1 bg-primary-600 text-white rounded"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end mt-4">
              <button
                onClick={() => {
                  setShowPromptEditor(false);
                  setEditingPrompt(null);
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
