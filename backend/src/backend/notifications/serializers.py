from rest_framework import serializers
from .models import Notification, NotificationRead


class NotificationSerializer(serializers.ModelSerializer):

    created_by_name = serializers.SerializerMethodField()
    is_read = serializers.SerializerMethodField()

    class Meta:
        model = Notification

        fields = [
            "id",
            "title",
            "message",
            "recipient",
            "created_by",
            "created_by_name",
            "is_read",
            "created_at",
            "updated_at",
        ]

        read_only_fields = (
            "id",
            "created_by",
            "created_by_name",
            "is_read",
            "created_at",
            "updated_at",
        )

    def get_created_by_name(self, obj):
        return obj.created_by.get_full_name()

    def get_is_read(self, obj):
        read_ids = self.context.get("read_ids")
        if read_ids is not None:
            return obj.id in read_ids
        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            return NotificationRead.objects.filter(
                notification=obj,
                user=request.user,
                is_read=True,
            ).exists()
        return False

    # ----------------------------
    # Title Validation
    # ----------------------------

    def validate_title(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Title is required."
            )

        if len(value) < 5:
            raise serializers.ValidationError(
                "Title must contain at least 5 characters."
            )

        if len(value) > 150:
            raise serializers.ValidationError(
                "Title cannot exceed 150 characters."
            )

        return value

    # ----------------------------
    # Message Validation
    # ----------------------------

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

    # ----------------------------
    # Recipient Validation
    # ----------------------------

    def validate_recipient(self, value):

        valid_choices = [
            "ALL",
            "REGISTERED_USER",
            "ADMIN",
        ]

        if value not in valid_choices:
            raise serializers.ValidationError(
                "Invalid recipient type."
            )

        return value

    # ----------------------------
    # Object Validation
    # ----------------------------

    def validate(self, attrs):

        title = attrs.get(
            "title",
            ""
        ).strip().lower()

        message = attrs.get(
            "message",
            ""
        ).strip().lower()

        if title == message:
            raise serializers.ValidationError(
                {
                    "message": "Message cannot be the same as the title."
                }
            )

        return attrs


class NotificationReadSerializer(serializers.ModelSerializer):

    notification_title = serializers.CharField(
        source="notification.title",
        read_only=True
    )

    class Meta:
        model = NotificationRead

        fields = [
            "id",
            "notification",
            "notification_title",
            "user",
            "is_read",
            "read_at",
            "created_at",
        ]

        read_only_fields = (
            "id",
            "notification_title",
            "user",
            "read_at",
            "created_at",
        )
