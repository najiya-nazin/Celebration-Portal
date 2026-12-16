import os

from cloudinary_storage.storage import RESOURCE_TYPES, MediaCloudinaryStorage
import cloudinary.uploader
from django.core.files.uploadedfile import UploadedFile


IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".webp",
    ".bmp",
    ".tif",
    ".tiff",
    ".svg",
    ".ico",
}

VIDEO_EXTENSIONS = {
    ".mp4",
    ".mov",
    ".avi",
    ".webm",
    ".mkv",
    ".mpeg",
    ".ogv",
}


class AutoCloudinaryStorage(MediaCloudinaryStorage):
    """Store images, promotional videos, and raw documents (PDFs) on Cloudinary.

    Preserves file extensions on returned names so resource-type detection and
    frontend media-type helpers continue to work for both images and videos.
    """

    def _get_resource_type(self, name):
        ext = os.path.splitext(str(name).split("?")[0])[1].lower()
        if ext in VIDEO_EXTENSIONS:
            return RESOURCE_TYPES["VIDEO"]
        if ext in IMAGE_EXTENSIONS:
            return RESOURCE_TYPES["IMAGE"]
        return RESOURCE_TYPES["RAW"]

    def _save(self, name, content):
        name = self._normalise_name(name)
        name = self._prepend_prefix(name)
        if hasattr(content, "seek"):
            content.seek(0)
        uploaded = UploadedFile(content, name)
        response = self._upload(name, uploaded)
        public_id = response["public_id"]
        fmt = response.get("format")
        if fmt and not public_id.lower().endswith(f".{fmt.lower()}"):
            return f"{public_id}.{fmt}"
        return public_id

    def delete(self, name):
        resource_type = self._get_resource_type(name)
        public_id = (
            os.path.splitext(name)[0]
            if resource_type != RESOURCE_TYPES["RAW"]
            else name
        )
        response = cloudinary.uploader.destroy(
            public_id,
            invalidate=True,
            resource_type=resource_type,
        )
        return response.get("result") == "ok"
