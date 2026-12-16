from rest_framework import serializers

from games.models import Game, GameParticipationType
from team.models import Team
from .models import Match


class SimpleTeamSerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(source='game.title', read_only=True)

    class Meta:
        model = Team
        fields = ['id', 'name', 'game_title']


class SimpleGameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = ['id', 'title', 'participation_type']


class MatchSerializer(serializers.ModelSerializer):
    """Used for create / update (accepts plain IDs)."""

    class Meta:
        model = Match
        fields = [
            'id', 'game', 'team_a', 'team_b',
            'scheduled_date', 'scheduled_time', 'venue', 'status',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):

        game = attrs.get('game', getattr(self.instance, 'game', None))
        team_a = attrs.get('team_a', getattr(self.instance, 'team_a', None))
        team_b = attrs.get('team_b', getattr(self.instance, 'team_b', None))

        if not game:
            return attrs

        if game.participation_type == GameParticipationType.TEAM:

            if not team_a or not team_b:
                raise serializers.ValidationError(
                    'Both team_a and team_b are required for team-based games.'
                )

            if team_a == team_b:
                raise serializers.ValidationError({
                    'team_b': 'team_a and team_b must be different teams.'
                })

            if team_a.game_id != game.id or team_b.game_id != game.id:
                raise serializers.ValidationError(
                    'Selected teams must belong to the selected game.'
                )

        else:
            # Individual games shouldn't carry team assignments
            if team_a or team_b:
                raise serializers.ValidationError(
                    'Individual games cannot have team_a / team_b assigned.'
                )

        return attrs


class MatchListSerializer(serializers.ModelSerializer):
    """Used for list / retrieve — includes nested detail for the UI."""

    game_title = serializers.CharField(source='game.title', read_only=True)
    team_a_detail = SimpleTeamSerializer(source='team_a', read_only=True)
    team_b_detail = SimpleTeamSerializer(source='team_b', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Match
        fields = [
            'id', 'game', 'game_title',
            'team_a', 'team_a_detail', 'team_b', 'team_b_detail',
            'scheduled_date', 'scheduled_time', 'venue',
            'status', 'status_display',
            'created_at', 'updated_at',
        ]
        