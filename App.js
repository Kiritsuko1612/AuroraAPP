import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';

/*
 * Componente principal do aplicativo Aurora.
 *
 * Este componente implementa uma interface de chat minimalista que se comunica
 * com o backend FastAPI existente.  Um botão de câmera permite tirar ou
 * escolher uma foto para enviar ao endpoint `/imagem`.  As mensagens são
 * exibidas em uma lista rolável com estilos distintos para o usuário e para a
 * Aurora.
 */

const API_URL = 'http://localhost:8000'; // Ajuste para o endereço do seu backend

export default function App() {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = useCallback(async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    // Atualiza a lista de mensagens localmente com a entrada do usuário
    const newMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(newMessages);
    setInputText('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Erro ao conectar com o servidor. Verifique sua conexão.' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [API_URL, inputText, messages]);

  const pickImage = useCallback(async () => {
    // Solicita permissão de câmera
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Desculpe, precisamos de permissão para usar a câmera!');
      return;
    }
    // Abre a câmera
    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.6,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      const filename = uri.split('/').pop();
      const match = /\.([^.]+)$/.exec(filename ?? '');
      const type = match ? `image/${match[1]}` : `image`;
      const formData = new FormData();
      formData.append('file', { uri, name: filename, type });
      setMessages((prev) => [...prev, { role: 'user', content: '📷 Enviou uma imagem' }]);
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/imagem`, {
          method: 'POST',
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
        });
        const data = await response.json();
        setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Erro ao enviar a imagem.' },
        ]);
      } finally {
        setLoading(false);
      }
    }
  }, [API_URL]);

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.messageContainer,
        item.role === 'user' ? styles.userMessage : styles.auroraMessage,
      ]}
    >
      <Text style={styles.messageText}>{item.content}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      {/* Cabeçalho com botão de câmera */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Aurora</Text>
        <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
          <Text style={styles.cameraButtonText}>📷</Text>
        </TouchableOpacity>
      </View>
      {/* Lista de mensagens */}
      <FlatList
        style={styles.messagesList}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(_, index) => index.toString()}
        contentContainerStyle={{ paddingVertical: 10 }}
      />
      {loading && <ActivityIndicator size="small" color="#FF9A56" style={{ margin: 8 }} />}
      {/* Campo de entrada */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
        style={styles.inputContainer}
      >
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Escreva uma mensagem..."
          placeholderTextColor="#999"
          onSubmitEditing={sendMessage}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>Enviar</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FF9A56',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E2E2',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  cameraButton: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
  },
  cameraButtonText: {
    fontSize: 18,
  },
  messagesList: {
    flex: 1,
    paddingHorizontal: 10,
  },
  messageContainer: {
    maxWidth: '80%',
    marginVertical: 4,
    borderRadius: 10,
    padding: 10,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#D0E7FF',
  },
  auroraMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF2E5',
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E2E2',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    height: 40,
    borderColor: '#CCC',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    marginRight: 10,
    backgroundColor: '#fafafa',
    color: '#333',
  },
  sendButton: {
    backgroundColor: '#FF9A56',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});