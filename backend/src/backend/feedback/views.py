from django.db.models import Q

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination

from .models import Feedback
from .serializers import FeedbackSerializer

from accounts.models import User


# =========================================================
# FEEDBACK PAGINATION
# =========================================================

class FeedbackPagination(PageNumberPagination):

    page_size = 5

    page_size_query_param = "page_size"

    max_page_size = 20


# =========================================================
# FEEDBACK LIST + CREATE
# =========================================================

class FeedbackListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # =====================================================
    # GET FEEDBACK
    # =====================================================

    def get(self, request):

        search = request.query_params.get(
            "search", ""
        ).strip()

        rating = request.query_params.get(
            "rating", ""
        ).strip()

        # ---------------------------------------------
        # ADMIN → ALL FEEDBACK
        # REGISTERED USER → OWN FEEDBACK
        # ---------------------------------------------

        if request.user.role == User.Role.ADMIN:

            feedbacks = Feedback.objects.select_related(
                "user"
            ).all()

        else:

            feedbacks = Feedback.objects.select_related(
                "user"
            ).filter(
                user=request.user
            )

        # ---------------------------------------------
        # SEARCH
        # ---------------------------------------------

        if search:

            feedbacks = feedbacks.filter(

                Q(subject__icontains=search) |

                Q(user__first_name__icontains=search) |

                Q(user__last_name__icontains=search) |

                Q(user__email__icontains=search)

            )

        # ---------------------------------------------
        # RATING FILTER
        # ---------------------------------------------

        if rating:

            feedbacks = feedbacks.filter(
                rating=rating
            )

        # ---------------------------------------------
        # ORDERING
        # ---------------------------------------------

        feedbacks = feedbacks.order_by(
            "-created_at"
        )

        # ---------------------------------------------
        # PAGINATION
        # ---------------------------------------------

        paginator = FeedbackPagination()

        page = paginator.paginate_queryset(
            feedbacks,
            request
        )

        serializer = FeedbackSerializer(
            page,
            many=True
        )

        # ---------------------------------------------
        # RESPONSE
        # ---------------------------------------------

        return Response(
            {
                "success": True,

                "message":
                    "Feedback retrieved successfully.",

                "count":
                    paginator.page.paginator.count,

                "next":
                    paginator.get_next_link(),

                "previous":
                    paginator.get_previous_link(),

                "data":
                    serializer.data,
            },

            status=status.HTTP_200_OK
        )

    # =====================================================
    # POST FEEDBACK
    # =====================================================

    def post(self, request):

        if request.user.role != User.Role.REGISTERED_USER:

            return Response(
                {
                    "success": False,

                    "message":
                        "Only registered users can submit feedback."
                },

                status=status.HTTP_403_FORBIDDEN
            )

        serializer = FeedbackSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(
                user=request.user
            )

            return Response(
                {
                    "success": True,

                    "message":
                        "Feedback submitted successfully.",

                    "data":
                        serializer.data,
                },

                status=status.HTTP_201_CREATED
            )

        return Response(
            {
                "success": False,

                "message":
                    "Validation failed.",

                "errors":
                    serializer.errors,
            },

            status=status.HTTP_400_BAD_REQUEST
        )