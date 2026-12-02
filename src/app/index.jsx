import { Botao, cores, estilos, Selo, Tela } from '@/interface/componentes';
import { listarEquipamentos } from '@/servicos/equipamentos';
import { router, useFocusEffect } from 'expo-router';
import { ArchiveIcon, PlusCircleIcon, ScanIcon } from 'phosphor-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function Inicio() {
  const [equipamentos, definirEquipamentos] = useState([]);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState('');

  async function recarregar() {
    try {
      definirEquipamentos(await listarEquipamentos());
      definirErro('');
    } catch {
      definirErro('Não foi possível carregar o inventário.');
    } finally {
      definirCarregando(false);
    }
  }
  // atualiza a lista quando volta do cadastro ou da ficha
  useFocusEffect(
    useCallback(() => {
      void recarregar();
    }, []),
  );

  const [busca, definirBusca] = useState('');
  const [tecladoAberto, definirTecladoAberto] = useState(false);

  useEffect(() => {
    const abrir = Keyboard.addListener('keyboardDidShow', () => definirTecladoAberto(true));
    const fechar = Keyboard.addListener('keyboardDidHide', () => definirTecladoAberto(false));
    return () => {
      abrir.remove();
      fechar.remove();
    };
  }, []);
  const lista = equipamentos.filter((e) =>
    e.nome.toLocaleLowerCase().includes(busca.trim().toLocaleLowerCase()),
  );

  return (
    <Tela rolar={false}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={estilos.conteudo}>
        <View style={{ marginTop: 20, gap: 4 }}>
          <Text style={estilos.titulo}>Inventário de Ativos</Text>
          <Text style={estilos.subtitulo}>
            {equipamentos.length}{' '}
            {equipamentos.length === 1 ? 'item catalogado' : 'itens catalogados'} neste aparelho
          </Text>
        </View>
        <TextInput
          value={busca}
          onChangeText={definirBusca}
          placeholder="Buscar por nome"
          placeholderTextColor={cores.suave}
          style={estilos.campo}
          accessibilityLabel="Buscar por nome"
        />
        {carregando ? (
          <Text style={estilos.subtitulo}>Carregando inventário...</Text>
        ) : erro ? (
          <>
            <Text style={estilos.subtitulo}>{erro}</Text>
            <Botao titulo="Tentar novamente" aoPressionar={() => void recarregar()} />
          </>
        ) : lista.length === 0 ? (
          <View style={estilos.cartao}>
            <Text style={estilos.texto}>
              {equipamentos.length
                ? 'Nenhum equipamento encontrado.'
                : 'Nenhum equipamento cadastrado ainda.'}
            </Text>
          </View>
        ) : (
          lista.map((item) => (
            <Pressable
              key={item.id}
              onPress={() =>
                router.push({ pathname: '/equipamento/[id]', params: { id: item.id } })
              }
              style={[estilos.cartao, estilos.linha]}
            >
              {item.foto ? (
                <Image
                  source={{ uri: item.foto }}
                  style={{ width: 52, height: 52, borderRadius: 10, backgroundColor: '#444' }}
                />
              ) : (
                <View
                  style={{ width: 52, height: 52, borderRadius: 10, backgroundColor: '#555' }}
                />
              )}
              <View style={{ flex: 1, gap: 3 }}>
                <Selo texto={item.estado} />
                <Text style={[estilos.texto, { fontWeight: '700' }]}>{item.nome}</Text>
                <Text style={estilos.subtitulo}>
                  {item.localizacao || 'Localização não informada'}
                </Text>
              </View>
              <Text style={{ color: cores.suave, fontSize: 26 }}>›</Text>
            </Pressable>
          ))
        )}
      </ScrollView>
      {!tecladoAberto && (
        <View style={menu.barra}>
          <View
            style={menu.item}
            accessibilityRole="tab"
            accessibilityState={{ selected: true }}
            accessibilityLabel="Inventário, tela atual"
          >
            <ArchiveIcon size={24} color={cores.roxo} />
            <Text style={[menu.rotulo, menu.ativo]}>Inventário</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir scanner de QR Code"
            onPress={() => router.push('/scanner')}
            style={menu.item}
          >
            <View style={menu.destaque}>
              <ScanIcon size={25} color="#fff" />
            </View>
            <Text style={menu.rotulo}>Scanner</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cadastrar novo item"
            onPress={() => router.push('/equipamento/editar')}
            style={menu.item}
          >
            <PlusCircleIcon size={24} color="#eee" />
            <Text style={menu.rotulo}>Novo item</Text>
          </Pressable>
        </View>
      )}
    </Tela>
  );
}

const menu = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: '#151515',
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 5, minHeight: 56 },
  destaque: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: cores.roxo,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    borderWidth: 3,
    borderColor: '#151515',
  },
  rotulo: { fontSize: 12, color: '#e9e9ed', fontWeight: '500' },
  ativo: { color: cores.roxo, fontWeight: '700' },
});
