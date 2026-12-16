from rest_framework import serializers
from accounts.models import User
from games.models import GameParticipationType
from matches.models import Match, MatchStatus
from matches.serializers import SimpleTeamSerializer
from .models import Score


class SimpleUserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.email


class SimpleMatchSerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(source='game.title', read_only=True)
    team_a_detail = SimpleTeamSerializer(source='team_a', read_only=True)
    team_b_detail = SimpleTeamSerializer(source='team_b', read_only=True)

    class Meta:
        model = Match
        fields = [
            'id', 'game', 'game_title',
            'team_a', 'team_a_detail', 'team_b', 'team_b_detail',
            'scheduled_date', 'scheduled_time', 'venue', 'status',
        ]


class ScoreSerializer(serializers.ModelSerializer):
    """Used for create / update."""

    class Meta:
        model = Score
        fields = [
            'id', 'match', 'team_a_score', 'team_b_score',
            'player', 'player_score',
            'recorded_by', 'recorded_at', 'updated_at',
        ]
        read_only_fields = ['id', 'recorded_by', 'recorded_at', 'updated_at']

    def validate(self, attrs):

        match = attrs.get('match', getattr(self.instance, 'match', None))

        if not match:
            raise serializers.ValidationError({'match': 'This field is required.'})

        team_a_score = attrs.get('team_a_score', getattr(self.instance, 'team_a_score', None))
        team_b_score = attrs.get('team_b_score', getattr(self.instance, 'team_b_score', None))
        player = attrs.get('player', getattr(self.instance, 'player', None))
        player_score = attrs.get('player_score', getattr(self.instance, 'player_score', None))

        if match.game.participation_type == GameParticipationType.TEAM:

            if team_a_score is None or team_b_score is None:
                raise serializers.ValidationError(
                    'Both team_a_score and team_b_score are required for team-based matches.'
                )

            if player or player_score is not None:
                raise serializers.ValidationError(
                    'player / player_score cannot be set for a team-based match.'
                )

        else:

            if player_score is None:
                raise serializers.ValidationError(
                    'player_score is required for individual matches.'
                )

            if team_a_score is not None or team_b_score is not None:
                raise serializers.ValidationError(
                    'team_a_score / team_b_score cannot be set for an individual match.'
                )

        return attrs

    def create(self, validated_data):
        score = super().create(validated_data)
        self._mark_match_completed(score.match)
        return score

    def update(self, instance, validated_data):
        score = super().update(instance, validated_data)
        self._mark_match_completed(score.match)
        return score

    @staticmethod
    def _mark_match_completed(match):
        # Recording a result implies the match has finished.
        if match.status != MatchStatus.COMPLETED:
            match.status = MatchStatus.COMPLETED
            match.save(update_fields=['status'])


class ScoreListSerializer(serializers.ModelSerializer):
    """Used for list / retrieve — includes nested detail for the UI."""

    match_detail = SimpleMatchSerializer(source='match', read_only=True)
    player_detail = SimpleUserSerializer(source='player', read_only=True)
    recorded_by_detail = SimpleUserSerializer(source='recorded_by', read_only=True)

    class Meta:
        model = Score
        fields = [
            'id', 'match', 'match_detail',
            'team_a_score', 'team_b_score',
            'player', 'player_detail', 'player_score',
            'recorded_by', 'recorded_by_detail',
            'recorded_at', 'updated_at',
        ]
