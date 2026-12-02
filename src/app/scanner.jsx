import { Botao, Cabecalho, estilos, Tela } from '@/interface/componentes';
import { buscarEquipamento } from '@/servicos/equipamentos';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';

export default function Scanner() {
  const [permissao, solicitar] = useCameraPermissions();
  const [lido, definirLido] = useState(false);
  const leituraEmAndamento = useRef(false);
  const [mensagem, definirMensagem] = useState('');
  const [ativo, definirAtivo] = useState(false);

  useFocusEffect(
    useCallback(() => {
      definirAtivo(true);
      definirLido(false);
      leituraEmAndamento.current = false;
      definirMensagem('');
      return () => definirAtivo(false);
    }, []),
  );

  async function ler(dados) {
    // a camera pode ler o mesmo codigo varias vezes seguidas
    if (leituraEmAndamento.current) return;
    leituraEmAndamento.current = true;
    definirLido(true);
    let item;
    try {
      // pega o id do qr code e procura no inventario
      item = dados.startsWith('inventario:')
        ? await buscarEquipamento(dados.slice('inventario:'.length))
        : null;
    } catch {
      definirMensagem('Não foi possível consultar o inventário. Tente novamente.');
      return;
    }
    if (!item) {
      definirMensagem('QR Code inválido ou equipamento não encontrado neste aparelho.');
      return;
    }
    router.push({ pathname: '/equipamento/[id]', params: { id: item.id } });
  }

  return (
    <Tela>
      <Cabecalho titulo="Ler QR Code" />
      {!permissao ? (
        <Text style={estilos.subtitulo}>Verificando permissão da câmera...</Text>
      ) : !permissao.granted ? (
        <>
          <Text style={estilos.texto}>
            Permita o acesso à câmera para ler a etiqueta do equipamento.
          </Text>
          <Botao titulo="Permitir câmera" aoPressionar={() => void solicitar()} />
          <Text style={estilos.subtitulo}>
            Se a permissão estiver bloqueada, ative a câmera nas configurações do aparelho.
          </Text>
        </>
      ) : (
        <>
          <Text style={estilos.subtitulo}>
            Posicione o QR Code do equipamento dentro da área indicada.
          </Text>
          <View
            style={{ height: 390, borderRadius: 14, overflow: 'hidden', backgroundColor: '#222' }}
          >
            {ativo && (
              <CameraView
                style={{ flex: 1 }}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={lido ? undefined : (resultado) => ler(resultado.data)}
              />
            )}
          </View>
          {!!mensagem && (
            <>
              <Text style={estilos.texto}>{mensagem}</Text>
              <Botao
                titulo="Tentar novamente"
                aoPressionar={() => {
                  definirMensagem('');
                  leituraEmAndamento.current = false;
                  definirLido(false);
                }}
              />
            </>
          )}
        </>
      )}
    </Tela>
  );
}
