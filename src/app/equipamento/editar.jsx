import { estados } from '@/dados/tipos';
import { Botao, Cabecalho, Campo, cores, estilos, Tela } from '@/interface/componentes';
import { buscarEquipamento, salvarEquipamento } from '@/servicos/equipamentos';
import * as Crypto from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Platform, Pressable, Text, View } from 'react-native';

export default function Editar() {
  const { id } = useLocalSearchParams();
  const [original, definirOriginal] = useState(null);
  const [carregando, definirCarregando] = useState(!!id);
  const [erro, definirErro] = useState(false);
  useEffect(() => {
    if (!id) return;
    // Só busca os dados quando estamos editando um equipamento existente.
    let ativa = true;
    buscarEquipamento(id)
      .then((item) => {
        if (ativa) definirOriginal(item ?? null);
      })
      .catch(() => {
        if (ativa) definirErro(true);
      })
      .finally(() => {
        if (ativa) definirCarregando(false);
      });
    return () => {
      ativa = false;
    };
  }, [id]);
  if (carregando || erro || (id && !original))
    return (
      <Tela>
        <Cabecalho titulo="Equipamento" />
        <Text style={estilos.texto}>
          {carregando
            ? 'Carregando...'
            : erro
              ? 'Não foi possível carregar o equipamento.'
              : 'Equipamento não encontrado.'}
        </Text>
      </Tela>
    );
  return <Formulario original={original} />;
}

function Formulario({ original }) {
  const [nome, definirNome] = useState(original?.nome ?? '');
  const [categoria, definirCategoria] = useState(original?.categoria ?? '');
  const [localizacao, definirLocalizacao] = useState(original?.localizacao ?? '');
  const [foto, definirFoto] = useState(original?.foto ?? '');
  const [estado, definirEstado] = useState(original?.estado ?? 'Disponível');
  const [observacoes, definirObservacoes] = useState(original?.observacoes ?? '');
  const [salvando, definirSalvando] = useState(false);

  async function escolherFoto() {
    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!resultado.canceled) definirFoto(resultado.assets[0].uri);
    } catch {
      Alert.alert('Foto indisponível', 'Não foi possível abrir a galeria.');
    }
  }
  async function concluir() {
    if (!nome.trim()) {
      Alert.alert('Nome obrigatório', 'Informe o nome do equipamento.');
      return;
    }
    if (salvando) return;
    definirSalvando(true);
    let fotoSalva = foto;
    try {
      // copia a foto para o armazenamento do app antes de salvar o caminho
      if (foto && foto !== original?.foto && Platform.OS !== 'web') {
        const destino = new File(Paths.document, `equipamento-${Crypto.randomUUID()}.jpg`);
        new File(foto).copy(destino);
        fotoSalva = destino.uri;
      }
      await salvarEquipamento({
        // Na edição mantém o mesmo ID para o QR Code continuar funcionando
        id: original?.id ?? Crypto.randomUUID(),
        nome: nome.trim(),
        categoria: categoria.trim(),
        localizacao: localizacao.trim(),
        foto: fotoSalva,
        estado,
        observacoes: observacoes.trim(),
        anotacoes: original?.anotacoes ?? [],
      });
      router.back();
    } catch {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar o equipamento. Tente novamente.');
    } finally {
      definirSalvando(false);
    }
  }
  return (
    <Tela>
      <Cabecalho titulo={original ? 'Editar equipamento' : 'Novo equipamento'} />
      <Pressable
        onPress={() => void escolherFoto()}
        style={[estilos.cartao, { alignItems: 'center', padding: 20 }]}
      >
        {foto ? (
          <Image source={{ uri: foto }} style={{ width: 110, height: 110, borderRadius: 10 }} />
        ) : (
          <Text style={estilos.texto}>＋ Adicionar foto da galeria</Text>
        )}
        {!!foto && (
          <Text style={[estilos.subtitulo, { marginTop: 8 }]}>Toque para trocar a foto</Text>
        )}
      </Pressable>
      {!!foto && <Botao titulo="Remover foto" secundario aoPressionar={() => definirFoto('')} />}
      <Campo
        rotulo="Nome *"
        placeholder="Ex.: Notebook Dell"
        value={nome}
        onChangeText={definirNome}
      />
      <Campo
        rotulo="Categoria"
        placeholder="Ex.: Informática"
        value={categoria}
        onChangeText={definirCategoria}
      />
      <Campo
        rotulo="Localização"
        placeholder="Ex.: Laboratório 1"
        value={localizacao}
        onChangeText={definirLocalizacao}
      />
      <View>
        <Text style={estilos.rotulo}>Estado</Text>
        <View style={{ gap: 8 }}>
          {estados.map((opcao) => (
            <Pressable
              key={opcao}
              onPress={() => definirEstado(opcao)}
              style={[
                estilos.campo,
                { borderWidth: 1, borderColor: estado === opcao ? cores.roxo : cores.cartao },
              ]}
            >
              <Text style={estilos.texto}>
                {estado === opcao ? '●' : '○'} {opcao}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Campo
        rotulo="Observações gerais"
        placeholder="Informações úteis sobre o equipamento"
        multiline
        value={observacoes}
        onChangeText={definirObservacoes}
      />
      <Botao
        titulo={salvando ? 'Salvando...' : 'Salvar equipamento'}
        aoPressionar={() => void concluir()}
      />
    </Tela>
  );
}
