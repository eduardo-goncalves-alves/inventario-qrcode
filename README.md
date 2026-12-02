# Inventário de equipamentos por QR Code

Aplicativo Expo para cadastrar equipamentos, consultar fichas por QR Code e registrar anotações de manutenção. Os dados ficam somente no aparelho.

## Iniciar

Requisitos: Node.js e um celular com Expo Go compatível com SDK 58.

```bash
npm install
npm start
```

O comando equivalente é `npx expo start` (com espaço, sem hífen).

Abra o projeto no Expo Go. Autorize a câmera quando solicitado; a galeria é aberta ao adicionar uma foto. Para testar a leitura, imprima a etiqueta ou mostre o QR Code em outra tela.

## Testar o fluxo

1. Cadastre um equipamento, escolha uma foto da galeria e salve.
2. Feche e reabra o aplicativo e confira os dados e a foto.
3. Abra a ficha, adicione uma anotação de manutenção e altere o estado.
4. Exiba ou imprima a etiqueta e leia o QR Code com o scanner; a ficha deve abrir.
5. Teste uma leitura inválida, uma busca sem resultados e a exclusão com confirmação.

O QR Code contém apenas o identificador do equipamento. Como não há sincronização, a leitura funciona no aparelho onde o cadastro foi criado. Ao desinstalar o app ou limpar seus dados, o inventário local é perdido. A impressão depende da disponibilidade de uma impressora configurada no aparelho.

## Bibliotecas

- `expo-image-picker`: acesso à galeria.
- `expo-camera`: leitura do QR Code.
- `expo-print`: impressão da etiqueta.
- `expo-file-system`: cópia persistente das imagens no armazenamento do aplicativo.
- `expo-crypto`: geração de identificadores.
- `@react-native-async-storage/async-storage`: persistência dos dados.
- `react-native-qrcode-svg` e `react-native-svg`: geração visual do QR Code.
- `phosphor-react-native`: ícones do menu.

## Organização do código

As telas ficam em `src/app`, os componentes de interface em `src/interface` e as funções de leitura e gravação no AsyncStorage em `src/servicos/equipamentos.js`. As telas atualizam os dados ao receber foco, como no exemplo de caminhada.

## Formatação

Execute `npm run formatar` para formatar o código do aplicativo ou `npm run verificar-formatacao` para conferir a formatação.
