from datetime import date, time

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from games.models import Game
from matches.models import Match, MatchStatus


class UserDashboardMatchesTests(APITestCase):
    def test_user_dashboard_returns_upcoming_matches_without_team_membership(self):
        user = User.objects.create_user(
            email="player@example.com",
            password="password123",
            first_name="Player",
            last_name="One",
        )
        game = Game.objects.create(
            title="Tug of War",
            description="Traditional Onam tug of war match.",
            venue="Main Ground",
            game_date=date(2026, 8, 26),
            start_time=time(10, 0),
            end_time=time(12, 0),
            max_participants=8,
            registration_deadline=date(2026, 8, 20),
        )
        Match.objects.create(
            game=game,
            scheduled_date=date(2026, 8, 26),
            scheduled_time=time(10, 30),
            venue="Main Ground",
            status=MatchStatus.SCHEDULED,
        )

        self.client.force_authenticate(user=user)
        response = self.client.get(reverse("user-dashboard"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["data"]["cards"]["upcoming_matches"], 1)
        self.assertEqual(len(response.data["data"]["upcoming_matches"]), 1)
        self.assertEqual(response.data["data"]["upcoming_matches"][0]["game_title"], "Tug of War")
