from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from leads.models import Lead


class Command(BaseCommand):
    help = "Seed the database with 25 distinct dummy customer leads."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete all existing leads before seeding.",
        )

    def handle(self, *args, **options):
        if options["reset"]:
            deleted_count, _ = Lead.objects.all().delete()
            self.stdout.write(f"Deleted {deleted_count} existing leads.")

        today = timezone.localdate()

        seed_rows = [
            # Overdue New & Contacted (6 leads)
            ("Aarav Mehta", "aarav.mehta@example.com", "09820112233", Lead.Status.NEW, today - timedelta(days=5)),
            ("Sophia Martinez", "sophia.martinez@example.com", "+1-555-0102", Lead.Status.CONTACTED, today - timedelta(days=3)),
            ("Liam O'Connor", None, "0412889900", Lead.Status.NEW, today - timedelta(days=2)),
            ("Priya Nair", "priya.nair@example.com", "09988776655", Lead.Status.CONTACTED, today - timedelta(days=1)),
            ("Noah Takahashi", "noah.takahashi@example.com", None, Lead.Status.NEW, today - timedelta(days=7)),
            ("Elena Petrov", "elena.petrov@example.com", "+44-7700-900123", Lead.Status.CONTACTED, today - timedelta(days=4)),

            # Due today (3 leads)
            ("Marcus Vance", "marcus.vance@example.com", "0419223344", Lead.Status.NEW, today),
            ("Hannah Lindqvist", "hannah.lindqvist@example.com", "+46-70-123-4567", Lead.Status.CONTACTED, today),
            ("Daniel Kim", None, "010-5552-8891", Lead.Status.NEW, today),

            # Upcoming New & Contacted (7 leads)
            ("Zara Al-Mansoor", "zara.mansoor@example.com", "+971-50-4432100", Lead.Status.NEW, today + timedelta(days=1)),
            ("Lucas Rossi", "lucas.rossi@example.com", "0339123456", Lead.Status.CONTACTED, today + timedelta(days=2)),
            ("Chloe Beaumont", "chloe.beaumont@example.com", None, Lead.Status.NEW, today + timedelta(days=4)),
            ("Rohan Deshmukh", "rohan.deshmukh@example.com", "09811223344", Lead.Status.CONTACTED, today + timedelta(days=5)),
            ("Maya Chen", "maya.chen@example.com", "+65-9123-4567", Lead.Status.NEW, today + timedelta(days=7)),
            ("Victor Mensah", None, "0244556677", Lead.Status.CONTACTED, today + timedelta(days=3)),
            ("Isabella Novak", "isabella.novak@example.com", "+420-602-112233", Lead.Status.CONTACTED, today + timedelta(days=10)),

            # No follow-up date yet (2 leads)
            ("Ethan Brooks", "ethan.brooks@example.com", "0408112233", Lead.Status.NEW, None),
            ("Nadia Kowalski", "nadia.kowalski@example.com", None, Lead.Status.CONTACTED, None),

            # Won leads (4 leads)
            ("Oliver Grant", "oliver.grant@example.com", "0421998877", Lead.Status.WON, today - timedelta(days=6)),
            ("Amara Okafor", "amara.okafor@example.com", "+234-803-123-4567", Lead.Status.WON, today - timedelta(days=2)),
            ("Siddharth Kapoor", "siddharth.kapoor@example.com", "09876500112", Lead.Status.WON, today + timedelta(days=1)),
            ("Grace Nguyen", "grace.nguyen@example.com", "0433221100", Lead.Status.WON, None),

            # Lost leads (3 leads)
            ("Benjamin Wright", "benjamin.wright@example.com", "0411009988", Lead.Status.LOST, today - timedelta(days=8)),
            ("Fatima Zahra", None, "0661223344", Lead.Status.LOST, today - timedelta(days=1)),
            ("Sebastian Weber", "sebastian.weber@example.com", "+49-151-12345678", Lead.Status.LOST, None),
        ]

        existing_names = set(Lead.objects.values_list("name", flat=True))
        created = 0
        for name, email, phone, status_val, follow_up_date in seed_rows:
            if name in existing_names:
                continue
            Lead.objects.create(
                name=name,
                email=email,
                phone=phone,
                status=status_val,
                follow_up_date=follow_up_date,
            )
            created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {created} new leads. Total leads in database: {Lead.objects.count()}."
            )
        )
