# Third Party Dependencies

## Oracle Instant Client

Para resolver o problema de conexão com Oracle Database, você precisa baixar o Oracle Instant Client:

### Download:
1. Acesse: https://www.oracle.com/database/technologies/instant-client/downloads.html
2. Escolha a versão para Linux ARM64 (se usando Docker em M1/M2 Mac) ou x64 (Intel)
3. Baixe: `instantclient-basiclite-linux.arm64-23.8.0.25.04.zip`

### Colocar neste diretório:
```
third_party/
└── instantclient-basiclite-linux.arm64-23.8.0.25.04.zip
```

### Executar com Docker:
```bash
# Build da imagem
docker-compose build

# Executar
docker-compose up
```

### Alternativa para desenvolvimento local (macOS):
```bash
# Instalar Oracle Instant Client via Homebrew
brew install instantclient-basic
```