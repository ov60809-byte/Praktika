import React, { useState } from 'react';
import { useUserStore, useTheme } from '../store/useUserStore';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';

export default function RegisterScreen({ navigation }) {
  const { theme } = useTheme();
const registerUser = useUserStore((state) => state.registerUser);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

const handleRegister = async () => {
  if (!name.trim() || !email.trim() || !password.trim()) {
    setError('Заполните все поля');
    return;
  }
  if (!email.includes('@')) {
    setError('Введите корректный Email');
    return;
  }
  setError('');
  try {
    await registerUser(email.trim(), password, name.trim());
  } catch (e) {
    setError(e.message || 'Ошибка регистрации');
  }
};

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>Регистрация</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Создай аккаунт, чтобы сохранять свои эмоции
        </Text>

        <View style={styles.form}>
          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: theme.inputBg,
                borderColor: error && !name ? theme.dangerText : theme.border,
              },
            ]}
          >
            <Ionicons name="person-outline" size={20} color={theme.textMuted} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Имя пользователя (Никнейм)"
              placeholderTextColor={theme.textMuted}
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError('');
              }}
            />
          </View>

          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: theme.inputBg,
                borderColor: error && !email ? theme.dangerText : theme.border,
              },
            ]}
          >
            <Ionicons name="mail-outline" size={20} color={theme.textMuted} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Email"
              placeholderTextColor={theme.textMuted}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError('');
              }}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View
            style={[
              styles.inputWrapper,
              {
                backgroundColor: theme.inputBg,
                borderColor: error && !password ? theme.dangerText : theme.border,
              },
            ]}
          >
            <Ionicons name="lock-closed-outline" size={20} color={theme.textMuted} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Пароль"
              placeholderTextColor={theme.textMuted}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                setError('');
              }}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={theme.textMuted}
              />
            </TouchableOpacity>
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: theme.dangerText }]}>
              {error}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={handleRegister}
          >
            <Text style={styles.primaryBtnText}>Зарегистрироваться</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Уже есть аккаунт?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.linkText, { color: theme.primary }]}>Войти</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 12 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 15, marginBottom: 28 },
  form: { gap: 12 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: { flex: 1, fontSize: 15 },
  errorText: { fontSize: 12, marginLeft: 4 },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 14 },
  linkText: { fontSize: 14, fontWeight: '700' },
});

