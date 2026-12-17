import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, View } from 'react-native';
import { useApp } from '../../../store/AppContext';

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  style,
}) {
  const { theme } = useApp();

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          bg: theme.primaryLight,
          text: theme.primary,
          borderWidth: 0,
          borderColor: 'transparent',
        };
      case 'outline':
        return {
          bg: 'transparent',
          text: theme.textSecondary,
          borderWidth: 1,
          borderColor: theme.border,
        };
      case 'danger':
        return {
          bg: theme.dangerBg,
          text: theme.dangerText,
          borderWidth: 0,
          borderColor: 'transparent',
        };
      case 'primary':
      default:
        return {
          bg: theme.primary,
          text: '#FFFFFF',
          borderWidth: 0,
          borderColor: 'transparent',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { height: 36, paddingHorizontal: 12, fontSize: 13 };
      case 'lg':
        return { height: 52, paddingHorizontal: 24, fontSize: 16 };
      case 'md':
      default:
        return { height: 48, paddingHorizontal: 16, fontSize: 15 };
    }
  };

  const vStyle = getVariantStyles();
  const sStyle = getSizeStyles();
  const isBlocked = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={isBlocked ? undefined : onPress}
      disabled={isBlocked}
      style={[
        styles.button,
        {
          backgroundColor: vStyle.bg,
          borderWidth: vStyle.borderWidth,
          borderColor: vStyle.borderColor,
          height: sStyle.height,
          paddingHorizontal: sStyle.paddingHorizontal,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={vStyle.text} />
      ) : (
        <View style={styles.content}>
          {leftIcon && <View style={styles.iconWrap}>{leftIcon}</View>}
          <Text style={[styles.text, { color: vStyle.text, fontSize: sStyle.fontSize }]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '700',
  },
});
