from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrReadOnly
from .models import Team
from .serializers import TeamSerializer


class TeamPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class TeamListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    pagination_class = TeamPagination

    def get(self, request):

        teams = Team.objects.select_related(
            "game", "captain"
        ).prefetch_related("members").order_by("-created_at")

        # ===================================
        # SEARCH: Team name / Game title
        # ===================================

        search = request.query_params.get("search")

        if search:
            teams = teams.filter(
                Q(name__icontains=search) |
                Q(game__title__icontains=search)
            )

        # ===================================
        # FILTER: Game
        # ===================================

        game_id = request.query_params.get("game")

        if game_id:
            teams = teams.filter(game_id=game_id)

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_teams = paginator.paginate_queryset(teams, request)

        serializer = TeamSerializer(
            paginated_teams,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = TeamSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Team created successfully.",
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


class TeamDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(
            Team.objects.select_related("game", "captain").prefetch_related("members"),
            pk=pk
        )

    def get(self, request, pk):

        team = self.get_object(pk)

        serializer = TeamSerializer(team, context={"request": request})

        return Response({"success": True, "data": serializer.data})

    def put(self, request, pk):

        team = self.get_object(pk)

        serializer = TeamSerializer(
            team,
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Team updated successfully.",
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

        team = self.get_object(pk)
        team.delete()

        return Response(
            {
                "success": True,
                "message": "Team deleted successfully."
            },
            status=status.HTTP_200_OK
        )