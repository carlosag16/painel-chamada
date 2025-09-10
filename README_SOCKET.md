# Implementação Socket.IO + Oracle

## 🚀 Como Funciona

### 1. **Servidor Socket.IO (server.js)**
- Conecta no Oracle a cada 5 segundos
- Busca novas senhas da tabela `senhas_painel`
- Emite atualizações para todos os clientes conectados via WebSocket

### 2. **Cliente React (Frontend)**
- Conecta automaticamente ao Socket.IO
- Recebe atualizações em tempo real
- Fallback para localStorage se conexão falhar

### 3. **Fluxo de Dados**
```
Oracle DB → Server.js (polling) → Socket.IO → Frontend (tempo real)
```

## ⚙️ Configuração Oracle

### 1. **Estrutura da Tabela (Exemplo)**
```sql
CREATE TABLE senhas_painel (
    id NUMBER PRIMARY KEY,
    senha_atual VARCHAR2(10),
    proxima_senha VARCHAR2(10),
    fila_senhas CLOB, -- JSON ou senhas separadas por vírgula
    guiche_atendimento VARCHAR2(20),
    ativo CHAR(1) DEFAULT 'S',
    timestamp DATE DEFAULT SYSDATE
);
```

### 2. **Variáveis de Ambiente**
Copie `.env.example` para `.env.local`:
```bash
cp .env.example .env.local
```

Edite `.env.local`:
```env
ORACLE_USER=seu_usuario
ORACLE_PASSWORD=sua_senha  
ORACLE_CONNECTION_STRING=host:1521/servico
```

## 🏃‍♂️ Como Executar

```bash
# Instalar dependências já foi feito
# pnpm install

# Rodar em desenvolvimento
pnpm dev

# O servidor estará em http://localhost:3000
# Display para pacientes: http://localhost:3000/display
```

## 📡 Eventos Socket.IO

### **Servidor → Cliente**
- `senhasAtualizadas`: Dados novos do Oracle

### **Cliente → Servidor** 
- `chamarProximaSenha`: Botão "Chamar Próxima"
- `resetarSenhas`: Botão "Resetar"

## 🔄 Benefícios Implementados

✅ **Tempo Real**: Atualizações instantâneas via WebSocket  
✅ **Fallback**: localStorage se conexão falhar  
✅ **Multi-cliente**: Vários painéis sincronizados  
✅ **Auto-reconexão**: Socket.IO reconecta automaticamente  
✅ **Performance**: Polling otimizado (só busca se mudou)

## 📝 Próximos Passos

1. **Configure sua tabela Oracle** conforme exemplo acima
2. **Ajuste a query SQL** no `server.js` conforme sua estrutura  
3. **Configure as variáveis de ambiente**
4. **Teste a conexão Oracle**

## 🐛 Debug

Logs do servidor aparecem no console. Para debug:
```bash
DEBUG=socket.io* pnpm dev
```