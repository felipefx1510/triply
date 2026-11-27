import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Avatar,
  Button,
  Card,
  FormTextField,
  ScreenContainer,
} from '@/components';
import { useAuth } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { ProfileFormValues, profileSchema } from '@/schemas';
import { fileService } from '@/services';
import { colors, radii, spacing, typography } from '@/theme';

export function EditProfileScreen({
  navigation,
}: AppStackScreenProps<'EditProfile'>) {
  const { user, updateProfile } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatarUrl);
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);

  useEffect(() => {
    setAvatarUrl(user?.avatarUrl);
  }, [user?.avatarUrl]);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
    },
  });

  const handlePickFromGallery = async () => {
    if (isPickingPhoto) {
      return;
    }

    setIsPickingPhoto(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Permita o acesso à galeria para escolher sua foto de perfil.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        const savedUri = await fileService.persistLocalImage(
          result.assets[0].uri,
          'avatar',
        );
        setAvatarUrl(savedUri);
        await Haptics.selectionAsync();
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await updateProfile({
        name: values.name,
        email: values.email,
        avatarUrl,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Erro ao atualizar perfil',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    }
  };

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      padded
      edges={['top', 'bottom']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Editar perfil</Text>
          <Text style={styles.subtitle}>
            Personalize seus dados e sua foto de viajante
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
        >
          <Feather name="x" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <Card style={styles.avatarCard}>
        <Avatar
          name={user?.name ?? 'Viajante'}
          imageUrl={avatarUrl}
          size={92}
        />

        <View style={styles.photoActions}>
          <Button
            title="Câmera"
            variant="secondary"
            size="sm"
            leftIcon="camera"
            onPress={() => navigation.navigate('Camera', { mode: 'avatar' })}
            style={styles.photoBtn}
          />
          <Button
            title="Galeria"
            variant="outline"
            size="sm"
            leftIcon="image"
            onPress={handlePickFromGallery}
            loading={isPickingPhoto}
            style={styles.photoBtn}
          />
        </View>

        {avatarUrl ? (
          <Pressable
            onPress={() => setAvatarUrl('')}
            style={({ pressed }) => [styles.removeLink, pressed && styles.pressed]}
          >
            <Text style={styles.removeLinkText}>Remover foto</Text>
          </Pressable>
        ) : null}
      </Card>

      <Card style={styles.formCard}>
        <View style={styles.form}>
          <FormTextField
            control={control}
            name="name"
            label="Nome completo"
            placeholder="Seu nome"
            leftIcon="user"
            autoCapitalize="words"
          />

          <FormTextField
            control={control}
            name="email"
            label="E-mail"
            placeholder="voce@email.com"
            leftIcon="mail"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </Card>

      <Button
        title="Salvar perfil"
        leftIcon="check"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        fullWidth
        size="lg"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    width: '100%',
  },
  photoBtn: {
    flex: 1,
  },
  removeLink: {
    paddingVertical: 4,
  },
  removeLinkText: {
    ...typography.caption,
    color: colors.danger,
  },
  formCard: {
    padding: spacing.lg,
  },
  form: {
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.78,
  },
});
