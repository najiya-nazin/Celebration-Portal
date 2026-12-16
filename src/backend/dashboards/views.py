from django.db.models import Count
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from announcements.models import Announcement
from events.models import Event, EventStatus
from datetime import datetime, date, time as dt_time
from django.conf import settings
from django.db.models import Q
from games.models import GameRegistration
from matches.models import Match, MatchStatus
from team.models import Team
from certificate.models import Certificate


class DashboardAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        total_events = Event.objects.count()

        total_announcements = Announcement.objects.count()

        upcoming_events_count = Event.objects.filter(
            status=EventStatus.UPCOMING
        ).count()

        completed_events_count = Event.objects.filter(
            status=EventStatus.COMPLETED
        ).count()

        upcoming_events = Event.objects.filter(
            event_date__gte=timezone.now().date()
        ).order_by("event_date")[:5]

        recent_announcements = Announcement.objects.filter(
            is_active=True
        ).order_by("-created_at")[:3]

        recent_events = Event.objects.all().order_by(
            "-created_at"
        )[:4]

        status_chart = Event.objects.values(
            "status"
        ).annotate(
            count=Count("id")
        )

        category_chart = Event.objects.values(
            "category"
        ).annotate(
            count=Count("id")
        )

        return Response({

            "success": True,

            "data": {

                "cards": {

                    "total_events": total_events,

                    "total_announcements": total_announcements,

                    "upcoming_events": upcoming_events_count,

                    "completed_events": completed_events_count

                },

                "status_chart": status_chart,

                "category_chart": category_chart,

                "upcoming_events": [
    {
        "id": event.id,
        "title": event.title,
        "venue": event.venue,
        "date": event.event_date,
        "status": event.status,
        "category": event.category,
        "image_url": (
            request.build_absolute_uri(event.image.url)
            if event.image
            else None
        )
    }
    for event in upcoming_events
 ],

                "recent_announcements": [

                    {

                        "id": announcement.id,

                        "title": announcement.title,

                        "created_at": announcement.created_at,

                        "image": announcement.image.url if announcement.image else None

                    }

                    for announcement in recent_announcements

                ],

                "recent_events": [

                    {

                        "id": event.id,

                        "title": event.title,

                        "category": event.category,

                        "date": event.event_date,

                        "image_url": (
                            request.build_absolute_uri(event.image.url)
                            if event.image
                            else None
                        )

                    }

                    for event in recent_events

                ]

            }

        })


class UserDashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        def get_user_display_name(u):
            if hasattr(u, "full_name") and u.full_name:
                return u.full_name
            return f"{u.first_name} {u.last_name}".strip() or u.email

        # ===================================
        # MY GAME REGISTRATIONS
        # ===================================

        status_map = {
            "Registered": "Confirmed",
            "Completed": "Completed",
            "Cancelled": "Cancelled",
        }

        my_registrations_qs = GameRegistration.objects.filter(
            user=user
        ).exclude(
            status="Cancelled"
        ).select_related("game").order_by("game__game_date")[:5]

        registrations_data = [
            {
                "id": reg.id,
                "game_id": reg.game.id,
                "game_title": reg.game.title,
                "participation_type": reg.game.participation_type,
                "game_date": reg.game.game_date,
                "start_time": reg.game.start_time,
                "venue": reg.game.venue,
                "image_url": (
                    request.build_absolute_uri(reg.game.image.url)
                    if reg.game.image else None
                ),
                "status": status_map.get(reg.status, reg.status),
            }
            for reg in my_registrations_qs
        ]

        # ===================================
        # MY TEAM
        # ===================================

        my_team_data = None

        my_team = Team.objects.filter(
            members=user
        ).select_related("game", "captain").prefetch_related("members").first()

        if my_team:
            next_match = Match.objects.filter(
                game=my_team.game,
                status=MatchStatus.SCHEDULED
            ).filter(
                Q(team_a=my_team) | Q(team_b=my_team)
            ).order_by("scheduled_date", "scheduled_time").first()

            my_team_data = {
                "id": my_team.id,
                "name": my_team.name,
                "game_title": my_team.game.title,
                "is_captain": my_team.captain_id == user.id,
                "member_count": my_team.members.count(),
                "members": [
                    {
                        "id": m.id,
                        "name": get_user_display_name(m),
                        "profile_image": (
                            request.build_absolute_uri(m.profile_image.url)
                            if m.profile_image else None
                        ),
                    }
                    for m in my_team.members.all()[:8]
                ],
                "next_match": (
                    {
                        "opponent_label": (
                            f"{next_match.team_a.name} vs {next_match.team_b.name}"
                            if next_match.team_a and next_match.team_b
                            else next_match.game.title
                        ),
                        "scheduled_date": next_match.scheduled_date,
                        "scheduled_time": next_match.scheduled_time,
                        "venue": next_match.venue,
                    }
                    if next_match else None
                ),
            }

        # ===================================
        # UPCOMING MATCHES (relevant to this user)
        # ===================================

        user_team_ids = list(Team.objects.filter(members=user).values_list("id", flat=True))
        user_game_ids = list(
            GameRegistration.objects.filter(user=user)
            .exclude(status="Cancelled")
            .values_list("game_id", flat=True)
        )

        upcoming_matches_qs = Match.objects.filter(
            status__in=[MatchStatus.SCHEDULED, MatchStatus.LIVE]
        ).filter(
            Q(team_a_id__in=user_team_ids) |
            Q(team_b_id__in=user_team_ids) |
            Q(game_id__in=user_game_ids)
        ).select_related("game", "team_a", "team_b").order_by(
            "scheduled_date", "scheduled_time"
        ).distinct()

        if not upcoming_matches_qs.exists():
            upcoming_matches_qs = Match.objects.filter(
                status__in=[MatchStatus.SCHEDULED, MatchStatus.LIVE]
            ).select_related("game", "team_a", "team_b").order_by(
                "scheduled_date", "scheduled_time"
            )

        matches_data = [
            {
                "id": m.id,
                "game_title": m.game.title,
                "team_a": m.team_a.name if m.team_a else None,
                "team_b": m.team_b.name if m.team_b else None,
                "scheduled_date": m.scheduled_date,
                "scheduled_time": m.scheduled_time,
                "venue": m.venue,
                "status": m.status,
                "image_url": (
                    request.build_absolute_uri(m.game.image.url)
                    if m.game.image else None
                ),
            }
            for m in upcoming_matches_qs[:5]
        ]

        # ===================================
        # LATEST ANNOUNCEMENTS
        # ===================================

        latest_announcements = Announcement.objects.filter(
            is_active=True
        ).order_by("-created_at")[:2]

        announcements_data = [
            {
                "id": a.id,
                "title": a.title,
                "created_at": a.created_at,
                "image_url": (
                    request.build_absolute_uri(a.image.url)
                    if getattr(a, "image", None) else None
                ),
            }
            for a in latest_announcements
        ]

        # ===================================
        # CARDS
        # ===================================

        cards = {
            "games_registered": GameRegistration.objects.filter(
                user=user
            ).exclude(status="Cancelled").count(),

            "upcoming_matches": upcoming_matches_qs.count(),

            "certificates_earned": Certificate.objects.filter(user=user).count(),
        }

        # ===================================
        # ONAM COUNTDOWN
        #
        # FIX: previously this returned None whenever
        # settings.ONAM_FESTIVAL_DATE wasn't set, which made the whole
        # countdown card disappear on the frontend (*ngIf="dashboard.
        # onam_countdown"). It now always resolves to a real datetime —
        # either the configured festival date/time, or a fallback of
        # Sept 4th at midnight (rolled to next year if that date has
        # already passed) — so the card is always shown.
        # ===================================

        onam_iso = self._resolve_onam_datetime().isoformat()

        return Response({

            "success": True,

            "data": {
                "user_name": get_user_display_name(user),
                "cards": cards,
                "my_registrations": registrations_data,
                "my_team": my_team_data,
                "upcoming_matches": matches_data,
                "latest_announcements": announcements_data,
                "onam_countdown": onam_iso,
            }

        })

    @staticmethod
    def _resolve_onam_datetime():

        configured = getattr(
            settings,
            "ONAM_FESTIVAL_DATE",
            None
        )

        now = timezone.localtime()

        target_date = None

        if configured:

            for fmt in (
                    "%Y-%m-%dT%H:%M:%S",
                    "%Y-%m-%d"
            ):

                try:

                    target_date = datetime.strptime(
                        configured,
                        fmt
                    ).date()

                    break

                except ValueError:
                    continue

        if target_date is None:
            target_date = date(
                now.year,
                9,
                21
            )

        target_dt = timezone.make_aware(
            datetime.combine(
                target_date,
                dt_time(0, 0, 0)
            )
        )

        if target_dt <= now:
            target_dt = timezone.make_aware(
                datetime.combine(
                    date(
                        target_date.year + 1,
                        target_date.month,
                        target_date.day
                    ),
                    dt_time(0, 0, 0)
                )
            )

        return target_dt
