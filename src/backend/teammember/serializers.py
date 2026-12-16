from rest_framework import serializers
from django.contrib.auth import get_user_model
from team.models import Team
from .models import TeamMember


User = get_user_model()


class SimpleUserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email']

    def get_name(self, obj):
        full_name = f"{getattr(obj, 'first_name', '')} {getattr(obj, 'last_name', '')}".strip()
        return full_name or obj.get_username()


class SimpleTeamSerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(source='game.title', read_only=True)

    class Meta:
        model = Team
        fields = ['id', 'name', 'game_title']


class TeamMemberSerializer(serializers.ModelSerializer):
    """Used for create / update (accepts team & user as plain IDs)."""

    class Meta:
        model = TeamMember
        fields = ['id', 'team', 'user', 'joined_at']
        read_only_fields = ['id', 'joined_at']

    def validate(self, attrs):
        team = attrs.get('team') or getattr(self.instance, 'team', None)
        user = attrs.get('user') or getattr(self.instance, 'user', None)

        # Prevent duplicate membership
        qs = TeamMember.objects.filter(team=team, user=user)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('This user is already a member of this team.')

        # Enforce the team's member limit, if one is set
        limit = getattr(team, 'team_size_limit', None)
        if team and limit:
            current_count_qs = TeamMember.objects.filter(team=team)
            if self.instance:
                current_count_qs = current_count_qs.exclude(pk=self.instance.pk)
            if current_count_qs.count() >= limit:
                raise serializers.ValidationError(
                    f'Team "{team.name}" has already reached its member limit of {limit}.'
                )

        return attrs


class TeamMemberListSerializer(serializers.ModelSerializer):
    """Used for list / retrieve — includes nested user & team detail for the UI."""

    user_detail = SimpleUserSerializer(source='user', read_only=True)
    team_detail = SimpleTeamSerializer(source='team', read_only=True)

    class Meta:
        model = TeamMember
        fields = ['id', 'team', 'team_detail', 'user', 'user_detail', 'joined_at']

