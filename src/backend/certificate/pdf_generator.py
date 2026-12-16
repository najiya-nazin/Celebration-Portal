import io
import hashlib
import math
from datetime import datetime

from django.core.files.base import ContentFile

from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth

# ============================================================
# PREMIUM ONAM COLOR PALETTE
# ============================================================

GREEN_DARK = HexColor("#003F2D")
GREEN = HexColor("#075B40")
GREEN_LIGHT = HexColor("#0B6B4F")

GOLD = HexColor("#C99A22")
GOLD_DARK = HexColor("#A97812")
GOLD_LIGHT = HexColor("#E7C45A")

CREAM = HexColor("#FCF9F1")
CREAM_DARK = HexColor("#F4EFE2")

TEXT = HexColor("#17352C")
TEXT_LIGHT = HexColor("#66746E")

WHITE = HexColor("#FFFFFF")

WATERMARK = HexColor("#F2ECD9")

# ============================================================
# CERTIFICATE TEXT
# ============================================================

TITLE_MAP = {
    "Winner": "CERTIFICATE OF ACHIEVEMENT",
    "Runner-up": "CERTIFICATE OF ACHIEVEMENT",
    "Participation": "CERTIFICATE OF PARTICIPATION",
}

SUBTITLE_MAP = {
    "Winner": "is hereby recognized for securing the FIRST position",
    "Runner-up": "is hereby recognized for securing the SECOND position",
    "Participation": "is hereby recognized for enthusiastic participation",
}


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def draw_centered_text(c, text, font, size, x, y, color):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawCentredString(x, y, text)


def draw_gold_divider(c, center_x, y, width=5.0 * cm):
    left = center_x - width / 2
    right = center_x + width / 2

    c.setStrokeColor(GOLD)
    c.setLineWidth(1.2)
    c.line(left, y, right, y)

    diamond = 4
    c.setFillColor(GOLD)

    p = c.beginPath()
    p.moveTo(center_x, y + diamond)
    p.lineTo(center_x + diamond, y)
    p.lineTo(center_x, y - diamond)
    p.lineTo(center_x - diamond, y)
    p.close()
    c.drawPath(p, fill=1, stroke=0)

    c.circle(left, y, 2.2, fill=1, stroke=0)
    c.circle(right, y, 2.2, fill=1, stroke=0)


def draw_flower_silhouette(c, x, y, scale, color, rotation=0):
    """
    Draws a stylised 8-petal flower (used both for the small top flower
    and, scaled way up + very light, for the background watermark).
    """
    c.saveState()
    c.translate(x, y)
    c.rotate(rotation)
    c.scale(scale, scale)

    c.setFillColor(color)

    for angle in range(0, 360, 45):
        c.saveState()
        c.rotate(angle)
        c.ellipse(-5, 5, 5, 16, fill=1, stroke=0)
        c.restoreState()

    for angle in range(0, 360, 90):
        c.saveState()
        c.rotate(angle)
        c.ellipse(-4, 2, 4, 11, fill=1, stroke=0)
        c.restoreState()

    c.circle(0, 0, 5, fill=1, stroke=0)

    c.restoreState()


def draw_top_flower(c, x, y):
    draw_flower_silhouette(c, x, y, scale=1, color=GOLD)
    c.setFillColor(GREEN)
    c.circle(x, y, 5, fill=1, stroke=0)


def draw_watermark(c, center_x, center_y):
    """
    Large, very faint flower/mandala silhouette centered behind the
    certificate text — this was previously a no-op bug (color/font were
    set but nothing was ever drawn).
    """
    draw_flower_silhouette(c, center_x, center_y, scale=9, color=WATERMARK, rotation=10)
    # a second, slightly smaller ring rotated for a denser mandala feel
    draw_flower_silhouette(c, center_x, center_y, scale=6.5, color=WATERMARK, rotation=32)


