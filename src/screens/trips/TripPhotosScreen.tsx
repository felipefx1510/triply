import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button, EmptyState, PhotoThumb, PhotoViewerModal } from '@/components';
import { useAuth, useLocation, useTrips } from '@/hooks';
import { TripTopTabScreenProps } from '@/navigation/types';
import { photoService } from '@/services';
import { colors, spacing, typography } from '@/theme';
import { TripPhoto } from '@/types';
import { haptics } from '@/utils';

const GRID_COLUMNS = 3;
const GRID_GAP = spacing.sm;

export function TripPhotosScreen({
  navigation,
  route,
}: TripTopTabScreenProps<'PhotosTab'>) {
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const { getTripById, addPhoto, removePhoto } = useTrips();
  const { coords } = useLocation(true);
  const trip = getTripById(route.params.tripId);

  const [selectedPhoto, setSelectedPhoto] = useState<TripPhoto | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const tileSize = useMemo(() => {
    const horizontalPadding = spacing.lg * 2;
    const totalGaps = GRID_GAP * (GRID_COLUMNS - 1);
    return Math.floor((width - horizontalPadding - totalGaps) / GRID_COLUMNS);
  }, [width]);

  const photos = useMemo(() => trip?.photos ?? [], [trip?.photos]);

  const handleOpenCamera = useCallback(() => {
    if (!trip) {
      return;
    }
    navigation.navigate('Camera', {
      mode: 'trip',
      tripId: trip.id,
    });
  }, [navigation, trip]);

  const handlePickFromGallery = useCallback(async () => {
    if (!trip || isImporting) {
      return;
    }

    setIsImporting(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Permita o acesso à galeria nas configurações para adicionar fotos da viagem.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]?.uri || !user) {
        return;
      }

      const uploaded = await photoService.uploadTripPhoto(
        user.id,
        trip.id,
        result.assets[0].uri,
      );
      await addPhoto(trip.id, {
        uri: uploaded.signedUrl,
        storagePath: uploaded.storagePath,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
      });
      await haptics.success();
    } catch (error) {
      Alert.alert(
        'Erro ao enviar foto',
        error instanceof Error
          ? error.message
          : 'Não foi possível importar a imagem da galeria.',
      );
    } finally {
      setIsImporting(false);
    }
  }, [addPhoto, coords, isImporting, trip, user]);

  const handleDeletePhoto = useCallback(
    (photo: TripPhoto) => {
      if (!trip) {
        return;
      }
      Alert.alert(
        'Excluir foto',
        'Deseja remover esta foto do diário da viagem?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: async () => {
              try {
                setSelectedPhoto(null);
                await removePhoto(trip.id, photo.id);
                await photoService.deleteTripPhoto(photo.storagePath);
                await haptics.light();
              } catch (error) {
                Alert.alert(
                  'Erro ao excluir foto',
                  error instanceof Error ? error.message : 'Tente novamente.',
                );
              }
            },
          },
        ],
      );
    },
    [removePhoto, trip],
  );

  const renderItem = useCallback(
    ({ item }: { item: TripPhoto }) => (
      <PhotoThumb photo={item} size={tileSize} onPress={setSelectedPhoto} />
    ),
    [tileSize],
  );

  const keyExtractor = useCallback((item: TripPhoto) => item.id, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<TripPhoto> | null | undefined, index: number) => {
      const rowIndex = Math.floor(index / GRID_COLUMNS);
      return {
        length: tileSize,
        offset: (tileSize + GRID_GAP) * rowIndex,
        index,
      };
    },
    [tileSize],
  );

  if (!trip) {
    return (
      <View style={styles.notFound}>
        <EmptyState
          icon="alert-circle"
          title="Diário indisponível"
          description="Não foi possível encontrar os dados desta viagem."
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={photos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        numColumns={GRID_COLUMNS}
        columnWrapperStyle={styles.columnWrapper}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.actionsRow}>
              <Button
                title="Tirar foto"
                leftIcon="camera"
                onPress={handleOpenCamera}
                style={styles.actionBtn}
              />
              <Button
                title="Galeria"
                variant="secondary"
                leftIcon="image"
                onPress={handlePickFromGallery}
                loading={isImporting}
                style={styles.actionBtn}
              />
            </View>

            <Text style={styles.counterText}>
              {photos.length}{' '}
              {photos.length === 1 ? 'memória registrada' : 'memórias registradas'}
              {coords ? ' • Geotag GPS ativo' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="camera"
            title="Nenhuma foto registrada ainda"
            description="Use a câmera nativa ou importe da galeria para guardar os melhores momentos da viagem com data e GPS."
            actionLabel="Abrir câmera"
            onActionPress={handleOpenCamera}
          />
        }
      />

      <PhotoViewerModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        onDelete={handleDeletePhoto}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  notFound: {
    flex: 1,
    padding: spacing.lg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  actionBtn: {
    flex: 1,
  },
  counterText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  columnWrapper: {
    gap: GRID_GAP,
    marginBottom: GRID_GAP,
  },
});
