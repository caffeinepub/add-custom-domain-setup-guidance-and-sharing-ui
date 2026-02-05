# Specification

## Summary
**Goal:** Allow users to delete photos they uploaded, while preventing deletion of others’ photos.

**Planned changes:**
- Update backend image storage records to include an immutable `owner` (uploader) principal set from the upload request `caller`.
- Add a backend delete-by-id API that only allows deletion when the current `caller` matches the stored `owner`, with clear not-found and not-authorized errors.
- Update/extend the backend listing API to include per-image `id` and `owner` (alongside the image data needed by the gallery).
- Update frontend gallery data fetching/types to use the new listing shape (including `id` + `owner`) without breaking existing loading/error/empty states.
- Add a frontend Delete control shown only for images owned by the current user, prompting for confirmation, calling delete, and refetching the gallery with clear error messaging on failure.

**User-visible outcome:** In the gallery, users can delete their own uploaded images (with confirmation) and will not see a delete option for images uploaded by others.
