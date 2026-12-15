from django.core.management.base import BaseCommand
from core.models import Price, Point


class Command(BaseCommand):
    help = 'Create default prices and a first depot'

    def handle(self, *a, **k):
        for v, p in (('Hass', 60), ('Fuerte', 45)):
            Price.objects.get_or_create(variety=v, defaults={'per_kg': p})
        Point.objects.get_or_create(name='Main depot', defaults={'place': 'Kirinyaga'})
        self.stdout.write('Seeded prices and depot.')
