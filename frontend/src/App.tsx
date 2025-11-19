import { Routes, Route } from 'react-router-dom';
import Layout from './components/common/Layout';
import Dashboard from './pages/Dashboard';
import AgentList from './pages/AgentList';
import AgentBuilder from './pages/AgentBuilder';
import AgentChat from './pages/AgentChat';
import RouterConfig from './pages/RouterConfig';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/agents" element={<AgentList />} />
        <Route path="/agents/:id/builder" element={<AgentBuilder />} />
        <Route path="/agents/:id/chat" element={<AgentChat />} />
        <Route path="/router" element={<RouterConfig />} />
      </Routes>
    </Layout>
  );
}

export default App;
