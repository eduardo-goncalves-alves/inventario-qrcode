import { createContext, useContext, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
export const cores = {
  fundo: '#000000',
  cartao: '#222222',
  texto: '#ffffff',
  suave: '#aaaab2',
  roxo: '#8880f7',
  borda: '#38383d',
};
export const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 20, paddingBottom: 40, gap: 16 },
  titulo: { color: cores.texto, fontSize: 25, fontWeight: '700' },
  subtitulo: { color: cores.suave, fontSize: 14 },
  texto: { color: cores.texto, fontSize: 15 },
  rotulo: { color: cores.texto, fontWeight: '600', marginBottom: 7 },
  campo: {
    backgroundColor: cores.cartao,
    borderRadius: 10,
    color: cores.texto,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  cartao: { backgroundColor: cores.cartao, borderRadius: 12, padding: 15, gap: 7 },
  botao: { backgroundColor: cores.roxo, padding: 15, alignItems: 'center', borderRadius: 11 },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secundario: { backgroundColor: cores.cartao },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
const FocoNoCampo = createContext(() => {});
export function Tela({ children, rolar = true }) {
  const rolagem = useRef(null);
  const temporizador = useRef(null);
  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );
  function mostrarCampo(alvo) {
    if (Platform.OS !== 'ios') return;
    if (temporizador.current) clearTimeout(temporizador.current);
    // espera o teclado abrir pra mostrar o campo selecionado no ios
    temporizador.current = setTimeout(() => {
      rolagem.current?.scrollResponderScrollNativeHandleToKeyboard(alvo, 24, true);
    }, 350);
  }
  return (
    <SafeAreaView style={estilos.tela} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {rolar ? (
          <FocoNoCampo.Provider value={mostrarCampo}>
            <ScrollView
              ref={rolagem}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={estilos.conteudo}
            >
              {children}
            </ScrollView>
          </FocoNoCampo.Provider>
        ) : (
          children
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Cabecalho({ titulo }) {
  return (
    <View style={estilos.linha}>
      <Pressable onPress={() => router.back()} accessibilityLabel="Voltar">
        <Text style={{ color: 'white', fontSize: 30, paddingRight: 8 }}>‹</Text>
      </Pressable>
      <Text style={estilos.titulo}>{titulo}</Text>
    </View>
  );
}
export function Botao({ titulo, aoPressionar, secundario = false }) {
  return (
    <Pressable onPress={aoPressionar} style={[estilos.botao, secundario && estilos.secundario]}>
      <Text style={estilos.botaoTexto}>{titulo}</Text>
    </Pressable>
  );
}
export function Campo({ rotulo, ...props }) {
  const mostrarCampo = useContext(FocoNoCampo);
  return (
    <View>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput
        placeholderTextColor={cores.suave}
        {...props}
        onFocus={(evento) => {
          mostrarCampo(evento.nativeEvent.target);
          props.onFocus?.(evento);
        }}
        style={[
          estilos.campo,
          props.multiline && { minHeight: 90, textAlignVertical: 'top' },
          props.style,
        ]}
      />
    </View>
  );
}
export function Selo({ texto }) {
  return <Text style={{ color: '#c6c2ff', fontSize: 12, fontWeight: '700' }}>{texto}</Text>;
}
