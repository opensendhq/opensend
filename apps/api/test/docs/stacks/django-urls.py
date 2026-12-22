from django.urls import path

from shop import views

urlpatterns = [
    path("api/send", views.send),
    path("api/webhooks/email", views.email_webhook),
]
