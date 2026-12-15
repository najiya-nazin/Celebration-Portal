from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrReadOnly
from .models import Match
from .serializers import MatchSerializer, MatchListSerializer


class MatchPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class MatchListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    pagination_class = MatchPagination

    def get(self, request):

        matches = Match.objects.select_related(
            "game", "team_a", "team_b"
        ).order_by("scheduled_date", "scheduled_time")

        # ===================================
        # SEARCH: Game title / Team names / Venue
        # ===================================

        search = request.query_params.get("search")

        if search:
            matches = matches.filter(
                Q(game__title__icontains=search) |
                Q(team_a__name__icontains=search) |
                Q(team_b__name__icontains=search) |
                Q(venue__icontains=search)
            )

        # ===================================
        # FILTER: Game / Status / Team / Date
        # ===================================

        game_id = request.query_params.get("game")

        if game_id:
            matches = matches.filter(game_id=game_id)

        status_param = request.query_params.get("status")

        if status_param:
            matches = matches.filter(status=status_param.upper())

        team_id = request.query_params.get("team")

        if team_id:
            matches = matches.filter(Q(team_a_id=team_id) | Q(team_b_id=team_id))

        date = request.query_params.get("date")

        if date:
            matches = matches.filter(scheduled_date=date)

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_matches = paginator.paginate_queryset(matches, request)

        serializer = MatchListSerializer(
            paginated_matches,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = MatchSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            match = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Match scheduled successfully.",
                    "data": MatchListSerializer(match, context={"request": request}).data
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


class MatchDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(
            Match.objects.select_related("game", "team_a", "team_b"),
            pk=pk
        )

    def get(self, request, pk):

        match = self.get_object(pk)

        serializer = MatchListSerializer(match, context={"request": request})

        return Response({"success": True, "data": serializer.data})

    def put(self, request, pk):

        match = self.get_object(pk)

        serializer = MatchSerializer(
            match,
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            match = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Match updated successfully.",
                    "data": MatchListSerializer(match, context={"request": request}).data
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

        match = self.get_object(pk)
        match.delete()

        return Response(
            {
                "success": True,
                "message": "Match deleted successfully."
            },
            status=status.HTTP_200_OK
        )