def draw_ribbon_corner(c, page_width, page_height, flip_x=False, flip_y=False):
    """
    Diagonal gold/green ribbon fold across a corner, matching the
    reference certificate's corner treatment (replaces the old
    branch-and-leaf flourish).
    """
    c.saveState()

    corner_x = page_width if flip_x else 0
    corner_y = page_height if flip_y else 0

    dir_x = -1 if flip_x else 1
    dir_y = -1 if flip_y else 1

    c.translate(corner_x, corner_y)

    band_length = 7.5 * cm
    band_width = 0.55 * cm

    # outer dark green band
    c.setFillColor(GREEN_DARK)
    p = c.beginPath()
    p.moveTo(0, dir_y * band_width * 2.4)
    p.lineTo(dir_x * band_length, dir_y * (band_length + band_width * 2.4))
    p.lineTo(dir_x * band_length, dir_y * (band_length + band_width * 3.6))
    p.lineTo(0, dir_y * band_width * 3.6)
    p.close()
    c.drawPath(p, fill=1, stroke=0)

    # gold ribbon stripe on top
    c.setFillColor(GOLD)
    p = c.beginPath()
    p.moveTo(0, dir_y * band_width * 0.6)
    p.lineTo(dir_x * band_length, dir_y * (band_length + band_width * 0.6))
    p.lineTo(dir_x * band_length, dir_y * (band_length + band_width * 1.6))
    p.lineTo(0, dir_y * band_width * 1.6)
    p.close()
    c.drawPath(p, fill=1, stroke=0)

    # thin light-gold highlight line
    c.setStrokeColor(GOLD_LIGHT)
    c.setLineWidth(1)
    c.line(
        dir_x * 0.3 * cm, dir_y * (band_width * 1.1),
        dir_x * (band_length - 0.3 * cm), dir_y * (band_length + band_width * 1.1)
    )

    c.restoreState()


def draw_leaf_sprig(c, x, y, scale=1, color=GOLD_DARK):
    """
    Small decorative sprig (three leaves + a stem) used as an accent
    mark near the ribbon corners, in the far corner of the page.
    """
    c.saveState()
    c.translate(x, y)
    c.scale(scale, scale)

    c.setFillColor(color)

    leaf_positions = [(-6, 4), (6, 4), (0, 10)]

    for lx, ly in leaf_positions:
        c.ellipse(lx - 4, ly - 8, lx + 4, ly + 8, fill=1, stroke=0)

    c.setStrokeColor(color)
    c.setLineWidth(1)
    c.line(0, -6, 0, 4)

    c.circle(-10, -8, 1.6, fill=1, stroke=0)
    c.circle(10, -10, 1.6, fill=1, stroke=0)

    c.restoreState()


def draw_seal(c, x, y):
    """
    Gold rosette seal with a dark-green center and a laurel wreath
    ring (replaces the old star-in-circle seal).
    """
    c.saveState()

    # scalloped gold outer edge
    c.setFillColor(GOLD)
    points = 20
    outer_r = 30
    inner_r = 26

    p = c.beginPath()
    for i in range(points * 2):
        angle = math.pi * i / points
        r = outer_r if i % 2 == 0 else inner_r
        px = x + r * math.cos(angle)
        py = y + r * math.sin(angle)
        if i == 0:
            p.moveTo(px, py)
        else:
            p.lineTo(px, py)
    p.close()
    c.drawPath(p, fill=1, stroke=0)

    # dark green disc
    c.setFillColor(GREEN_DARK)
    c.circle(x, y, 21, fill=1, stroke=0)

    # gold ring
    c.setStrokeColor(GOLD_LIGHT)
    c.setLineWidth(1.3)
    c.circle(x, y, 17, fill=0, stroke=1)

    # laurel wreath (two curved leaf rows, left and right)
    c.setFillColor(GOLD_LIGHT)

    for side in (-1, 1):
        for i in range(5):
            t = i / 4
            angle = math.radians(200 - t * 130) if side < 0 else math.radians(-20 + t * 130)
            r = 12
            lx = x + r * math.cos(angle)
            ly = y + r * math.sin(angle)
            c.saveState()
            c.translate(lx, ly)
            c.rotate(math.degrees(angle) + 90 * side)
            c.ellipse(-1.6, -4, 1.6, 4, fill=1, stroke=0)
            c.restoreState()

    # simple center motif (abstract paddy/leaf mark)
    c.setFillColor(GOLD)
    c.ellipse(x - 2, y - 6, x + 2, y + 6, fill=1, stroke=0)
    c.saveState()
    c.translate(x, y)
    c.rotate(45)
    c.ellipse(-2, -6, 2, 6, fill=1, stroke=0)
    c.restoreState()
    c.saveState()
    c.translate(x, y)
    c.rotate(-45)
    c.ellipse(-2, -6, 2, 6, fill=1, stroke=0)
    c.restoreState()

    c.restoreState()


def draw_signature(c, x, y):
    c.saveState()

    c.setStrokeColor(TEXT)
    c.setLineWidth(0.8)
    c.line(x - 2.5 * cm, y, x + 2.5 * cm, y)

    c.setStrokeColor(GREEN_DARK)
    c.setLineWidth(1.3)

    p = c.beginPath()
    p.moveTo(x - 1.8 * cm, y + 0.35 * cm)
    p.curveTo(
        x - 1.2 * cm, y + 1.1 * cm,
        x - 0.9 * cm, y - 0.1 * cm,
        x - 0.2 * cm, y + 0.6 * cm
    )
    p.curveTo(
        x + 0.3 * cm, y + 1.1 * cm,
        x + 0.6 * cm, y - 0.2 * cm,
        x + 1.3 * cm, y + 0.5 * cm
    )
    p.curveTo(
        x + 1.7 * cm, y + 0.9 * cm,
        x + 2.0 * cm, y + 0.3 * cm,
        x + 2.2 * cm, y + 0.7 * cm
    )
    c.drawPath(p, fill=0, stroke=1)

    c.setFillColor(TEXT)
    c.setFont("Helvetica-Bold", 9.5)
    c.drawCentredString(x, y - 0.45 * cm, "PROGRAM COORDINATOR")

    c.setFillColor(TEXT_LIGHT)
    c.setFont("Helvetica", 8)
    c.drawCentredString(x, y - 0.82 * cm, "Onam Celebration Portal")

    c.restoreState()


# ============================================================
# MAIN CERTIFICATE GENERATOR
# ============================================================

