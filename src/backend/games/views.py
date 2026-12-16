from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrReadOnly
from .models import Game, GameRegistration
from .serializers import GameSerializer


class GamePagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class GameListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    pagination_class = GamePagination

    def get(self, request):

        games = Game.objects.all().order_by("game_date", "start_time")

        # ===================================
        # SEARCH: Title / Description
        # ===================================

        search = request.query_params.get("search")

        if search:
            games = games.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        # ===================================
        # FILTER: Status
        # ===================================

        status_filter = request.query_params.get("status")

        if status_filter:
            games = games.filter(status=status_filter)

        # ===================================
        # FILTER: Participation Type
        # ===================================

        participation_type = request.query_params.get("participation_type")

        if participation_type:
            games = games.filter(participation_type=participation_type)

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_games = paginator.paginate_queryset(games, request)

        serializer = GameSerializer(
            paginated_games,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = GameSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Game created successfully.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )


class GameDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(Game, pk=pk)

    def get(self, request, pk):

        game = self.get_object(pk)

        serializer = GameSerializer(game, context={"request": request})

        return Response(
            {
                "success": True,
                "data": serializer.data
            }
        )

    def put(self, request, pk):

        game = self.get_object(pk)

        serializer = GameSerializer(
            game,
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Game updated successfully.",
                    "data": serializer.data
                }
            )

        return Response(
            {
                "success": False,
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):

        game = self.get_object(pk)

        game.delete()

        return Response(
            {
                "success": True,
                "message": "Game deleted successfully."
            },
            status=status.HTTP_200_OK
        )


class GameRegistrationAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, game_id):

        game = get_object_or_404(
            Game,
            id=game_id
        )

        # ==========================================
        # CHECK GAME STATUS
        # ==========================================

        if game.status != "Upcoming":

            return Response(
                {
                    "success": False,
                    "message": "This game is not available for registration."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # ==========================================
        # CHECK REGISTRATION DEADLINE
        # ==========================================

        from django.utils import timezone

        today = timezone.localdate()

        if game.registration_deadline < today:

            return Response(
                {
                    "success": False,
                    "message": "Registration deadline has passed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # ==========================================
        # CHECK DUPLICATE REGISTRATION
        # ==========================================

        existing = GameRegistration.objects.filter(
            user=request.user,
            game=game
        ).first()

        if existing:

            if existing.status == "Cancelled":

                existing.status = "Registered"
                existing.save(
                    update_fields=["status"]
                )

                return Response(
                    {
                        "success": True,
                        "message": "Registration restored successfully.",
                        "registration_id": existing.id
                    },
                    status=status.HTTP_200_OK
                )

            return Response(
                {
                    "success": False,
                    "message": "You are already registered for this game."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # ==========================================
        # CHECK AVAILABLE SLOTS
        # ==========================================

        registered_count = GameRegistration.objects.filter(
            game=game,
            status=GameRegistration.RegistrationStatus.REGISTERED
        ).count()

        if registered_count >= game.max_participants:

            return Response(
                {
                    "success": False,
                    "message": "This game is already full."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # ==========================================
        # CREATE REGISTRATION
        # ==========================================

        registration = GameRegistration.objects.create(
            user=request.user,
            game=game,
            status=GameRegistration.RegistrationStatus.REGISTERED
        )


        return Response(
            {
                "success": True,
                "message": "Game registered successfully.",
                "registration_id": registration.id,
                "game": game.title
            },
            status=status.HTTP_201_CREATED
        )


class MyGameRegistrationsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        registrations = (
            GameRegistration.objects.filter(user=request.user)
            .select_related("game")
            .order_by("-registered_at")
        )

        data = [
            {
                "id": reg.id,
                "game_id": reg.game.id,
                "game_title": reg.game.title,
                "participation_type": reg.game.participation_type,
                "game_date": reg.game.game_date,
                "start_time": reg.game.start_time,
                "end_time": reg.game.end_time,
                "venue": reg.game.venue,
                "game_status": reg.game.status,
                "image_url": (
                    request.build_absolute_uri(reg.game.image.url)
                    if reg.game.image else None
                ),
                "status": reg.status,
                "remarks": reg.remarks,
                "registered_at": reg.registered_at,
            }
            for reg in registrations
        ]

        return Response(
            {
                "success": True,
                "count": len(data),
                "data": data,
            },
            status=status.HTTP_200_OK,
        )


class CancelGameRegistrationAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, game_id):
        registration = get_object_or_404(
            GameRegistration,
            user=request.user,
            game_id=game_id,
        )

        if registration.status == GameRegistration.RegistrationStatus.CANCELLED:
            return Response(
                {
                    "success": False,
                    "message": "Registration is already cancelled.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if registration.status == GameRegistration.RegistrationStatus.COMPLETED:
            return Response(
                {
                    "success": False,
                    "message": "Completed registrations cannot be cancelled.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        registration.status = GameRegistration.RegistrationStatus.CANCELLED
        registration.save(update_fields=["status"])

        return Response(
            {
                "success": True,
                "message": "Game registration cancelled.",
            },
            status=status.HTTP_200_OK,
        )
