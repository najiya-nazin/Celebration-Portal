import fitz

from django.core.files.base import ContentFile


def generate_certificate_preview(certificate):
    """
    Generate a PNG preview from the first page
    of the certificate PDF.
    """

    if not certificate.certificate_file:
        return None

    try:

        # Open PDF from Django storage
        certificate.certificate_file.open("rb")

        pdf_bytes = certificate.certificate_file.read()

        certificate.certificate_file.close()

        # Open PDF
        pdf = fitz.open(
            stream=pdf_bytes,
            filetype="pdf"
        )

        if pdf.page_count == 0:
            pdf.close()
            return None

        # Get first page
        page = pdf[0]

        # Render at 2x quality
        matrix = fitz.Matrix(2, 2)

        pix = page.get_pixmap(
            matrix=matrix,
            alpha=False
        )

        # Convert to PNG
        image_bytes = pix.tobytes("png")

        pdf.close()

        filename = (
            f"certificate_{certificate.id}_preview.png"
        )

        return ContentFile(
            image_bytes,
            name=filename
        )

    except Exception as error:

        print(
            "Certificate preview generation error:",
            error
        )

        return None