def generate_certificate_pdf(
        user_name: str,
        game_title: str,
        certificate_type: str,
        issued_at=None,
        certificate_id=None
) -> ContentFile:

    if issued_at is None:
        issued_at = datetime.now()

    buffer = io.BytesIO()
    page_width, page_height = landscape(A4)
    c = canvas.Canvas(buffer, pagesize=landscape(A4))
    center_x = page_width / 2
    center_y = page_height / 2

    name_font = 'Times-BoldItalic'
    title_font = 'Times-Bold'
    subtitle_font = 'Helvetica-Oblique'

    # Background
    c.setFillColor(CREAM)
    c.rect(0, 0, page_width, page_height, fill=1, stroke=0)

    # Frames
    outer = 0.45 * cm
    c.setStrokeColor(GREEN_DARK); c.setLineWidth(8)
    c.rect(outer, outer, page_width - 2 * outer, page_height - 2 * outer, fill=0, stroke=1)

    gold_margin = 0.85 * cm
    c.setStrokeColor(GOLD_DARK); c.setLineWidth(1.5)
    c.rect(gold_margin, gold_margin, page_width - 2 * gold_margin, page_height - 2 * gold_margin, fill=0, stroke=1)

    inner = 1.15 * cm
    c.setStrokeColor(GREEN); c.setLineWidth(0.8)
    c.rect(inner, inner, page_width - 2 * inner, page_height - 2 * inner, fill=0, stroke=1)

    # Ribbon corners (replaces old branch flourish)
    # draw_ribbon_corner(c, page_width, page_height, flip_x=False, flip_y=True)   # top-left
    # draw_ribbon_corner(c, page_width, page_height, flip_x=True, flip_y=False)   # bottom-right

    # # Small accent sprigs in the two "quiet" corners
    # draw_leaf_sprig(c, page_width - 1.6 * cm, page_height - 1.5 * cm, scale=1.1)
    # draw_leaf_sprig(c, 1.6 * cm, 1.5 * cm, scale=1.1)

    # Background watermark (fixed — was previously never drawn)
    draw_watermark(c, center_x, center_y)

    draw_top_flower(c, center_x, page_height - 2.15 * cm)

    # Portal name
    draw_centered_text(c, "ONAM CELEBRATION PORTAL", "Helvetica-Bold", 16, center_x, page_height - 3.2 * cm, GREEN_DARK)
    draw_centered_text(c, "KERALA • HARVEST • CULTURE • CELEBRATION", "Helvetica", 9, center_x, page_height - 3.7 * cm, GOLD_DARK)
    draw_gold_divider(c, center_x, page_height - 4.1 * cm, 4.5 * cm)

    # Title
    title = TITLE_MAP.get(certificate_type, "CERTIFICATE OF PARTICIPATION")
    draw_centered_text(c, title, title_font, 30, center_x, page_height - 5.2 * cm, GOLD_DARK)
    draw_gold_divider(c, center_x, page_height - 5.9 * cm, 3.5 * cm)

    # Presented to
    draw_centered_text(c, "PROUDLY PRESENTED TO", "Helvetica", 12, center_x, page_height - 6.6 * cm, TEXT)

    # Recipient name
    draw_centered_text(c, user_name.upper(), name_font, 38, center_x, page_height - 7.6 * cm, GREEN_DARK)
    c.setStrokeColor(GOLD); c.setLineWidth(1.2)
    underline_width = min(stringWidth(user_name.upper(), name_font, 38) + 2 * cm, 9 * cm)
    c.line(center_x - underline_width / 2, page_height - 8.1 * cm, center_x + underline_width / 2, page_height - 8.1 * cm)

    # Subtitle
    subtitle = SUBTITLE_MAP.get(certificate_type, "is hereby recognized for enthusiastic participation")
    draw_centered_text(c, subtitle, subtitle_font, 12, center_x, page_height - 8.7 * cm, TEXT)

    # Game title
    draw_centered_text(c, game_title, title_font, 22, center_x, page_height - 9.6 * cm, GREEN_DARK)
    draw_gold_divider(c, center_x, page_height - 10.4 * cm, 2.5 * cm)
    draw_centered_text(c, "as part of the Onam Celebrations", "Times-Italic", 11, center_x, page_height - 11.0 * cm, GOLD_DARK)

    # Bottom section
    bottom_margin = 0.8 * cm
    draw_centered_text(c, "This certificate is digitally generated and issued by the Onam Celebration Portal.", "Helvetica", 6.5, center_x, bottom_margin, HexColor("#9AA39D"))

    if certificate_id is not None:
        certificate_code = f"ONAM-{issued_at.year}-{certificate_id:06d}"
    else:
        raw_id = f"{user_name}-{game_title}-{issued_at.isoformat()}"
        certificate_hash = hashlib.sha256(raw_id.encode()).hexdigest()[:6].upper()
        certificate_code = f"ONAM-{issued_at.year}-{certificate_hash}"

    draw_centered_text(c, f"Certificate ID: {certificate_code}", "Helvetica-Bold", 10, center_x, bottom_margin + 1.0 * cm, GOLD_DARK)
    draw_centered_text(c, f"Issued on {issued_at.strftime('%B %d, %Y')}", "Helvetica", 9.5, center_x, bottom_margin + 1.8 * cm, TEXT)
    draw_gold_divider(c, center_x, bottom_margin + 2.3 * cm, 6.0 * cm)

    # Seal & signature
    draw_seal(c, 3.7 * cm, bottom_margin + 3.0 * cm)
    draw_signature(c, page_width - 5.0 * cm, bottom_margin + 3.0 * cm)

    c.showPage()
    c.save()

    buffer.seek(0)

    safe_user = "".join(ch if ch.isalnum() else "_" for ch in user_name)
    safe_game = "".join(ch if ch.isalnum() else "_" for ch in game_title)
    filename = f"certificate_{safe_user}_{safe_game}.pdf"

    return ContentFile(buffer.read(), name=filename)
