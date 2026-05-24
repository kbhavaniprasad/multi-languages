/**
 * SettingsModal.jsx
 * Configuration panel for API Key + Agent ID with connection testing.
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Key, Bot, CheckCircle2, XCircle, Loader2, Shield, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Modal from '../ui/Modal';
import useAppStore from '../../store/useAppStore';
import { verifyConnection } from '../../services/retellApi';

const SettingsModal = () => {
  const {
    apiKey,
    agentId,
    connectionStatus,
    isSettingsOpen,
    setSettingsOpen,
    setCredentials,
    setConnectionStatus,
  } = useAppStore();

  const [localApiKey, setLocalApiKey] = useState(apiKey);
  const [localAgentId, setLocalAgentId] = useState(agentId);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // null | 'success' | 'error'
  const [testMessage, setTestMessage] = useState('');

  // Sync local state when modal opens
  useEffect(() => {
    if (isSettingsOpen) {
      setLocalApiKey(apiKey);
      setLocalAgentId(agentId);
      setTestResult(null);
    }
  }, [isSettingsOpen, apiKey, agentId]);

  const handleTestConnection = async () => {
    if (!localApiKey.trim() || !localAgentId.trim()) {
      toast.error('Please enter both API Key and Agent ID.');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const data = await verifyConnection(localApiKey.trim(), localAgentId.trim());
      setTestResult('success');
      setTestMessage(`Connected: ${data?.agent_name || 'Agent found'}`);
      setConnectionStatus('connected');
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Connection failed';
      setTestResult('error');
      setTestMessage(msg);
      setConnectionStatus('error', msg);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    if (!localApiKey.trim() || !localAgentId.trim()) {
      toast.error('Both fields are required.');
      return;
    }
    setCredentials({
      apiKey: localApiKey.trim(),
      agentId: localAgentId.trim(),
    });
    setSettingsOpen(false);
    toast.success('Settings saved successfully!');
  };

  const handleCancel = () => {
    setLocalApiKey(apiKey);
    setLocalAgentId(agentId);
    setTestResult(null);
    setSettingsOpen(false);
  };

  return (
    <Modal
      isOpen={isSettingsOpen}
      onClose={handleCancel}
      title={null}
      size="md"
    >
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(6,182,212,0.2))',
            border: '1px solid rgba(139,92,246,0.3)',
          }}
        >
          <Zap size={26} className="text-neon-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Configure Retell AI</h2>
        <p className="text-slate-400 text-sm mt-1">Enter your credentials to connect to your AI agent</p>
      </div>

      {/* Security Notice */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl mb-5 text-xs text-amber-400"
        style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}
      >
        <Shield size={14} className="flex-shrink-0 mt-0.5" />
        <span>Credentials are stored locally in your browser. For production use, proxy requests through a secure backend.</span>
      </div>

      {/* Form */}
      <div className="space-y-4">
        {/* API Key */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
            Retell API Key
          </label>
          <div className="relative">
            <Key size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="retell-api-key"
              type={showKey ? 'text' : 'password'}
              value={localApiKey}
              onChange={(e) => { setLocalApiKey(e.target.value); setTestResult(null); }}
              placeholder="key_xxxxxxxxxxxxxxxxxxxxxxxx"
              className="input-field pl-10 pr-10"
              autoComplete="off"
              spellCheck="false"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Agent ID */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
            Agent ID
          </label>
          <div className="relative">
            <Bot size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="retell-agent-id"
              type="text"
              value={localAgentId}
              onChange={(e) => { setLocalAgentId(e.target.value); setTestResult(null); }}
              placeholder="agent_xxxxxxxxxxxxxxxxxxxxxxx"
              className="input-field pl-10"
              autoComplete="off"
              spellCheck="false"
            />
          </div>
        </div>
      </div>

      {/* Test Result */}
      {testResult && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg mt-4 text-sm ${
            testResult === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
          }`}
        >
          {testResult === 'success'
            ? <CheckCircle2 size={15} className="flex-shrink-0" />
            : <XCircle size={15} className="flex-shrink-0" />
          }
          <span className="truncate">{testMessage}</span>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-2.5 mt-6">
        <button
          id="test-connection-btn"
          onClick={handleTestConnection}
          disabled={isTesting}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[rgba(139,92,246,0.25)] text-slate-300 text-sm font-medium transition-all hover:border-[rgba(139,92,246,0.5)] hover:text-white hover:bg-[rgba(139,92,246,0.08)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isTesting ? (
            <><Loader2 size={14} className="animate-spin" /> Testing...</>
          ) : (
            <><CheckCircle2 size={14} /> Test Connection</>
          )}
        </button>

        <button
          id="save-settings-btn"
          onClick={handleSave}
          className="flex-1 btn-primary"
        >
          Save Settings
        </button>
      </div>

      <button
        onClick={handleCancel}
        className="w-full mt-2 text-slate-500 text-xs hover:text-slate-300 transition-colors py-1"
      >
        Cancel
      </button>

      {/* Shortcut hint */}
      <p className="text-center text-slate-600 text-xs mt-4">
        Press <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">Ctrl+/</kbd> to open settings anytime
      </p>
    </Modal>
  );
};

export default SettingsModal;
