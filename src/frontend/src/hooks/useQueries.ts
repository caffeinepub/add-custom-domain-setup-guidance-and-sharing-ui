import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { ExternalBlob } from '../backend';

export function useUploadImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, image }: { id: string; image: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.uploadImage(id, image);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gallery-images'] });
    },
  });
}

export function useGalleryImages() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['gallery-images'],
    queryFn: async () => {
      if (!actor) return [];
      const images = await actor.listImages();
      // Return in reverse order (newest first)
      return images.reverse();
    },
    enabled: !!actor && !isFetching,
  });
}
