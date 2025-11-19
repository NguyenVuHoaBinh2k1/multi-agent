import { useEffect, useState } from 'react';
import { Plus, Trash2, Shield } from 'lucide-react';
import { routerApi } from '../services/api';
import type { RouterConfig as RouterConfigType } from '../types';

export default function RouterConfig() {
  const [configs, setConfigs] = useState<RouterConfigType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [testMessage, setTestMessage] = useState('');
  const [testResult, setTestResult] = useState<any>(null);
  const [selectedConfig, setSelectedConfig] = useState<number | null>(null);

  const [newConfig, setNewConfig] = useState({
    name: '',
    description: '',
    blocked_patterns: [''],
    agent_mappings: {} as Record<string, number>,
  });

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      const response = await routerApi.list();
      setConfigs(response.data);
    } catch (error) {
      console.error('Failed to load configs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await routerApi.create(newConfig);
      setShowCreateModal(false);
      setNewConfig({
        name: '',
        description: '',
        blocked_patterns: [''],
        agent_mappings: {},
      });
      loadConfigs();
    } catch (error) {
      console.error('Failed to create config:', error);
    }
  };

  const handleTest = async () => {
    if (!selectedConfig || !testMessage) return;
    try {
      const response = await routerApi.route(selectedConfig, testMessage);
      setTestResult(response.data);
    } catch (error) {
      console.error('Failed to test route:', error);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Intent Router</h1>
          <p className="text-gray-500 mt-1">
            Route user messages to appropriate agents and block malicious content
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Router
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Router Configs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Router Configurations</h2>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : configs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No router configurations yet
            </div>
          ) : (
            <div className="space-y-3">
              {configs.map((config) => (
                <div
                  key={config.id}
                  onClick={() => setSelectedConfig(config.id)}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedConfig === config.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900">{config.name}</h3>
                      <p className="text-sm text-gray-500">{config.description}</p>
                    </div>
                    <Shield className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {config.blocked_patterns.length} blocked patterns
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Test Router */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Test Router</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Router
              </label>
              <select
                value={selectedConfig || ''}
                onChange={(e) => setSelectedConfig(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Select a router...</option>
                {configs.map((config) => (
                  <option key={config.id} value={config.id}>
                    {config.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Test Message
              </label>
              <textarea
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                rows={3}
                placeholder="Enter a message to test routing..."
              />
            </div>
            <button
              onClick={handleTest}
              disabled={!selectedConfig || !testMessage}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              Test Route
            </button>

            {testResult && (
              <div
                className={`p-4 rounded-lg ${
                  testResult.blocked ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'
                }`}
              >
                <h4 className="font-medium mb-2">
                  {testResult.blocked ? 'Blocked' : 'Routed'}
                </h4>
                <div className="text-sm space-y-1">
                  <p>Intent: {testResult.intent}</p>
                  <p>Confidence: {(testResult.confidence * 100).toFixed(1)}%</p>
                  {testResult.agent_id && <p>Agent ID: {testResult.agent_id}</p>}
                  {testResult.block_reason && (
                    <p className="text-red-600">{testResult.block_reason}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Create Router Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newConfig.name}
                  onChange={(e) => setNewConfig({ ...newConfig, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newConfig.description}
                  onChange={(e) => setNewConfig({ ...newConfig, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newConfig.name}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
