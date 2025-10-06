'use client';

import { useState, useEffect } from 'react';
import { useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi';
import { useAuth } from '@/hooks/useAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [signingMessage, setSigningMessage] = useState('');

  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const { login } = useAuth();

  if (!isOpen) return null;

  // 지갑 연결 후 자동 서명 요청
  useEffect(() => {
    if (isConnected && address && !loading && !signingMessage) {
      handleWalletAuth(address);
    }
  }, [isConnected, address]);

  const handleWalletConnect = async (connectorId: string) => {
    try {
      setLoading(true);
      setError('');

      const connector = connectors.find((c) => c.id === connectorId);
      if (connector) {
        await connect({ connector });
        // useEffect에서 자동으로 서명 처리
      }
    } catch (err: any) {
      setError(err.message || 'Wallet connection failed');
      setLoading(false);
    }
  };

  const handleWalletAuth = async (walletAddress: string) => {
    try {
      setLoading(true);
      setError('');
      setSigningMessage('Signing message...');

      // signMessage 콜백 함수 생성
      const signMessage = async (message: string): Promise<string> => {
        setSigningMessage(`Please sign the message in your wallet...`);
        const signature = await signMessageAsync({ message });
        return signature;
      };

      // 로그인 처리 (서명 포함)
      const success = await login(walletAddress, signMessage);

      if (success) {
        onSuccess?.();
        onClose();
      } else {
        setError('Authentication failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
      setSigningMessage('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-3xl font-bold text-white mb-6 text-center bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
          Welcome to Web3 SNS
        </h2>

        {/* Description */}
        <p className="text-gray-300 text-center mb-6">
          Connect your wallet to sign in securely with Web3 authentication
        </p>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Signing Status */}
        {signingMessage && (
          <div className="mb-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400"></div>
              <p className="text-blue-400 text-sm">{signingMessage}</p>
            </div>
          </div>
        )}

        {/* Wallet Connect Buttons */}
        <div className="space-y-3">
          {isConnected ? (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <p className="text-green-400 text-sm mb-2">
                Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
              </p>
              {loading && (
                <div className="flex items-center gap-2 mt-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-400"></div>
                  <p className="text-green-300 text-sm">Authenticating...</p>
                </div>
              )}
              {!loading && (
                <button
                  onClick={() => disconnect()}
                  className="text-red-400 text-sm hover:underline mt-2"
                >
                  Disconnect
                </button>
              )}
            </div>
          ) : (
            connectors.map((connector) => (
              <button
                key={connector.id}
                onClick={() => handleWalletConnect(connector.id)}
                disabled={loading}
                className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 10h14M3 6h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                {loading ? 'Connecting...' : `Connect ${connector.name}`}
              </button>
            ))
          )}
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 rounded-lg bg-blue-900/20 border border-blue-800/30">
          <h4 className="text-blue-300 text-sm font-semibold mb-2">🔐 Secure Authentication</h4>
          <ul className="text-gray-400 text-xs space-y-1">
            <li>• Connect your wallet</li>
            <li>• Sign a message to verify ownership</li>
            <li>• No password needed</li>
            <li>• Full control of your data</li>
          </ul>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-gray-400">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
