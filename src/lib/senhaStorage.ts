interface SenhaChamada {
	senha: string;
	guiche: string;
}

interface SenhaData {
	senhaAtual: string;
	proximaSenha: string;
	senhasChamadas: SenhaChamada[];
	filasenhas: string[];
	guicheAtendimento: string;
	timestamp: number;
}

const STORAGE_KEY = 'painel-senhas';

export const salvarSenhas = (data: Omit<SenhaData, 'timestamp'>) => {
	const dataComTimestamp: SenhaData = {
		...data,
		timestamp: Date.now(),
	};
	localStorage.setItem(STORAGE_KEY, JSON.stringify(dataComTimestamp));

	window.dispatchEvent(
		new CustomEvent('senhasAtualizadas', { detail: dataComTimestamp }),
	);
};

export const carregarSenhas = (): SenhaData | null => {
	const data = localStorage.getItem(STORAGE_KEY);
	return data ? JSON.parse(data) : null;
};

export const inicializarSenhas = () => {
	const senhasAleatorias = [
		'A001',
		'A002',
		'A003',
		'A004',
		'A005',
		'A006',
		'A007',
		'A008',
		'A009',
		'A010',
		'B001',
		'B002',
		'B003',
		'B004',
		'B005',
		'B006',
		'B007',
		'B008',
		'B009',
		'B010',
		'C001',
		'C002',
		'C003',
		'C004',
		'C005',
		'C006',
		'C007',
		'C008',
		'C009',
		'C010',
		'D001',
		'D002',
		'D003',
		'D004',
		'D005',
		'D006',
		'D007',
		'D008',
		'D009',
		'D010',
	];

	const senhasEmbaralhadas = [...senhasAleatorias].sort(
		() => Math.random() - 0.5,
	);

	return {
		senhaAtual: senhasEmbaralhadas[0] || '',
		proximaSenha: senhasEmbaralhadas[1] || '',
		senhasChamadas: [],
		filasenhas: senhasEmbaralhadas,
		guicheAtendimento: 'Guichê 1',
	};
};

export const getGuicheAtual = (senha: string): string => {
	if (senha.startsWith('A')) return 'Guichê 1';
	if (senha.startsWith('B')) return 'Guichê 2';
	if (senha.startsWith('C')) return 'Guichê 3';
	if (senha.startsWith('D')) return 'Guichê 4';
	return 'Guichê 1';
};

export type { SenhaChamada, SenhaData };
