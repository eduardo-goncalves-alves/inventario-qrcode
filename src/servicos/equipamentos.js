import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = '@inventario:equipamentos';

export async function listarEquipamentos() {
  const dados = await AsyncStorage.getItem(CHAVE);
  // se não tiver nada salvo começa com a lista vazia
  return dados ? JSON.parse(dados) : [];
}

export async function buscarEquipamento(id) {
  const equipamentos = await listarEquipamentos();
  return equipamentos.find((equipamento) => equipamento.id === id);
}

export async function salvarEquipamento(equipamento) {
  const equipamentos = await listarEquipamentos();
  const existe = equipamentos.some((item) => item.id === equipamento.id);
  // atualiza o equipamento ou coloca um novo no começo da lista
  const atualizados = existe
    ? equipamentos.map((item) => (item.id === equipamento.id ? equipamento : item))
    : [equipamento, ...equipamentos];
  await AsyncStorage.setItem(CHAVE, JSON.stringify(atualizados));
}

export async function excluirEquipamento(id) {
  const equipamentos = await listarEquipamentos();
  await AsyncStorage.setItem(CHAVE, JSON.stringify(equipamentos.filter((item) => item.id !== id)));
}
