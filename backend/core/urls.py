from django.urls import path
from . import views as v

urlpatterns = [
    path('auth/register/', v.register),
    path('auth/login/', v.login),
    path('state/', v.state),
    path('prices/', v.prices),
    path('farmers/', v.farmers),
    path('points/', v.points),
    path('listings/', v.listings),
    path('listings/<int:pk>/status/', v.listing_status),
    path('listings/<int:pk>/bids/', v.bid_create),
    path('bids/<int:pk>/', v.bid_status),
    path('buyers/<int:pk>/', v.buyer_verify),
    path('offers/', v.offers),
    path('requests/', v.requests_create),
    path('requests/<int:pk>/status/', v.request_status),
]
