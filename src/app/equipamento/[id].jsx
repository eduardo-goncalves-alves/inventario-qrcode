import { Botao, Cabecalho, Campo, cores, estilos, Selo, Tela } from '@/interface/componentes';
import { buscarEquipamento, excluirEquipamento, salvarEquipamento } from '@/servicos/equipamentos';
import * as Crypto from 'expo-crypto';
import * as Print from 'expo-print';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

export default function Ficha() {
  const { id } = useLocalSearchParams();
  const [item, definirItem] = useState(null);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState(false);
  const [tipo, definirTipo] = useState('Geral');
  const [texto, definirTexto] = useState('');
  const [salvando, definirSalvando] = useState(false);
  const qr = useRef(null);
  // atualiza a ficha quando volta da edição
  useFocusEffect(
    useCallback(() => {
      let ativa = true;
      async function carregar() {
        try {
          const encontrado = await buscarEquipamento(id);
          if (ativa) {
            definirItem(encontrado ?? null);
            definirErro(false);
          }
        } catch {
          if (ativa) definirErro(true);
        } finally {
          if (ativa) definirCarregando(false);
        }
      }
      void carregar();
      return () => {
        ativa = false;
      };
    }, [id]),
  );

  if (carregando || erro)
    return (
      <Tela>
        <Cabecalho titulo="Equipamento" />
        <Text style={estilos.texto}>
          {carregando ? 'Carregando...' : 'Não foi possível carregar o equipamento.'}
        </Text>
      </Tela>
    );

  if (!item)
    return (
      <Tela>
        <Cabecalho titulo="Equipamento" />
        <Text style={estilos.texto}>Equipamento não encontrado.</Text>
      </Tela>
    );

  const equipamento = item;

  async function adicionar() {
    if (!texto.trim()) {
      Alert.alert('Anotação vazia', 'Escreva uma anotação antes de salvar.');
      return;
    }
    if (salvando) return;
    definirSalvando(true);
    try {
      const atualizado = {
        ...equipamento,
        // coloca a anotação mais recente no começo do historico
        anotacoes: [
          { id: Crypto.randomUUID(), tipo, texto: texto.trim(), data: new Date().toISOString() },
          ...equipamento.anotacoes,
        ],
      };
      await salvarEquipamento(atualizado);
      definirItem(atualizado);
      definirTexto('');
    } catch {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar a anotação.');
    } finally {
      definirSalvando(false);
    }
  }

  function confirmarExclusao() {
    Alert.alert('Excluir equipamento?', 'O cadastro e suas anotações serão removidos.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await excluirEquipamento(equipamento.id);
              router.replace('/');
            } catch {
              Alert.alert('Erro ao excluir', 'Tente novamente.');
            }
          })();
        },
      },
    ]);
  }
  function imprimir() {
    if (!qr.current) {
      Alert.alert('QR Code indisponível', 'Aguarde e tente novamente.');
      return;
    }
    // transforma o qr code em imagem pra imprimir na etiqueta
    qr.current.toDataURL((dados) => {
      const nomeSeguro = equipamento.nome.replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
      );
      void Print.printAsync({
        html: `<html><body style="font-family:sans-serif;text-align:center"><h2>${nomeSeguro}</h2><img width="220" height="220" src="data:image/png;base64,${dados}" /></body></html>`,
      }).catch(() => Alert.alert('Impressão', 'Não foi possível abrir a impressão.'));
    });
  }

  return (
    <Tela>
      <Cabecalho titulo="Ficha do equipamento" />
      {equipamento.foto ? (
        <Image
          source={{ uri: equipamento.foto }}
          style={{ width: '100%', height: 200, borderRadius: 12, backgroundColor: cores.cartao }}
          resizeMode="cover"
        />
      ) : null}
      <View style={estilos.cartao}>
        <Selo texto={equipamento.estado} />
        <Text style={estilos.titulo}>{equipamento.nome}</Text>
        <Text style={estilos.subtitulo}>{equipamento.categoria || 'Categoria não informada'}</Text>
        <Text style={estilos.texto}>Localização: {equipamento.localizacao || 'Não informada'}</Text>
        <Text style={estilos.texto}>Observações: {equipamento.observacoes || 'Nenhuma'}</Text>
      </View>
      <Botao
        titulo="Editar equipamento"
        secundario
        aoPressionar={() =>
          router.push({ pathname: '/equipamento/editar', params: { id: equipamento.id } })
        }
      />
      <View style={[estilos.cartao, { alignItems: 'center', gap: 14 }]}>
        <Text style={estilos.rotulo}>QR Code do equipamento</Text>
        <View style={{ backgroundColor: 'white', padding: 12, borderRadius: 8 }}>
          <QRCode
            value={`inventario:${equipamento.id}`}
            size={190}
            getRef={(valor) => {
              qr.current = valor;
            }}
          />
        </View>
        <Text style={estilos.subtitulo}>Use este código para abrir a ficha.</Text>
        <Botao titulo="Imprimir etiqueta" aoPressionar={imprimir} />
      </View>
      <Text style={estilos.titulo}>Anotações</Text>
      <View style={estilos.cartao}>
        <Text style={estilos.rotulo}>Nova anotação</Text>
        <View style={estilos.linha}>
          {['Geral', 'Manutenção'].map((opcao) => (
            <Pressable
              key={opcao}
              onPress={() => definirTipo(opcao)}
              style={{
                backgroundColor: tipo === opcao ? cores.roxo : '#444',
                borderRadius: 8,
                padding: 10,
              }}
            >
              <Text style={estilos.texto}>{opcao}</Text>
            </Pressable>
          ))}
        </View>
        <Campo
          rotulo="Descrição"
          placeholder="Descreva o acontecimento"
          multiline
          value={texto}
          onChangeText={definirTexto}
        />
        <Botao
          titulo={salvando ? 'Salvando...' : 'Salvar anotação'}
          aoPressionar={() => void adicionar()}
        />
      </View>
      {equipamento.anotacoes.length === 0 ? (
        <Text style={estilos.subtitulo}>Nenhuma anotação registrada.</Text>
      ) : (
        equipamento.anotacoes.map((anotacao) => (
          <View key={anotacao.id} style={estilos.cartao}>
            <Selo
              texto={`${anotacao.tipo} · ${new Date(anotacao.data).toLocaleDateString('pt-BR')}`}
            />
            <Text style={estilos.texto}>{anotacao.texto}</Text>
          </View>
        ))
      )}
      <Botao titulo="Excluir equipamento" secundario aoPressionar={confirmarExclusao} />
    </Tela>
  );
}
