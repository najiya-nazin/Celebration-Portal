from rest_framework import serializers
from .models import Announcement


class AnnouncementSerializer(serializers.ModelSerializer):

    class Meta:
        model = Announcement
        fields = [
            "id",
            "title",
            "description",
            "image",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_title(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Title cannot be empty."
            )

        if len(value) < 5:
            raise serializers.ValidationError(
                "Title must contain at least 5 characters."
            )

        if len(value) > 200:
            raise serializers.ValidationError(
                "Title cannot exceed 200 characters."
            )

        return value

    def validate_description(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Description cannot be empty."
            )

        if len(value) < 10:
            raise serializers.ValidationError(
                "Description must contain at least 10 characters."
            )

        return value

    def validate_image(self, value):

        if value:

            allowed_extensions = ["jpg", "jpeg", "png", "webp"]

            extension = value.name.split(".")[-1].lower()

            if extension not in allowed_extensions:
                raise serializers.ValidationError(
                    "Only JPG, JPEG, PNG and WEBP images are allowed."
                )

            max_size = 2 * 1024 * 1024  # 2 MB

            if value.size > max_size:
                raise serializers.ValidationError(
                    "Image size must not exceed 2 MB."
                )

        return value

    def validate(self, attrs):

        title = attrs.get("title", "").strip()
        description = attrs.get("description", "").strip()

        if title and description:
            if title.lower() == description.lower():
                raise serializers.ValidationError({
                    "description": "Description cannot be the same as the title."
                })

        return attrs
