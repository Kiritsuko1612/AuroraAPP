# Aurora Mobile App

Este repositório contém um esqueleto de aplicativo móvel baseado em **React Native** usando **Expo**.  Ele serve como base para um aplicativo dedicado à Aurora, a raposinha-IA.  O objetivo é replicar a experiência do Open WebUI em um ambiente móvel, com um visual acolhedor e cores inspiradas em raposas (azul‑claro e laranja), além de integrar as funcionalidades já existentes no backend.

## Estrutura geral

```
aurora_app/
├── App.js         # ponto de entrada da aplicação Expo
├── package.json   # dependências básicas do projeto
├── app.json       # configuração do Expo, inclui nome e cores do tema
└── README.md      # este arquivo de instruções
```

Você poderá estender essa estrutura criando componentes adicionais em uma pasta `components/` ou `screens/` conforme o app evoluir (por exemplo, para um layout de Live 2D futuramente).

## Pré‑requisitos

Para executar e compilar este app você precisará de:

1. **Node JS** (versão >= 18).
2. **Expo CLI**: instale com `npm install -g expo-cli`. O Expo simplifica o desenvolvimento e a compilação de apps React Native.
3. **Uma conta no Expo** e **EAS CLI** (`npm install -g eas-cli`) para gerar arquivos `.apk`.
4. **A API da Aurora** rodando localmente ou em um servidor acessível.  O backend fornecido (`holo_gemma_backend.py`) expõe rotas `/chat` e `/imagem` que serão utilizadas pelo aplicativo.

## Como executar o app em modo de desenvolvimento

1. Navegue até a pasta `aurora_app` e instale as dependências:

   ```bash
   cd aurora_app
   npm install
   # instale também bibliotecas expo necessárias
   expo install expo-image-picker expo-status-bar
   ```

2. Ajuste o arquivo `App.js` se for necessário apontar para a URL do seu backend.  Por padrão, ele aponta para `http://localhost:8000`.

3. Execute o projeto em um emulador ou dispositivo físico usando o Expo:

   ```bash
   expo start
   ```

   Será exibido um QR Code no terminal que você pode escanear com o aplicativo Expo Go (disponível na Play Store ou App Store) para carregar o app em um dispositivo físico.  Em emuladores Android ou iOS, basta pressionar a tecla correspondente no terminal (`a` para Android, `i` para iOS).

## Como gerar um APK

1. Faça login no Expo/EAS CLI se ainda não estiver logado:

   ```bash
   eas login
   ```

2. Crie ou edite um arquivo `eas.json` na raiz do projeto com o seguinte conteúdo mínimo:

   ```json
   {
     "build": {
       "preview": {
         "android": {
           "buildType": "apk"
         }
       }
     }
   }
   ```

   Isso configura um perfil chamado `preview` que força a geração de um `.apk`, conforme a documentação do Expo recomenda quando se deseja instalar diretamente em um dispositivo【195220619999794†L103-L143】.

3. Inicie a construção do APK com:

   ```bash
   eas build -p android --profile preview
   ```

   A CLI enviará o projeto para os servidores do Expo, montará a aplicação e disponibilizará um link de download do `.apk`. Siga as instruções no terminal para baixar e instalar o arquivo em seu dispositivo ou emulador.  A documentação oficial do Expo explica que o formato padrão é `.aab` e que perfis específicos devem ser configurados para gerar `.apk`【195220619999794†L103-L143】.

## Funcionalidades implementadas

- **Chat**: interface simples com lista de mensagens e campo de texto para enviar perguntas à Aurora.  As mensagens são enviadas para o endpoint `/chat` do backend.  As respostas são exibidas automaticamente na tela.
- **Envio de imagens**: botão na parte superior que permite escolher ou tirar uma foto usando a câmera do dispositivo (via `expo-image-picker`).  A foto é enviada para o endpoint `/imagem` e a resposta da Aurora é exibida no chat.

## Possíveis extensões

1. **Áudio/voz**: a OpenAI anunciou uma API em tempo real (Realtime API) para conversas de voz de baixa latência【22134096668558†L149-L167】.  Você poderá integrar gravação de voz (via `expo-av` ou bibliotecas como `react-native-audio-record`) e enviar o áudio para essa API ou transcrevê-lo antes de chamar o endpoint `/chat`.  Para reprodução da resposta em áudio, o Expo oferece `expo-speech` e `expo-av`.
2. **Chamadas de voz**: bibliotecas como [LiveKit](https://livekit.io) e [Agora](https://www.agora.io) oferecem componentes de voz/vídeo prontos.  A OpenAI inclusive colaborou com elas para a Realtime API【22134096668558†L245-L257】.
3. **Interface Live 2D**: futuramente, componentes de animação (por exemplo, via [Lottie](https://docs.expo.dev/versions/latest/sdk/lottie/)) podem ser utilizados para exibir uma raposinha animada durante a conversa.

Para qualquer uma dessas extensões, você deverá gerenciar permissões de microfone, armazenamento e câmera conforme as normas das plataformas.  Lembre-se de que a experiência de voz exige subscrição paga na OpenAI e manipula áudio em tempo real【22134096668558†L149-L167】.

## Observação sobre IA

O núcleo de "inteligência" da Aurora reside no backend Python, que utiliza a API da OpenAI para gerar respostas baseadas em um prompt cuidadosamente projetado e em um sistema de memória.  Portanto, embora o código não implemente um modelo de IA próprio (treinamento), ele integra e orquestra serviços de IA (modelos de linguagem e visão) para criar um assistente com personalidade única e dinâmica.
