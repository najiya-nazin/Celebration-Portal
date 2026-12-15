from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsAdminOrReadOnly
from .models import TeamMember
from .serializers import TeamMemberSerializer, TeamMemberListSerializer


class TeamMemberPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class TeamMemberListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    pagination_class = TeamMemberPagination

    def get(self, request):

        members = TeamMember.objects.select_related(
            "team", "user", "team__game"
        ).order_by("-joined_at")

        # ===================================
        # SEARCH: Member name / email / Team name
        # ===================================

        search = request.query_params.get("search")

        if search:
            members = members.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(user__email__icontains=search) |
                Q(team__name__icontains=search)
            )

        # ===================================
        # FILTER: Team / User / Game
        # ===================================

        team_id = request.query_params.get("team")

        if team_id:
            members = members.filter(team_id=team_id)

        user_id = request.query_params.get("user")

        if user_id:
            members = members.filter(user_id=user_id)

        game_id = request.query_params.get("game")

        if game_id:
            members = members.filter(team__game_id=game_id)

        # ===================================
        # PAGINATION
        # ===================================

        paginator = self.pagination_class()

        paginated_members = paginator.paginate_queryset(members, request)

        serializer = TeamMemberListSerializer(
            paginated_members,
            many=True,
            context={"request": request}
        )

        return paginator.get_paginated_response(serializer.data)

    def post(self, request):

        serializer = TeamMemberSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            member = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Team member added successfully.",
                    "data": TeamMemberListSerializer(member, context={"request": request}).data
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


class TeamMemberDetailAPIView(APIView):

    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(
            TeamMember.objects.select_related("team", "user", "team__game"),
            pk=pk
        )

    def get(self, request, pk):

        member = self.get_object(pk)

        serializer = TeamMemberListSerializer(member, context={"request": request})

        return Response({"success": True, "data": serializer.data})

    def put(self, request, pk):

        member = self.get_object(pk)

        serializer = TeamMemberSerializer(
            member,
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():

            member = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Team member updated successfully.",
                    "data": TeamMemberListSerializer(member, context={"request": request}).data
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

        member = self.get_object(pk)
        member.delete()

        return Response(
            {
                "success": True,
                "message": "Team member removed successfully."
            },
            status=status.HTTP_200_OK
        )
