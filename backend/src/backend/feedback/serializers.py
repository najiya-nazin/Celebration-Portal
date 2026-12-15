from rest_framework import serializers
from .models import Feedback


class FeedbackSerializer(serializers.ModelSerializer):

    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Feedback

        fields = [
            "id",
            "user",
            "user_name",
            "subject",
            "message",
            "rating",
            "created_at",
        ]

        read_only_fields = (
            "id",
            "user",
            "user_name",
            "created_at",
        )

    def get_user_name(self, obj):
        return obj.user.get_full_name()

    def validate_subject(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Subject is required."
            )

        if len(value) < 5:
            raise serializers.ValidationError(
                "Subject must contain at least 5 characters."
            )

        if len(value) > 150:
            raise serializers.ValidationError(
                "Subject cannot exceed 150 characters."
            )

        return value

    def validate_message(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Message is required."
            )

        if len(value) < 10:
            raise serializers.ValidationError(
                "Message must contain at least 10 characters."
            )

        return value

    def validate_rating(self, value):

        if value not in [1, 2, 3, 4, 5]:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return value

    def validate(self, attrs):

        subject = attrs.get("subject", "").strip().lower()
        message = attrs.get("message", "").strip().lower()

        if subject == message:
            raise serializers.ValidationError({
                "message": "Message cannot be the same as the subject."
            })

        return attrs
