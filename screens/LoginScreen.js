import React, { useState } from 'react';
import { useUserStore, useTheme } from '../store/useUserStore';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import AppButton from '../src/components/ui/AppButton';
import AppInput from '../src/components/ui/AppInput';
import AppModal from '../src/components/ui/AppModal';

export default function LoginScreen({ navigation }) {
  const { theme } = useTheme();
const loginUser = useUserStore((state) => state.loginUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Модалка "Забыли пароль?"
  const [forgotVisible, setForgotVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim() || !email.includes('@')) {
      setError('Неверный логин или пароль');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      await loginUser(email.trim(), password);
    } catch (e) {
      setError(e.message || 'Ошибка входа');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = () => {
    setResetSent(true);
    setTimeout(() => {
      setResetSent(false);
      setResetEmail('');
      setForgotVisible(false);
    }, 1500);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <Text style={[styles.logo, { color: theme.primary }]}>MellMood</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Твой личный дневник настроения
        </Text>

        <View style={styles.form}>
          <AppInput
            placeholder="Email"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Ionicons name="mail-outline" size={20} color={theme.textMuted} />}
          />

          <AppInput
            placeholder="Пароль"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setError('');
            }}
            isPassword
            error={error}
            icon={<Ionicons name="lock-closed-outline" size={20} color={theme.textMuted} />}
          />

          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => setForgotVisible(true)}
          >
            <Text style={[styles.forgotText, { color: theme.textSecondary }]}>
              Забыли пароль?
            </Text>
          </TouchableOpacity>

          <AppButton
            title="Войти"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            onPress={handleLogin}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Еще нет аккаунта?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.linkText, { color: theme.primary }]}>
              Зарегистрироваться
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Модальное окно восстановления пароля через AppModal */}
      <AppModal
        visible={forgotVisible}
        onClose={() => setForgotVisible(false)}
        title="Восстановление пароля"
      >
        {resetSent ? (
          <Text style={[styles.modalDesc, { color: '#16A34A', fontWeight: '600' }]}>
            Письмо со ссылкой для сброса отправлено!
          </Text>
        ) : (
          <>
            <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
              Введите ваш Email, и мы отправим инструкцию по сбросу пароля.
            </Text>
            <AppInput
              placeholder="example@mail.ru"
              value={resetEmail}
              onChangeText={setResetEmail}
              keyboardType="email-address"
            />
            <View style={styles.modalActions}>
              <AppButton
                title="Отмена"
                variant="outline"
                style={{ flex: 1 }}
                onPress={() => setForgotVisible(false)}
              />
              <AppButton
                title="Отправить"
                variant="primary"
                style={{ flex: 1 }}
                onPress={handleResetPassword}
              />
            </View>
          </>
        )}
      </AppModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  logo: { fontSize: 32, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 15, textAlign: 'center', marginBottom: 32 },
  form: { gap: 4 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 16 },
  forgotText: { fontSize: 13 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 14 },
  linkText: { fontSize: 14, fontWeight: '700' },
  modalDesc: { fontSize: 14, marginBottom: 16, lineHeight: 20 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
});







