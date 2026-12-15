from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrReadOnly
from .models import Score
from .serializers import ScoreSerializer, ScoreListSerializer


class ScorePagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class ScoreListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    pagination_class = ScorePagination

    def get(self, request):

        scores = Score.objects.select_related(
            "match", "match__game", "match__team_a", "match__team_b",
            "player", "recorded_by"
        ).order_by("-recorded_at")

        # ===================================
        # SEARCH: Game title / Team names / Player name
        # ===================================

        search = request.query_params.get("search")

        if search:
            scores = scores.filter(
                Q(match__game__title__icontains=search) |
                Q(match__team_a__name__icontains=search) |
                Q(match__team_b__name__icontains=search) |
                Q(player__first_name__icontains=search) |
                Q(player__last_name__icontains=search)
            )

        # ===================================
        # FILTER: Game / Match / Team
        # ===================================

        game_id = request.query_params.get("game")

        if game_id:
            scores = scores.filter(match__game_id=game_id)

        match_id = request.query_params.get("match")

        if match_id:
            scores = scores.filter(match_id=match_id)

        team_id = request.query_params.get("team")

        if team_id:
            scores = scores.filter(
                Q(match__team_a_id=team_id) | Q(match__team_b_id=team_id)
            )

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_scores = paginator.paginate_queryset(scores, request)

        serializer = ScoreListSerializer(
            paginated_scores,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = ScoreSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            score = serializer.save(recorded_by=request.user)

            return Response(
                {
                    "success": True,
                    "message": "Score recorded successfully.",
                    "data": ScoreListSerializer(score, context={"request": request}).data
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


class ScoreDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(
            Score.objects.select_related(
                "match", "match__game", "match__team_a", "match__team_b",
                "player", "recorded_by"
            ),
            pk=pk
        )

    def get(self, request, pk):

        score = self.get_object(pk)

        serializer = ScoreListSerializer(score, context={"request": request})

        return Response({"success": True, "data": serializer.data})

    def put(self, request, pk):

        score = self.get_object(pk)

        serializer = ScoreSerializer(
            score,
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            score = serializer.save(recorded_by=request.user)

            return Response(
                {
                    "success": True,
                    "message": "Score updated successfully.",
                    "data": ScoreListSerializer(score, context={"request": request}).data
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

        score = self.get_object(pk)
        score.delete()

        return Response(
            {
                "success": True,
                "message": "Score deleted successfully."
            },
            status=status.HTTP_200_OK
        )

