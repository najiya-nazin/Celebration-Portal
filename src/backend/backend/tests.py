import os
from unittest.mock import patch

import cloudinary
from django.conf import settings
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase

from gallery.serializers import GalleryImageSerializer


class AutoCloudinaryStorageTests(SimpleTestCase):
    def setUp(self):
        self.env_patcher = patch.dict(
            os.environ,
            {
                "CLOUDINARY_CLOUD_NAME": os.environ.get("CLOUDINARY_CLOUD_NAME", "demo"),
                "CLOUDINARY_API_KEY": os.environ.get("CLOUDINARY_API_KEY", "key"),
                "CLOUDINARY_API_SECRET": os.environ.get("CLOUDINARY_API_SECRET", "secret"),
            },
        )
        self.env_patcher.start()
        self.addCleanup(self.env_patcher.stop)

        from backend.storage import AutoCloudinaryStorage

        cloudinary.config(cloud_name="demo", api_key="key", api_secret="secret", secure=True)
        self.storage = AutoCloudinaryStorage()

    def test_resource_type_detection(self):
        self.assertEqual(self.storage._get_resource_type("events/pookalam.jpg"), "image")
        self.assertEqual(self.storage._get_resource_type("sponsors/media/promo.mp4"), "video")
        self.assertEqual(self.storage._get_resource_type("certificates/cert_1.pdf"), "raw")

    @patch("cloudinary.uploader.upload")
    def test_save_preserves_extensions_and_generates_urls(self, mock_upload):
        mock_upload.return_value = {"public_id": "media/events/pookalam_abc", "format": "jpg"}
        img_name = self.storage._save(
            "events/pookalam.jpg",
            SimpleUploadedFile("pookalam.jpg", b"fake-jpg", content_type="image/jpeg"),
        )
        self.assertEqual(img_name, "media/events/pookalam_abc.jpg")
        self.assertEqual(
            self.storage.url(img_name),
            "https://res.cloudinary.com/demo/image/upload/v1/media/events/pookalam_abc.jpg",
        )

        mock_upload.return_value = {"public_id": "media/sponsors/media/promo_xyz", "format": "mp4"}
        vid_name = self.storage._save(
            "sponsors/media/promo.mp4",
            SimpleUploadedFile("promo.mp4", b"fake-mp4", content_type="video/mp4"),
        )
        self.assertEqual(vid_name, "media/sponsors/media/promo_xyz.mp4")
        self.assertEqual(
            self.storage.url(vid_name),
            "https://res.cloudinary.com/demo/video/upload/v1/media/sponsors/media/promo_xyz.mp4",
        )

        mock_upload.return_value = {"public_id": "media/certificates/cert_1_xyz.pdf"}
        pdf_name = self.storage._save(
            "certificates/cert_1.pdf",
            SimpleUploadedFile("cert_1.pdf", b"%PDF-1.4", content_type="application/pdf"),
        )
        self.assertEqual(pdf_name, "media/certificates/cert_1_xyz.pdf")
        self.assertEqual(
            self.storage.url(pdf_name),
            "https://res.cloudinary.com/demo/raw/upload/v1/media/certificates/cert_1_xyz.pdf",
        )

    @patch("cloudinary.uploader.destroy")
    def test_delete_handles_public_id_per_resource_type(self, mock_destroy):
        mock_destroy.return_value = {"result": "ok"}

        self.assertTrue(self.storage.delete("media/events/pookalam_abc.jpg"))
        mock_destroy.assert_called_with(
            "media/events/pookalam_abc", invalidate=True, resource_type="image"
        )

        self.assertTrue(self.storage.delete("media/certificates/cert_1_xyz.pdf"))
        mock_destroy.assert_called_with(
            "media/certificates/cert_1_xyz.pdf", invalidate=True, resource_type="raw"
        )

    def test_gallery_serializer_rejects_unsupported_extension(self):
        serializer = GalleryImageSerializer()
        bad_file = SimpleUploadedFile("photo.gif", b"GIF89a", content_type="image/gif")
        with self.assertRaises(Exception) as ctx:
            serializer.validate_image(bad_file)
        self.assertIn("Only JPG, JPEG, PNG and WEBP images are allowed.", str(ctx.exception))

    def test_default_local_storage_when_cloudinary_unset(self):
        if not settings.USE_CLOUDINARY:
            self.assertEqual(
                settings.STORAGES["default"]["BACKEND"],
                "django.core.files.storage.FileSystemStorage",
            )
