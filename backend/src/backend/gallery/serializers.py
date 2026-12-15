from rest_framework import serializers
from .models import GalleryCategory, GalleryImage


class GalleryCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = GalleryCategory
        fields = [
            "id",
            "name",
            "description",
            "created_at",
            "updated_at",
        ]
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )

    def validate_name(self, value):

        value = value.strip()

        if len(value) < 3:
            raise serializers.ValidationError(
                "Category name must contain at least 3 characters."
            )

        if GalleryCategory.objects.filter(
            name__iexact=value
        ).exclude(
            pk=getattr(self.instance, "pk", None)
        ).exists():
            raise serializers.ValidationError(
                "A category with this name already exists."
            )

        return value

    def validate_description(self, value):

        if value:
            value = value.strip()

            if len(value) < 10:
                raise serializers.ValidationError(
                    "Description must contain at least 10 characters."
                )

        return value


class GalleryImageSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    class Meta:
        model = GalleryImage
        fields = [
            "id",
            "category",
            "category_name",
            "title",
            "description",
            "image",
            "is_featured",
            "uploaded_at",
            "updated_at",
        ]
        read_only_fields = (
            "id",
            "uploaded_at",
            "updated_at",
        )

    def validate_title(self, value):

        value = value.strip()

        if len(value) < 3:
            raise serializers.ValidationError(
                "Title must contain at least 3 characters."
            )

        return value

    def validate_description(self, value):

        if value:
            value = value.strip()

            if len(value) < 10:
                raise serializers.ValidationError(
                    "Description must contain at least 10 characters."
                )

        return value

    def validate_image(self, value):

        if value:

            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError(
                    "Image size must not exceed 5 MB."
                )

            allowed_extensions = [
                ".jpg",
                ".jpeg",
                ".png",
                ".webp"
            ]

            extension = value.name.lower()

            if not any(extension.endswith(ext) for ext in allowed_extensions):
                raise serializers.ValidationError(
                    "Only JPG, JPEG, PNG and WEBP images are allowed."
                )

        return value

    def validate_category(self, value):

        if not GalleryCategory.objects.filter(
            pk=value.pk
        ).exists():
            raise serializers.ValidationError(
                "Selected category does not exist."
            )

        return value
