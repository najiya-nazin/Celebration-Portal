from rest_framework import serializers
from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ContactMessage
        fields = [
            "id",
            "user",
            "name",
            "email",
            "phone",
            "category",
            "subject",
            "message",
            "status",
            "admin_reply",
            "created_at",
            "updated_at",
        ]
        read_only_fields = (
            "id",
            "user",
            "status",
            "admin_reply",
            "created_at",
            "updated_at",
        )

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError(
                "Name must contain at least 2 characters."
            )
        return value

    def validate_subject(self, value):
        value = value.strip()
        if len(value) < 3:
            raise serializers.ValidationError(
                "Subject must contain at least 3 characters."
            )
        if len(value) > 200:
            raise serializers.ValidationError(
                "Subject cannot exceed 200 characters."
            )
        return value

    def validate_message(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError(
                "Message must contain at least 10 characters."
            )
        return value

    def validate_phone(self, value):
        value = (value or "").strip()
        if value and len(value) < 7:
            raise serializers.ValidationError(
                "Please enter a valid phone number."
            )
        return value


class ContactMessageAdminUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = ContactMessage
        fields = ["status", "admin_reply"]
