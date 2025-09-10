"use client";

import { useState, useEffect } from 'react';
import { salvarSenhas, carregarSenhas, inicializarSenhas, getGuicheAtual, type SenhaChamada } from '@/lib/senhaStorage';
import { socketService } from '@/lib/socket';

export default function PainelChamadas() {
  const [senhaAtual, setSenhaAtual] = useState<string>('');
  const [proximaSenha, setProximaSenha] = useState<string>('');
  const [filasenhas, setFilaSenhas] = useState<string[]>([]);
  const [senhasChamadas, setSenhasChamadas] = useState<SenhaChamada[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<string>('disconnected');

  useEffect(() => {
    // Conectar ao Socket.IO
    const socket = socketService.connect();
    
    // Monitor de status de conexão
    socketService.onStatusChange(setConnectionStatus);
    
    // Listener para atualizações do servidor
    const handleSenhasAtualizadas = (data: any) => {
      console.log('📨 Dados recebidos do servidor:', data);
      setSenhaAtual(data.senhaAtual || '');
      setProximaSenha(data.proximaSenha || '');
      setFilaSenhas(data.filasenhas || []);
      setSenhasChamadas(data.senhasChamadas || []);
      
      // Salvar no localStorage como backup
      salvarSenhas(data);
    };
    
    socket.on('senhasAtualizadas', handleSenhasAtualizadas);
    
    // Fallback: carregar dados salvos localmente se não houver conexão
    const dadosSalvos = carregarSenhas();
    if (dadosSalvos) {
      setSenhaAtual(dadosSalvos.senhaAtual);
      setProximaSenha(dadosSalvos.proximaSenha);
      setFilaSenhas(dadosSalvos.filasenhas);
      setSenhasChamadas(dadosSalvos.senhasChamadas);
    }
    
    // Cleanup
    return () => {
      socket.off('senhasAtualizadas', handleSenhasAtualizadas);
      socketService.disconnect();
    };
  }, []);

  const chamarProximaSenha = () => {
    if (filasenhas.length > 0) {
      const novaSenhaAtual = filasenhas[0];
      const novaFila = filasenhas.slice(1);
      const guicheAtual = getGuicheAtual(novaSenhaAtual);
      const novasSenhasChamadas = [{ senha: novaSenhaAtual, guiche: guicheAtual }, ...senhasChamadas];
      const novaProximaSenha = novaFila[0] || '';
      
      const dadosAtualizados = {
        senhaAtual: novaSenhaAtual,
        proximaSenha: novaProximaSenha,
        senhasChamadas: novasSenhasChamadas,
        filasenhas: novaFila,
        guicheAtendimento: guicheAtual
      };
      
      // Atualizar estados locais
      setSenhasChamadas(novasSenhasChamadas);
      setSenhaAtual(novaSenhaAtual);
      setFilaSenhas(novaFila);
      setProximaSenha(novaProximaSenha);
      
      // Salvar localmente
      salvarSenhas(dadosAtualizados);
      
      // Emitir para outros clientes via Socket.IO
      socketService.emit('chamarProximaSenha', dadosAtualizados);
    }
  };

  const resetarSenhas = () => {
    const dadosIniciais = inicializarSenhas();
    
    // Atualizar estados locais
    setSenhaAtual(dadosIniciais.senhaAtual);
    setProximaSenha(dadosIniciais.proximaSenha);
    setFilaSenhas(dadosIniciais.filasenhas);
    setSenhasChamadas(dadosIniciais.senhasChamadas);
    
    // Salvar localmente
    salvarSenhas(dadosIniciais);
    
    // Emitir para outros clientes via Socket.IO
    socketService.emit('resetarSenhas', dadosIniciais);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4" style={{ backgroundColor: '#f8fafc' }}>
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--azul-institucional)' }}>
            Painel de Chamadas - Consultório
          </h1>
          <p className="text-gray-600 mb-4">Sistema de gerenciamento de senhas</p>
          
          <div className="flex justify-center gap-4 mb-6">
            <a
              href="/display"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 hover:opacity-90"
              style={{ backgroundColor: 'var(--azul-institucional)' }}
            >
              🖥️ Abrir Display para Pacientes
            </a>
          </div>
          
          {/* Indicador de Conexão */}
          <div className="flex justify-center mb-4">
            <div className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
              connectionStatus === 'connected' ? 'bg-green-100 text-green-800' :
              connectionStatus === 'connecting' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                'bg-red-500'
              }`}></span>
              {connectionStatus === 'connected' && '🟢 Socket.IO Conectado'}
              {connectionStatus === 'connecting' && '🟡 Conectando...'}
              {connectionStatus === 'disconnected' && '🔴 Desconectado (modo offline)'}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Senha Atual
              </h2>
              <div className="text-white rounded-lg p-8 mb-6" style={{ background: 'linear-gradient(135deg, var(--azul-institucional), #007bb5)' }}>
                <div className="text-6xl font-bold mb-2">
                  {senhaAtual || '--'}
                </div>
                <div className="text-xl opacity-90">
                  Dirija-se ao consultório
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--azul-escuro)' }}>
                Próxima Senha
              </h3>
              <div className="text-white rounded-lg p-6 mb-6" style={{ backgroundColor: 'var(--azul-institucional)' }}>
                <div className="text-4xl font-bold">
                  {proximaSenha || '--'}
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={chamarProximaSenha}
                  disabled={filasenhas.length === 0}
                  className="disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors hover:opacity-90"
                  style={{ backgroundColor: filasenhas.length === 0 ? undefined : 'var(--azul-institucional)' }}
                >
                  Chamar Próxima
                </button>
                <button
                  onClick={resetarSenhas}
                  className="text-white px-6 py-3 rounded-lg font-semibold transition-colors hover:opacity-90"
                  style={{ backgroundColor: 'var(--azul-escuro)' }}
                >
                  Resetar
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center" style={{ color: 'var(--azul-escuro)' }}>
                <span className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: 'var(--azul-institucional)' }}></span>
                Senhas Chamadas Hoje
              </h3>
              <div className="max-h-64 overflow-y-auto">
                {senhasChamadas.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    Nenhuma senha chamada ainda
                  </p>
                ) : (
                  <div className="space-y-2">
                    {senhasChamadas.map((senhaChamada, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg flex justify-between items-center ${
                          index === 0 
                            ? 'bg-blue-50' 
                            : 'bg-gray-50'
                        }`}
                        style={index === 0 ? { borderLeft: '4px solid var(--azul-institucional)' } : undefined}
                      >
                        <div>
                          <span className="font-semibold text-gray-800">
                            {senhaChamada.senha}
                          </span>
                          <div className="text-xs text-gray-600">
                            {senhaChamada.guiche}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">
                          {index === 0 ? 'Atual' : `${index + 1}º chamada`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center" style={{ color: 'var(--azul-escuro)' }}>
                <span className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: 'var(--azul-institucional)' }}></span>
                Informações
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold" style={{ color: 'var(--azul-institucional)' }}>
                    {filasenhas.length}
                  </div>
                  <div className="text-sm text-gray-600">
                    Senhas Restantes
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold" style={{ color: 'var(--azul-institucional)' }}>
                    {senhasChamadas.length}
                  </div>
                  <div className="text-sm text-gray-600">
                    Senhas Chamadas
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}