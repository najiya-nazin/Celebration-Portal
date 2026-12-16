from pathlib import Path
from rest_framework import serializers
from .models import Sponsor


class SponsorSerializer(serializers.ModelSerializer):

    class Meta:
        model = Sponsor
        fields = [
            "id",
            "name",
            "logo",
            "promo_media",
            "level",
            "website",
            "description",
            "display_order",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if len(value) < 2:
            raise serializers.ValidationError(
                "Sponsor name must contain at least 2 characters."
            )

        queryset = Sponsor.objects.filter(name__iexact=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "A sponsor with this name already exists."
            )

        return value

    def validate_logo(self, value):

        if not value:
            raise serializers.ValidationError(
                "Sponsor logo is required."
            )

        extension = Path(value.name).suffix.lower()

        allowed_extensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
        ]

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Logo must be JPG, JPEG, PNG or WEBP."
            )

        max_size = 5 * 1024 * 1024

        if value.size > max_size:
            raise serializers.ValidationError(
                "Logo size cannot exceed 5 MB."
            )

        return value

    def validate_promo_media(self, value):

        if not value:
            return value

        extension = Path(value.name).suffix.lower()

        allowed_extensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
            ".mp4",
            ".mov",
            ".avi",
            ".webm",
        ]

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Promo media must be JPG, JPEG, PNG, WEBP, MP4, MOV, AVI or WEBM."
            )

        image_extensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
        ]

        video_extensions = [
            ".mp4",
            ".mov",
            ".avi",
            ".webm",
        ]

        if extension in image_extensions:

            max_size = 5 * 1024 * 1024

            if value.size > max_size:
                raise serializers.ValidationError(
                    "Promo image size cannot exceed 5 MB."
                )

        if extension in video_extensions:

            max_size = 50 * 1024 * 1024

            if value.size > max_size:
                raise serializers.ValidationError(
                    "Promo video size cannot exceed 50 MB."
                )

        return value

    def validate_website(self, value):

        if value:

            if not (
                value.startswith("http://")
                or value.startswith("https://")
            ):
                raise serializers.ValidationError(
                    "Website must start with http:// or https://"
                )

        return value

    def validate_display_order(self, value):

        if value < 0:
            raise serializers.ValidationError(
                "Display order cannot be negative."
            )

        return value

    def validate_description(self, value):

        if value:

            value = value.strip()

            if len(value) > 1000:
                raise serializers.ValidationError(
                    "Description cannot exceed 1000 characters."
                )

        return value

    def validate(self, attrs):

        if (
            attrs.get("website")
            and attrs.get("description")
            and len(attrs["description"]) < 10
        ):
            raise serializers.ValidationError(
                {
                    "description": (
                        "Description should be at least 10 characters "
                        "when a website is provided."
                    )
                }
            )

        return attrs
