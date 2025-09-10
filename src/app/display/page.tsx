'use client';

import { useState, useEffect } from 'react';
import { carregarSenhas, type SenhaChamada } from '@/lib/senhaStorage';
import { socketService } from '@/lib/socket';

export default function DisplayPainel() {
	const [senhaAtual, setSenhaAtual] = useState<string>('--');
	const [senhasAnteriores, setSenhasAnteriores] = useState<SenhaChamada[]>([]);
	const [guicheAtendimento, setGuicheAtendimento] = useState<string>('--');
	const [horaAtual, setHoraAtual] = useState<string>('');

	const todasSenhasChamadas =
		senhaAtual !== '--'
			? [{ senha: senhaAtual, guiche: guicheAtendimento }, ...senhasAnteriores]
			: senhasAnteriores;

	const atualizarDados = () => {
		const dados = carregarSenhas();
		if (dados) {
			setSenhaAtual(dados.senhaAtual || '--');
			setSenhasAnteriores(dados.senhasChamadas.slice(1, 3));
			setGuicheAtendimento(dados.guicheAtendimento || '--');
		}
	};

	const atualizarHora = () => {
		const agora = new Date();
		setHoraAtual(
			agora.toLocaleTimeString('pt-BR', {
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
			}),
		);
	};

	useEffect(() => {
		// Conectar ao Socket.IO
		const socket = socketService.connect();

		// Listener para atualizações em tempo real
		const handleSenhasAtualizadas = (data: any) => {
			setSenhaAtual(data.senhaAtual || '--');
			setSenhasAnteriores(data.senhasChamadas?.slice(1, 3) || []);
			setGuicheAtendimento(data.guicheAtendimento || '--');
		};

		socket.on('senhasAtualizadas', handleSenhasAtualizadas);

		// Carregar dados iniciais do localStorage como fallback
		atualizarDados();
		atualizarHora();

		// Manter atualização de hora
		const intervalHora = setInterval(atualizarHora, 1000);

		// Fallback para localStorage se Socket falhar
		const intervalDados = setInterval(atualizarDados, 5000);

		const handleStorageChange = () => {
			atualizarDados();
		};

		window.addEventListener('storage', handleStorageChange);

		return () => {
			socket.off('senhasAtualizadas', handleSenhasAtualizadas);
			socketService.disconnect();
			clearInterval(intervalDados);
			clearInterval(intervalHora);
			window.removeEventListener('storage', handleStorageChange);
		};
	}, []);

	return (
		<div
			className="min-h-screen text-white"
			style={{
				background: `linear-gradient(135deg, #fff,#fff #fff)`,
			}}>
			<div className="container mx-auto px-6 py-8">
				<header className="mb-12">
					<div className="flex justify-between items-center">
						<div></div>
						<h1 className="text-5xl font-bold text-black">Painel de Senhas</h1>
						<div className="text-right">
							<div className="text-lg font-semibold text-black">
								HORÁRIO ATUAL
							</div>
							<div className="text-2xl font-bold text-black">{horaAtual}</div>
						</div>
					</div>
				</header>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
					<div className="lg:col-span-2">
						<div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
							<div className="text-center mb-8">
								<h2 className="text-3xl font-semibold mb-4 text-white">
									SENHA ATUAL
								</h2>

								<div
									className="rounded-2xl p-12 mb-8 shadow-2xl transform hover:scale-105 transition-transform duration-300"
									style={{
										background: `linear-gradient(135deg, var(--azul-institucional), #007bb5)`,
									}}>
									<div className="text-8xl font-bold mb-4 text-white drop-shadow-lg">
										{senhaAtual}
									</div>
									<div className="text-2xl text-white/90 mb-4">
										DIRIJA-SE AO ATENDIMENTO
									</div>
								</div>

								<div
									className="rounded-xl p-6 shadow-xl"
									style={{ backgroundColor: 'var(--azul-escuro)' }}>
									<div className="text-2xl font-semibold mb-2">
										GUICHÊ DE ATENDIMENTO
									</div>
									<div className="text-4xl font-bold text-white">
										{guicheAtendimento}
									</div>
								</div>
							</div>
						</div>

						{senhasAnteriores.length > 0 && (
							<div className="mt-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
								<h3 className="text-2xl font-semibold mb-4 text-black text-center">
									Próximas Senhas
								</h3>
								<div className="grid grid-cols-2 gap-4">
									{senhasAnteriores.slice(0, 2).map((senhaChamada, index) => (
										<div
											key={index}
											className="rounded-xl p-4 text-center"
											style={{ backgroundColor: 'var(--azul-escuro)' }}>
											<div className="text-3xl font-bold text-white">
												{senhaChamada.senha}
											</div>
											<div className="text-sm text-gray-300 mt-1">
												{senhaChamada.guiche}
											</div>
											<div className="text-xs text-gray-400 mt-1">
												{index === 0 ? '2ª mais recente' : '3ª mais recente'}
											</div>
										</div>
									))}
								</div>
							</div>
						)}
					</div>

					<div className="lg:col-span-1">
						<div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-xl h-full">
							<h3 className="text-2xl font-semibold mb-6 text-black text-center">
								HISTÓRICO DE CHAMADAS
							</h3>

							<div className="space-y-4">
								{todasSenhasChamadas.map((senhaChamada, index) => (
									<div
										key={index}
										className={`rounded-xl p-4 transition-all duration-300 ${
											index === 0 ? 'shadow-lg scale-105' : ''
										}`}
										style={{
											backgroundColor: '#444444 ',
										}}>
										<div className="flex justify-between items-center">
											<div>
												<div className="text-2xl font-bold text-white">
													{senhaChamada.senha}
												</div>
												<div className="text-sm text-white/80">
													{index === 0 ? 'ATUAL' : `${index + 1}ª chamada`}
												</div>
											</div>
											<div className="text-right">
												<div className="text-lg font-semibold text-white">
													{senhaChamada.guiche}
												</div>
												<div className="text-xs text-white/80">Guichê</div>
											</div>
										</div>
									</div>
								))}
							</div>

							<div className="mt-4 bg-white/5 rounded-xl p-4 text-center">
								<div className="text-sm text-white mb-2">AGUARDE SUA VEZ</div>
								<div className="text-xs text-gray-400">
									Mantenha-se atento aos chamados
								</div>
							</div>
						</div>
					</div>
				</div>

				<footer className="text-center mt-12">
					<div className="text-white text-lg">Seja bem-vindo</div>
					<div className="text-gray-300 text-sm mt-2">
						Para dúvidas, procure a recepção
					</div>
				</footer>
			</div>
		</div>
	);
}
