from pathlib import Path
from rest_framework import serializers
from .models import Game, GameParticipationType, GameRegistration


class GameSerializer(serializers.ModelSerializer):
    is_registered = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = [
            "id",
            "title",
            "description",
            "participation_type",
            "image",
            "venue",
            "game_date",
            "start_time",
            "end_time",
            "max_participants",
            "team_size",
            "rules",
            "eligibility",
            "prize_details",
            "registration_deadline",
            "status",
            "is_registered",
            "created_at",
            "updated_at",
        ]

        read_only_fields = ["id", "created_at", "updated_at"]

    def get_is_registered(self, obj):

        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return False

        return GameRegistration.objects.filter(
            user=request.user,
            game=obj,
            status=GameRegistration.RegistrationStatus.REGISTERED
        ).exists()

    def get_image(self, obj):

        if not obj.image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(
                obj.image.url
            )

        return obj.image.url

    def validate_title(self, value):

        value = value.strip()

        if len(value) < 3:
            raise serializers.ValidationError(
                "Title must contain at least 3 characters."
            )

        return value

    def validate_image(self, value):

        if not value:
            return value

        extension = Path(value.name).suffix.lower()

        allowed_extensions = [".jpg", ".jpeg", ".png", ".webp"]

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Image must be JPG, JPEG, PNG or WEBP."
            )

        max_size = 5 * 1024 * 1024

        if value.size > max_size:
            raise serializers.ValidationError(
                "Image size cannot exceed 5 MB."
            )

        return value

    def validate(self, attrs):

        participation_type = attrs.get(
            "participation_type",
            getattr(self.instance, "participation_type", None)
        )

        team_size = attrs.get(
            "team_size",
            getattr(self.instance, "team_size", None)
        )

        if participation_type == GameParticipationType.TEAM and not team_size:
            raise serializers.ValidationError({
                "team_size": "Team size is required for team-based games."
            })

        if participation_type == GameParticipationType.INDIVIDUAL and team_size:
            raise serializers.ValidationError({
                "team_size": "Team size should not be set for individual games."
            })

        start_time = attrs.get(
            "start_time",
            getattr(self.instance, "start_time", None)
        )

        end_time = attrs.get(
            "end_time",
            getattr(self.instance, "end_time", None)
        )

        if start_time and end_time and end_time <= start_time:
            raise serializers.ValidationError({
                "end_time": "End time must be after start time."
            })

        registration_deadline = attrs.get(
            "registration_deadline",
            getattr(self.instance, "registration_deadline", None)
        )

        game_date = attrs.get(
            "game_date",
            getattr(self.instance, "game_date", None)
        )

        if (
            registration_deadline and game_date
            and registration_deadline > game_date
        ):
            raise serializers.ValidationError({
                "registration_deadline": "Registration deadline cannot be after the game date."
            })

        return attrs

