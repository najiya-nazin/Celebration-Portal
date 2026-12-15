from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from .models import ContactMessage
from .serializers import (
    ContactMessageAdminUpdateSerializer,
    ContactMessageSerializer,
)


class ContactPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class ContactMessageListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role == User.Role.ADMIN:
            queryset = ContactMessage.objects.select_related("user").all()
        else:
            queryset = ContactMessage.objects.filter(user=request.user)

        search = request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(subject__icontains=search)
                | Q(message__icontains=search)
                | Q(name__icontains=search)
                | Q(email__icontains=search)
            )

        status_filter = request.query_params.get("status", "").strip()
        if status_filter and status_filter.lower() != "all":
            queryset = queryset.filter(status__iexact=status_filter)

        category_filter = request.query_params.get("category", "").strip()
        if category_filter and category_filter.lower() != "all":
            queryset = queryset.filter(category__iexact=category_filter)

        paginator = ContactPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = ContactMessageSerializer(page, many=True)

        return Response(
            {
                "success": True,
                "message": "Contact messages retrieved successfully.",
                "count": paginator.page.paginator.count,
                "next": paginator.get_next_link(),
                "previous": paginator.get_previous_link(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):

        data = request.data.copy()
        if not data.get("name"):
            full_name = f"{request.user.first_name} {request.user.last_name}".strip()
            data["name"] = full_name or request.user.email
        if not data.get("email"):
            data["email"] = request.user.email

        serializer = ContactMessageSerializer(data=data)

        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                {
                    "success": True,
                    "message": "Your message has been sent successfully. Our team will get back to you soon.",
                    "data": serializer.data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    def delete(self, request, pk):
        if request.user.role != User.Role.ADMIN:
            return Response(
                {
                    "success": False,
                    "message": "Only administrators can delete contact messages.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        msg = get_object_or_404(ContactMessage, pk=pk)
        msg.delete()
        return Response(
            {
                "success": True,
                "message": "Contact message deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )


class ContactMessageDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        if user.role == User.Role.ADMIN:
            return get_object_or_404(ContactMessage, pk=pk)
        return get_object_or_404(ContactMessage, pk=pk, user=user)

    def get(self, request, pk):
        msg = self.get_object(pk, request.user)
        serializer = ContactMessageSerializer(msg)
        return Response(
            {
                "success": True,
                "message": "Contact message retrieved successfully.",
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def patch(self, request, pk):
        if request.user.role != User.Role.ADMIN:
            return Response(
                {
                    "success": False,
                    "message": "Only administrators can update contact message status.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        msg = get_object_or_404(ContactMessage, pk=pk)
        serializer = ContactMessageAdminUpdateSerializer(
            msg, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "success": True,
                    "message": "Contact message updated successfully.",
                    "data": ContactMessageSerializer(msg).data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    def delete(self, request, pk):
        if request.user.role != User.Role.ADMIN:
            return Response(
                {
                    "success": False,
                    "message": "Only administrators can delete contact messages.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        msg = get_object_or_404(ContactMessage, pk=pk)
        msg.delete()
        return Response(
            {
                "success": True,
                "message": "Contact message deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )
