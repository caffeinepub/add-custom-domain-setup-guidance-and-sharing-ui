import { useState } from 'react';
import { useGalleryImages, type GalleryImage } from '../../hooks/useGalleryImages';
import { useDeleteImage } from '../../hooks/useDeleteImage';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { ImagePreviewDialog } from './ImagePreviewDialog';
import { Loader2, ImageIcon, ImageOff, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function GalleryGrid() {
  const { data: images, isLoading, isError } = useGalleryImages();
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Loading gallery...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <ImageOff className="w-12 h-12 text-destructive mb-4" />
        <p className="text-foreground font-medium mb-2">Failed to load gallery</p>
        <p className="text-sm text-muted-foreground">Please try refreshing the page</p>
      </div>
    );
  }

  if (!images || images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-muted/30 rounded-xl border border-border">
        <ImageIcon className="w-12 h-12 text-muted-foreground mb-4" />
        <p className="text-foreground font-medium mb-2">No images yet</p>
        <p className="text-sm text-muted-foreground">Be the first to upload an image!</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {images.map((image) => (
          <GalleryItem
            key={image.id}
            image={image}
            onClick={() => setSelectedImage(image)}
          />
        ))}
      </div>

      <ImagePreviewDialog
        image={selectedImage}
        onClose={() => setSelectedImage(null)}
      />
    </>
  );
}

interface GalleryItemProps {
  image: GalleryImage;
  onClick: () => void;
}

function GalleryItem({ image, onClick }: GalleryItemProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { identity } = useInternetIdentity();
  const deleteImage = useDeleteImage();
  const imageUrl = image.blob.getDirectURL();

  const isOwner = identity && image.owner.toString() === identity.getPrincipal().toString();

  const handleDelete = async () => {
    try {
      await deleteImage.mutateAsync(image.id);
      toast.success('Image deleted successfully');
      setShowDeleteDialog(false);
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to delete image';
      if (errorMessage.includes('Unauthorized')) {
        toast.error('You are not authorized to delete this image');
      } else if (errorMessage.includes('not found')) {
        toast.error('Image not found');
      } else {
        toast.error('Failed to delete image. Please try again.');
      }
    }
  };

  return (
    <>
      <div className="group relative aspect-square overflow-hidden rounded-lg bg-muted border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg">
        <button
          onClick={onClick}
          className="absolute inset-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg"
        >
          {!isLoaded && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
            </div>
          )}

          {hasError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <ImageOff className="w-8 h-8 text-muted-foreground mb-2" />
              <p className="text-xs text-muted-foreground">Failed to load</p>
            </div>
          ) : (
            <img
              src={imageUrl}
              alt="Gallery image"
              className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-105 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setIsLoaded(true)}
              onError={() => setHasError(true)}
            />
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
        </button>

        {/* Delete button - only show for owner */}
        {isOwner && (
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteDialog(true);
            }}
            disabled={deleteImage.isPending}
          >
            {deleteImage.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Image</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this image? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteImage.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteImage.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteImage.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
