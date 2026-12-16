from django.db import migrations


DEFAULT_CATEGORIES = [
    ("Pookkalam", "Floral carpet designs and competitions"),
    ("Cultural Programs", "Dance, music, Thiruvathira, and stage performances"),
    ("Onam Games", "Tug of war, uri adi, and traditional sports"),
    ("Onasadya", "Traditional Onam feast and celebrations"),
    ("Group Photos", "Team, volunteer, and celebration memories"),
]


def seed_categories(apps, schema_editor):
    GalleryCategory = apps.get_model("gallery", "GalleryCategory")
    for name, description in DEFAULT_CATEGORIES:
        GalleryCategory.objects.get_or_create(
            name=name,
            defaults={"description": description},
        )


class Migration(migrations.Migration):

    dependencies = [
        ("gallery", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_categories, migrations.RunPython.noop),
    ]
