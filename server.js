require('dotenv').config();
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const oracledb = require('oracledb');

// Configurar modo thick para suportar versões antigas de senha
try {
	oracledb.initOracleClient();
	console.log('✅ Oracle client inicializado em modo thick');
} catch (err) {
	console.log('⚠️ Oracle client em modo thin (pode haver limitações)');
}

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Configuração do Oracle
const oracleConfig = {
	user: process.env.ORACLE_USER || 'your_user',
	password: process.env.ORACLE_PASSWORD || 'your_password',
	connectString: process.env.ORACLE_CONNECTION_STRING || 'localhost:1521/xe',
	// Adicionar configurações para modo thin com melhor compatibilidade
	thin: true,
	retry: 3,
};

let currentSenhas = {
	senhaAtual: '',
	proximaSenha: '',
	senhasChamadas: [],
	filasenhas: [],
	guicheAtendimento: 'Guichê 1',
};

app.prepare().then(() => {
	const server = createServer(async (req, res) => {
		try {
			const parsedUrl = parse(req.url, true);
			await handle(req, res, parsedUrl);
		} catch (err) {
			console.error('Error occurred handling', req.url, err);
			res.statusCode = 500;
			res.end('internal server error');
		}
	});

	const io = new Server(server, {
		cors: {
			origin: '*',
			methods: ['GET', 'POST'],
		},
	});

	// Função para buscar senhas do localStorage (simulando Oracle)
	async function buscarSenhasStorage() {
		try {
			// Simular busca do localStorage/senhaStorage
			// Em um cenário real, você poderia ler de um arquivo JSON ou banco local
			const fs = require('fs');
			const path = require('path');
			
			// Por enquanto, vamos usar dados mockados que simulam o senhaStorage
			const dadosMockados = {
				senhaAtual: 'A001',
				proximaSenha: 'A002', 
				filasenhas: ['A001', 'A002', 'A003', 'B001', 'B002'],
				guicheAtendimento: 'Guichê 1',
				senhasChamadas: currentSenhas.senhasChamadas
			};

			// Verificar se houve mudança
			if (JSON.stringify(dadosMockados) !== JSON.stringify(currentSenhas)) {
				currentSenhas = dadosMockados;

				// Emitir para todos os clientes conectados
				io.emit('senhasAtualizadas', currentSenhas);
				console.log(
					'✅ Senhas atualizadas do storage e enviadas aos clientes:',
					currentSenhas,
				);
			} else {
				console.log('📝 Nenhuma mudança nos dados do storage');
			}
		} catch (error) {
			console.error('❌ Erro ao buscar dados do storage:', error.message);
		}
	}

	io.on('connection', (socket) => {
		console.log('Cliente conectado:', socket.id);

		// Enviar dados atuais para novo cliente
		socket.emit('senhasAtualizadas', currentSenhas);

		// Eventos do cliente
		socket.on('chamarProximaSenha', (data) => {
			// Aqui você pode também atualizar no Oracle se necessário
			currentSenhas = data;
			io.emit('senhasAtualizadas', currentSenhas);
		});

		socket.on('resetarSenhas', (data) => {
			currentSenhas = data;
			io.emit('senhasAtualizadas', currentSenhas);
		});

		socket.on('disconnect', () => {
			console.log('Cliente desconectado:', socket.id);
		});
	});

	// Polling do Storage a cada 5 segundos
	setInterval(buscarSenhasStorage, 5000);

	// Primeira busca imediata
	buscarSenhasStorage();

	server.listen(port, (err) => {
		if (err) throw err;
		console.log(`> Servidor rodando em http://${hostname}:${port}`);
		console.log('> Socket.IO configurado para WebSocket');
	});
});
