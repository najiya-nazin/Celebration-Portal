from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.generics import (
    CreateAPIView,
    ListAPIView,
    RetrieveUpdateAPIView,
)
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from accounts.permissions import IsRegisteredUser, IsAdmin
from .models import Volunteer, VolunteerStatus
from .serializers import (
    VolunteerApplySerializer,
    VolunteerSerializer,
    VolunteerApprovalSerializer,
)


class VolunteerPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = "page_size"
    max_page_size = 100


class ApplyVolunteerAPIView(CreateAPIView):

    serializer_class = VolunteerApplySerializer
    permission_classes = [IsRegisteredUser]

    def create(self, request, *args, **kwargs):

        if Volunteer.objects.filter(user=request.user).exists():

            return Response(
                {
                    "message": "You have already applied for volunteering."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = self.get_serializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Volunteer application submitted successfully.",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )


class VolunteerApplicationAPIView(RetrieveUpdateAPIView):

    serializer_class = VolunteerSerializer

    def get_permissions(self):

        if self.request.method == "GET":
            return [IsRegisteredUser()]

        return [IsAdmin()]

    def get_object(self):

        if self.request.method == "GET":

            return get_object_or_404(
                Volunteer,
                user=self.request.user
            )

        return get_object_or_404(
            Volunteer,
            pk=self.kwargs["pk"]
        )

    def get_serializer_class(self):

        if self.request.method == "PATCH":
            return VolunteerApprovalSerializer

        return VolunteerSerializer

    def partial_update(self, request, *args, **kwargs):

        volunteer = self.get_object()

        serializer = self.get_serializer(
            volunteer,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)

        serializer.save(
            approved_by=request.user
            if serializer.validated_data["status"] == VolunteerStatus.APPROVED
            else None
        )

        status_value = serializer.validated_data["status"]

        message = (
            "Volunteer approved successfully."
            if status_value == VolunteerStatus.APPROVED
            else "Volunteer application rejected successfully."
        )

        return Response(
            {
                "message": message,
                "data": VolunteerSerializer(volunteer).data
            }
        )


class VolunteerListAPIView(ListAPIView):

    serializer_class = VolunteerSerializer
    permission_classes = [IsAdmin]
    pagination_class = VolunteerPagination

    def get_queryset(self):

        queryset = Volunteer.objects.select_related(
            "user",
            "approved_by"
        ).order_by("-created_at")

        status_filter = self.request.query_params.get("status")

        if status_filter:
            queryset = queryset.filter(status=status_filter)

        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(user__email__icontains=search) |
                Q(phone__icontains=search)
            )

        return queryset
