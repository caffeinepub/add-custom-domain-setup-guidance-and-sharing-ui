import { useState, useEffect } from 'react';
import { X, Loader2, ImageOff, Trash2 } from 'lucide-react';
import { useDeleteImage } from '../../hooks/useDeleteImage';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import type { GalleryImage } from '../../hooks/useGalleryImages';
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

interface ImagePreviewDialogProps {
  image: GalleryImage | null;
  onClose: () => void;
}

export function ImagePreviewDialog({ image, onClose }: ImagePreviewDialogProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { identity } = useInternetIdentity();
  const deleteImage = useDeleteImage();

  useEffect(() => {
    if (image) {
      setIsLoaded(false);
      setHasError(false);
    }
  }, [image]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (image) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [image, onClose]);

  if (!image) return null;

  const imageUrl = image.blob.getDirectURL();
  const isOwner = identity && image.owner.toString() === identity.getPrincipal().toString();

  const handleDelete = async () => {
    try {
      await deleteImage.mutateAsync(image.id);
      toast.success('Image deleted successfully');
      setShowDeleteDialog(false);
      onClose();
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
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <div
          className="relative max-w-7xl max-h-[90vh] w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Action Buttons */}
          <div className="absolute -top-12 right-0 flex items-center gap-2">
            {isOwner && (
              <Button
                onClick={() => setShowDeleteDialog(true)}
                disabled={deleteImage.isPending}
                variant="destructive"
                size="icon"
                className="rounded-lg"
              >
                {deleteImage.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Trash2 className="w-5 h-5" />
                )}
              </Button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="Close preview"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Image Container */}
          <div className="relative bg-card rounded-lg overflow-hidden shadow-2xl">
            {!isLoaded && !hasError && (
              <div className="absolute inset-0 flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
              </div>
            )}

            {hasError ? (
              <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
                <ImageOff className="w-16 h-16 text-muted-foreground mb-4" />
                <p className="text-foreground font-medium mb-2">Failed to load image</p>
                <p className="text-sm text-muted-foreground">The image could not be displayed</p>
              </div>
            ) : (
              <img
                src={imageUrl}
                alt="Full size preview"
                className={`w-full h-auto max-h-[90vh] object-contain transition-opacity duration-300 ${
                  isLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setIsLoaded(true)}
                onError={() => setHasError(true)}
              />
            )}
          </div>
        </div>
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
