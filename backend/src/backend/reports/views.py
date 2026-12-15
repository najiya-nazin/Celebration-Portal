from django.db.models import Count, Avg
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from accounts.models import User
from events.models import Event, Registration, EventStatus
from volunteers.models import Volunteer, VolunteerStatus
from sponsors.models import Sponsor
from feedback.models import Feedback

from django.utils import timezone
from datetime import datetime
from django.http import HttpResponse
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

from io import BytesIO
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle,
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak,
)
from reportlab.graphics.shapes import Drawing, Rect

from .serializers import (
    ReportsSerializer,
)


class ReportsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != User.Role.ADMIN:
            return Response(
                {
                    "success": False,
                    "message": "Only administrators can access reports."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        total_users = User.objects.filter(
            is_deleted=False
        ).count()

        registered_users = User.objects.filter(
            role=User.Role.REGISTERED_USER,
            is_deleted=False
        ).count()

        admin_users = User.objects.filter(
            role=User.Role.ADMIN,
            is_deleted=False
        ).count()

        total_events = Event.objects.count()

        upcoming_events = Event.objects.filter(
            status=EventStatus.UPCOMING
        ).count()

        ongoing_events = Event.objects.filter(
            status=EventStatus.ONGOING
        ).count()

        completed_events = Event.objects.filter(
            status=EventStatus.COMPLETED
        ).count()

        cancelled_events = Event.objects.filter(
            status=EventStatus.CANCELLED
        ).count()

        event_categories = dict(
            Event.objects.values("category")
            .annotate(total=Count("id"))
            .values_list("category", "total")
        )

        total_registrations = Registration.objects.count()

        attended_registrations = Registration.objects.filter(
            attended=True
        ).count()

        not_attended_registrations = Registration.objects.filter(
            attended=False
        ).count()

        total_volunteers = Volunteer.objects.count()

        pending_volunteers = Volunteer.objects.filter(
            status=VolunteerStatus.PENDING
        ).count()

        approved_volunteers = Volunteer.objects.filter(
            status=VolunteerStatus.APPROVED
        ).count()

        rejected_volunteers = Volunteer.objects.filter(
            status=VolunteerStatus.REJECTED
        ).count()

        volunteer_roles = dict(
            Volunteer.objects.values("role")
            .annotate(total=Count("id"))
            .values_list("role", "total")
        )

        total_sponsors = Sponsor.objects.count()

        active_sponsors = Sponsor.objects.filter(
            is_active=True
        ).count()

        inactive_sponsors = Sponsor.objects.filter(
            is_active=False
        ).count()

        # Sponsor levels

        sponsor_levels = dict(
            Sponsor.objects.values("level")
            .annotate(total=Count("id"))
            .values_list("level", "total")
        )

        total_feedback = Feedback.objects.count()

        average_rating = Feedback.objects.aggregate(
            average=Avg("rating")
        )["average"] or 0

        average_rating = round(float(average_rating), 2)

        positive_feedback = Feedback.objects.filter(
            rating=5
        ).count()

        needs_improvement = Feedback.objects.filter(
            rating__lte=3
        ).count()

        # Feedback rating distribution

        feedback_ratings = dict(
            Feedback.objects.values("rating")
            .annotate(total=Count("id"))
            .values_list("rating", "total")
        )

        report_data = {

            "summary": {
                "total_users": total_users,
                "registered_users": registered_users,
                "admin_users": admin_users,

                "total_events": total_events,
                "total_registrations": total_registrations,
                "total_volunteers": total_volunteers,
                "total_sponsors": total_sponsors,
                "total_feedback": total_feedback,

                "average_rating": average_rating,
            },

            "users": {
                "total": total_users,
                "registered": registered_users,
                "admins": admin_users,
            },

            "events": {
                "total": total_events,
                "upcoming": upcoming_events,
                "ongoing": ongoing_events,
                "completed": completed_events,
                "cancelled": cancelled_events,

                "categories": event_categories,
            },

            "registrations": {
                "total": total_registrations,
                "attended": attended_registrations,
                "not_attended": not_attended_registrations,
            },

            "volunteers": {
                "total": total_volunteers,
                "pending": pending_volunteers,
                "approved": approved_volunteers,
                "rejected": rejected_volunteers,

                "roles": volunteer_roles,
            },

            "sponsors": {
                "total": total_sponsors,
                "active": active_sponsors,
                "inactive": inactive_sponsors,

                "levels": sponsor_levels,
            },

            "feedback": {
                "total": total_feedback,
                "average_rating": average_rating,
                "positive": positive_feedback,
                "needs_improvement": needs_improvement,

                "ratings": feedback_ratings,
            },
        }

        serializer = ReportsSerializer(report_data)

        return Response(
            {
                "success": True,
                "message": "Reports retrieved successfully.",
                "data": serializer.data,
            },
            status=status.HTTP_200_OK
        )


def excel_datetime(value):
    """
    Convert Django timezone-aware datetime into
    a timezone-naive datetime suitable for Excel.
    """

    if value is None:
        return None

    if timezone.is_aware(value):
        return timezone.localtime(value).replace(tzinfo=None)

    return value


class ReportsExcelAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != User.Role.ADMIN:
            return Response(
                {
                    "success": False,
                    "message": "Only administrators can export reports."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        total_users = User.objects.filter(
            is_deleted=False
        ).count()

        registered_users = User.objects.filter(
            role=User.Role.REGISTERED_USER,
            is_deleted=False
        ).count()

        admin_users = User.objects.filter(
            role=User.Role.ADMIN,
            is_deleted=False
        ).count()

        total_events = Event.objects.count()

        upcoming_events = Event.objects.filter(
            status="Upcoming"
        ).count()

        ongoing_events = Event.objects.filter(
            status="Ongoing"
        ).count()

        completed_events = Event.objects.filter(
            status="Completed"
        ).count()

        cancelled_events = Event.objects.filter(
            status="Cancelled"
        ).count()

        total_registrations = Registration.objects.count()

        attended_registrations = Registration.objects.filter(
            attended=True
        ).count()

        not_attended_registrations = Registration.objects.filter(
            attended=False
        ).count()

        total_volunteers = Volunteer.objects.count()

        pending_volunteers = Volunteer.objects.filter(
            status="Pending"
        ).count()

        approved_volunteers = Volunteer.objects.filter(
            status="Approved"
        ).count()

        rejected_volunteers = Volunteer.objects.filter(
            status="Rejected"
        ).count()

        total_sponsors = Sponsor.objects.count()

        active_sponsors = Sponsor.objects.filter(
            is_active=True
        ).count()

        inactive_sponsors = Sponsor.objects.filter(
            is_active=False
        ).count()

        total_feedback = Feedback.objects.count()

        average_rating = Feedback.objects.aggregate(
            average=Avg("rating")
        )["average"] or 0

        average_rating = round(
            float(average_rating),
            2
        )

        workbook = Workbook()

        summary_sheet = workbook.active
        summary_sheet.title = "Summary"

        summary_sheet["A1"] = "ONAM CELEBRATION PORTAL"
        summary_sheet["A1"].font = Font(
            bold=True,
            size=18
        )

        summary_sheet["A2"] = "Administrative Report"
        summary_sheet["A2"].font = Font(
            bold=True,
            size=13
        )

        summary_data = [
            ["Metric", "Value"],

            ["Total Users", total_users],
            ["Registered Users", registered_users],
            ["Administrators", admin_users],

            ["Total Events", total_events],
            ["Upcoming Events", upcoming_events],
            ["Ongoing Events", ongoing_events],
            ["Completed Events", completed_events],
            ["Cancelled Events", cancelled_events],

            ["Total Registrations", total_registrations],
            ["Attended Registrations", attended_registrations],
            ["Not Attended Registrations", not_attended_registrations],

            ["Total Volunteers", total_volunteers],
            ["Pending Volunteers", pending_volunteers],
            ["Approved Volunteers", approved_volunteers],
            ["Rejected Volunteers", rejected_volunteers],

            ["Total Sponsors", total_sponsors],
            ["Active Sponsors", active_sponsors],
            ["Inactive Sponsors", inactive_sponsors],

            ["Total Feedback", total_feedback],
            ["Average Rating", average_rating],
        ]

        for row in summary_data:
            summary_sheet.append(row)


        header_fill = PatternFill(
            fill_type="solid",
            fgColor="0B4F2F"
        )

        header_font = Font(
            bold=True,
            color="FFFFFF"
        )

        for cell in summary_sheet[3]:

            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(
                horizontal="center"
            )

        summary_sheet.column_dimensions["A"].width = 35
        summary_sheet.column_dimensions["B"].width = 20

        event_sheet = workbook.create_sheet(
            "Events"
        )

        event_sheet.append([
            "Event",
            "Category",
            "Venue",
            "Date",
            "Start Time",
            "End Time",
            "Status",
            "Max Participants",
        ])

        for event in Event.objects.all():

            event_sheet.append([
                event.title,
                event.category,
                event.venue,
                event.event_date,
                event.start_time,
                event.end_time,
                event.status,
                event.max_participants,
            ])

        registration_sheet = workbook.create_sheet(
            "Registrations"
        )

        registration_sheet.append([
            "User",
            "Email",
            "Event",
            "Registered At",
            "Attended",
            "Remarks",
        ])

        registrations = Registration.objects.select_related(
            "user",
            "event"
        )

        for registration in registrations:

            registration_sheet.append([
                registration.user.get_full_name(),
                registration.user.email,
                registration.event.title,
                excel_datetime(registration.registered_at),
                "Yes" if registration.attended else "No",
                registration.remarks,
            ])

        volunteer_sheet = workbook.create_sheet(
            "Volunteers"
        )

        volunteer_sheet.append([
            "Name",
            "Email",
            "Role",
            "Phone",
            "Availability",
            "Status",
            "Created At",
        ])

        volunteers = Volunteer.objects.select_related(
            "user"
        )

        for volunteer in volunteers:

            volunteer_sheet.append([
                volunteer.user.get_full_name(),
                volunteer.user.email,
                volunteer.role,
                volunteer.phone,
                volunteer.availability,
                volunteer.status,
                excel_datetime(volunteer.created_at),
            ])

        sponsor_sheet = workbook.create_sheet(
            "Sponsors"
        )

        sponsor_sheet.append([
            "Name",
            "Level",
            "Website",
            "Display Order",
            "Status",
            "Created At",
        ])

        for sponsor in Sponsor.objects.all():

            sponsor_sheet.append([
                sponsor.name,
                sponsor.level,
                sponsor.website or "",
                sponsor.display_order,
                "Active" if sponsor.is_active else "Inactive",
                excel_datetime(sponsor.created_at),
            ])

        feedback_sheet = workbook.create_sheet(
            "Feedback"
        )

        feedback_sheet.append([
            "User",
            "Email",
            "Subject",
            "Message",
            "Rating",
            "Created At",
        ])

        feedbacks = Feedback.objects.select_related(
            "user"
        )

        for feedback in feedbacks:

            feedback_sheet.append([
                feedback.user.get_full_name(),
                feedback.user.email,
                feedback.subject,
                feedback.message,
                feedback.rating,
                excel_datetime(feedback.created_at),
            ])

        for sheet in workbook.worksheets:

            for cell in sheet[1]:

                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(
                    horizontal="center"
                )

            for column in sheet.columns:

                max_length = 0

                column_letter = get_column_letter(
                    column[0].column
                )

                for cell in column:

                    try:
                        length = len(
                            str(cell.value)
                        )

                        if length > max_length:
                            max_length = length

                    except Exception:
                        pass

                sheet.column_dimensions[
                    column_letter
                ].width = min(
                    max(max_length + 2, 12),
                    45
                )

        response = HttpResponse(
            content_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            )
        )

        response[
            "Content-Disposition"
        ] = (
            'attachment; '
            'filename="onam_celebration_report.xlsx"'
        )

        workbook.save(response)

        return response


class ReportsPDFAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # =====================================================
        # ADMIN ONLY
        # =====================================================

        if request.user.role != User.Role.ADMIN:

            return HttpResponse(
                "Only administrators can export reports.",
                status=status.HTTP_403_FORBIDDEN
            )

        # =====================================================
        # DATABASE DATA
        # =====================================================

        # -----------------------------------------------------
        # USERS
        # -----------------------------------------------------

        total_users = User.objects.filter(
            is_deleted=False
        ).count()

        registered_users = User.objects.filter(
            role=User.Role.REGISTERED_USER,
            is_deleted=False
        ).count()

        admin_users = User.objects.filter(
            role=User.Role.ADMIN,
            is_deleted=False
        ).count()

        # -----------------------------------------------------
        # EVENTS
        # -----------------------------------------------------

        total_events = Event.objects.count()

        upcoming_events = Event.objects.filter(
            status="Upcoming"
        ).count()

        ongoing_events = Event.objects.filter(
            status="Ongoing"
        ).count()

        completed_events = Event.objects.filter(
            status="Completed"
        ).count()

        cancelled_events = Event.objects.filter(
            status="Cancelled"
        ).count()

        event_categories = dict(
            Event.objects
            .values("category")
            .annotate(total=Count("id"))
            .values_list("category", "total")
        )

        # -----------------------------------------------------
        # REGISTRATIONS
        # -----------------------------------------------------

        total_registrations = Registration.objects.count()

        attended_registrations = Registration.objects.filter(
            attended=True
        ).count()

        not_attended_registrations = Registration.objects.filter(
            attended=False
        ).count()

        # -----------------------------------------------------
        # VOLUNTEERS
        # -----------------------------------------------------

        total_volunteers = Volunteer.objects.count()

        pending_volunteers = Volunteer.objects.filter(
            status="Pending"
        ).count()

        approved_volunteers = Volunteer.objects.filter(
            status="Approved"
        ).count()

        rejected_volunteers = Volunteer.objects.filter(
            status="Rejected"
        ).count()

        volunteer_roles = dict(
            Volunteer.objects
            .values("role")
            .annotate(total=Count("id"))
            .values_list("role", "total")
        )

        # -----------------------------------------------------
        # SPONSORS
        # -----------------------------------------------------

        total_sponsors = Sponsor.objects.count()

        active_sponsors = Sponsor.objects.filter(
            is_active=True
        ).count()

        inactive_sponsors = Sponsor.objects.filter(
            is_active=False
        ).count()

        sponsor_levels = dict(
            Sponsor.objects
            .values("level")
            .annotate(total=Count("id"))
            .values_list("level", "total")
        )

        # -----------------------------------------------------
        # FEEDBACK
        # -----------------------------------------------------

        total_feedback = Feedback.objects.count()

        average_rating = Feedback.objects.aggregate(
            average=Avg("rating")
        )["average"] or 0

        average_rating = round(
            float(average_rating),
            2
        )

        positive_feedback = Feedback.objects.filter(
            rating=5
        ).count()

        needs_improvement = Feedback.objects.filter(
            rating__lte=3
        ).count()

        feedback_ratings = dict(
            Feedback.objects
            .values("rating")
            .annotate(total=Count("id"))
            .values_list("rating", "total")
        )

        # =====================================================
        # HELPERS
        # =====================================================

        def percentage(value, total):

            if not total:
                return "0.0%"

            return f"{(value / total) * 100:.1f}%"

        def percentage_value(value, total):

            if not total:
                return 0

            return value / total

        # =====================================================
        # PDF SETUP
        # =====================================================

        buffer = BytesIO()

        document = SimpleDocTemplate(
            buffer,
            pagesize=A4,

            rightMargin=14 * mm,
            leftMargin=14 * mm,

            topMargin=21 * mm,
            bottomMargin=18 * mm,

            title="Onam Celebration Portal - Administrative Report",
            author="Onam Celebration Portal",
            subject="Administrative Performance Report",
        )

        # =====================================================
        # PREMIUM ONAM COLOR PALETTE
        # =====================================================

        ONAM_GREEN = colors.HexColor("#075B3D")
        DEEP_GREEN = colors.HexColor("#043C29")
        SOFT_GREEN = colors.HexColor("#EAF5EF")

        ONAM_GOLD = colors.HexColor("#D4A72C")
        SOFT_GOLD = colors.HexColor("#FFF7DF")

        ONAM_MAROON = colors.HexColor("#7A2430")
        SOFT_MAROON = colors.HexColor("#F8EDEF")

        CREAM = colors.HexColor("#FFFDF7")
        WHITE = colors.white

        TEXT = colors.HexColor("#17221D")
        MUTED = colors.HexColor("#6B7772")

        BORDER = colors.HexColor("#DCE5DF")
        ROW_BG = colors.HexColor("#F7FAF8")

        # =====================================================
        # STYLES
        # =====================================================

        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "ReportTitle",
            parent=styles["Title"],

            fontName="Helvetica-Bold",
            fontSize=24,
            leading=29,

            textColor=DEEP_GREEN,

            alignment=TA_LEFT,

            spaceAfter=3,
        )

        subtitle_style = ParagraphStyle(
            "ReportSubtitle",
            parent=styles["Normal"],

            fontName="Helvetica",
            fontSize=9,
            leading=12,

            textColor=MUTED,

            alignment=TA_LEFT,

            spaceAfter=6,
        )

        section_style = ParagraphStyle(
            "SectionTitle",
            parent=styles["Heading2"],

            fontName="Helvetica-Bold",
            fontSize=13.5,
            leading=17,

            textColor=ONAM_GREEN,

            alignment=TA_LEFT,

            spaceBefore=4,
            spaceAfter=3,
        )

        section_desc_style = ParagraphStyle(
            "SectionDescription",
            parent=styles["Normal"],

            fontName="Helvetica",
            fontSize=8,
            leading=11,

            textColor=MUTED,

            alignment=TA_LEFT,

            spaceAfter=6,
        )

        card_label_style = ParagraphStyle(
            "CardLabel",

            parent=styles["Normal"],

            fontName="Helvetica-Bold",
            fontSize=7,
            leading=9,

            textColor=MUTED,

            alignment=TA_LEFT,
        )

        card_value_style = ParagraphStyle(
            "CardValue",

            parent=styles["Normal"],

            fontName="Helvetica-Bold",
            fontSize=20,
            leading=23,

            textColor=DEEP_GREEN,

            alignment=TA_LEFT,
        )

        body_style = ParagraphStyle(
            "Body",

            parent=styles["Normal"],

            fontName="Helvetica",
            fontSize=8.5,
            leading=12,

            textColor=TEXT,
        )

        small_style = ParagraphStyle(
            "Small",

            parent=styles["Normal"],

            fontName="Helvetica",
            fontSize=7,
            leading=10,

            textColor=MUTED,
        )

        center_small_style = ParagraphStyle(
            "CenterSmall",

            parent=small_style,

            alignment=TA_CENTER,
        )

        table_header_style = ParagraphStyle(
            "TableHeader",

            parent=styles["Normal"],

            fontName="Helvetica-Bold",
            fontSize=7.5,
            leading=9,

            textColor=WHITE,
        )

        table_cell_style = ParagraphStyle(
            "TableCell",

            parent=styles["Normal"],

            fontName="Helvetica",
            fontSize=7.5,
            leading=10,

            textColor=TEXT,
        )

        insight_title_style = ParagraphStyle(
            "InsightTitle",

            parent=styles["Normal"],

            fontName="Helvetica-Bold",
            fontSize=9,
            leading=11,

            textColor=ONAM_GREEN,
        )

        insight_style = ParagraphStyle(
            "Insight",

            parent=styles["Normal"],

            fontName="Helvetica",
            fontSize=8.5,
            leading=13,

            textColor=TEXT,
        )

        # =====================================================
        # TABLE HELPER
        # =====================================================

        def make_table(
            data,
            col_widths,
            header_color=ONAM_GREEN,
            row_background=ROW_BG,
        ):

            table = Table(
                data,
                colWidths=col_widths,
                repeatRows=1,
                hAlign="LEFT",
            )

            table.setStyle(
                TableStyle([

                    # Header
                    (
                        "BACKGROUND",
                        (0, 0),
                        (-1, 0),
                        header_color,
                    ),

                    (
                        "TEXTCOLOR",
                        (0, 0),
                        (-1, 0),
                        WHITE,
                    ),

                    (
                        "FONTNAME",
                        (0, 0),
                        (-1, 0),
                        "Helvetica-Bold",
                    ),

                    # General
                    (
                        "VALIGN",
                        (0, 0),
                        (-1, -1),
                        "MIDDLE",
                    ),

                    (
                        "FONTSIZE",
                        (0, 0),
                        (-1, -1),
                        7.5,
                    ),

                    # Padding
                    (
                        "LEFTPADDING",
                        (0, 0),
                        (-1, -1),
                        7,
                    ),

                    (
                        "RIGHTPADDING",
                        (0, 0),
                        (-1, -1),
                        7,
                    ),

                    (
                        "TOPPADDING",
                        (0, 0),
                        (-1, -1),
                        5.5,
                    ),

                    (
                        "BOTTOMPADDING",
                        (0, 0),
                        (-1, -1),
                        5.5,
                    ),

                    # Borders
                    (
                        "GRID",
                        (0, 0),
                        (-1, -1),
                        0.35,
                        BORDER,
                    ),

                    # Alternating rows
                    (
                        "ROWBACKGROUNDS",
                        (0, 1),
                        (-1, -1),
                        [
                            WHITE,
                            row_background,
                        ],
                    ),
                ])
            )

            return table

        def table_header(*items):

            return [
                Paragraph(
                    str(item),
                    table_header_style
                )
                for item in items
            ]

        def table_row(*items):

            return [
                Paragraph(
                    str(item),
                    table_cell_style
                )
                for item in items
            ]

        # =====================================================
        # KPI CARD
        # =====================================================

        def make_kpi_card(
            label,
            value,
            accent=ONAM_GREEN,
        ):

            content = [

                Paragraph(
                    label.upper(),
                    card_label_style
                ),

                Spacer(1, 4),

                Paragraph(
                    str(value),
                    card_value_style
                ),
            ]

            table = Table(
                [[content]],

                colWidths=[
                    54 * mm
                ],

                rowHeights=[
                    24 * mm
                ],
            )

            table.setStyle(
                TableStyle([

                    (
                        "BACKGROUND",
                        (0, 0),
                        (-1, -1),
                        WHITE,
                    ),

                    (
                        "BOX",
                        (0, 0),
                        (-1, -1),
                        0.55,
                        BORDER,
                    ),

                    # Accent line
                    (
                        "LINEBEFORE",
                        (0, 0),
                        (0, -1),
                        3,
                        accent,
                    ),

                    (
                        "VALIGN",
                        (0, 0),
                        (-1, -1),
                        "MIDDLE",
                    ),

                    (
                        "LEFTPADDING",
                        (0, 0),
                        (-1, -1),
                        10,
                    ),

                    (
                        "RIGHTPADDING",
                        (0, 0),
                        (-1, -1),
                        8,
                    ),

                    (
                        "TOPPADDING",
                        (0, 0),
                        (-1, -1),
                        5,
                    ),

                    (
                        "BOTTOMPADDING",
                        (0, 0),
                        (-1, -1),
                        5,
                    ),
                ])
            )

            return table

        # =====================================================
        # PERCENTAGE BAR
        # =====================================================

        def percentage_bar(
            value,
            total,
            width=38 * mm,
            height=5,
            fill_color=ONAM_GREEN,
        ):

            ratio = percentage_value(
                value,
                total
            )

            if ratio > 1:
                ratio = 1

            filled_width = width * ratio

            drawing = Drawing(
                width,
                height
            )

            # Background
            drawing.add(
                Rect(
                    0,
                    0,
                    width,
                    height,
                    fillColor=SOFT_GREEN,
                    strokeColor=None,
                )
            )

            # Filled
            if filled_width > 0:

                drawing.add(
                    Rect(
                        0,
                        0,
                        filled_width,
                        height,
                        fillColor=fill_color,
                        strokeColor=None,
                    )
                )

            return drawing

        # =====================================================
        # PAGE HEADER / FOOTER
        # =====================================================

        def draw_header_footer(
            canvas,
            doc
        ):

            canvas.saveState()

            width, height = A4

            # -------------------------------------------------
            # TOP DARK GREEN BAR
            # -------------------------------------------------

            canvas.setFillColor(
                DEEP_GREEN
            )

            canvas.rect(
                0,
                height - 7 * mm,
                width,
                7 * mm,

                fill=1,
                stroke=0,
            )

            # -------------------------------------------------
            # GOLD ACCENT
            # -------------------------------------------------

            canvas.setFillColor(
                ONAM_GOLD
            )

            canvas.rect(
                0,
                height - 8.5 * mm,
                width,
                1.5 * mm,

                fill=1,
                stroke=0,
            )

            # -------------------------------------------------
            # HEADER TEXT
            # -------------------------------------------------

            canvas.setFont(
                "Helvetica-Bold",
                8
            )

            canvas.setFillColor(
                ONAM_GREEN
            )

            canvas.drawString(
                16 * mm,
                height - 14 * mm,
                "ONAM CELEBRATION PORTAL"
            )

            canvas.setFont(
                "Helvetica",
                7
            )

            canvas.setFillColor(
                MUTED
            )

            canvas.drawRightString(
                width - 16 * mm,
                height - 14 * mm,
                "ADMINISTRATIVE REPORT"
            )

            # -------------------------------------------------
            # FOOTER LINE
            # -------------------------------------------------

            canvas.setStrokeColor(
                BORDER
            )

            canvas.line(
                16 * mm,
                12 * mm,
                width - 16 * mm,
                12 * mm,
            )

            # -------------------------------------------------
            # FOOTER TEXT
            # -------------------------------------------------

            canvas.setFont(
                "Helvetica",
                6.5
            )

            canvas.setFillColor(
                MUTED
            )

            canvas.drawString(
                16 * mm,
                7 * mm,
                "Onam Celebration Portal"
            )

            canvas.drawCentredString(
                width / 2,
                7 * mm,
                "Generated from current database"
            )

            canvas.drawRightString(
                width - 16 * mm,
                7 * mm,
                f"PAGE {doc.page}"
            )

            canvas.restoreState()

        # =====================================================
        # STORY
        # =====================================================

        story = []

        # =====================================================
        # PAGE 1
        # EXECUTIVE OVERVIEW
        # =====================================================

        story.append(
            Spacer(
                1,
                7 * mm
            )
        )

        # -----------------------------------------------------
        # TITLE
        # -----------------------------------------------------

        story.append(
            Paragraph(
                "ONAM CELEBRATION PORTAL",
                title_style
            )
        )

        story.append(
            Paragraph(
                "Administrative Performance Report",

                ParagraphStyle(
                    "CoverSubtitle",

                    parent=subtitle_style,

                    fontSize=11,
                    leading=15,

                    textColor=ONAM_MAROON,

                    spaceAfter=3,
                )
            )
        )

        story.append(
            Paragraph(
                "Participation • Events • Volunteers • Sponsors • Feedback",

                ParagraphStyle(
                    "ReportMeta",

                    parent=subtitle_style,

                    fontSize=8,

                    textColor=MUTED,

                    spaceAfter=9,
                )
            )
        )

        # -----------------------------------------------------
        # REPORT INFORMATION BAR
        # -----------------------------------------------------

        generated_time = timezone.localtime(
            timezone.now()
        ).strftime(
            "%d %B %Y • %I:%M %p"
        )

        report_info = Table(
            [[

                Paragraph(
                    "REPORT TYPE",
                    card_label_style
                ),

                Paragraph(
                    "ADMINISTRATIVE",
                    body_style
                ),

                Paragraph(
                    "DATA SOURCE",
                    card_label_style
                ),

                Paragraph(
                    "LIVE DATABASE",
                    body_style
                ),

                Paragraph(
                    "GENERATED",
                    card_label_style
                ),

                Paragraph(
                    generated_time,
                    body_style
                ),
            ]],

            colWidths=[
                23 * mm,
                34 * mm,
                22 * mm,
                32 * mm,
                20 * mm,
                45 * mm,
            ]
        )

        report_info.setStyle(
            TableStyle([

                (
                    "BACKGROUND",
                    (0, 0),
                    (-1, -1),
                    SOFT_GREEN,
                ),

                (
                    "BOX",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.HexColor(
                        "#C9DED2"
                    ),
                ),

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "MIDDLE",
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),

                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),

                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),
            ])
        )

        story.append(
            report_info
        )

        story.append(
            Spacer(
                1,
                7
            )
        )

        # =====================================================
        # KPI CARDS
        # =====================================================

        kpi_row_1 = Table(
            [[

                make_kpi_card(
                    "Total Users",
                    total_users,
                    ONAM_GREEN
                ),

                make_kpi_card(
                    "Total Events",
                    total_events,
                    ONAM_GOLD
                ),

                make_kpi_card(
                    "Volunteers",
                    total_volunteers,
                    ONAM_MAROON
                ),

            ]],

            colWidths=[
                58 * mm,
                58 * mm,
                58 * mm,
            ]
        )

        kpi_row_1.setStyle(
            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    3
                ),

                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),
            ])
        )

        story.append(
            kpi_row_1
        )

        story.append(
            Spacer(
                1,
                4
            )
        )

        kpi_row_2 = Table(
            [[

                make_kpi_card(
                    "Sponsors",
                    total_sponsors,
                    ONAM_GREEN
                ),

                make_kpi_card(
                    "Feedback Score",
                    f"{average_rating} / 5",
                    ONAM_GOLD
                ),

                make_kpi_card(
                    "Registrations",
                    total_registrations,
                    ONAM_MAROON
                ),

            ]],

            colWidths=[
                58 * mm,
                58 * mm,
                58 * mm,
            ]
        )

        kpi_row_2.setStyle(
            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    3
                ),
            ])
        )

        story.append(
            kpi_row_2
        )

        story.append(
            Spacer(
                1,
                8
            )
        )

        # =====================================================
        # PLATFORM OVERVIEW
        # =====================================================

        story.append(
            Paragraph(
                "Platform Overview",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Current activity and participation summary.",
                section_desc_style
            )
        )

        # -----------------------------------------------------
        # EVENT STATUS DATA
        # -----------------------------------------------------

        event_status_data = [

            table_header(
                "Event Status",
                "Count",
                "Distribution"
            ),

            [
                Paragraph(
                    "Upcoming",
                    table_cell_style
                ),

                Paragraph(
                    str(upcoming_events),
                    table_cell_style
                ),

                percentage_bar(
                    upcoming_events,
                    total_events,
                    fill_color=ONAM_GREEN
                ),
            ],

            [
                Paragraph(
                    "Ongoing",
                    table_cell_style
                ),

                Paragraph(
                    str(ongoing_events),
                    table_cell_style
                ),

                percentage_bar(
                    ongoing_events,
                    total_events,
                    fill_color=ONAM_GOLD
                ),
            ],

            [
                Paragraph(
                    "Completed",
                    table_cell_style
                ),

                Paragraph(
                    str(completed_events),
                    table_cell_style
                ),

                percentage_bar(
                    completed_events,
                    total_events,
                    fill_color=ONAM_GREEN
                ),
            ],

            [
                Paragraph(
                    "Cancelled",
                    table_cell_style
                ),

                Paragraph(
                    str(cancelled_events),
                    table_cell_style
                ),

                percentage_bar(
                    cancelled_events,
                    total_events,
                    fill_color=ONAM_MAROON
                ),
            ],
        ]

        # -----------------------------------------------------
        # USER DATA
        # -----------------------------------------------------

        user_data = [

            table_header(
                "User Type",
                "Count"
            ),

            table_row(
                "Registered Users",
                registered_users
            ),

            table_row(
                "Administrators",
                admin_users
            ),

            table_row(
                "Total Active Users",
                total_users
            ),
        ]

        platform_tables = Table(
            [[

                make_table(
                    event_status_data,
                    [
                        50 * mm,
                        20 * mm,
                        38 * mm,
                    ],
                    ONAM_GREEN
                ),

                make_table(
                    user_data,
                    [
                        50 * mm,
                        22 * mm,
                    ],
                    ONAM_GOLD
                ),

            ]],

            colWidths=[
                112 * mm,
                66 * mm,
            ]
        )

        platform_tables.setStyle(
            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    4
                ),
            ])
        )

        story.append(
            platform_tables
        )

        story.append(
            Spacer(
                1,
                8
            )
        )

        # =====================================================
        # REGISTRATION OVERVIEW
        # =====================================================

        story.append(
            Paragraph(
                "Registration Overview",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Participation and attendance statistics.",
                section_desc_style
            )
        )

        registration_data = [

            table_header(
                "Registration Metric",
                "Count",
                "Percentage"
            ),

            table_row(
                "Total Registrations",
                total_registrations,
                percentage(
                    total_registrations,
                    total_registrations
                )
            ),

            table_row(
                "Attended",
                attended_registrations,
                percentage(
                    attended_registrations,
                    total_registrations
                )
            ),

            table_row(
                "Not Attended",
                not_attended_registrations,
                percentage(
                    not_attended_registrations,
                    total_registrations
                )
            ),
        ]

        story.append(
            make_table(
                registration_data,

                [
                    75 * mm,
                    35 * mm,
                    45 * mm,
                ],

                ONAM_GREEN
            )
        )

        # =====================================================
        # PAGE 2
        # EVENTS & OPERATIONS
        # =====================================================

        story.append(
            PageBreak()
        )

        story.append(
            Spacer(
                1,
                3 * mm
            )
        )

        story.append(
            Paragraph(
                "Events & Participation",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Event status, category distribution and attendance.",
                section_desc_style
            )
        )

        # =====================================================
        # EVENT STATUS
        # =====================================================

        story.append(
            Paragraph(
                "Event Status",

                ParagraphStyle(
                    "EventStatusHeading",

                    parent=section_style,

                    fontSize=10.5,

                    spaceBefore=2,
                    spaceAfter=3,
                )
            )
        )

        story.append(
            make_table(
                event_status_data,

                [
                    60 * mm,
                    25 * mm,
                    60 * mm,
                ],

                ONAM_GREEN
            )
        )

        story.append(
            Spacer(
                1,
                7
            )
        )

        # =====================================================
        # EVENT CATEGORIES
        # =====================================================

        category_rows = [

            table_header(
                "Event Category",
                "Count",
                "Share"
            )
        ]

        for name, count in sorted(
            event_categories.items(),
            key=lambda item: item[1],
            reverse=True
        ):

            category_rows.append(

                table_row(
                    name,
                    count,
                    percentage(
                        count,
                        total_events
                    )
                )
            )

        story.append(
            Paragraph(
                "Event Categories",

                ParagraphStyle(
                    "CategoryHeading",

                    parent=section_style,

                    fontSize=10.5,

                    spaceBefore=2,
                    spaceAfter=3,
                )
            )
        )

        story.append(
            make_table(
                category_rows,

                [
                    70 * mm,
                    30 * mm,
                    45 * mm,
                ],

                ONAM_GOLD
            )
        )

        story.append(
            Spacer(
                1,
                7
            )
        )

        # =====================================================
        # ATTENDANCE
        # =====================================================

        attendance_data = [

            table_header(
                "Metric",
                "Count",
                "Share"
            ),

            table_row(
                "Attended",
                attended_registrations,
                percentage(
                    attended_registrations,
                    total_registrations
                )
            ),

            table_row(
                "Not Attended",
                not_attended_registrations,
                percentage(
                    not_attended_registrations,
                    total_registrations
                )
            ),
        ]

        story.append(
            Paragraph(
                "Attendance Overview",

                ParagraphStyle(
                    "AttendanceHeading",

                    parent=section_style,

                    fontSize=10.5,

                    spaceBefore=2,
                    spaceAfter=3,
                )
            )
        )

        story.append(
            make_table(
                attendance_data,

                [
                    70 * mm,
                    30 * mm,
                    45 * mm,
                ],

                ONAM_MAROON
            )
        )

        story.append(
            Spacer(
                1,
                9
            )
        )

        # =====================================================
        # VOLUNTEER MANAGEMENT
        # =====================================================

        story.append(
            Paragraph(
                "Volunteer Management",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Volunteer application status and role distribution.",
                section_desc_style
            )
        )

        volunteer_status_data = [

            table_header(
                "Status",
                "Count",
                "Share"
            ),

            table_row(
                "Total Volunteers",
                total_volunteers,
                "100%"
            ),

            table_row(
                "Pending",
                pending_volunteers,
                percentage(
                    pending_volunteers,
                    total_volunteers
                )
            ),

            table_row(
                "Approved",
                approved_volunteers,
                percentage(
                    approved_volunteers,
                    total_volunteers
                )
            ),

            table_row(
                "Rejected",
                rejected_volunteers,
                percentage(
                    rejected_volunteers,
                    total_volunteers
                )
            ),
        ]

        volunteer_role_data = [

            table_header(
                "Volunteer Role",
                "Count"
            )
        ]

        for role, count in sorted(
            volunteer_roles.items(),
            key=lambda item: item[1],
            reverse=True
        ):

            volunteer_role_data.append(
                table_row(
                    role,
                    count
                )
            )

        volunteer_tables = Table(
            [[

                make_table(
                    volunteer_status_data,

                    [
                        58 * mm,
                        25 * mm,
                        35 * mm,
                    ],

                    ONAM_GREEN
                ),

                make_table(
                    volunteer_role_data,

                    [
                        60 * mm,
                        25 * mm,
                    ],

                    ONAM_GOLD
                ),

            ]],

            colWidths=[
                118 * mm,
                60 * mm,
            ]
        )

        volunteer_tables.setStyle(
            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    4
                ),
            ])
        )

        story.append(
            volunteer_tables
        )

        story.append(
            Spacer(
                1,
                9
            )
        )

        # =====================================================
        # SPONSOR OVERVIEW
        # =====================================================

        story.append(
            Paragraph(
                "Sponsor Overview",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Current sponsor participation and sponsorship levels.",
                section_desc_style
            )
        )

        sponsor_status_data = [

            table_header(
                "Sponsor Status",
                "Count",
                "Share"
            ),

            table_row(
                "Active",
                active_sponsors,
                percentage(
                    active_sponsors,
                    total_sponsors
                )
            ),

            table_row(
                "Inactive",
                inactive_sponsors,
                percentage(
                    inactive_sponsors,
                    total_sponsors
                )
            ),

            table_row(
                "Total Sponsors",
                total_sponsors,
                "100%"
            ),
        ]

        sponsor_level_data = [

            table_header(
                "Sponsor Level",
                "Count"
            )
        ]

        for level, count in sorted(
            sponsor_levels.items(),
            key=lambda item: item[1],
            reverse=True
        ):

            sponsor_level_data.append(

                table_row(
                    level,
                    count
                )
            )

        sponsor_tables = Table(
            [[

                make_table(
                    sponsor_status_data,

                    [
                        58 * mm,
                        25 * mm,
                        35 * mm,
                    ],

                    ONAM_GREEN
                ),

                make_table(
                    sponsor_level_data,

                    [
                        60 * mm,
                        25 * mm,
                    ],

                    ONAM_GOLD
                ),

            ]],

            colWidths=[
                118 * mm,
                60 * mm,
            ]
        )

        sponsor_tables.setStyle(
            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    4
                ),
            ])
        )

        story.append(
            sponsor_tables
        )

        # =====================================================
        # PAGE 3
        # FEEDBACK & INSIGHTS
        # =====================================================

        story.append(
            PageBreak()
        )

        story.append(
            Spacer(
                1,
                3 * mm
            )
        )

        story.append(
            Paragraph(
                "Feedback & User Experience",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Feedback quality, rating distribution and overall satisfaction.",
                section_desc_style
            )
        )

        # =====================================================
        # FEEDBACK KPI CARDS
        # =====================================================

        feedback_cards = Table(
            [[

                make_kpi_card(
                    "Total Feedback",
                    total_feedback,
                    ONAM_GREEN
                ),

                make_kpi_card(
                    "Average Rating",
                    f"{average_rating} / 5",
                    ONAM_GOLD
                ),

                make_kpi_card(
                    "5 Star Feedback",
                    positive_feedback,
                    ONAM_MAROON
                ),

            ]],

            colWidths=[
                58 * mm,
                58 * mm,
                58 * mm,
            ]
        )

        feedback_cards.setStyle(
            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    0
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    3
                ),
            ])
        )

        story.append(
            feedback_cards
        )

        story.append(
            Spacer(
                1,
                9
            )
        )

        # =====================================================
        # FEEDBACK SUMMARY
        # =====================================================

        feedback_summary_data = [

            table_header(
                "Feedback Metric",
                "Value"
            ),

            table_row(
                "Total Feedback",
                total_feedback
            ),

            table_row(
                "Average Rating",
                f"{average_rating} / 5"
            ),

            table_row(
                "5 Star Feedback",
                positive_feedback
            ),

            table_row(
                "Needs Improvement",
                needs_improvement
            ),
        ]

        story.append(
            Paragraph(
                "Feedback Summary",

                ParagraphStyle(
                    "FeedbackSummaryHeading",

                    parent=section_style,

                    fontSize=10.5,

                    spaceBefore=2,
                    spaceAfter=3,
                )
            )
        )

        story.append(
            make_table(
                feedback_summary_data,

                [
                    105 * mm,
                    50 * mm,
                ],

                ONAM_GREEN
            )
        )

        story.append(
            Spacer(
                1,
                8
            )
        )

        # =====================================================
        # RATING DISTRIBUTION
        # =====================================================

        rating_data = [

            table_header(
                "Rating",
                "Responses",
                "Share"
            )
        ]

        for rating in [5, 4, 3, 2, 1]:

            count = feedback_ratings.get(
                rating,
                0
            )

            rating_data.append(

                table_row(
                    f"{rating} Star",
                    count,
                    percentage(
                        count,
                        total_feedback
                    )
                )
            )

        story.append(
            Paragraph(
                "Rating Distribution",

                ParagraphStyle(
                    "RatingHeading",

                    parent=section_style,

                    fontSize=10.5,

                    spaceBefore=2,
                    spaceAfter=3,
                )
            )
        )

        story.append(
            make_table(
                rating_data,

                [
                    70 * mm,
                    40 * mm,
                    45 * mm,
                ],

                ONAM_GOLD
            )
        )

        story.append(
            Spacer(
                1,
                10
            )
        )

        # =====================================================
        # EXECUTIVE INSIGHT
        # =====================================================

        approved_text = (
            f"{approved_volunteers} approved volunteer"
            f"{'s' if approved_volunteers != 1 else ''}"
        )

        sponsor_text = (
            f"{active_sponsors} active sponsor"
            f"{'s' if active_sponsors != 1 else ''}"
        )

        registration_text = (
            f"{total_registrations} event registration"
            f"{'s' if total_registrations != 1 else ''}"
        )

        insight_text = (

            f"The portal currently has "
            f"<b>{total_users} active users</b>, "
            f"<b>{total_events} events</b> and "
            f"<b>{registration_text}</b>. "

            f"There are "
            f"<b>{approved_text}</b> and "
            f"<b>{sponsor_text}</b>. "

            f"User feedback currently averages "
            f"<b>{average_rating} out of 5</b>."
        )

        insight_box = Table(
            [[

                [

                    Paragraph(
                        "EXECUTIVE INSIGHT",
                        insight_title_style
                    ),

                    Spacer(
                        1,
                        5
                    ),

                    Paragraph(
                        insight_text,
                        insight_style
                    ),

                ]

            ]],

            colWidths=[
                155 * mm
            ],
        )

        insight_box.setStyle(
            TableStyle([

                (
                    "BACKGROUND",
                    (0, 0),
                    (-1, -1),
                    SOFT_GOLD,
                ),

                (
                    "LINEBEFORE",
                    (0, 0),
                    (0, -1),
                    4,
                    ONAM_GOLD,
                ),

                (
                    "BOX",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.HexColor(
                        "#E5D39A"
                    ),
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    12,
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    12,
                ),

                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    10,
                ),

                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    10,
                ),
            ])
        )

        story.append(
            insight_box
        )

        story.append(
            Spacer(
                1,
                10
            )
        )

        # =====================================================
        # REPORT FOOTNOTE
        # =====================================================

        story.append(
            Paragraph(

                "This report is generated dynamically from the "
                "current Onam Celebration Portal database. "
                "No dashboard values are used to generate this "
                "document.",

                ParagraphStyle(
                    "ReportFootnote",

                    parent=small_style,

                    fontSize=7,

                    leading=10,

                    textColor=MUTED,

                    alignment=TA_LEFT,
                )
            )
        )

        # =====================================================
        # BUILD PDF
        # =====================================================

        document.build(
            story,

            onFirstPage=draw_header_footer,

            onLaterPages=draw_header_footer,
        )

        # =====================================================
        # RESPONSE
        # =====================================================

        buffer.seek(0)

        response = HttpResponse(
            buffer.getvalue(),
            content_type="application/pdf"
        )

        response[
            "Content-Disposition"
        ] = (
            'attachment; '
            'filename="onam-administrative-report.pdf"'
        )

        return response