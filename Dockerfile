FROM node:22.16.0

# Dependências necessárias
RUN apt update && apt install -y libaio1 unzip curl

# Diretório para Oracle Client
RUN mkdir -p /opt/oracle

# Copia o zip do Instant Client para dentro do container
COPY third_party/instantclient-basiclite-linux.arm64-23.8.0.25.04.zip /opt/oracle/

# Descompacta diretamente no diretório desejado
RUN unzip /opt/oracle/instantclient-basiclite-linux.arm64-23.8.0.25.04.zip -d /opt/oracle && \
    ln -s /opt/oracle/instantclient_23_8 /opt/oracle/instantclient

# Configuração das bibliotecas Oracle para o sistema
RUN echo "/opt/oracle/instantclient" > /etc/ld.so.conf.d/oracle.conf && \
    ldconfig

# Variáveis de ambiente (boas práticas)
ENV LD_LIBRARY_PATH=/opt/oracle/instantclient
ENV OCI_LIB_DIR=/opt/oracle/instantclient
ENV OCI_INC_DIR=/opt/oracle/instantclient/sdk/include

# Instala pnpm
RUN npm install -g pnpm

WORKDIR /app/node

# Copia arquivos de dependências primeiro (para cache)
COPY package.json pnpm-lock.yaml ./

# Instala dependências do projeto
RUN pnpm install

# Copia o restante do projeto
COPY . .

# Cria diretório de logs se necessário
RUN mkdir -p logs && chmod 777 logs

# Build da aplicação
RUN pnpm build

# Expõe a porta
EXPOSE 3000

# Comando para iniciar a aplicação
CMD ["pnpm", "start"]