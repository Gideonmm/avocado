from django.contrib import admin
from django.urls import include, path
from core.views import dashboard, buyer_page

urlpatterns = [path('dashboard/', dashboard), path('buyer/', buyer_page), path('admin/', admin.site.urls), path('api/', include('core.urls'))]
