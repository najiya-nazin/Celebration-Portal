from datetime import date, timedelta
from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import User
from accounts.permissions import IsRegisteredUser
from .models import Event, Registration
from .serializers import EventSerializer, RegistrationSerializer


class EventListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        events = Event.objects.all().order_by(
            "event_date",
            "start_time"
        )


        search = request.GET.get(
            "search",
            ""
        ).strip()

        if search:
            events = events.filter(

                Q(title__icontains=search) |

                Q(description__icontains=search) |

                Q(venue__icontains=search) |

                Q(category__icontains=search) |

                Q(status__icontains=search)

            )



        event_status = request.GET.get(
            "status",
            "all"
        ).strip()

        if (
                event_status
                and event_status.lower() != "all"
        ):
            events = events.filter(
                status__iexact=event_status
            )



        category = request.GET.get(
            "category",
            "all"
        ).strip()

        if (
                category
                and category.lower() != "all"
        ):
            events = events.filter(
                category__iexact=category
            )


        page = request.GET.get(
            "page",
            1
        )

        page_size = request.GET.get(
            "page_size",
            5
        )

        # Convert page to integer

        try:

            page = int(page)

        except (TypeError, ValueError):

            page = 1

        # Convert page size to integer

        try:

            page_size = int(page_size)

        except (TypeError, ValueError):

            page_size = 5

        # Prevent invalid values

        if page < 1:
            page = 1

        if page_size < 1:
            page_size = 5

        # Maximum 50 records per page

        if page_size > 50:
            page_size = 50

        total_items = events.count()

        total_pages = (
                (total_items + page_size - 1)
                // page_size
        )

        if total_pages > 0 and page > total_pages:
            page = total_pages

        start = (page - 1) * page_size

        end = start + page_size

        paginated_events = events[start:end]

        serializer = EventSerializer(
            paginated_events,
            many=True,
            context={
                "request": request
            }
        )

        return Response({

            "success": True,

            "message": "Events fetched successfully.",

            "data": serializer.data,

            "count": total_items,

            "current_page": page,

            "page_size": page_size,

            "total_pages": total_pages,

            "next": (
                page + 1
                if page < total_pages
                else None
            ),

            "previous": (
                page - 1
                if page > 1
                else None
            )

        }, status=status.HTTP_200_OK)

    def post(self, request):

        if request.user.role != User.Role.ADMIN:
            return Response({
                "success": False,
                "message": "Only admins can create events."
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = EventSerializer(data=request.data)

        if serializer.is_valid():
            event = serializer.save()

            serializer = EventSerializer(
                event,
                context={"request": request}
            )

            return Response({
                "success": True,
                "message": "Event created successfully.",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class EventDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get_object(self, pk):

        try:
            return Event.objects.get(pk=pk)
        except Event.DoesNotExist:
            return None

    def get(self, request, pk):

        event = self.get_object(pk)

        if not event:
            return Response({
                "success": False,
                "message": "Event not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = EventSerializer(
            event,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "Event fetched successfully.",
            "data": serializer.data
        })

    def put(self, request, pk):

        if request.user.role != User.Role.ADMIN:
            return Response({
                "success": False,
                "message": "Only admins can update events."
            }, status=status.HTTP_403_FORBIDDEN)

        event = self.get_object(pk)

        if not event:
            return Response({
                "success": False,
                "message": "Event not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = EventSerializer(
            event,
            data=request.data,
            partial=True,
            context={"request": request}
        )

        if serializer.is_valid():
            updated_event = serializer.save()

            serializer = EventSerializer(
                updated_event,
                context={"request": request}
            )

            return Response({
                "success": True,
                "message": "Event updated successfully.",
                "data": serializer.data
            })

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):

        if request.user.role != User.Role.ADMIN:
            return Response({
                "success": False,
                "message": "Only admins can delete events."
            }, status=status.HTTP_403_FORBIDDEN)

        event = self.get_object(pk)

        if not event:
            return Response({
                "success": False,
                "message": "Event not found."
            }, status=status.HTTP_404_NOT_FOUND)

        event.delete()

        return Response({
            "success": True,
            "message": "Event deleted successfully."
        })


class RegisterEventAPIView(APIView):

    permission_classes = [IsRegisteredUser]

    def post(self, request, event_id):

        try:
            event = Event.objects.get(pk=event_id)
        except Event.DoesNotExist:
            return Response({
                "success": False,
                "message": "Event not found."
            }, status=status.HTTP_404_NOT_FOUND)

        if Registration.objects.filter(
            user=request.user,
            event=event
        ).exists():

            return Response({
                "success": False,
                "message": "You have already registered for this event."
            }, status=status.HTTP_400_BAD_REQUEST)

        if event.status != "Upcoming":
            return Response({
                "success": False,
                "message": "Registration is closed for this event."
            }, status=status.HTTP_400_BAD_REQUEST)

        if Registration.objects.filter(event=event).count() >= event.max_participants:
            return Response({
                "success": False,
                "message": "Event registration is full."
            }, status=status.HTTP_400_BAD_REQUEST)

        if event.registration_deadline < date.today():
            return Response({
                "success": False,
                "message": "Registration deadline has passed."
            }, status=status.HTTP_400_BAD_REQUEST)

        registration = Registration.objects.create(
            user=request.user,
            event=event
        )

        serializer = RegistrationSerializer(registration)

        return Response({
            "success": True,
            "message": "Event registered successfully.",
            "data": serializer.data
        }, status=status.HTTP_201_CREATED)


class MyRegistrationsAPIView(APIView):

    permission_classes = [IsRegisteredUser]

    def get(self, request):

        registrations = Registration.objects.filter(
            user=request.user
        )

        serializer = RegistrationSerializer(
            registrations,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "data": serializer.data
        })


class CalendarAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        events = Event.objects.all().order_by(
            "event_date",
            "start_time"
        )

        data = []

        for event in events:

            data.append({

                "id": event.id,

                "title": event.title,

                "date": event.event_date,

                "start_time": event.start_time,

                "end_time": event.end_time,

                "venue": event.venue,

                "category": event.category,

                "status": event.status

            })

        return Response({

            "success": True,

            "count": len(data),

            "data": data

        })


class MonthlyCalendarAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        year = request.GET.get("year")

        month = request.GET.get("month")

        if not year or not month:

            return Response({

                "success": False,

                "message": "year and month are required."

            }, status=400)

        events = Event.objects.filter(

            event_date__year=year,

            event_date__month=month

        ).order_by(

            "event_date",
            "start_time"

        )

        data = [

            {

                "id": event.id,

                "title": event.title,

                "date": event.event_date,

                "start_time": event.start_time,

                "end_time": event.end_time,

                "venue": event.venue,

                "status": event.status,

                "category": event.category

            }

            for event in events

        ]

        return Response({

            "success": True,

            "count": len(data),

            "data": data

        })


class WeeklyCalendarAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.now().date()

        week_start = today - timedelta(days=today.weekday())

        week_end = week_start + timedelta(days=6)

        events = Event.objects.filter(

            event_date__range=(week_start, week_end)

        ).order_by(

            "event_date",
            "start_time"

        )

        data = [

            {

                "id": event.id,

                "title": event.title,

                "date": event.event_date,

                "start_time": event.start_time,

                "end_time": event.end_time,

                "venue": event.venue,

                "status": event.status,

                "category": event.category

            }

            for event in events

        ]

        return Response({

            "success": True,

            "week_start": week_start,

            "week_end": week_end,

            "count": len(data),

            "data": data

        })


class UpcomingEventsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.now().date()

        events = Event.objects.filter(

            event_date__gte=today

        ).order_by(

            "event_date",
            "start_time"

        )[:2]

        data = [

            {

                "id": event.id,

                "title": event.title,

                "date": event.event_date,

                "start_time": event.start_time,

                "end_time": event.end_time,

                "venue": event.venue,

                "status": event.status,

                "category": event.category

            }

            for event in events

        ]

        return Response({

            "success": True,

            "count": len(data),

            "data": data

        })
