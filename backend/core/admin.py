from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Price, Farmer, Point, Listing, Offer, ServiceRequest, Bid

class AvocadoUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (('Avocado', {'fields': ('role', 'phone', 'buyer_type', 'verified')}),)
    list_display = ('username', 'first_name', 'role', 'buyer_type', 'verified', 'is_staff')


admin.site.register(User, AvocadoUserAdmin)
for m in (Price, Farmer, Point, Listing, Offer, ServiceRequest, Bid):
    admin.site.register(m)
