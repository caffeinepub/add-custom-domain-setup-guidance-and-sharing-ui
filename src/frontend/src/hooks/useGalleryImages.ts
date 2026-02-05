import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@dfinity/principal';
import { ExternalBlob } from '../backend';

export type GalleryImage = {
  id: string;
  owner: Principal;
  blob: ExternalBlob;
};

export function useGalleryImages() {
  const { actor, isFetching } = useActor();

  return useQuery<GalleryImage[]>({
    queryKey: ['gallery-images'],
    queryFn: async () => {
      if (!actor) return [];
      const images = await actor.listImages();
      // Convert tuples to typed objects and reverse order (newest first)
      return images
        .map(([id, owner, blob]) => ({ id, owner, blob }))
        .reverse();
    },
    enabled: !!actor && !isFetching,
  });
}
