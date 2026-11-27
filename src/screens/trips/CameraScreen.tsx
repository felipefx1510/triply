import { Feather } from '@expo/vector-icons';
import { CameraType, CameraView, FlashMode, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, PermissionState } from '@/components';
import { useAuth, useLocation, useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { fileService } from '@/services';
import { colors, radii, spacing, typography } from '@/theme';

const FLASH_CYCLE: FlashMode[] = ['off', 'on', 'auto'];
const FLASH_LABELS: Record<FlashMode, string> = {
  off: 'Off',
  on: 'On',
  auto: 'Auto',
  screen: 'Tela',
};

export function CameraScreen({
  navigation,
  route,
}: AppStackScreenProps<'Camera'>) {
  const { mode, tripId } = route.params;
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);

  const { user, updateProfile } = useAuth();
  const { addPhoto } = useTrips();
  const { coords } = useLocation(mode === 'trip');
  const [permission, requestPermission] = useCameraPermissions();

  const [facing, setFacing] = useState<CameraType>(
    mode === 'avatar' ? 'front' : 'back',
  );
  const [flash, setFlash] = useState<FlashMode>('off');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');

  const handleToggleFacing = () => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
    Haptics.selectionAsync().catch(() => {});
  };

  const handleCycleFlash = () => {
    setFlash((prev) => {
      const idx = FLASH_CYCLE.indexOf(prev);
      return FLASH_CYCLE[(idx + 1) % FLASH_CYCLE.length];
    });
    Haptics.selectionAsync().catch(() => {});
  };

  const handleCapture = async () => {
    if (!cameraRef.current || !isCameraReady || isCapturing) {
      return;
    }

    setIsCapturing(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.78,
      });
      if (photo?.uri) {
        setCapturedUri(photo.uri);
      }
    } catch {
      Alert.alert('Erro na câmera', 'Não foi possível capturar a foto. Tente novamente.');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleSave = async () => {
    if (!capturedUri || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const savedUri = await fileService.persistLocalImage(
        capturedUri,
        mode === 'avatar' ? 'avatar' : 'trip',
      );

      if (mode === 'avatar') {
        if (!user) {
          throw new Error('Sessão expirada.');
        }
        await updateProfile({
          name: user.name,
          email: user.email,
          avatarUrl: savedUri,
        });
      } else if (tripId) {
        await addPhoto(tripId, {
          uri: savedUri,
          latitude: coords?.latitude,
          longitude: coords?.longitude,
          caption: caption.trim() || undefined,
        });
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Erro ao salvar foto',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.darkContainer}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.darkContainer}>
        <StatusBar style="light" />
        <PermissionState
          icon="camera"
          title="Acesso à câmera necessário"
          description={
            mode === 'avatar'
              ? 'Permita o acesso à câmera para tirar sua foto de perfil no Triply.'
              : 'Permita o acesso à câmera para registrar memórias no diário da sua viagem.'
          }
          canAskAgain={permission.canAskAgain}
          onRequestPermission={requestPermission}
          secondaryLabel="Voltar"
          onSecondaryAction={() => navigation.goBack()}
          dark
        />
      </View>
    );
  }

  if (capturedUri) {
    return (
      <KeyboardAvoidingView
        style={styles.darkContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <StatusBar style="light" />
        <Image
          source={{ uri: capturedUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />

        <View
          style={[
            styles.topBar,
            { paddingTop: Math.max(insets.top, spacing.md) + spacing.sm },
          ]}
        >
          <Pressable
            onPress={() => setCapturedUri(null)}
            style={styles.roundBtn}
            accessibilityRole="button"
            accessibilityLabel="Descartar foto"
          >
            <Feather name="rotate-ccw" size={20} color={colors.white} />
          </Pressable>

          {mode === 'trip' && coords ? (
            <View style={styles.geoPill}>
              <Feather name="map-pin" size={12} color={colors.primarySoft} />
              <Text style={styles.geoPillText}>Localização GPS anexada</Text>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.previewFooter,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.sm },
          ]}
        >
          {mode === 'trip' ? (
            <TextInput
              value={caption}
              onChangeText={setCaption}
              placeholder="Adicionar legenda opcional..."
              placeholderTextColor="rgba(255,255,255,0.68)"
              maxLength={120}
              style={styles.captionInput}
            />
          ) : null}

          <View style={styles.previewActions}>
            <Button
              title="Tirar outra"
              variant="secondary"
              onPress={() => {
                setCapturedUri(null);
                setCaption('');
              }}
              style={styles.previewBtn}
            />
            <Button
              title="Usar foto"
              leftIcon="check"
              onPress={handleSave}
              loading={isSaving}
              style={styles.previewBtn}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.darkContainer}>
      <StatusBar style="light" />
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
        onCameraReady={() => setIsCameraReady(true)}
      />

      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top, spacing.md) + spacing.sm },
        ]}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Fechar câmera"
          style={({ pressed }) => [styles.roundBtn, pressed && styles.pressed]}
        >
          <Feather name="x" size={22} color={colors.white} />
        </Pressable>

        {mode === 'trip' ? (
          <View style={styles.geoPill}>
            <Feather
              name={coords ? 'map-pin' : 'navigation'}
              size={12}
              color={colors.primarySoft}
            />
            <Text style={styles.geoPillText}>
              {coords ? 'GPS ativo' : 'Sem geotag'}
            </Text>
          </View>
        ) : (
          <View style={styles.geoPill}>
            <Text style={styles.geoPillText}>Foto de perfil</Text>
          </View>
        )}

        <Pressable
          onPress={handleCycleFlash}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Flash ${FLASH_LABELS[flash]}`}
          style={({ pressed }) => [styles.flashBtn, pressed && styles.pressed]}
        >
          <Feather
            name={flash === 'off' ? 'zap-off' : 'zap'}
            size={17}
            color={colors.white}
          />
          <Text style={styles.flashLabel}>{FLASH_LABELS[flash]}</Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
        ]}
      >
        <View style={styles.bottomSide} />

        <Pressable
          onPress={handleCapture}
          disabled={!isCameraReady || isCapturing}
          accessibilityRole="button"
          accessibilityLabel="Capturar foto"
          style={({ pressed }) => [
            styles.shutterOuter,
            pressed && styles.shutterPressed,
          ]}
        >
          {isCapturing ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <View style={styles.shutterInner} />
          )}
        </Pressable>

        <View style={styles.bottomSide}>
          <Pressable
            onPress={handleToggleFacing}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Alternar câmera"
            style={({ pressed }) => [styles.roundBtn, pressed && styles.pressed]}
          >
            <Feather name="refresh-cw" size={20} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  darkContainer: {
    flex: 1,
    backgroundColor: '#0A161B',
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: 'rgba(16,43,53,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    backgroundColor: 'rgba(16,43,53,0.68)',
  },
  flashLabel: {
    ...typography.caption,
    color: colors.white,
  },
  geoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16,43,53,0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  geoPillText: {
    ...typography.caption,
    color: colors.primarySoft,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  bottomSide: {
    width: 56,
    alignItems: 'center',
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: radii.full,
    borderWidth: 4,
    borderColor: colors.white,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: radii.full,
    backgroundColor: colors.white,
  },
  shutterPressed: {
    transform: [{ scale: 0.94 }],
  },
  pressed: {
    opacity: 0.78,
  },
  previewFooter: {
    backgroundColor: 'rgba(10,22,27,0.82)',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  captionInput: {
    height: 46,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.white,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  previewBtn: {
    flex: 1,
  },
});
