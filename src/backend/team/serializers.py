from rest_framework import serializers
from accounts.models import User
from games.models import Game, GameParticipationType
from .models import Team


class SimpleUserSerializer(serializers.ModelSerializer):

    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "name", "email"]

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.email


class TeamSerializer(serializers.ModelSerializer):

    game_title = serializers.CharField(
        source="game.title",
        read_only=True
    )

    team_size_limit = serializers.IntegerField(
        source="game.team_size",
        read_only=True
    )

    captain_detail = SimpleUserSerializer(
        source="captain",
        read_only=True
    )

    members_detail = SimpleUserSerializer(
        source="members",
        many=True,
        read_only=True
    )

    member_count = serializers.SerializerMethodField()

    member_ids = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        many=True,
        write_only=True,
        required=False
    )

    class Meta:
        model = Team
        fields = [
            "id",
            "game",
            "game_title",
            "team_size_limit",
            "name",
            "captain",
            "captain_detail",
            "members_detail",
            "member_count",
            "member_ids",
            "created_at",
            "updated_at",
        ]

        read_only_fields = ["id", "created_at", "updated_at"]

    def get_member_count(self, obj):
        return obj.members.count()

    def validate_name(self, value):

        value = value.strip()

        if len(value) < 2:
            raise serializers.ValidationError(
                "Team name must contain at least 2 characters."
            )

        return value

    def validate(self, attrs):

        game = attrs.get("game", getattr(self.instance, "game", None))

        if game and game.participation_type != GameParticipationType.TEAM:
            raise serializers.ValidationError({
                "game": "Teams can only be created for team-based games."
            })

        member_ids = attrs.get("member_ids")

        if game and game.team_size and member_ids is not None:

            if len(member_ids) > game.team_size:
                raise serializers.ValidationError({
                    "member_ids": (
                        f"This game allows a maximum of "
                        f"{game.team_size} members per team."
                    )
                })

        captain = attrs.get("captain", getattr(self.instance, "captain", None))

        if captain and member_ids is not None and captain not in member_ids:
            member_ids.append(captain)
            attrs["member_ids"] = member_ids

        return attrs

    def create(self, validated_data):

        member_ids = validated_data.pop("member_ids", [])

        team = Team.objects.create(**validated_data)

        if member_ids:
            team.members.set(member_ids)
        else:
            team.members.set([team.captain])

        return team

    def update(self, instance, validated_data):

        member_ids = validated_data.pop("member_ids", None)

        instance.name = validated_data.get("name", instance.name)
        instance.game = validated_data.get("game", instance.game)
        instance.captain = validated_data.get("captain", instance.captain)
        instance.save()

        if member_ids is not None:
            instance.members.set(member_ids)

        return instance