from rest_framework import serializers
from .models import Volunteer, VolunteerStatus


class VolunteerApplySerializer(serializers.ModelSerializer):

    class Meta:
        model = Volunteer
        fields = [
            "role",
            "phone",
            "reason",
            "availability",
            "previous_experience",
        ]

    def validate_reason(self, value):

        if len(value.strip()) < 20:
            raise serializers.ValidationError(
                "Reason must contain at least 20 characters."
            )

        return value

    def validate_previous_experience(self, value):

        if value and len(value.strip()) < 10:
            raise serializers.ValidationError(
                "Please provide more details about your experience."
            )

        return value

    def create(self, validated_data):

        validated_data["user"] = self.context["request"].user

        return Volunteer.objects.create(**validated_data)


class VolunteerSerializer(serializers.ModelSerializer):

    user_name = serializers.SerializerMethodField()

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    profile_image = serializers.SerializerMethodField()

    approved_by = serializers.SerializerMethodField()

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip()

    def get_profile_image(self, obj):

        if not obj.user.profile_image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(
                obj.user.profile_image.url
            )

        return obj.user.profile_image.url

    def get_approved_by(self, obj):

        if obj.approved_by:
            return (
                f"{obj.approved_by.first_name} "
                f"{obj.approved_by.last_name}"
            ).strip()

        return None

    class Meta:
        model = Volunteer

        fields = [
            "id",
            "user_name",
            "user_email",
            "profile_image",
            "role",
            "phone",
            "reason",
            "availability",
            "previous_experience",
            "status",
            "approved_by",
            "approved_at",
            "created_at",
        ]


class VolunteerApprovalSerializer(serializers.ModelSerializer):

    class Meta:

        model = Volunteer

        fields = [
            "status"
        ]

    def validate_status(self, value):

        if value not in [
            VolunteerStatus.APPROVED,
            VolunteerStatus.REJECTED,
        ]:
            raise serializers.ValidationError(
                "Status must be Approved or Rejected."
            )

        return value