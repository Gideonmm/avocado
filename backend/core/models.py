from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLES = [('farmer', 'Farmer'), ('company', 'Company'), ('provider', 'Service provider'), ('buyer', 'Buyer')]
    role = models.CharField(max_length=10, choices=ROLES, default='farmer')
    buyer_type = models.CharField(max_length=10, blank=True)  # local / foreign (buyers only)
    verified = models.BooleanField(default=False)  # buyers must be approved by the company to buy or bid
    phone = models.CharField(max_length=20, blank=True)

    @property
    def name(self):
        return self.first_name or self.username


class Price(models.Model):  # company-set price per kg (KES)
    variety = models.CharField(max_length=30, unique=True)
    per_kg = models.PositiveIntegerField()

    def __str__(self):
        return f'{self.variety}: {self.per_kg}'


class Farmer(models.Model):  # farmer records kept by the company
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20, blank=True)
    place = models.CharField(max_length=100, blank=True)


class Point(models.Model):  # drop-off / pick-up points
    name = models.CharField(max_length=100)
    place = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.name


class Listing(models.Model):
    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='listings')
    variety = models.CharField(max_length=30)
    kg = models.PositiveIntegerField()
    sell = models.CharField(max_length=20)       # Company / Local buyers / Foreign buyers
    transport = models.CharField(max_length=20)  # Company pick-up / Self delivery
    point = models.ForeignKey(Point, null=True, blank=True, on_delete=models.SET_NULL)
    status = models.CharField(max_length=12, default='Pending')  # company: Pending/Approved/Collected/Rejected; buyer market: Open/Sold
    ask_price = models.PositiveIntegerField(null=True, blank=True)  # farmer's asking price, KES per kg
    allow_bids = models.BooleanField(default=True)
    sold_to = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='purchases')
    sold_price = models.PositiveIntegerField(null=True, blank=True)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']


class Offer(models.Model):  # a service offered by the company or a provider
    title = models.CharField(max_length=100)
    price = models.PositiveIntegerField()
    provider = models.ForeignKey(User, on_delete=models.CASCADE, related_name='offers')
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']


class ServiceRequest(models.Model):
    offer = models.ForeignKey(Offer, on_delete=models.CASCADE, related_name='requests')
    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='requests')
    status = models.CharField(max_length=10, default='Pending')  # Pending/Accepted/Done
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']


class Bid(models.Model):  # a buyer's offer (or a buy-now at the asking price) on a listing
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name='bids')
    buyer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bids')
    price = models.PositiveIntegerField()  # KES per kg
    status = models.CharField(max_length=10, default='Pending')  # Pending/Accepted/Rejected/Withdrawn
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']
